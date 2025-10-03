import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text
} from 'react-native';

import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';
import OHApptHospitalHistoryDetail from './OHApptHospitalHistoryDetail';

var moment = require('moment');
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHReactToNative = require('../../native/OHReactToNative');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalConfirm extends Component {

    constructor(props) {
        super(props);
        this.hospital = this.props.parameters.hospital;
        this.state = {
            paymentData: null
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Đặt lịch khám tại bệnh viện - Xác nhận');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLKBV_XAC_NHAN, { note: FacebookAppEventKeys.DLKBV })
        //-----------------------------------------------------------------------
    }

    componentDidMount() {
        setTimeout(() => {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            this.sendMsgCheckRegister();
        }, 800);
    }

    componentWillUnmount() {

    }

    sendMsgToBackendBalance = async () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.creatorId = result;
            var url = OHConfig.ohDomain + '/accounts/get-balance';
            var _body = {
                user: {
                    id: result
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance);
        }
    }

    onDataReceivedBalance = (responseData) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let resData = responseData.one_health_msg[0];
            let credit = resData.balance ? resData.balance : 0;
            this.checkBalance(credit);
        } else {
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                message = responseData.error.message;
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
                    false, null, true
                );
                }
            }, 500);
        }
    }

    sendMsgCheckRegister = () => {
        let { special, hospital, profile, appointDate, timeText, examAreaId, examTypeId, paymentId, doctorId, reason, numberInsur, roomId } = this.props.parameters;
        let dateTemp = new Date(moment(appointDate, 'DD/MM/YYYY'));
        let profileId = profile._id ? profile._id : (profile.profileId ? profile.profileId : '');
        let url = OHConfig.ohDomain + '/other_hos/schedule_appointments/check-register?source=' + this.hospital.key;
        url += '&profile=' + profileId + '&exam_area=' + examAreaId + '&appoint_date=' + encodeURIComponent(dateTemp.toISOString());
        if (numberInsur && numberInsur != '') {
            url += '&num_insurrance=' + encodeURIComponent(numberInsur);
        }
        if (examTypeId && examTypeId != '') {
            url += '&exam_type=' + encodeURIComponent(examTypeId);
        }
        if (doctorId && doctorId != '') {
            url += '&doctor=' + encodeURIComponent(doctorId);
        }
        if (timeText && timeText != '') {
            url += '&time=' + encodeURIComponent(timeText);
        }
        if (paymentId && paymentId != '') {
            url += '&payment=' + encodeURIComponent(paymentId);
        }

        if (hospital.enable_room && roomId && roomId !== -1) {
            url += '&room=' + encodeURIComponent(roomId);
        }

        if(special){
            url += '&speciality=' + encodeURIComponent(special._id);
        }

        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true") {
                let temp = response.one_health_msg;
                this.setState({
                    paymentData: temp
                });
            } else {
                let message = 'Không thể kết nối đến hệ thống.';
                if (responseData.error && responseData.error.message) {
                    message = responseData.error.message;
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
                }, 800);
            }
        });
    }

    sendMsgToBackendConfirm = () => {
        this.ohView.showProgressBar();
        let { special, hospital, profile, appointDate, timeText, examAreaId, examTypeId, paymentId, doctorId, reason, numberInsur, roomId, weightChildren, heightChildren, shiftId, ubProfileCode } = this.props.parameters;
        let profileId = profile._id ? profile._id : (profile.profileId ? profile.profileId : '');
        var url = OHConfig.ohDomain + '/other_hos/schedule_appointments';
        var _body = {
            "source": hospital.key,
            "reason": reason,
            "appoint_date": new Date(moment(appointDate, 'DD/MM/YYYY')),
            "profile": profileId,
            "exam_area": examAreaId,
            "num_insurance": numberInsur,
        };
        if (hospital.enable_room && roomId && roomId != -1) {
            _body.room = roomId;
        }
        if (timeText && timeText != '') {
            _body.time = timeText;
        }
        if (examTypeId && examTypeId != '') {
            _body.exam_type = examTypeId;
        }
        if (doctorId && doctorId != '') {
            _body.doctor = doctorId;
        }
        if (paymentId && paymentId != '') {
            _body.payment = paymentId;
        }
        if (weightChildren && weightChildren !== '') {
            _body.weight = parseFloat(weightChildren);
        }
        if (heightChildren && heightChildren !== '') {
            _body.height = parseFloat(heightChildren);
        }
        if (shiftId && shiftId != '') {
            _body.shift = shiftId;
        }
        if (ubProfileCode && ubProfileCode != '') {
            _body.ub_profile_code = ubProfileCode;
        }
        if(special){
            _body.speciality = special._id;
        }

        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedConfirm);
    }

    onDataReceivedConfirm = (responseData) => {
        tracker.trackEvent('Đặt khám', 'Đăng ký lịch khám ở bệnh viện');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DKHAM_DK_LICH_KHAM_O_BENH_VIEN, { note: FacebookAppEventKeys.DK })
        this.ohView.hideProgressBar();
        //------------------------------------------------------------------------
        if (responseData.result == "true" && responseData.one_health_msg) {
            this.setState({
                paymentData: null
            });
            let res = responseData.one_health_msg;
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Bạn đã đặt lịch khám thành công.",
                    ["XEM CHI TIẾT", "ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.onPressDetail(res);
                        } else if (selectedIndex == 1) {
                            this.props.navigator.popToTop();
                        }
                    },
                    false,
                    null,
                    true
                );
                }
            }, 500);

            var dataApptHopotalDetail = {
                type: "ApptHospital",
                data: {
                    _id: res._id,
                }
            };

            var date = new Date().getTime();

            AsyncStorage.setItem("SHORTCUT_HOME_TIME", date.toString());
            AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "true");
            AsyncStorage.setItem("SHORTCUT_HOME_DATA", JSON.stringify(dataApptHopotalDetail));

        } else {
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                message = responseData.error.message;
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

    closeForm = () => {
        this.props.navigator.popToTop();
    }

    onPressDetail = (itemData) => {
        this.props.navigator.push({
            title: 'Chi tiết đặt khám',
            name: 'OHApptHospitalHistoryDetail',
            component: OHApptHospitalHistoryDetail,
            passProps: {
                parameters: {
                    item: itemData,
                    hospital: this.hospital,
                    callbackApptHospital: this.closeForm
                }
            }
        });
    }

    onPressCashIn = () => {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../Payment/OHPaymentMain'),
            passProps: {
                parameters: {

                }
            }
        });
    }

    onPressNext = () => {
        if (this.state.paymentData.payment == 0) {
            this.confirmRegister();
        } else {
            this.sendMsgToBackendBalance();
        }
    }

    checkBalance = (credit) => {
        if (credit < this.state.paymentData.payment) {
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Tài khoản của bạn không đủ để đặt khám!",
                    ["NẠP TÀI KHOẢN", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.onPressCashIn();
                        }
                    },
                    false,
                    null,
                    true
                );
                }
            }, 500);
        } else {
            this.confirmRegister();
        }
    }

    confirmRegister = () => {
        setTimeout(() => {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Xác nhận",
                this.state.paymentData.message,
                ["ĐẶT KHÁM", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.sendMsgToBackendConfirm();
                    }
                },
                false,
                null,
                true
            );
            }
        }, 500);
    }

    render() {
        let { hospital, profile, appointDate, timeText, examAreaText, examTypeText, doctorText, paymentText, reason, numberInsur, roomText, weightChildren, heightChildren, shiftText } = this.props.parameters;
        let fullname = OHModel.getFullName(profile);
        let sex = profile.sex ? OHModel.getNameSex(profile.sex) : "";
        let yearold = profile.birthday ? OHModel.getYearOld(profile.birthday) : "";
        let phone = (profile.phone && profile.phone != 'false') ? profile.phone : '';
        if (phone == '') {
            phone = (profile.phones && profile.phones.length > 0) ? profile.phones[0] : '';
        }
        let address = '';
        if (profile.location) {
            let loc = profile.location;
            address = loc.address ? (loc.address + " ") : "";
            address += (loc.ward && loc.ward.vi_name) ? (loc.ward.vi_name + " ") : "";
            address += (loc.district && loc.district.vi_name) ? (loc.district.vi_name + " ") : "";
            address += (loc.province && loc.province.vi_name) ? (loc.province.vi_name + " ") : "";
        } else {
            if (profile.address) {
                address += profile.address;
            }
            if (profile.textWard) {
                address += ' ' + profile.textWard;
            }
            if (profile.textDistrict) {
                address += ' ' + profile.textDistrict;
            }
            if (profile.textProvince) {
                address += ' ' + profile.textProvince;
            }
        }

        let originPrice = (this.state.paymentData && this.state.paymentData.price) ? OHModel.formatNumberToMoney(this.state.paymentData.price) + 'đ' : '0đ';
        let discountPrice = (this.state.paymentData && this.state.paymentData.discount) ? OHModel.formatNumberToMoney(this.state.paymentData.discount) + 'đ' : '0đ';
        let paymentPrice = (this.state.paymentData && this.state.paymentData.payment) ? OHModel.formatNumberToMoney(this.state.paymentData.payment) + 'đ' : '0đ';

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingBottom: 20 }}>
                        <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'THÔNG TIN BỆNH NHÂN'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-person" style={styles.icon} />
                            </View>
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16, fontWeight: 'bold' }} numberOfLines={1}>{fullname}</Text>
                        </View>
                        {
                            (sex.trim() != "") ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                                    </View>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{sex}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (yearold.trim() != "") ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-calendar" style={styles.icon} />
                                    </View>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{yearold}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-call" style={styles.icon} />
                            </View>
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{phone}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-pin" style={styles.icon} />
                            </View>
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }} numberOfLines={2} >{address}</Text>
                        </View>
                        <Text style={{ paddingVertical: 10, paddingHorizontal: 20, marginTop: 10, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'THÔNG TIN ĐẶT KHÁM'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_hospital.png')} />
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Bệnh viện'}</Text>
                                <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{hospital.name}</Text>
                            </View>
                        </View>
                        {
                            hospital.enable_room ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/homepage/ic_hopital.png')} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Phòng khám'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{roomText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (weightChildren && weightChildren != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-speedometer" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Cân nặng'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{weightChildren + ' kg'}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (heightChildren && heightChildren != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-man" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Chiều cao'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{heightChildren + ' cm'}</Text>
                                    </View>
                                </View>
                            ) : null
                        }

                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-calendar" style={styles.icon} />
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ngày khám'}</Text>
                                <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{appointDate}</Text>
                            </View>
                        </View>
                        {
                            (timeText && timeText != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-time" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Giờ khám'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{timeText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (shiftText && shiftText != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-time" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ca khám'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{shiftText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (this.hospital.key != 'nhi_dong') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-body" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Vị trí cần khám'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{examAreaText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (examTypeText && examTypeText != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-medkit" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Loại khám'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{examTypeText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (doctorText && doctorText != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_doctor.png')} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Bác sĩ'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{doctorText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (paymentText && paymentText != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-cash" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Các khoản thanh toán'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{paymentText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (reason && reason != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-thermometer" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Triệu chứng'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{reason}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (numberInsur && numberInsur != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-card" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ fontSize: 14, color: OHConfig.colorRefund }}>{'Bảo hiểm y tế'}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16, marginTop: 3 }}>{numberInsur}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                    </View>
                </ScrollView>
                {
                    (this.state.paymentData) ? (
                        <View style={{ flexDirection: 'column', paddingHorizontal: 20, backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                            <View style={{ flexDirection: 'column', paddingTop: 10 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{'Giá tiền:'}</Text>
                                    <Text style={{ color: OHConfig.textColor, textAlign: "right", fontSize: 16 }}>{originPrice}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', marginVertical: 5, alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{'Khuyến mãi:'}</Text>
                                    <Text style={{ color: OHConfig.textColor, textAlign: "right", fontSize: 16 }}>{discountPrice}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                    <Text style={{ color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{paymentPrice}</Text>
                                </View>
                            </View>
                            <Button block style={{ marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'ĐẶT KHÁM'}</Text>
                            </Button>
                        </View>
                    ) : null
                }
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
    }
});
