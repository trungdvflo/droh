import React, { Component } from "react";
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    ListView,
    Keyboard,
    Platform,
    TextInput,
    Modal,
    Animated,
    Alert
} from "react-native";

import Icon from "react-native-vector-icons/Ionicons";
import { Item, Input, Button } from "native-base";
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";
import AsyncStorage from '@react-native-community/async-storage';

import OHTogglePanel from '../../component/OHTogglePanel';
import OHCollectPaymentUser from './OHCollectPaymentUser';
import OHCollectPaymentInHos from './OHCollectPaymentInHos';

var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHModel = require("../../controls/OHModel");
var OHReactToNative = require('../../native/OHReactToNative');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHCollectPayment extends Component {
    constructor(props) {
        super(props);

        this.lastTime = 0;
        this.drugSelected = null;
        this.hospital = props.parameters.hospital ? props.parameters.hospital : null;
        this.state = {
            tabSelected: 0,
            dataInHos: null,
            dataOutHos: null,
            dataDrug: null,
            textPC: '',
            errMessage: ''
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TH_MH_TIM_BENH_NHAN, { note: FacebookAppEventKeys.TH + ', ' + FacebookAppEventKeys.MH });
        tracker.trackScreenView("Thu hộ - Màn hình tìm bệnh nhân");
        //--------------------------------------------------------------------------
        this.overwriteNavBar();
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
            this.ohView.showProgressBar(null, false, false);
            this.sendMsgToBackendProfiles();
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

    overwriteNavBar() {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/home/ic_user.png");
            route.onRightButtonPress = this.onPressRightButton;

            navigator.replaceAtIndex(route, navigator.getCurrentRoutes() - 1);
        }
    }

    onPressRightButton = () => {
        this.props.navigator.push({
            title: "Danh sách hồ sơ",
            name: "OHCollectPaymentUser",
            component: OHCollectPaymentUser,
            passProps: {
                parameters: {
                    hospital: this.hospital,
                    callbackProfile: this.updateProfile
                }
            }
        });
    }

    updateProfile = (profile) => {
        let patCode = '';
        if (this.hospital && this.hospital.key == 'hong_duc') {
            patCode = (profile.his_profile && profile.his_profile.patient_code) ? profile.his_profile.patient_code : '';
        } else if (this.hospital && this.hospital.key == 'drkhoa') {
            patCode = (profile.drkhoa && profile.drkhoa.patient_code) ? profile.drkhoa.patient_code : '';
        } else if (this.hospital && this.hospital.key == 'ung_buou') {
            patCode = (profile.ung_buou && profile.ung_buou.patient_code) ? profile.ung_buou.patient_code : '';
        } else if (this.hospital && this.hospital.key == 'nhi_dong') {
            patCode = (profile.nhi_dong && profile.nhi_dong.patient_code) ? profile.nhi_dong.patient_code : '';
        }
        if (patCode != '') {
            this.setState({
                errMessage: '',
                textPC: patCode
            }, () => {
                this.ohView.showProgressBar(null, false, false);
                this.searchOutHos();
            });
        } else {
            this.setState({
                errMessage: 'Không tìm thấy mã bệnh nhân!',
                textPC: ''
            });
        }
    }

    revcDataQRCode = (result) => {
        let data = JSON.parse(result);
        let ref = data.ref;
        let code = data.code;

        let temp = code.split('|');     // "QRC|379619||SA001126|2019-05-14T03:39:57.386Z|"
        if (temp.length > 1) {
            code = temp[1];
        }

        this.setState({
            textPC: code
        }, () => {
            this.ohView.showProgressBar(null, false, false);
            this.searchOutHos();
        });
    }

    sendMsgToBackendProfiles = () => {
        var url = OHConfig.ohDomain + "/profiles";
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", (responseData) => {
            if (responseData.result == "true" && responseData.one_health_msg &&
                responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {

                let listUser = responseData.one_health_msg.list;
                let userMe = null;
                let patCode = '';
                for (let i = 0; i < listUser.length; i++) {
                    let temp = listUser[i];
                    if (temp.relationship == 'owner') {
                        userMe = temp;
                    }
                }
                if (userMe) {
                    if (this.hospital && this.hospital.key == 'hong_duc') {
                        patCode = (userMe.his_profile && userMe.his_profile.patient_code) ? userMe.his_profile.patient_code : '';
                    } else if (this.hospital && this.hospital.key == 'drkhoa') {
                        patCode = (userMe.drkhoa && userMe.drkhoa.patient_code) ? userMe.drkhoa.patient_code : '';
                    } else if (this.hospital && this.hospital.key == 'ung_buou') {
                        patCode = (userMe.ung_buou && userMe.ung_buou.patient_code) ? userMe.ung_buou.patient_code : '';
                    } else if (this.hospital && this.hospital.key == 'nhi_dong') {
                        patCode = (userMe.nhi_dong && userMe.nhi_dong.patient_code) ? userMe.nhi_dong.patient_code : '';
                    }
                    if (patCode != '') {
                        this.setState({
                            errMessage: '',
                            textPC: patCode
                        }, () => {
                            this.searchOutHos();
                        });
                    } else {
                        this.setState({
                            errMessage: 'Không tìm thấy mã bệnh nhân!',
                            textPC: ''
                        });
                        if (this.ohView) {
                            this.ohView.hideProgressBar();
                        }
                    }
                } else {
                    this.setState({
                        errMessage: 'Không tìm thấy mã bệnh nhân!',
                        textPC: ''
                    });
                    if (this.ohView) {
                        this.ohView.hideProgressBar();
                    }
                }
            } else {
                let message = 'Không tìm thấy hồ sơ!';
                if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                    message = responseData.error.message;
                }
                this.setState({
                    errMessage: message,
                    textPC: ''
                });
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            }
        });
    };

    sendMsgToBackendBalance = async () => {
        this.ohView.showProgressBar();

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
                Alert.alert('Thông Báo', message,
                    [
                        { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                    ], { cancelable: false }
                );
            }, 200);
        }
    }

    onPressQRCode = (ref) => {
        Keyboard.dismiss();

        OHReactToNative.checkCameraPermission((resultCamera) => {
            if (resultCamera) {
                this.openQRCode();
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
                                }
                                else {
                                }
                            }
                        );
                    }
                }
            }
        });
    }

    openQRCode = () => {
        let data = {
            decs: 'Vui lòng đặt QRcode/Barcode trước ống kính',
            ref: 'collect_payment'
        };
        OHContext.startActivity("QRCodeRoot", data);
    }

    // thu ho
    searchOutHos = () => {
        let url = OHConfig.ohDomain + '/his_api/collect_pay/patient_info/' + this.state.textPC + '?hospital_source=' + this.hospital.key;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg) {
                this.setState({
                    dataOutHos: response.one_health_msg,
                    errMessage: ''
                });
            } else {
                this.setState({
                    dataOutHos: null
                });
            }
            this.searchInHos();
        });
    }

    // tam ung
    searchInHos = () => {
        let url = OHConfig.ohDomain + '/his_api/collect_pay/treatment_info/' + this.state.textPC + '?hospital_source=' + this.hospital.key;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg) {
                this.setState({
                    dataInHos: response.one_health_msg,
                    errMessage: ''
                }, () => {
                    let outHos = (this.state.dataOutHos && this.state.dataOutHos.summary && this.state.dataOutHos.summary.length > 0) ? true : false;
                    let inHos = (this.state.dataInHos && this.state.dataInHos.treatment_list && this.state.dataInHos.treatment_list.length > 0) ? true : false;
                    if (outHos) {
                        this.setState({
                            tabSelected: 0
                        });
                    } else if (inHos) {
                        this.setState({
                            tabSelected: 1
                        });
                    } else {
                        this.setState({
                            tabSelected: 0
                        });
                    }
                });
            } else {
                this.setState({
                    dataInHos: null
                });
            }
            this.searchDrug();
        });
    }

    // quay thuoc
    searchDrug = () => {
        let url = OHConfig.ohDomain + '/his_api/collect_pay/pres_list/' + this.state.textPC + '?hospital_source=' + this.hospital.key;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true" && response.one_health_msg) {
                this.setState({
                    dataDrug: response.one_health_msg,
                    errMessage: ''
                }, () => {
                    let outHos = (this.state.dataOutHos && this.state.dataOutHos.summary && this.state.dataOutHos.summary.length > 0) ? true : false;
                    let inHos = (this.state.dataInHos && this.state.dataInHos.treatment_list && this.state.dataInHos.treatment_list.length > 0) ? true : false;
                    let drug = (this.state.dataDrug && this.state.dataDrug.pres_list && this.state.dataDrug.pres_list.length > 0) ? true : false;
                    let erorr = '';
                    if (!outHos && !inHos && !drug) {
                        erorr = 'Không tìm thấy thông tin điều trị!';
                    }
                    if (outHos) {
                        this.setState({
                            tabSelected: 0,
                            errMessage: erorr
                        });
                    } else if (inHos) {
                        this.setState({
                            tabSelected: 1,
                            errMessage: erorr
                        });
                    } else if (drug) {
                        this.setState({
                            tabSelected: 3,
                            errMessage: erorr
                        });
                    } else {
                        this.setState({
                            tabSelected: 0,
                            errMessage: erorr
                        });
                    }
                });
            } else {
                let outHos = (this.state.dataOutHos && this.state.dataOutHos.summary && this.state.dataOutHos.summary.length > 0) ? true : false;
                let inHos = (this.state.dataInHos && this.state.dataInHos.treatment_list && this.state.dataInHos.treatment_list.length > 0) ? true : false;
                let erorr = '';
                if (!outHos && !inHos) {
                    erorr = 'Không tìm thấy thông tin điều trị!';
                }
                this.setState({
                    dataDrug: null,
                    errMessage: erorr
                });
            }
        });
    }

    onPressTabView1 = () => {
        this.setState({
            tabSelected: 0
        });
    }

    onPressTabView2 = () => {
        this.setState({
            tabSelected: 1
        });
    }

    onPressTabView3 = () => {
        this.setState({
            tabSelected: 2
        });
    }

    onPressTabView4 = () => {
        this.setState({
            tabSelected: 3
        });
    }

    onChangeTextSearchPC = (text) => {
        this.setState({
            textPC: text
        });
    }

    onPressSearch = () => {
        Keyboard.dismiss();

        if (this.state.textPC && this.state.textPC != '') {
            this.ohView.showProgressBar(null, false, false);
            this.searchOutHos();
        } else {
            this.ohView.showAlertBarMessage("Vui lòng nhập mã bệnh nhân!");
        }
    }

    checkBalance = (credit) => {
        if (this.state.tabSelected == 0) {            // out hospital
            let item = this.state.dataOutHos.summary[0];
            if (credit < item.total_price) {
                this.onPressCashIn();
            } else {
                this.confirmChargeOutHos();
            }
        } else if (this.state.tabSelected == 3) {    // drug
            if (credit < this.drugSelected.total_price_rounded) {
                this.onPressCashIn();
            } else {
                this.confirmChargeDrug();
            }
        }
    }

    onPressCashIn = () => {
        setTimeout(() => {
            Alert.alert('Thông Báo', 'Tài khoản của bạn không đủ để thanh toán!',
                [
                    { text: 'HỦY', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                    {
                        text: 'NẠP TÀI KHOẢN', onPress: () => {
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
                    }
                ], { cancelable: false }
            );
        }, 200);
    }

    onPressChargeOutHos = () => {
        if (this.state.dataOutHos == null) {
            return;
        }
        //this.sendMsgToBackendBalance();
        this.confirmChargeOutHos();
    }

    confirmChargeOutHos = () => {
        setTimeout(() => {
            Alert.alert('Xác Nhận', 'Bạn có chắc chắn muốn thanh toán?',
                [
                    { text: 'HỦY', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                    {
                        text: 'ĐỒNG Ý', onPress: () => {
                            // check double
                            let d = new Date();
                            if (d.getTime() - this.lastTime < 2000) {
                                return;
                            }
                            this.lastTime = d.getTime();
                            // end check double

                            this.postChargeOutHos();
                        }
                    }
                ], { cancelable: false }
            );
        }, 200);
    }

    postChargeOutHos = () => {
        this.ohView.showProgressBar();

        var url = OHConfig.ohDomain + '/his_api/collect_pay/patient_info/payment_service' + '?hospital_source=' + this.hospital.key;
        var body = {
            "hospital_source": this.hospital.key,
            "patient_code": this.state.dataOutHos.patient_info.patient_code,
            "ticket_id": this.state.dataOutHos.summary[0].ticket_id
        };
        OHModel.sendMsgToBackend(url, body, 'POST', this.receivedChargeOutHos);
    }

    receivedChargeOutHos = (response) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (response && response.result == 'true') {
            this.searchOutHos();
            setTimeout(() => {
                let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
                Alert.alert('Thông Báo', 'Thanh toán thành công!',
                    [
                        { text: 'ĐÓNG', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                        {
                            text: 'XEM HÓA ĐƠN', onPress: () => {
                                this.props.navigator.push({
                                    title: "Chi tiết giao dịch",
                                    name: 'OHAccountPayHisDetails',
                                    component: require('../Main/Account/OHAccountPayHisDetails'),
                                    passProps: {
                                        parameters: {
                                            id: invoiceId
                                        }
                                    }
                                });
                            }
                        }
                    ], { cancelable: false }
                );
            }, 200);

            let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
            var dataCollectPaymentDetail = {
                type: "CollectPayment",
                data: {
                    id: invoiceId,
                }
            };

            var date = new Date().getTime();

            AsyncStorage.setItem("SHORTCUT_HOME_TIME", date.toString());
            AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "true");
            AsyncStorage.setItem("SHORTCUT_HOME_DATA", JSON.stringify(dataCollectPaymentDetail));

            OHReactToNative.broadcastData("reloadOverwriteNavBar", JSON.stringify(dataCollectPaymentDetail));

        } else if (response && response.error) {
            if (response.error.code == 'A005') {
                this.onPressCashIn();
            } else {
                let message = 'Không kết nối được với hệ thống!';
                if (response.error.message) {
                    message = response.error.message;
                }
                setTimeout(() => {
                    Alert.alert('Thông Báo', message,
                        [
                            { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                        ], { cancelable: false }
                    );
                }, 200);
            }
        }
    }

    onPressShowChargeInHos = (item) => {
        let title = 'Tạm ứng nội trú';
        if (this.state.tabSelected == 2) {
            title = 'Thanh toán xuất viện';
        }
        this.props.navigator.push({
            title: title,
            name: "OHCollectPaymentInHos",
            component: OHCollectPaymentInHos,
            passProps: {
                parameters: {
                    hospital: this.hospital,
                    dataInHos: this.state.dataInHos,
                    dataItem: item,
                    dataType: this.state.tabSelected        // 1: in hospital, 2: leave hospital
                }
            }
        });
    }

    onPressChargeDrug = (item) => {
        this.drugSelected = item;
        //this.sendMsgToBackendBalance();
        this.confirmChargeDrug();
    }

    confirmChargeDrug = () => {
        setTimeout(() => {
            Alert.alert('Xác Nhận', 'Bạn có chắc chắn muốn thanh toán?',
                [
                    { text: 'HỦY', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                    {
                        text: 'ĐỒNG Ý', onPress: () => {
                            // check double
                            let d = new Date();
                            if (d.getTime() - this.lastTime < 2000) {
                                return;
                            }
                            this.lastTime = d.getTime();
                            // end check double

                            this.postChargeDrug();
                        }
                    }
                ], { cancelable: false }
            );
        }, 200);
    }

    postChargeDrug = () => {
        this.ohView.showProgressBar();

        let patInfo = this.state.dataDrug.patient_info;
        let drugList = (this.drugSelected.detail && this.drugSelected.detail.prescription_item) ? this.drugSelected.detail.prescription_item : [];
        let presData = this.drugSelected;


        let url = OHConfig.ohDomain + '/his_api/collect_pay/pay_for_prescription' + '?hospital_source=' + this.hospital.key;
        let body = {
            "hospital_source": this.hospital.key,
            "patient_info": patInfo,
            "pres_data": presData,
            "drug_list": drugList
        };
        OHModel.sendMsgToBackend(url, body, 'POST', this.receivedChargeDrug);
    }

    receivedChargeDrug = (response) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (response && response.result == 'true') {
            this.searchOutHos();
            setTimeout(() => {
                let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
                Alert.alert('Thông Báo', 'Thanh toán thành công!',
                    [
                        { text: 'ĐÓNG', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                        {
                            text: 'XEM HÓA ĐƠN', onPress: () => {
                                this.props.navigator.push({
                                    title: "Chi tiết giao dịch",
                                    name: 'OHAccountPayHisDetails',
                                    component: require('../Main/Account/OHAccountPayHisDetails'),
                                    passProps: {
                                        parameters: {
                                            id: invoiceId
                                        }
                                    }
                                });
                            }
                        }
                    ], { cancelable: false }
                );
            }, 200);

            let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
            var dataCollectPaymentDetail = {
                type: "CollectPayment",
                data: {
                    id: invoiceId
                }
            };
            var date = new Date().getTime();
            AsyncStorage.setItem("SHORTCUT_HOME_TIME", date.toString());
            AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "true");
            AsyncStorage.setItem("SHORTCUT_HOME_DATA", JSON.stringify(dataCollectPaymentDetail));
            OHReactToNative.broadcastData("reloadOverwriteNavBar", JSON.stringify(dataCollectPaymentDetail));

        } else if (response && response.error) {
            if (response.error.code == 'A005') {
                this.onPressCashIn();
            } else {
                let message = 'Không kết nối được với hệ thống!';
                if (response.error.message) {
                    message = response.error.message;
                }
                setTimeout(() => {
                    Alert.alert('Thông Báo', message,
                        [
                            { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                        ], { cancelable: false }
                    );
                }, 200);
            }
        }
    }

    renderTabView = () => {
        let outHos = (this.state.dataOutHos && this.state.dataOutHos.summary && this.state.dataOutHos.summary.length > 0) ? true : false;
        let inHos = (this.state.dataInHos && this.state.dataInHos.treatment_list && this.state.dataInHos.treatment_list.length > 0) ? true : false;
        let drug = (this.state.dataDrug && this.state.dataDrug.pres_list && this.state.dataDrug.pres_list.length > 0) ? true : false;

        let count = 0;
        count = outHos ? (count + 1) : count;
        count = inHos ? (count + 1) : count;
        count = drug ? (count + 1) : count;
        // if (count < 2 && inHos == false) {
        //     return null;
        // }
        if (count < 2) {
            return null;
        }

        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 55, flexDirection: 'row' }}>
                    {
                        outHos ? (
                            <TouchableOpacity style={{ flex: 1, height: 55, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.borderColor, borderBottomWidth: 3 }}
                                onPress={() => this.onPressTabView1()}>
                                <Icon name="md-home" style={{ fontSize: 22, color: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.secondTextColor }} />
                                <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'NGOẠI TRÚ'}</Text>
                            </TouchableOpacity>
                        ) : null
                    }
                    {
                        inHos ? (
                            <TouchableOpacity style={{ flex: 1, height: 55, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.borderColor, borderBottomWidth: 3 }}
                                onPress={() => this.onPressTabView2()}>
                                <Image style={{ width: 18, height: 18, tintColor: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_hospital.png')} />
                                <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'NỘI TRÚ'}</Text>
                            </TouchableOpacity>
                        ) : null
                    }
                    {/* {
                        inHos ? (
                            <TouchableOpacity style={{ flex: 1, height: 55, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: (this.state.tabSelected == 2) ? OHConfig.OHColor : OHConfig.borderColor, borderBottomWidth: 3 }}
                                onPress={() => this.onPressTabView3()}>
                                <Image style={{ width: 18, height: 18, tintColor: (this.state.tabSelected == 2) ? OHConfig.OHColor : OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_hospital.png')} />
                                <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 2) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'XUẤT VIỆN'}</Text>
                            </TouchableOpacity>
                        ) : null
                    } */}
                    {
                        drug ? (
                            <TouchableOpacity style={{ flex: 1, height: 55, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: (this.state.tabSelected == 3) ? OHConfig.OHColor : OHConfig.borderColor, borderBottomWidth: 3 }}
                                onPress={() => this.onPressTabView4()}>
                                <Image style={{ width: 18, height: 18, tintColor: (this.state.tabSelected == 3) ? OHConfig.OHColor : OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_pharmacy.png')} />
                                <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 3) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'TOA THUỐC'}</Text>
                            </TouchableOpacity>
                        ) : null
                    }
                </View>
            </View>
        );
    }

    renderPatientInfo = () => {
        let item = null;
        if (this.state.tabSelected == 0) {
            item = this.state.dataOutHos;
        } else if (this.state.tabSelected == 1) {
            item = this.state.dataInHos;
        } else if (this.state.tabSelected == 2) {
            item = this.state.dataInHos;
        } else if (this.state.tabSelected == 3) {
            item = this.state.dataDrug;
        }
        if (item == null) {
            return null;
        }

        let patientInfo = item.patient_info ? item.patient_info : null;
        // patient Info
        let code = (patientInfo && patientInfo.patient_code) ? patientInfo.patient_code : '';
        let name = (patientInfo && patientInfo.name) ? patientInfo.name : '';
        let sex = (patientInfo && patientInfo.gender) ? patientInfo.gender : 'male';
        let phone = (patientInfo && patientInfo.phone_number) ? OHModel.hidePhone(patientInfo.phone_number) : '';
        let address = (patientInfo && patientInfo.full_address) ? patientInfo.full_address : '';
        let strBD = (patientInfo && patientInfo.date_of_birth) ? patientInfo.date_of_birth : '';
        let newBD = '';
        if (strBD && strBD.length == 10) {
            let arrTemp = strBD.split('-');
            if (arrTemp.length == 3) {              // hong_duc : 1955-05-22
                if (arrTemp[2] == '00') {
                    newBD = '01';
                } else {
                    newBD = arrTemp[2];
                }
                if (arrTemp[1] == '00') {
                    newBD += '/01';
                } else {
                    newBD += '/' + arrTemp[1];
                }
                newBD += '/' + arrTemp[0];
            } else {                                // nhi_dong : 28/06/2018
                newBD = strBD;
            }
        }

        return (
            <View style={{ flexDirection: 'column', borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <OHTogglePanel title='THÔNG TIN BỆNH NHÂN' expanded={true}>
                    <View style={{ flexDirection: 'column', paddingVertical: 10, minHeight: 200 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <Icon name="md-barcode" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }}>{code}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }} numberOfLines={1}>{name}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <Icon name={sex == 'male' ? "md-male" : "md-female"} style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex == 'male' ? 'Nam' : 'Nữ'}</Text>
                        </View>
                        {
                            (newBD.trim() != "") ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                                    <Icon name="md-calendar" style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{newBD}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (phone != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                                    <Icon name="md-call" style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <Icon name="md-pin" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={2} >{address}</Text>
                        </View>
                        <View style={{ height: 20 }}></View>
                    </View>
                </OHTogglePanel>
            </View>
        );
    }

    renderOutHos = () => {
        let item = this.state.dataOutHos;
        if (item == null) {
            return null;
        }

        let summary = item.summary ? item.summary : [];

        // summary
        let ticketView = [];
        if (summary.length > 0) {
            let temp1 = summary[0];
            let ticketID = (temp1.ticket_id) ? temp1.ticket_id : '';
            let totalPrice = (temp1.total_price) ? OHModel.formatNumberToMoney(temp1.total_price) + 'đ' : '0đ';

            let group = (temp1.group_detail) ? temp1.group_detail : null;
            let ticketItemView = [];

            if (group.length > 0) {
                ticketItemView.push(
                    <View style={{ flexDirection: 'row', marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                        <Text style={{ flex: 1, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Nội dung'}</Text>
                        <Text style={{ width: 20, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'SL'}</Text>
                        <Text style={{ width: 80, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'right' }}>{'Đơn giá'}</Text>
                        <Text style={{ width: 80, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'right' }}>{'Thành tiền'}</Text>
                    </View>
                );
            }
            for (let i = 0; i < group.length; i++) {
                let temp2 = group[i];
                let items = temp2.items ? temp2.items : [];
                ticketItemView.push(
                    <View style={{ flexDirection: 'row', marginHorizontal: 10, marginTop: 10 }}>
                        <Text style={{ flex: 1, fontSize: 14, fontWeight: 'bold', color: OHConfig.textColor }}>{temp2.name ? temp2.name : ''}</Text>
                        <Text style={{ width: 80, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor, textAlign: 'right' }}>{temp2.total_amount ? OHModel.formatNumberToMoney(temp2.total_amount) + 'đ' : '0đ'}</Text>
                    </View>
                );
                for (let j = 0; j < items.length; j++) {
                    let temp3 = items[j];
                    ticketItemView.push(
                        <View style={{ flexDirection: 'column', marginHorizontal: 10, marginTop: 10 }}>
                            <View style={{ flexDirection: 'row' }}>
                                <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }} numberOfLines={2}>{temp3.vi_name ? ((j + 1) + '. ' + temp3.vi_name) : ''}</Text>
                                <Text style={{ width: 20, fontSize: 12, color: OHConfig.textColor, textAlign: 'center' }}>{temp3.quantity ? temp3.quantity : ''}</Text>
                                <Text style={{ width: 80, fontSize: 12, color: OHConfig.textColor, textAlign: 'right' }}>{temp3.normal_price ? OHModel.formatNumberToMoney(temp3.normal_price) + 'đ' : '0đ'}</Text>
                                <Text style={{ width: 80, fontSize: 12, color: OHConfig.textColor, textAlign: 'right' }}>{temp3.total_price ? OHModel.formatNumberToMoney(temp3.total_price) + 'đ' : '0đ'}</Text>
                            </View>
                            {
                                (temp3.doctor_name) ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={{ flex: 1, textAlign: 'right', fontSize: 12, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                                        <Text style={{ marginLeft: 5, fontSize: 12, color: OHConfig.textColor }}>{temp3.doctor_name}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                    );
                }
                ticketItemView.push(
                    <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                );
            }
            ticketView.push(
                <View style={{ flexDirection: 'column', marginHorizontal: 5, borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                    <View style={{ height: 10 }}></View>
                    {ticketItemView}
                    <View style={{ height: 20 }}></View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 10 }}>
                        <Text style={{ flex: 1, textAlign: 'right', fontSize: 14, fontWeight: 'bold', color: OHConfig.textColor }}>{'Tổng cộng:'}</Text>
                        <Text style={{ marginLeft: 10, fontSize: 14, fontWeight: 'bold', color: OHConfig.colorCancel }}>{totalPrice}</Text>
                    </View>
                    <View style={{ height: 10 }}></View>
                </View>
            );
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                {
                    (ticketView.length > 0) ? (
                        <View style={{ flexDirection: 'column' }}>
                            <Text style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>
                                {'DANH SÁCH GÓI KHÁM NGOẠI TRÚ'}
                            </Text>
                            <View style={{ flexDirection: 'column', backgroundColor: 'white' }}>
                                <View style={{ height: 10 }}></View>
                                {ticketView}
                                <View style={{ height: 10 }}></View>
                            </View>
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderInHos = () => {
        let item = this.state.dataInHos;
        if (item == null) {
            return null;
        }

        let textButton = 'TẠM ỨNG';
        if (this.state.tabSelected == 2) {
            textButton = 'THANH TOÁN';      // 1: in hospital, 2: leave hospital
        }

        let treatment = item.treatment_list ? item.treatment_list : [];

        // treatment
        let treatmentView = [];
        for (let i = 0; i < treatment.length; i++) {
            let temp = treatment[i];
            let checkin = temp.check_in_date ? OHModel.convertTime(new Date(temp.check_in_date).getTime()) : '';
            let description = temp.introduction_text ? temp.introduction_text : '';

            treatmentView.push(
                <View style={{ flexDirection: 'column', paddingHorizontal: 20, backgroundColor: 'white', borderColor: OHConfig.backgroundColor, borderBottomWidth: 20 }}>
                    <View style={{ height: 10 }}></View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Ngày vào:'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{checkin}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Ghi chú:'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{description}</Text>
                    </View>
                    <View style={{ height: 10 }}></View>
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                        <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', height: 40, minWidth: 140, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}
                            onPress={() => this.onPressShowChargeInHos(temp)}>
                            <Text style={{ fontSize: 16, color: 'white' }}>{textButton}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ height: 20 }}></View>
                </View>
            );
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                {
                    (treatmentView.length > 0) ? (
                        <View style={{ flexDirection: 'column', backgroundColor: OHConfig.backgroundColor }}>
                            <Text style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor }}>
                                {'DANH SÁCH ĐỢT NHẬP VIỆN'}
                            </Text>
                            {treatmentView}
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderDrug = () => {
        let item = this.state.dataDrug;
        if (item == null) {
            return null;
        }

        let presList = item.pres_list ? item.pres_list : [];

        // pres
        let presView = [];
        for (let i = 0; i < presList.length; i++) {
            let temp = presList[i];
            let dateCreate = temp.input_date ? OHModel.convertTime(new Date(temp.input_date).getTime()) : '';
            let diagnosis = temp.diagnosis ? temp.diagnosis : '';
            let note = temp.note ? temp.note : '';
            let re_examine = temp.re_examine ? temp.re_examine : '';
            let doctor = temp.doctor_name ? temp.doctor_name : '';
            let totalPrice = temp.total_price_rounded ? OHModel.formatNumberToMoney(temp.total_price_rounded) + 'đ' : '0đ';

            let detail = temp.detail ? temp.detail : null;
            let icd10PrimaryText = (detail && detail.primary_icd10 && detail.primary_icd10.vi_name) ? detail.primary_icd10.vi_name : '';
            let icd10PrimaryCode = (detail && detail.primary_icd10 && detail.primary_icd10.code) ? detail.primary_icd10.code : '';

            let icd10 = (detail && detail.icd10 && detail.icd10) ? detail.icd10 : [];
            let icd10View = [];
            for (let j = 0; j < icd10.length; j++) {
                let temp2 = icd10[j];
                if (temp2.code != '' && temp2.code != icd10PrimaryCode) {
                    icd10View.push(
                        <Text style={{ fontSize: 12, color: OHConfig.textColor }}>{temp2.vi_name ? temp2.vi_name : ''}</Text>
                    );
                }
            }

            let drugList = (detail && detail.prescription_item) ? detail.prescription_item : [];
            let drugView = [];
            for (let j = 0; j < drugList.length; j++) {
                let temp3 = drugList[j];
                let name1 = temp3.proprietary_name ? temp3.proprietary_name : '';
                let name2 = temp3.original_names ? temp3.original_names : '';
                let name = name1 + ' (' + name2 + ')';

                let quantityNum = temp3.quantity_num ? temp3.quantity_num : '';
                let unit = temp3.enum_unit_import_sell_value ? temp3.enum_unit_import_sell_value : '';
                let quantity = quantityNum + ' ' + unit;
                let price = temp3.price ? OHModel.formatNumberToMoney(Math.round(temp3.price)) + 'đ/' + unit : '';

                drugView.push(
                    <View style={{ flexDirection: 'column', marginHorizontal: 5, marginTop: 10 }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Text style={{ minWidth: 20, fontSize: 12, color: OHConfig.textColor }}>{(j + 1) + ')'}</Text>
                            <View style={{ flex: 1, flexDirection: 'row', paddingBottom: 2, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                                <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{name}</Text>
                                <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{quantity}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', marginLeft: 20, marginTop: 2 }}>
                            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
                                <Text style={{ marginRight: 5, color: OHConfig.textColor, fontSize: 12 }}>
                                    {temp3.usage_title_value ? temp3.usage_title_value : ''}
                                </Text>
                                {
                                    (temp3.morning) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Sáng: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.morning + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                {
                                    (temp3.noon) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Trưa: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.noon + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                {
                                    (temp3.afternoon) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Chiều: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.afternoon + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                {
                                    (temp3.evening) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Tối: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.evening + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                    {(temp3.time ? ('(' + temp3.time) : '(') + ' ngày)'}
                                </Text>
                            </View>
                            <Text style={{ color: OHConfig.colorCancel, fontSize: 12 }}>
                                {price}
                            </Text>
                        </View>
                        <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.colorConfirm, fontSize: 12 }}>
                            {temp3.note ? temp3.note : ''}
                        </Text>
                    </View>
                );
            }

            presView.push(
                <View style={{ flexDirection: 'column', paddingHorizontal: 10, backgroundColor: 'white', borderColor: OHConfig.backgroundColor, borderBottomWidth: 20 }}>
                    <View style={{ height: 10 }}></View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Ngày tạo:'}</Text>
                        <Text style={{ fontSize: 12, color: OHConfig.textColor }}>{dateCreate}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD chính:'}</Text>
                        <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }}>{icd10PrimaryText}</Text>
                    </View>
                    {
                        (icd10View.length > 0) ? (
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                                <View style={{ flex: 1, flexDirection: 'column' }}>
                                    {icd10View}
                                </View>
                            </View>
                        ) : null
                    }
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Chẩn đoán:'}</Text>
                        <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{diagnosis}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Dặn dò:'}</Text>
                        <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.colorConfirm }}>{note}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Tái khám:'}</Text>
                        <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.colorCancel }}>{re_examine}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                        <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{doctor}</Text>
                    </View>
                    {/* {
                        (drugView.length > 0) ? (
                            <View style={{ flexDirection: 'column', marginTop: 10, paddingBottom: 10, borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                                {drugView}
                            </View>
                        ) : null
                    } */}
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Thành tiền:'}</Text>
                        <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.colorCancel }}>{totalPrice}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 20, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.colorWait, textAlign: 'center' }}>{'Hệ thống sẽ hiển thị toa thuốc ngay sau khi bạn thực hiện thanh toán qua Ứng dụng DR.OH'}</Text>
                    </View>

                    <View style={{ height: 30 }}></View>
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                        <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', height: 40, minWidth: 140, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}
                            onPress={() => this.onPressChargeDrug(temp)}>
                            <Text style={{ fontSize: 16, color: 'white' }}>{'THANH TOÁN'}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ height: 30 }}></View>
                </View>
            );
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                {
                    (presView.length > 0) ? (
                        <View style={{ flexDirection: 'column', backgroundColor: OHConfig.backgroundColor }}>
                            <Text style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor }}>
                                {'DANH SÁCH TOA THUỐC'}
                            </Text>
                            <View style={{ backgroundColor: 'white' }}>
                                <Text style={{ fontSize: 16, color: OHConfig.colorRefund, marginHorizontal: 20, marginVertical: 10 }}>
                                    {'Bạn có tổng cộng ' + presList.length + ' toa thuốc.'}
                                </Text>
                            </View>
                            <View style={{ height: 10 }}></View>
                            {presView}
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderEmpty = () => {
        if (this.state.errMessage == '') {
            return null;
        }

        return (
            <ScrollView style={{ flex: 1, width: widthScreen, minHeight: heightScreen, flexDirection: 'column' }}>
                <OHNullScreen text={this.state.errMessage} />
            </ScrollView>
        );
    }

    render() {
        let viewData = null;
        if (this.state.tabSelected == 0) {
            viewData = this.renderOutHos();
        } else if (this.state.tabSelected == 1) {
            viewData = this.renderInHos();
        } else if (this.state.tabSelected == 2) {
            viewData = this.renderInHos();
        } else if (this.state.tabSelected == 3) {
            viewData = this.renderDrug();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 20, backgroundColor: "white", borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                    <TextInput
                        style={{ flex: 1, height: 40, paddingHorizontal: 10, borderColor: OHConfig.borderColor, borderWidth: 1, color: 'black' }}
                        underlineColorAndroid={'transparent'}
                        maxLength={100}
                        placeholder={'Nhập mã bệnh nhân'}
                        onChangeText={(t) => this.onChangeTextSearchPC(t)}
                        value={this.state.textPC}
                    />
                    <TouchableOpacity onPress={() => this.onPressQRCode()}>
                        <Image style={{ width: 45, height: 45, marginLeft: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/qrcode/icon_qrcode2.png')} />
                    </TouchableOpacity>
                    <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', marginLeft: 10, height: 40, minWidth: 60, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}
                        onPress={() => this.onPressSearch()}>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'TÌM'}</Text>
                    </TouchableOpacity>
                </View>
                {
                    this.renderTabView()
                }
                <ScrollView style={{ width: widthScreen }}>
                    {this.renderPatientInfo()}
                    {viewData}
                </ScrollView>
                {this.renderEmpty()}
                {
                    (this.state.tabSelected == 0 && this.state.dataOutHos
                        && this.state.dataOutHos.summary && this.state.dataOutHos.summary.length > 0) ? (
                            <View style={{ padding: 20, backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                                <Button block style={{ backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressChargeOutHos()}>
                                    <Text style={{ fontSize: 16, color: 'white' }}>{'THANH TOÁN'}</Text>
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
        backgroundColor: OHConfig.backgroundColor,
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    }
});
