import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    RefreshControl,
    Modal,
    TouchableHighlight
} from 'react-native';

import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import DeviceBrightness from 'react-native-device-brightness';
import OHLoading from '../../component/OHLoading';
import OHApptHospitalGuide from './OHApptHospitalGuide';
import OHBarcode from '../../component/OHBarcode';
import OHQRcode from '../../component/QRcode/QRCode';
import OHTogglePanel from '../../component/OHTogglePanel';
import { autoRemoveReminder } from '../Main/Reminder/functions';

var moment = require('moment');
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalHistoryDetail extends Component {

    constructor(props) {
        super(props);

        this.lightLevel = 1;
        this.modalCode = '';
        this.state = {
            isLoading: true,
            data: null,
            isShowModalCode: false,
            codeData: false             // false: barcode - true: qrcode
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Đặt khám tại bệnh viện - Chi tiết đặt khám');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DKBV_CHI_TIET_DAT_KHAM, { note: FacebookAppEventKeys.DKBV })
        //-----------------------------------------------------------------------
    }

    componentDidMount() {
        setTimeout(() => {
            this.getData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);

        DeviceBrightness.getBrightnessLevel().then((luminous) => {
            // Get current brightness level : 0 ~ 1
            this.lightLevel = luminous;
            this.setLightLevel();
        });
    }

    componentWillUnmount() {
        DeviceBrightness.setBrightnessLevel(this.lightLevel);
        if (this.props.parameters && this.props.parameters.callbackApptHospital) {
            this.props.parameters.callbackApptHospital();
        }
    }

    setLightLevel = () => {
        DeviceBrightness.setBrightnessLevel(1);
    }

    getData = () => {
        if(this.props.parameters.item != null && this.props.parameters.item._id) {
            var url = OHConfig.ohDomain + '/other_hos/schedule_appointments/' + this.props.parameters.item._id;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedData);
        }
    }

    onDataReceivedData = (responseData) => {
        if (responseData.result == "true" && responseData.one_health_msg) {
            let resData = responseData.one_health_msg;

            let hospital_key = (resData.source && resData.source.key) ? (resData.source.key) : '';
            this.setState({
                isLoading: false,
                data: resData,
                codeData: ((hospital_key == 'hong_duc' || hospital_key == 'drkhoa') ? true : false)
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    onPressCancel = (msgCancel) => {
        if(this.ohView !== null){
            this.ohView.showAlertView(
            "Thông báo",
            msgCancel,
            ["ĐỒNG Ý", "THOÁT"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendCancel();
                }
            },
            false,
            null,
            true
        );
        }
    }

    sendCancel = () => {
        this.ohView.showProgressBar();

        let url = OHConfig.ohDomain + '/other_hos/schedule_appointments/' + this.props.parameters.item._id + '/cancel-status/';
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedCancel);
    }

    onDataReceivedCancel = (responseData) => {
        this.ohView.hideProgressBar();

        if (responseData.result == "true") {
            if (this.props.parameters && this.props.parameters.callbackHistoryList) {
                this.props.parameters.callbackHistoryList();
            }
            autoRemoveReminder(this.props.parameters.item._id);
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Bạn đã hủy đặt khám thành công!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.getData();
                        }
                    },
                    false,
                    null,
                    true
                );
                }
            }, 500);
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
            }, 500);
        }
    }

    onPressGuide = () => {
        let hosURL = (this.state.data.source && this.state.data.source.guide) ? (this.state.data.source.guide) : '';
        this.props.navigator.push({
            title: 'Đặt khám tại bệnh viện',
            name: 'OHApptHospitalGuide',
            component: OHApptHospitalGuide,
            passProps: {
                parameters: {
                    url: hosURL
                }
            }
        });
    }

    onPressOpenModalCode = () => {
        this.setState({
            isShowModalCode: true
        });
    }

    onPressChangeCodeData = () => {
        this.setState({
            codeData: !this.state.codeData
        });
    }

    renderModalCode = (isHongDuc) => {
        let codeee = null;
        if (isHongDuc == false) {
            codeee = this.modalCode;
        }
        return (
            <Modal
                animationType="fade"
                transparent={true}
                visible={this.state.isShowModalCode}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <TouchableHighlight style={{ flex: 1 }} underlayColor={'transparent'} activeOpacity={0} onPress={() => { this.setState({ isShowModalCode: false }); }}>
                        <View style={{ flex: 1, marginVertical: 40, marginHorizontal: 20, borderRadius: 10, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}>
                            <TouchableOpacity style={{ position: 'absolute', top: 20, right: 20 }} onPress={() => { this.setState({ isShowModalCode: false }); }}>
                                <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../image/socialnetwork/ic_close_red.png")} />
                            </TouchableOpacity>
                            {
                                (this.state.codeData) ? (
                                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                                        <OHQRcode size={200} text={codeee} value={this.modalCode} backgroundColor='#f9f9f9' color='#333' backgroundColor='#f9f9f9' />
                                    </View>
                                ) : (
                                        <View style={{ flex: 1, flexDirection: 'row', transform: [{ rotate: '90deg' }], justifyContent: 'center', alignItems: 'center' }}>
                                            <OHBarcode height={150} text={this.modalCode} value={this.modalCode} format="CODE128" background='#f9f9f9' />
                                        </View>
                                    )
                            }
                        </View>
                    </TouchableHighlight>
                </View>
            </Modal>
        );
    }

    renderPatientInfo = (itemData) => {
        let fullname = (itemData.name) ? itemData.name : '';
        let sex = (itemData.sex && itemData.sex == 'female') ? "Nữ" : "Nam";
        let yearold = itemData.profile_birthday ? OHModel.getYearOld(itemData.profile_birthday) : "";
        let phone = (itemData.phone && itemData.phone != 'false') ? itemData.phone : '';
        if (phone == '') {
            phone = (itemData.phones && itemData.phones.length > 0) ? itemData.phones[0] : '';
        }
        let address = '';
        if (itemData.location) {
            let loc = itemData.location;
            address = loc.address ? (loc.address + " ") : "";
            address += (loc.ward && loc.ward.vi_name) ? (loc.ward.vi_name + " ") : "";
            address += (loc.district && loc.district.vi_name) ? (loc.district.vi_name + " ") : "";
            address += (loc.province && loc.province.vi_name) ? (loc.province.vi_name + " ") : "";
        }

        return (
            <View style={{ flexDirection: 'column' }} >
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="md-person" style={styles.icon} />
                    </View>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{fullname}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="md-calendar" style={styles.icon} />
                    </View>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{yearold}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                    </View>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{sex}</Text>
                </View>
                {
                    (phone != '') ? (
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-call" style={styles.icon} />
                            </View>
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{phone}</Text>
                        </View>
                    ) : null
                }
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 20 }}>
                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="md-pin" style={styles.icon} />
                    </View>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }} numberOfLines={2} >{address}</Text>
                </View>
            </View>
        );
    }

    renderMain = () => {
        let itemData = this.state.data;

        let code = (itemData.code) ? itemData.code : '';
        let appointDate = moment(new Date(itemData.appoint_date)).format("DD/MM/YYYY");
        let hospital_key = (itemData.source && itemData.source.key) ? (itemData.source.key) : '';
        let hospital = (itemData.source && itemData.source.name) ? (itemData.source.name) : '';
        let numberInsur = (itemData.num_insurance) ? itemData.num_insurance : '';
        let patientCode = itemData.patient_code ? itemData.patient_code : '';
        let allowCancel = (itemData.source && itemData.source.allow_cancel) ? true : false;
        let msgCancel = (itemData.source && itemData.source.msg_cancel) ? itemData.source.msg_cancel : '';
        let note = (itemData.source && itemData.source.note) ? itemData.source.note : '';
        let reason = (itemData.reason) ? itemData.reason : '';
        let created_time = (itemData.created_time) ? (itemData.created_time) : '';
        let room = (itemData.room) ? itemData.room : null;
        let room_num = (itemData.room_num) ? itemData.room_num : null;
        let weight = (itemData.weight) ? itemData.weight : null;
        let height = (itemData.height) ? itemData.height : null;
        let clinic = (itemData.clinic) ? itemData.clinic : '';
        let numberOrder = (itemData.num_order) ? itemData.num_order : '';
        let suggestTime = (itemData.suggest_time) ? moment(new Date(itemData.suggest_time)).format("HH:mm") : '';
        let doctor = (itemData.doctor && itemData.doctor.name) ? itemData.doctor.name : '';
        let examType = (itemData.exam_type && itemData.exam_type.name) ? itemData.exam_type.name : '';
        let examArea = (itemData.exam_area && itemData.exam_area.name) ? itemData.exam_area.name : '';
        let shiftText = (itemData.shift && itemData.shift.name) ? itemData.shift.name : '';

        let status = "";
        let colorStatus = OHConfig.colorCreate;    // lime
        if (itemData && itemData.status) {
            if (itemData.status == "draft") {
                status = "Chờ đăng ký";
                colorStatus = OHConfig.colorCreate;    // lime
            } else if (itemData.status == "paid") {
                status = "Đã thanh toán";
                colorStatus = OHConfig.colorConfirm;    // Green
            } else if (itemData.status == "registed") {
                status = "Đã đăng ký";
                colorStatus = OHConfig.colorWait;    // Blue Sky
            } else if (itemData.status == "done") {
                status = "Đã hoàn thành";
                colorStatus = OHConfig.colorFinish;    // Blue
            } else if (itemData.status == "fail") {
                status = "Đăng ký thất bại";
                colorStatus = OHConfig.colorCancel;    // red
            } else if (itemData.status == "cancel") {
                status = "Đã hủy";
                colorStatus = OHConfig.colorCancel;    // red
            } else if (itemData.status == "expire") {
                status = "Đã hết hạn";
                colorStatus = OHConfig.colorExpire;    // pink red
            } else if (itemData.status == "refund") {
                status = "Đã hoàn tiền";
                colorStatus = OHConfig.colorRefund;    // orange
            }
        }

        let isHongDuc = false;
        if (hospital_key == 'hong_duc' || hospital_key == 'drkhoa') {
            // QRC|Ma_BN||Ma_SV|create_date|
            this.modalCode = 'QRC' + '|' + patientCode + '||' + code + '|' + created_time + '|';
            isHongDuc = true;
        } else {
            this.modalCode = patientCode;
        }

        return (
            <View style={{ flex: 1 }} >
                <ScrollView style={{ width: widthScreen }}>
                    <View style={{ flexDirection: 'column', borderBottomWidth: 1, borderColor: OHConfig.borderColor }} >
                        <OHTogglePanel title='THÔNG TIN BỆNH NHÂN'>
                            {this.renderPatientInfo(itemData)}
                        </OHTogglePanel>
                    </View>
                    <View style={{ flexDirection: 'column' }} >
                        <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'THÔNG TIN ĐẶT KHÁM'}</Text>
                        {
                            (patientCode != '') ? (
                                <View>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                        <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                            <Icon name="md-person" style={styles.icon} />
                                        </View>
                                        <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: (isHongDuc ? OHConfig.borderColor : 'white') }}>
                                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Mã bệnh nhân"}</Text>
                                            <Text style={{ flex: 1, color: OHConfig.colorWait, fontSize: 16 }}>{patientCode}</Text>
                                        </View>
                                        {
                                            (isHongDuc == false) ? (
                                                <TouchableOpacity style={{ backgroundColor: OHConfig.OHColor, borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5 }}
                                                    onPress={() => this.onPressChangeCodeData()}>
                                                    <Text style={{ fontSize: 14, color: 'white' }}>{this.state.codeData ? 'MÃ VẠCH' : 'MÃ QR'}</Text>
                                                </TouchableOpacity>
                                            ) : null
                                        }
                                    </View>
                                    {
                                        (isHongDuc == false) ? (
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10 }}>
                                                <View style={{ width: 18, height: 18, marginRight: 12 }}></View>
                                                {
                                                    (this.state.codeData) ? (
                                                        <TouchableOpacity style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 5, backgroundColor: '#f9f9f9', borderBottomWidth: 1, borderColor: OHConfig.borderColor }}
                                                            onPress={() => this.onPressOpenModalCode()}>
                                                            <OHQRcode size={80} text={this.modalCode} value={this.modalCode} saveToCameraRoll={true} color='#333' backgroundColor='#f9f9f9' />
                                                        </TouchableOpacity>
                                                    ) : (
                                                            <TouchableOpacity style={{ flex: 1, paddingVertical: 5, backgroundColor: '#f9f9f9', borderBottomWidth: 1, borderColor: OHConfig.borderColor }}
                                                                onPress={() => this.onPressOpenModalCode()}>
                                                                <OHBarcode width={1} height={80} text={this.modalCode} value={this.modalCode} saveToCameraRoll={true} format="CODE128" background='#f9f9f9' />
                                                            </TouchableOpacity>
                                                        )
                                                }
                                            </View>
                                        ) : null
                                    }
                                </View>
                            ) : null
                        }
                        {
                            (clinic != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-home" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Phòng"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorConfirm, fontSize: 16 }}>{clinic}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (numberOrder != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-bookmark" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Số thứ tự dự kiến"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorConfirm, fontSize: 16 }}>{numberOrder}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-barcode" style={styles.icon} />
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: ((isHongDuc == false) ? OHConfig.borderColor : 'white') }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Mã đặt khám"}</Text>
                                <Text style={{ flex: 1, color: 'red', fontSize: 16 }}>{code}</Text>
                            </View>
                            {
                                // (isHongDuc) ? (
                                //     <TouchableOpacity style={{ backgroundColor: OHConfig.OHColor, borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5 }}
                                //         onPress={() => this.onPressChangeCodeData()}>
                                //         <Text style={{ fontSize: 14, color: 'white' }}>{this.state.codeData ? 'MÃ VẠCH' : 'MÃ QR'}</Text>
                                //     </TouchableOpacity>
                                // ) : null
                            }
                        </View>
                        {
                            (isHongDuc) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10 }}>
                                    <View style={{ width: 40, height: 18 }}></View>
                                    {
                                        (this.state.codeData) ? (
                                            <TouchableOpacity style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 5, backgroundColor: '#f9f9f9', borderBottomWidth: 1, borderColor: OHConfig.borderColor }}
                                                onPress={() => this.onPressOpenModalCode()}>
                                                <OHQRcode size={80} value={this.modalCode} saveToCameraRoll={true} color='#333' backgroundColor='#f9f9f9' />
                                            </TouchableOpacity>
                                        ) : (
                                                <TouchableOpacity style={{ flex: 1, paddingVertical: 5, backgroundColor: '#f9f9f9', borderBottomWidth: 1, borderColor: OHConfig.borderColor }}
                                                    onPress={() => this.onPressOpenModalCode()}>
                                                    <OHBarcode width={1} height={80} text={this.modalCode} value={this.modalCode} saveToCameraRoll={true} format="CODE128" background='#f9f9f9' />
                                                </TouchableOpacity>
                                            )
                                    }
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-calendar" style={styles.icon} />
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Ngày khám"}</Text>
                                <Text style={{ flex: 1, color: OHConfig.colorCreate, fontSize: 16 }}>{appointDate}</Text>
                            </View>
                        </View>
                        {
                            (shiftText != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-time" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Ca khám"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorCreate, fontSize: 16 }}>{shiftText}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (suggestTime != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-time" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Giờ khám"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorCreate, fontSize: 16 }}>{suggestTime}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-analytics" style={styles.icon} />
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Trạng thái"}</Text>
                                <Text style={{ flex: 1, color: colorStatus, fontSize: 16 }}>{status}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_hospital.png')} />
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Bệnh viện"}</Text>
                                <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{hospital}</Text>
                            </View>
                        </View>
                        {
                            room !== null && room_num !== null ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/homepage/ic_hopital.png')} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Phòng khám"}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{"Phòng " + room_num}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            weight !== null ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-speedometer" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Cân nặng"}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{weight + " kg"}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            height !== null ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-man" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Chiều cao"}</Text>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>{height + " cm"}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (examArea != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-body" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Vị trí cần khám"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{examArea}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (examType != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-medkit" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Loại khám"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{examType}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (doctor != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Image style={{ width: 18, height: 18, tintColor: OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_doctor.png')} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Bác sĩ"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{doctor}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (numberInsur != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-card" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Bảo hiểm y tế"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorRefund, fontSize: 16 }}>{numberInsur}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (reason != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-thermometer" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Triệu chứng"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorRefund, fontSize: 16 }}>{reason}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (note != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <Icon name="md-clipboard" style={styles.icon} />
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Ghi chú"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorRefund, fontSize: 16 }}>{note}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 30 }}></View>
                    </View>
                </ScrollView>
                {
                    (itemData.status == "registed" && allowCancel) ? (
                        <View style={{ flexDirection: 'column', backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                            <Button block style={{ marginHorizontal: 20, marginTop: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressGuide()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'HƯỚNG DẪN ĐẾN BỆNH VIỆN KHÁM'}</Text>
                            </Button>
                            <Button block style={{ marginHorizontal: 20, marginBottom: 20, marginTop: 10, backgroundColor: OHConfig.colorCancel }} onPress={() => this.onPressCancel(msgCancel)}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'HỦY ĐẶT KHÁM'}</Text>
                            </Button>
                        </View>
                    ) : (itemData.status == "registed") ? (
                        <View style={{ flexDirection: 'column', backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                            <Button block style={{ margin: 20, marginTop: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressGuide()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'HƯỚNG DẪN ĐẾN BỆNH VIỆN KHÁM'}</Text>
                            </Button>
                        </View>
                    ) : null
                }
                {this.renderModalCode(isHongDuc)}
            </View >
        );
    }

    refresh = () => {
        this.getData();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    render() {
        let view = null;
        if (this.state.data) {
            view = this.renderMain();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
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
