import React, { Component, useState, useEffect } from 'react';
import {
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    Text,
    Keyboard,
    Platform
} from 'react-native';

import { Button, Input, Item, Label } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import OHApptHospitalDoctor from './OHApptHospitalDoctor';
import OHApptHospitalConfirm from './OHApptHospitalConfirm';
import DatePicker from 'react-native-datepicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var moment = require('moment');
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHReactToNative = require('../../native/OHReactToNative');
var OHSelect = require('../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalRegisterUngBuou extends Component {

    constructor(props) {
        super(props);

        this.bkShiftList = [];

        this.hospital = props.parameters.hospital;
        this.profile = props.parameters.profile;
        this.special = props.parameters.special;
        this.ubProfileCode = props.parameters.ubProfileCode ? props.parameters.ubProfileCode : '';

        this.state = {
            isShowDate: false,
            isShowTime: false,
            timeList: [],
            appointDate: moment(new Date()).format("DD/MM/YYYY"),
            reason: '',
            examArea: [],
            roomList: [],
            examAreaText: this.special.ung_buou_code ? this.special.name : '',
            examAreaId: this.special.ung_buou_code ? this.special._id : -1,
            roomId: -1,
            roomText: '',
            examType: [],
            examTypeText: '',
            examTypeId: -1,
            payment: [],
            paymentText: '',
            paymentId: '',
            doctor: null,
            doctorText: '',
            doctorId: '',
            numberInsur: '',
            timeText: '',

            isShowAreaTime: this.special.enable_time,
            isShowAreaDoctor: this.special.enable_doctor,
            isShowAreaShift: this.special.enable_shift,

            shiftList: [],
            shiftId: '',
            shiftText: '',
            dateText: ''
        }

        this.onDateChangeHandler = this.onDateChangeHandler.bind(this);
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLKBV_DANG_KY_KHAM, { note: FacebookAppEventKeys.DLKBV })
        tracker.trackScreenView('Đặt lịch khám tại bệnh viện - Đăng ký khám bv ung bướu');
        //-----------------------------------------------------------------------

        if (this.profile.num_insurance) {
            this.setState({
                numberInsur: this.profile.num_insurance
            });
        }

        if (this.hospital.show_pay_in_hos) {
            if (this.hospital.payment && this.hospital.payment.length > 0) {
                let arrRes = [];
                this.hospital.payment.forEach(element => {
                    arrRes.push({ id: element.value, value: element.value, text: element.name });
                });
                this.setState({
                    payment: arrRes,
                    paymentText: arrRes[0].text,
                    paymentId: arrRes[0].value
                });
            }
        }
    }

    componentDidMount() {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "onReceivedBroadCast": this.revcDataQRCode
            }
        ]);

        setTimeout(() => {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }

            this.getListShift();
            if (this.special.ung_buou_code) {
                // nothing
            } else {
                this.getListExamArea();
            }
            if (this.hospital.enable_room) {
                this.getListRoom();
            }
        }, 800);
    }

    componentWillUnmount() {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            }
        ]);
    }

    // room
    getListRoom = (examAreaId = '') => {
        if (this.state.examAreaId !== -1) {
            var url = OHConfig.ohDomain + '/other_hos/rooms?source=' + this.hospital.key;
            if (examAreaId !== '') {
                url += '&exam_area=' + examAreaId;
            }
            url += '&speciality=' + encodeURIComponent(this.special._id);

            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListRoom);
        } else {
            this.ohView.showAlertBarMessage("Vui lòng chọn vùng khám bệnh!");
        }
    }

    // area
    getListExamArea = () => {
        var url = OHConfig.ohDomain + '/other_hos/exam_areas?source=' + this.hospital.key;
        url += '&speciality=' + encodeURIComponent(this.special._id);

        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListExamArea);
    }

    receivedListExamArea = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg
            && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            let arrRes = [];
            arrTemp.forEach(element => {
                arrRes.push({
                    id: element._id,
                    value: element._id,
                    text: element.name,
                    enable_time: element.enable_time,
                    enable_doctor: element.enable_doctor,
                    enable_shift: element.enable_shift
                });
            });
            this.setState({
                examArea: arrRes
            });
        }
    }

    receivedListRoom = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg
            && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            let arrRes = [];
            arrTemp.forEach(element => {
                arrRes.push({ id: element._id, value: element._id, text: element.name });
            });
            this.setState({
                roomList: arrRes
            });
        }
    }

    // type
    getListExamType = () => {
        var url = OHConfig.ohDomain + '/other_hos/exam_types?source=' + this.hospital.key;
        if (this.state.examAreaId != -1) {
            url += '&exam_area=' + encodeURIComponent(this.state.examAreaId);
        }
        if (this.state.doctorId != '') {
            url += '&doctor=' + encodeURIComponent(this.state.doctorId);
        }
        url += '&speciality=' + encodeURIComponent(this.special._id);

        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListExamType);
    }

    receivedListExamType = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg
            && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            let arrRes = [];
            arrTemp.forEach(element => {
                arrRes.push({ id: element.type, value: element.type, text: element.name });
            });
            if (arrRes.length == 1) {
                this.setState({
                    examType: arrRes,
                    examTypeText: arrRes[0].text,
                    examTypeId: arrRes[0].id
                });
            } else {
                this.setState({
                    examType: arrRes
                });
            }
        }
    }

    // shift
    getListShift = () => {
        var url = OHConfig.ohDomain + '/other_hos/shifts?source=' + this.hospital.key;
        url += '&speciality=' + encodeURIComponent(this.special._id);

        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListShift);
    }

    receivedListShift = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg &&
            response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            let arrRes = [];
            arrTemp.forEach(element => {
                arrRes.push({ id: element.id, value: element.id, text: element.name });
            });
            this.setState({
                shiftList: arrRes
            });
            this.bkShiftList = arrRes;
        } else {
            this.setState({
                shiftList: []
            });
        }
    }

    // time
    getListTime = () => {
        let dateTemp = new Date(moment(this.state.appointDate, 'DD/MM/YYYY'));
        var url = OHConfig.ohDomain + '/other_hos/times?source=' + this.hospital.key + '&appoint_date=' + encodeURIComponent(dateTemp.toISOString());
        if (this.state.examAreaId != -1) {
            url += '&exam_area=' + encodeURIComponent(this.state.examAreaId);
        }
        if (this.state.examTypeId != -1) {
            url += '&exam_type=' + encodeURIComponent(this.state.examTypeId);
        }
        if (this.hospital.enable_room && this.state.roomId !== -1) {
            url += '&room=' + encodeURIComponent(this.state.roomId);
        }
        url += '&speciality=' + encodeURIComponent(this.special._id);

        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListTime);
    }

    receivedListTime = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let arrTemp = response.one_health_msg;
            this.setState({
                timeList: arrTemp
            });
        } else {
            this.setState({
                timeList: []
            });
            // let message = 'Không tìm thấy dữ liệu!';
            // if (response.error && response.error.message) {
            //     message = response.error.message;
            // }
            // this.ohView.showAlertBarMessage(message);
        }
    }

    // check bhyt, area, date
    getCheckInsurance = () => {
        this.ohView.showProgressBar();
        let dateTemp = new Date(moment(this.state.appointDate, 'DD/MM/YYYY'));
        let profileId = this.profile._id ? this.profile._id : (this.profile.profileId ? this.profile.profileId : '');
        var url = OHConfig.ohDomain + '/other_hos/schedule_appointments/check-insurrance?source=' + this.hospital.key + '&profile=' + profileId;
        url += '&exam_area=' + this.state.examAreaId + '&appoint_date=' + encodeURIComponent(dateTemp.toISOString());
        if (this.state.numberInsur != '') {
            url += '&num_insurrance=' + encodeURIComponent(this.state.numberInsur);
        }
        if (this.state.examTypeId != -1) {
            url += '&exam_type=' + encodeURIComponent(this.state.examTypeId);
        }
        if (this.state.doctorId != '') {
            url += '&doctor=' + encodeURIComponent(this.state.doctorId);
        }
        if (this.state.timeText != '') {
            url += '&time=' + encodeURIComponent(this.state.timeText);
        }
        if (this.hospital.enable_room && this.state.roomId !== -1) {
            url += '&room=' + encodeURIComponent(this.state.roomId);
        }
        url += '&speciality=' + encodeURIComponent(this.special._id);

        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedCheckInsurance);
    }

    receivedCheckInsurance = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true") {
            this.gotoConfirm();
        } else {
            let message = 'Vui lòng kiểm tra lại thông tin đăng ký!';
            if (response.error && response.error.message) {
                message = response.error.message;
            }
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    message,
                    ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    },
                    false,
                    null,
                    true
                );
                }
            }, 500);
        }
    }

    // -----------------
    onExamAreaSelected = (value, text) => {
        if (!this.state.examArea || this.state.examArea.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu.");
        } else {
            let arrArea = this.state.examArea;
            let areaItem = null;
            for (let i = 0; i < arrArea.length; i++) {
                let temp = arrArea[i];
                if (temp.value == value) {
                    areaItem = temp;
                }
            }

            this.setState({
                shiftId: '',
                shiftText: '',
                dateText: '',
                appointDate: moment(new Date()).format("DD/MM/YYYY"),
                isShowDate: false,
                isShowAreaTime: areaItem.enable_time,
                isShowAreaDoctor: areaItem.enable_doctor,
                isShowAreaShift: areaItem.enable_shift,
                examAreaText: text,
                examAreaId: value,
                timeText: '',
                doctorId: '',
                doctorText: '',
                roomId: -1,
                roomText: ''
            }, () => {

                if (this.hospital.exam_type && this.state.isShowAreaDoctor == false) {
                    this.getListExamType();
                }
                if (this.state.isShowAreaTime) {
                    this.getListTime();
                }
                if (this.hospital.enable_room) {
                    this.getListRoom(value);
                }
            });
        }
    }

    onRoomSelected = (value, text) => {
        if (!this.state.roomList || this.state.roomList.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu.");
        } else {
            this.setState({
                roomText: text,
                roomId: value,
                appointDate: moment(new Date()).format("DD/MM/YYYY"),
                timeText: ''
            }, () => {
                if (this.state.isShowAreaTime) {
                    this.getListTime();
                }
            });
        }
    }

    onExamTypeSelected = (value, text) => {
        if (!this.state.examType || this.state.examType.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu.");
        } else {
            this.setState({
                examTypeText: text,
                examTypeId: value,
                dateText: '',
                timeText: ''
            }, () => {
                if (this.state.isShowAreaTime) {
                    this.getListTime();
                }
            });
        }
    }

    onPaymentSelected = (value, text) => {
        if (!this.state.payment || this.state.payment.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu.");
        } else {
            this.setState({
                paymentText: text,
                paymentId: value
            });
        }
    }

    onShiftSelected = (value, text) => {
        if (!this.state.shiftList || this.state.shiftList.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu.");
        } else {
            this.setState({
                shiftText: text,
                shiftId: value
            });
        }
    }

    onPressNext = () => {
        Keyboard.dismiss();
        if (this.state.examAreaId == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn vùng khám bệnh!");
            return;
        }
        if (this.state.isShowAreaDoctor) {
            if (this.state.doctorId == '') {
                this.ohView.showAlertBarMessage("Vui lòng chọn bác sĩ!");
                return;
            }
        }
        if (this.hospital.exam_type) {
            if (this.state.examTypeId == -1) {
                this.ohView.showAlertBarMessage("Vui lòng chọn loại khám!");
                return;
            }
        }
        if (this.hospital.enable_room && this.state.roomId == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn phòng khám!");
            return;
        }
        if (this.state.isShowAreaDoctor) {
            if (this.state.dateText == '') {
                this.ohView.showAlertBarMessage("Vui lòng chọn ngày khám!");
                return;
            }
        }
        if (this.state.isShowAreaShift) {
            if (this.state.shiftId == '') {
                this.ohView.showAlertBarMessage("Vui lòng chọn ca khám!");
                return;
            }
        }
        if (this.state.isShowAreaTime) {
            if (this.state.timeText == '') {
                this.ohView.showAlertBarMessage("Vui lòng chọn giờ khám!");
                return;
            }
        }
        // if (this.state.reason == '') {
        //     this.ohView.showAlertBarMessage("Vui lòng nhập triệu chứng!");
        //     return;
        // }
        this.getCheckInsurance();
    }

    gotoConfirm = () => {
        this.props.navigator.push({
            title: "Xác nhận đặt khám",
            name: 'OHApptHospitalConfirm',
            component: OHApptHospitalConfirm,
            passProps: {
                parameters: {
                    special: this.special,
                    hospital: this.hospital,
                    profile: this.profile,
                    appointDate: this.state.appointDate,
                    timeText: this.state.timeText,
                    examAreaId: this.state.examAreaId,
                    examAreaText: this.state.examAreaText,
                    examTypeId: this.state.examTypeId,
                    examTypeText: this.state.examTypeText,
                    paymentId: this.state.paymentId,
                    paymentText: this.state.paymentText,
                    doctorId: this.state.doctorId,
                    doctorText: this.state.doctorText,
                    reason: this.state.reason,
                    numberInsur: this.state.numberInsur,
                    roomId: this.state.roomId,
                    roomText: this.state.roomText,
                    shiftId: this.state.shiftId,
                    shiftText: this.state.shiftText,
                    ubProfileCode: this.ubProfileCode
                }
            }
        });
    }

    doctorSelected = (doctor) => {
        this.setState({
            doctor: doctor,
            doctorId: doctor._id,
            doctorText: doctor.name,

            shiftId: '',
            shiftText: '',
            dateText: '',
            appointDate: '',
            isShowDate: false,

            examTypeText: '',
            examTypeId: -1
        }, () => {
            if (this.hospital.exam_type) {
                this.getListExamType();
            }
        });
    }

    onDateChangeHandler(localTime) {
        this.setState({
            appointDate: localTime,
            timeText: ''
        }, () => {
            if (this.hospital.enable_time) {
                this.getListTime();
            }
        });
    }

    onPressDoctor = () => {
        this.props.navigator.push({
            title: "Danh sách bác sĩ",
            name: 'OHApptHospitalDoctor',
            component: OHApptHospitalDoctor,
            passProps: {
                parameters: {
                    hospital: this.hospital,
                    profile: this.profile,
                    examAreaId: this.state.examAreaId,
                    examTypeId: this.state.examTypeId,
                    appointDate: this.state.appointDate,
                    timeText: this.state.timeText,
                    roomId: this.state.roomId,
                    callbackDoctor: this.doctorSelected
                }
            }
        });
    }

    onPressTime = (item) => {
        this.setState({
            timeText: item,
            isShowTime: false
        });
    }

    onPressQRCode = (ref) => {
        OHReactToNative.checkCameraPermission((resultCamera) => {
            if (resultCamera) {
                this.openQRCode(ref);
            } else {
                if (this.ohView) {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Bạn chưa mở quyền truy cập camera. Hãy vào cài đặt để bật tính năng này.",
                        ["CÀI ĐẶT", "HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                OHReactToNative.gotoSettingPermission();
                            } else {
                            }
                        }
                    );}
                }
            }
        });
    }

    openQRCode = (ref) => {
        let data = {
            decs: 'Vui lòng đặt QR Code thẻ bảo hiểm trước ống kính',
            ref: ref
        };
        OHContext.startActivity("QRCodeRoot", data);
    }

    revcDataQRCode = (result) => {
        var data = JSON.parse(result);

        var type = data.type;
        var code = data.code;
        var ref = data.ref;

        var res = code.split("|");

        if (ref == 'bhyt') {
            if (res.length < 15) {
                if (this.ohView) {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Đã có lỗi",
                        "QRCode không hợp lệ",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        }
                    );}
                }
            } else {
                if (this.ohView) {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thành công",
                        "Bạn có muốn sử dụng dữ liệu từ thẻ BHYT",
                        ["ĐỒNG Ý", "HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                var bhyt0 = res[0];
                                var bhyt1 = OHModel.hexToASCII(res[1]);
                                var bhyt2 = res[2];
                                var bhyt3 = res[3];
                                var bhyt4 = OHModel.hexToASCII(res[4]);
                                var bhyt5 = res[5];
                                var bhyt6 = res[6];
                                var bhyt7 = res[7];
                                var bhyt8 = res[8];
                                var bhyt9 = res[9];
                                var bhyt10 = res[10];
                                var bhyt11 = res[11];
                                var bhyt12 = res[12];
                                var bhyt13 = res[13];
                                var bhyt14 = res[14];

                                var birthdayTmp = moment(bhyt2, "DD/MM/YYYY");

                                this.setState({
                                    numberInsur: bhyt0
                                });
                            } else {

                            }
                        }
                    );}
                }
            }
        }
    }

    renderTimeItem = (item) => {
        var colorBG = OHConfig.backgroundColor;
        var colorText = OHConfig.textColor;
        if (this.state.timeText == item) {
            colorBG = OHConfig.OHColor;
            colorText = "white";
        }
        return (
            <TouchableOpacity onPress={() => this.onPressTime(item)} style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, height: 30, paddingHorizontal: 10, marginBottom: 10, marginRight: 10 }}>
                <Text style={{ textAlign: 'center', fontSize: 14, color: colorText }}>{item}</Text>
            </TouchableOpacity>
        );
    }

    renderTime = () => {
        var view = [];
        for (var i = 0; i < this.state.timeList.length; i++) {
            view.push(this.renderTimeItem(this.state.timeList[i]));
        }
        if (view.length > 0) {
            return (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    {view}
                </View>
            );
        } else {
            let mess = 'Vui lòng chọn vùng khám bệnh và loại khám!';
            if (this.state.examAreaId != -1 && this.state.examTypeId != -1) {
                mess = 'Các khung giờ trong ngày ' + this.state.appointDate + ' đã được đặt hết. Bạn vui lòng chọn ngày khác.';
            }
            return (
                <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{mess}</Text>
                </View>
            );
        }
    }

    onPressDate = (item, newDate) => {
        let arrFilter = [];
        for (let i = 0; i < this.bkShiftList.length; i++) {
            for (let j = 0; j < item.shift.length; j++) {
                if (this.bkShiftList[i].id == item.shift[j]) {
                    arrFilter.push(this.bkShiftList[i]);
                }
            }
        }
        this.setState({
            isShowDate: false,
            dateText: newDate,
            appointDate: item.date,
            shiftList: arrFilter,
            shiftId: (arrFilter.length == 1 ? arrFilter[0].id : ''),
            shiftText: (arrFilter.length == 1 ? arrFilter[0].text : ''),
        });
    }

    renderDateItem = (item) => {
        let newDate = moment(item.date, 'DD/MM/YYYY').format("DD/MM");
        let colorBG = OHConfig.backgroundColor;
        let colorText = OHConfig.textColor;
        if (this.state.dateText == newDate) {
            colorBG = OHConfig.OHColor;
            colorText = "white";
        }
        return (
            <TouchableOpacity onPress={() => this.onPressDate(item, newDate)} style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, height: 30, paddingHorizontal: 10, marginBottom: 10, marginRight: 10 }}>
                <Text style={{ textAlign: 'center', fontSize: 14, color: colorText }}>{newDate}</Text>
            </TouchableOpacity>
        );
    }

    renderDate = () => {
        let schedule = [];
        if (this.state.doctor && this.state.doctor.schedule) {
            schedule = this.state.doctor.schedule;
        }
        let view = [];
        for (let i = 0; i < schedule.length; i++) {
            if (this.state.examTypeId == schedule[i].exam_type) {
                view.push(this.renderDateItem(schedule[i]));
            }
        }
        if (view.length > 0) {
            return (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    {view}
                </View>
            );
        } else {
            let mess = 'Hiện tại chưa có lịch khám!';
            if (this.hospital.exam_type && this.state.examTypeId == -1) {
                mess = 'Vui lòng chọn loại khám!';
            }
            if (this.state.isShowAreaDoctor && this.state.doctorId == '') {
                mess = 'Vui lòng chọn bác sĩ!';
            }
            if (this.state.examAreaId == -1) {
                mess = 'Vui lòng chọn vùng khám bệnh!';
            }
            return (
                <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{mess}</Text>
                </View>
            );
        }
    }

    render() {
        const minDate = new Date();
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ flex: 1, flexDirection: 'column', padding: 20 }}>
                        {
                            this.special.ung_buou_code ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-body" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 5 }}>
                                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Vùng khám bệnh'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Text>
                                        <Text style={{ color: OHConfig.textColor, fontSize: 16, marginTop: 3 }}>{this.special.name ? this.special.name : ''}</Text>
                                    </View>
                                </View>
                            ) : (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                            <Icon name="md-body" style={styles.icon} />
                                        </View>
                                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
                                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                                <OHSelect text={'Vùng khám bệnh'} star={true} reload={this.getListExamArea} list={this.state.examArea} valueSelected={this.state.examAreaId} navigator={this.props.navigator} onSelected={(v, t) => this.onExamAreaSelected(v, t)} />
                                            </View>
                                        </View>
                                    </View>
                                )
                        }
                        {
                            (this.hospital.enable_room) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require("../../image/homepage/ic_hopital.png")} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <OHSelect text={'Phòng khám'} star={true} reload={this.getListRoom} list={this.state.roomList} valueSelected={this.state.roomId} navigator={this.props.navigator} onSelected={(v, t) => this.onRoomSelected(v, t)} />
                                        </View>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.isShowAreaDoctor) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_doctor.png')} />
                                    </View>
                                    <TouchableOpacity style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressDoctor()}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bác sĩ'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Text>
                                            <Text style={{ color: OHConfig.textColor, fontSize: 16, marginTop: 3 }}>{this.state.doctorText != '' ? this.state.doctorText : 'Chọn bác sĩ'}</Text>
                                        </View>
                                        <Image style={styles.itemMenuArrow} source={require('../../image/homepage/ic_next_oh.png')} />
                                    </TouchableOpacity>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.examAreaId != -1 && this.hospital.exam_type && (this.state.isShowAreaDoctor == false || this.state.doctorId != '')) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-medkit" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <OHSelect text={'Loại khám'} star={true} reload={this.getListExamType} list={this.state.examType} valueSelected={this.state.examTypeId} navigator={this.props.navigator} onSelected={(v, t) => this.onExamTypeSelected(v, t)} />
                                        </View>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.isShowAreaDoctor && this.state.examTypeId != -1) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-calendar" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, marginBottom: 10 }}>{'Ngày khám'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Text>
                                            {
                                                (this.state.isShowDate) ? (
                                                    this.renderDate()
                                                ) : (
                                                        <TouchableOpacity style={{ flexDirection: 'row' }} onPress={() => { this.setState({ isShowDate: true }) }}>
                                                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{this.state.dateText != '' ? this.state.dateText : 'Chọn ngày khám'}</Text>
                                                            <Image style={styles.itemMenuArrow} source={require('../../image/homepage/ic_next_oh.png')} />
                                                        </TouchableOpacity>
                                                    )
                                            }
                                        </View>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.examAreaId != -1 && this.state.isShowAreaDoctor == false) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-calendar" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ngày khám'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Text>
                                            <DatePicker
                                                hideText={true}
                                                style={{ width: '100%', backgroundColor: 'white', color: OHConfig.OHColor }}
                                                customStyles={Platform.select({ ios: { btnCancel: { padding: 0, paddingLeft: 20 }, btnConfirm: { padding: 0, paddingRight: 20 } }, android: {} })}
                                                date={this.state.appointDate}
                                                mode="date"
                                                format={"DD/MM/YYYY"}
                                                minDate={minDate}
                                                confirmBtnText="Chọn"
                                                cancelBtnText="Hủy"
                                                onDateChange={this.onDateChangeHandler}
                                            >
                                            </DatePicker>
                                        </View>
                                        <Image style={styles.itemMenuArrow} source={require('../../image/homepage/ic_next_oh.png')} />
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.isShowAreaShift) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-time" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <OHSelect text={'Ca khám'} star={true} list={this.state.shiftList} valueSelected={this.state.shiftId} navigator={this.props.navigator} onSelected={(v, t) => this.onShiftSelected(v, t)} />
                                        </View>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.isShowAreaTime && this.state.examAreaId != -1) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-time" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, marginBottom: 10 }}>{'Giờ khám'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Text>
                                            {
                                                (this.state.isShowTime) ? (
                                                    this.renderTime()
                                                ) : (
                                                        <TouchableOpacity style={{ flexDirection: 'row' }} onPress={() => { this.setState({ isShowTime: true }) }}>
                                                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{this.state.timeText != '' ? this.state.timeText : 'Chọn giờ khám'}</Text>
                                                            <Image style={styles.itemMenuArrow} source={require('../../image/homepage/ic_next_oh.png')} />
                                                        </TouchableOpacity>
                                                    )
                                            }
                                        </View>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.state.payment.length > 0) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-cash" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
                                        <View style={{ flex: 1, flexDirection: 'column' }}>
                                            <OHSelect text={'Các khoản thanh toán'} list={this.state.payment} valueSelected={this.state.paymentId} navigator={this.props.navigator} onSelected={(v, t) => this.onPaymentSelected(v, t)} />
                                        </View>
                                    </View>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-thermometer" style={styles.icon} />
                            </View>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - 80 }} isFocused={(this.state.reason && this.state.reason.length > 0)} floatingLabel>
                                <Label style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Triệu chứng'}
                                    {/* <Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label> */}
                                </Label>
                                <Input style={{ color: OHConfig.textColor }} maxLength={255} value={this.state.reason} onChangeText={(t) => this.setState({ reason: t })} />
                            </Item>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 15 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-card" style={styles.icon} />
                            </View>
                            <Item style={{ flex: 1, borderColor: OHConfig.borderColor }} isFocused={(this.state.numberInsur && this.state.numberInsur.length > 0)} floatingLabel>
                                <Label style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bảo hiểm y tế'}</Label>
                                <Input style={{ color: OHConfig.textColor }} maxLength={25} value={this.state.numberInsur} onChangeText={(t) => this.setState({ numberInsur: t })} />
                            </Item>
                            <TouchableOpacity onPress={() => this.onPressQRCode('bhyt')}>
                                <Image style={{ width: 40, height: 40, marginLeft: 0, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/qrcode/icon_qrcode2.png')} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <View style={{ backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                    <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'TIẾP TỤC'}</Text>
                    </Button>
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        color: OHConfig.secondTextColor
    },
    itemMenuArrow: {
        width: 20,
        height: 20,
        tintColor: OHConfig.secondTextColor
    },
});
