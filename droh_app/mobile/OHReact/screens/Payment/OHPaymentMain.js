/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    NativeModules,
    TouchableWithoutFeedback,
    Keyboard,
    TextInput
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import AsyncStorage from '@react-native-community/async-storage';
var ImagePicker = require('react-native-image-picker');

import Moment from 'moment';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHSelect = require('../../component/OHSelect');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

const ONEPAY = 'onepay';
const EPAY = 'epay';
const ALEPAY = 'alepay';

var OHPaymentMain = createReactClass({

    moneyList: [
        { id: 0, text: '30,000', value: 30000 },
        { id: 1, text: '50,000', value: 50000 },
        { id: 2, text: '100,000', value: 100000 },
        { id: 3, text: '200,000', value: 200000 },
        { id: 4, text: '500,000', value: 500000 },
        { id: 5, text: '1,000,000', value: 1000000 },
        { id: 6, text: '2,000,000', value: 2000000 },
        { id: 7, text: '5,000,000', value: 5000000 }
    ],

    cardList: [
        { id: 1, value: 1, text: 'Thẻ Viettel', code: "viettel" },
        { id: 2, value: 2, text: 'Thẻ Mobifone', code: "mobifone" },
        { id: 3, value: 3, text: 'Thẻ Vinaphone', code: "vinaphone" },
        { id: 4, value: 4, text: 'Thẻ Gate', code: "gate" },
        { id: 5, value: 5, text: 'Thẻ Vcoin', code: "vcoin" },
        { id: 6, value: 6, text: 'Thẻ Vietnamobile', code: "vnmobile" },
    ],

    bankList: [
        { id: 1, value: 99001, text: 'Agribank', code: "99001" },
        { id: 2, value: 99002, text: 'Saigonbank', code: "99002" },
        { id: 3, value: 99003, text: 'PG Bank', code: "99003" },
        { id: 4, value: 99004, text: 'GP Bank', code: "99004" },
        { id: 5, value: 99005, text: 'Sacombank', code: "99005" },
        { id: 6, value: 99006, text: 'Nam Á Bank', code: "99006" },
    ],

    getInitialState: function () {
        return {
            moneySource: 1,
            amountValue: 30000,
            cardSelected: 1,
            textPIN: "",
            textSeri: "",
            codeSelected: "viettel",
            disableConfirm: false,
            bankList: this.bankList,
            bankSelected: -1,

            idMoneySelected: 0,
            textValueMoney: '',
            atmSource: ONEPAY,
            creditSource: ONEPAY,
            dataOPcard: [],
            onePayCard: [],
            usedCard: null
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.NTK_THE_CAO, { note: FacebookAppEventKeys.NTK })
        tracker.trackScreenView('Nạp tài khoản - Thẻ cào');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            },
            {
                broadCastName: "reloadOnePayCard",
                broadCastFunc: this.reloadOnePayCard
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "onReceivedBroadCast": this.revcDataQRCode
            },
            {
                broadCastName: "reloadOnePayCard",
                onReceivedBroadCast: this.reloadOnePayCard
            }
        ]);

        setTimeout(() => {
            this.getOnePayCards();
        }, 800);
    },

    componentWillUnmount() {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            }
        ]);
    },

    revcDataQRCode: function (result) {
        var data = JSON.parse(result);
        var type = data.type;
        var code = data.code;
        var ref = data.ref;

        if (ref === "pin") {
            this.setState({
                textPINOH: code
            });
        } else {
            this.setState({
                textSeriOH: code
            });
        }
    },

    onChoiceMoneySource: function (value) {
        let dataOP = this.state.dataOPcard;
        let newData = [];
        if (value == 3 || value == 4) {
            for (let i = 0; i < dataOP.length; i++) {
                let item = dataOP[i];
                if ((value == 3) && (item.cardType == 'atm_card')) {             // atm
                    newData.push(item);
                } else if ((value == 4) && (item.cardType != 'atm_card')) {      // visa/master
                    newData.push(item);
                }
            }
        }

        this.setState({
            moneySource: value,
            amountValue: 30000,
            cardSelected: 1,
            textPIN: "",
            textSeri: "",
            textPINOH: "",
            textSeriOH: "",

            idMoneySelected: 0,
            textValueMoney: '',

            usedCard: null,
            onePayCard: newData,
            disableConfirm: false
        });
    },

    onSelectedCardType: function (value) {
        var code = "";
        for (var i in this.cardList) {
            if (this.cardList[i].value == value) {
                code = this.cardList[i].code;
                break;
            }
        }
        this.setState({
            cardSelected: value,
            codeSelected: code,
        });
    },

    onSelectedBankType: function (value) {
        this.setState({
            bankSelected: value
        });
    },

    onChangeTextPINOH: function (value) {
        this.setState({
            textPINOH: value,
        })
    },

    onChangeTextSeriOH: function (value) {
        this.setState({
            textSeriOH: value,
        })
    },

    validateOH: function () {
        if (this.state.textPINOH == null || this.state.textPINOH == "") {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn chưa nhập mã PIN");
            }
            return false;

        }
        if (this.state.textSeriOH == null || this.state.textSeriOH == "") {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn chưa nhập số seri");
            }
            return false;
        }
        return true;
    },

    onChangeTextPIN: function (value) {
        this.setState({
            textPIN: value,
        })
    },

    onChangeTextSeri: function (value) {
        this.setState({
            textSeri: value,
        })
    },

    validate1Pay: function () {
        if (this.state.codeSelected == null || this.state.codeSelected == "") {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn chưa chọn loại thẻ");
            }
            return false;
        }
        if (this.state.textPIN == null || this.state.textPIN == "") {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn chưa nhập mã PIN");
            }
            return false;

        }
        if (this.state.textSeri == null || this.state.textSeri == "") {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn chưa nhập số seri");
            }
            return false;
        }
        return true;
    },

    validateEpay: function () {
        // if (this.state.bankSelected == null || this.state.bankSelected == "" || this.state.bankSelected == -1) {
        //     if (this.ohView) {
        //         this.ohView.showAlertBarMessage("Bạn chưa chọn ngân hàng");
        //     }
        //     return false;
        // }
        if (this.state.amountValue < 30000) {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Số tiền nạp vào tài khoản phải từ 30,000đ");
            }
            return false;
        }
        return true;
    },

    validateOnePay: function () {
        if (this.state.amountValue < 30000) {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Số tiền nạp vào tài khoản phải từ 30,000đ");
            }
            return false;
        }
        return true;
    },

    validCredit: function () {
        if (this.state.amountValue < 30000) {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Số tiền nạp vào tài khoản phải từ 30,000đ");
            }
            return false;
        }
        return true;
    },

    onPressCashin: function () {
        if (this.state.moneySource == 1) {
            if (this.validateOH()) {
                this.setState({
                    disableConfirm: true
                });
                this.sendMsgToBackendOH();
            }
        } else if (this.state.moneySource == 2) {
            if (this.validate1Pay()) {
                this.setState({
                    disableConfirm: true
                });
                this.sendMsgToBackend1Pay();
            }
        } else if (this.state.moneySource == 3) {
            if (this.state.atmSource == EPAY) {
                if (this.validateEpay()) {
                    this.setState({
                        disableConfirm: true
                    });
                    this.sendMsgToBackendEpayATM();
                }
            } else if (this.state.atmSource == ONEPAY) {
                if (this.validateOnePay()) {
                    this.setState({
                        disableConfirm: true
                    });
                    this.sendMsgToBackendOnePay('atm');
                }
            }
        } else if (this.state.moneySource == 4) {
            if (this.state.creditSource == ALEPAY) {
                if (this.validCredit()) {
                    this.setState({
                        disableConfirm: true
                    });
                    this.sendMsgToBackendAlePayCredit();
                }
            } else if (this.state.creditSource == ONEPAY) {
                if (this.validCredit()) {
                    this.setState({
                        disableConfirm: true
                    });
                    this.sendMsgToBackendOnePay('visa');
                }
            }
        }
    },

    async sendMsgToBackendOH() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            var url = OHConfig.ohDomain + '/oh-card/cashIn';
            var _body = {
                "serial": this.state.textSeriOH,
                "pin": this.state.textPINOH,
                "user": result
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedOH);
        }
    },

    onDataReceivedOH: function (responseData) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true" && responseData.one_health_msg) {
            AppEventsLogger.logEvent(FacebookAppEventKeys.NTK_THE_ONEHEALTH_NTK_THANH_CONG, { note: FacebookAppEventKeys.NTK + ', ' + FacebookAppEventKeys.NTKTC })
            tracker.trackEvent('Nạp tài khoản - Thẻ OneHealth', 'Nạp tài khoản thành công');
            //-------------------------------------------------------------------------------
            OHReactToNative.broadcastData("updateBalance", "{}");
            this.setState({
                textPINOH: "",
                textSeriOH: "",
                disableConfirm: false
            });
            setTimeout(() => {
                if (this.ohView) {
                    this.ohView.showAlert(
                        "Thành công",
                        "Bạn đã nạp thành công " + ((responseData && responseData.one_health_msg && responseData.one_health_msg.credit) ? OHModel.formatNumberToMoney(responseData.one_health_msg.credit) + "đ" : "") + " vào tài khoản.",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.props.navigator.pop();
                            }
                        }
                    );
                }
            }, 200);
        } else {
            setTimeout(() => {
                this.popupFail(responseData);
            }, 200);
        }
    },

    async sendMsgToBackend1Pay() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/1pay';
            var _body = {
                "data": {
                    "serial": this.state.textSeri,
                    "pin": this.state.textPIN,
                    "type": this.state.codeSelected,
                    "user": {
                        "id": result
                    }
                }
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived1Pay);
        }
    },

    onDataReceived1Pay: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                AppEventsLogger.logEvent(FacebookAppEventKeys.NTK_THE_DIEN_THOAI_NTK_THANH_CONG, { note: FacebookAppEventKeys.NTK + ', ' + FacebookAppEventKeys.NTKTC })
                tracker.trackEvent('Nạp tài khoản - Thẻ điện thoại', 'Nạp tài khoản thành công');
                //-------------------------------------------------------------------------------
                this.setState({
                    disableConfirm: false
                });
                OHReactToNative.broadcastData("updateBalance", "{}");

                setTimeout(() => {
                    if (this.ohView) {
                        this.ohView.showAlert(
                            "Thành công",
                            "Bạn đã nạp thành công " + ((responseData && responseData.one_health_msg && responseData.one_health_msg.credit) ? OHModel.formatNumberToMoney(responseData.one_health_msg.credit) + "đ" : "") + " vào tài khoản.",
                            ["ĐỒNG Ý"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {
                                    this.props.navigator.pop();
                                }
                            }
                        );
                    }
                }, 200);
            }
        } else {
            setTimeout(() => {
                this.popupFail(responseData);
            }, 200);
        }
    },

    // get onepay card
    getOnePayCards: function () {
        return;

        // if (this.ohView) {
        //     this.ohView.showProgressBar();
        // }

        // let url = OHConfig.ohDomainApis + '/payment/onepay/cards';
        // let _body = {};
        // OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
        //     if (this.ohView) {
        //         this.ohView.hideProgressBar();
        //     }

        //     if (response.result == "true" && response.one_health_msg
        //         && response.one_health_msg.data && response.one_health_msg.data.length > 0) {
        //         let resData = response.one_health_msg.data;

        //         let source = this.state.moneySource;
        //         let newData = [];
        //         for (let i = 0; i < resData.length; i++) {
        //             let item = resData[i];
        //             if ((source == 3) && (item.cardType == 'atm_card')) {             // atm
        //                 newData.push(item);
        //             } else if ((source == 4) && (item.cardType != 'atm_card')) {      // visa/master
        //                 newData.push(item);
        //             }
        //         }

        //         this.setState({
        //             usedCard: null,
        //             dataOPcard: resData,
        //             onePayCard: newData
        //         });
        //     }
        // });
    },

    // epay atm
    sendMsgToBackendEpayATM: function () {
        var url = OHConfig.ohDomainApis + '/payment/epay';
        var _body = {
            "amount": this.state.amountValue
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedPayment);
    },

    // alepay credit
    sendMsgToBackendAlePayCredit: function () {
        var url = OHConfig.ohDomainApis + '/payment/alepay';
        var _body = {
            "amount": this.state.amountValue
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedPayment);
    },

    // onepay atm, credit
    sendMsgToBackendOnePay: function (type) {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        // var url = OHConfig.ohDomainApis + '/payment/onepay/pay';
        // if (this.state.usedCard) {
        //     url += '?verify_token=' + this.state.usedCard.verifyToken;
        // }

        let url = '';
        if (type == 'atm') {
            url = OHConfig.ohDomainApis + '/payment/onepay/atm/pay';
        } else {
            url = OHConfig.ohDomainApis + '/payment/onepay/visa/pay';
        }
        var _body = {
            "amount": this.state.amountValue
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedPayment);
    },

    // recieved payment
    onDataReceivedPayment: function (responseData) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true") {
            this.setState({
                disableConfirm: false
            });
            setTimeout(() => {
                this.onLoadPaymentWebView((responseData && responseData.one_health_msg) ? responseData.one_health_msg : "");
            }, 200);
        } else {
            setTimeout(() => {
                this.popupFail(responseData);
            }, 200);
        }
    },

    onLoadPaymentWebView: function (url) {
        let data = {
            url: url
        }
        OHContext.startActivity("OHPaymentWebViewRoot", data);
    },

    reloadOnePayCard: function(){
        this.getOnePayCards();
    },

    popupSucc: function () {
        if (this.ohView) {
            this.ohView.showAlert(
                "Thành công",
                "Bạn đã nạp thành công " + OHModel.formatNumberToMoney(this.state.amountValue) + "đ vào tài khoản.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.props.navigator.pop();
                    }
                }
            );
        }
        OHReactToNative.broadcastData("updateBalance", "{}");
    },

    popupFail: function (responseData) {
        this.setState({
            disableConfirm: false
        });

        let mess = 'Không thể kết nối đến hệ thống!';
        if (responseData.error) {
            if (responseData.error.description) {
                mess = responseData.error.description;
            } else if (responseData.error.message) {
                mess = responseData.error.message;
            }
        }
        if (this.ohView) {
            this.ohView.showAlert(
                "Thất bại",
                mess,
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );
        }
    },

    sendMsgToBackendBankList: function () {
        var url = OHConfig.ohDomainApis + '/payment/banks';
        var _body = {}
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedBankList)
    },

    onDataReceivedBankList: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                if (responseData.one_health_msg != null) {
                    var bankListTmp = [];
                    for (var i = 0; i < responseData.one_health_msg.length; i++) {
                        var bankItemTmp = {
                            id: i,
                            value: responseData.one_health_msg[i].id,
                            text: responseData.one_health_msg[i].name,
                            code: i
                        }
                        bankListTmp.push(bankItemTmp);
                    }
                    this.setState({
                        bankList: bankListTmp
                    });
                }
            }
        } else {

        }
    },

    onPressMoney: function (id) {
        if (id == -1) {   // input other money
            this.setState({
                idMoneySelected: id,
                amountValue: 0
            });
        } else {        // select money in list
            this.setState({
                idMoneySelected: id,
                amountValue: this.moneyList[id].value,
                textValueMoney: ""
            });
        }
    },

    onChangeMoney: function (text) {
        let textNumber = OHModel.formatMoneyToNumber(text);
        let textFormat = OHModel.formatNumberToMoney(textNumber);
        this.setState({
            textValueMoney: textFormat,
            amountValue: textNumber
        });
    },

    onPressQRCode: function (ref) {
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
                                }
                                else {
                                }
                            }
                        );
                    }
                }
            }
        });
    },

    openQRCode: function (ref) {
        let data = {
            decs: 'Vui lòng đặt QR Code thẻ cào trước ống kính',
            ref: ref
        };
        OHContext.startActivity("QRCodeRoot", data);
    },

    onPressATM: function (type) {
        this.setState({
            atmSource: type,
            usedCard: null
        });
    },

    onPressCredit: function (type) {
        this.setState({
            creditSource: type,
            usedCard: null
        });
    },

    onPressUsedCard: function (item) {
        this.setState({
            usedCard: item
        });
    },

    renderOnePayCards: function () {
        let listData = this.state.onePayCard;
        if (listData.length == 0) {
            return null;
        }
        let view = [];
        for (let i = 0; i < listData.length; i++) {
            let item = listData[i];
            let bankName = item.bankName;
            let logo = require('../../image/payment/logo_atm.png');
            if (item.cardType == 'visa_card') {
                bankName = 'Visa';
                logo = require('../../image/payment/logo_visa.png');
            } else if (item.cardType == 'master_card') {
                bankName = 'Mastercard';
                logo = require('../../image/payment/logo_master.png');
            } else if (item.cardType == 'japan_credit_card') {
                bankName = 'JCB';
                logo = require('../../image/payment/logo_jcb.png');
            } else if (item.cardType == 'american_eagle_card') {
                bankName = 'American Express';
                logo = require('../../image/payment/logo_amex.png');
            } else if (item.cardType == 'unionpay_credit_card') {
                bankName = 'UnionPay';
                logo = require('../../image/payment/logo_unionpay.png');
            }
            let cardNumber = item.cardNumber;
            view.push(
                <View style={{ flexDirection: 'column', marginHorizontal: 20, paddingVertical: 5, borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => this.onPressUsedCard(item)}>
                        <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={logo} />
                        <View style={{ flex: 1, flexDirection: 'column', marginLeft: 20 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{bankName}</Text>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{cardNumber}</Text>
                        </View>
                        {
                            (this.state.usedCard && this.state.usedCard.cardNumber == cardNumber) ? (
                                <Image style={{ width: 24, height: 24, tintColor: OHConfig.OHColor }} source={require('../../image/payment/ic_tick.png')} />
                            ) : null
                        }
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'THẺ BẠN ĐÃ DÙNG'}</Text>
                </View>
                <View style={{ flexDirection: 'column', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                    {view}
                </View>
            </View>
        );
    },

    renderListInfo: function () {
        return (
            <View>
                {
                    (this.state.moneySource == 1) ? (<View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'NHẬP THÔNG TIN THẺ ONEHEALTH'}</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                            <View style={{ backgroundColor: 'white', paddingBottom: 10, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
                                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2 - (40), marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: 0 }} isFocused={(this.state.lastname && this.state.lastname.length > 0)} floatingLabel>
                                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Mã PIN'}</Label>
                                    <Input style={{ color: 'black' }} maxLength={100} value={this.state.textPINOH} onChangeText={(t) => this.onChangeTextPINOH(t)} />
                                </Item>
                                <TouchableOpacity onPress={() => this.onPressQRCode('pin')}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../image/qrcode/icon_qrcode2.png')} />
                                </TouchableOpacity>
                            </View>
                            <View style={{ backgroundColor: 'white', paddingBottom: 10, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
                                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2 - (40), marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: 0 }} isFocused={(this.state.lastname && this.state.lastname.length > 0)} floatingLabel>
                                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Số seri'}</Label>
                                    <Input style={{ color: 'black' }} maxLength={100} value={this.state.textSeriOH} onChangeText={(t) => this.onChangeTextSeriOH(t)} />
                                </Item>
                                <TouchableOpacity onPress={() => this.onPressQRCode('seri')}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../image/qrcode/icon_qrcode2.png')} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>) : null
                }
                {
                    (this.state.moneySource == 2) ? (<View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{'NHẬP THÔNG TIN THẺ CÀO'}</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                            <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    <OHSelect text={'Loại thẻ'} list={this.cardList} valueSelected={this.state.cardSelected} navigator={this.props.navigator} onSelected={(v) => this.onSelectedCardType(v)} />
                                </View>
                            </View>
                            <View style={{ backgroundColor: 'white', paddingBottom: 10 }}>
                                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.lastname && this.state.lastname.length > 0)} floatingLabel>
                                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Mã PIN'}</Label>
                                    <Input style={{ color: 'black' }} maxLength={100} value={this.state.textPIN} onChangeText={(t) => this.onChangeTextPIN(t)} />
                                </Item>
                            </View>
                            <View style={{ backgroundColor: 'white', paddingBottom: 10 }}>
                                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.lastname && this.state.lastname.length > 0)} floatingLabel>
                                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Số seri'}</Label>
                                    <Input style={{ color: 'black' }} maxLength={100} value={this.state.textSeri} onChangeText={(t) => this.onChangeTextSeri(t)} />
                                </Item>
                            </View>
                        </View>
                    </View>) : null
                }
                {
                    (this.state.moneySource == 3) ? (
                        <View>
                            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'CỔNG THANH TOÁN'}</Text>
                            </View>
                            <View style={{ flexDirection: 'column', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 40, marginHorizontal: OHConfig.marginHorizontalApp, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}
                                    onPress={() => this.onPressATM(ONEPAY)}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../image/payment/logo_onepay.png')} />
                                    <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.textColor, fontSize: 14 }}>{'OnePAY'}</Text>
                                    {
                                        (this.state.atmSource == ONEPAY) ? (
                                            <Image style={{ width: 24, height: 24, tintColor: OHConfig.OHColor }} source={require('../../image/payment/ic_tick.png')} />
                                        ) : null
                                    }
                                </TouchableOpacity>
                                {/* <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 40, marginHorizontal: OHConfig.marginHorizontalApp }}
                                    onPress={() => this.onPressATM(EPAY)}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../image/payment/logo_epay.png')} />
                                    <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.textColor, fontSize: 14 }}>{'EPAY'}</Text>
                                    {
                                        (this.state.atmSource == EPAY) ? (
                                            <Image style={{ width: 24, height: 24, tintColor: OHConfig.OHColor }} source={require('../../image/payment/ic_tick.png')} />
                                        ) : null
                                    }
                                </TouchableOpacity> */}
                            </View>
                            {
                                (this.state.atmSource != ONEPAY && this.state.atmSource != EPAY) ? (
                                    <View style={{ flex: 1, flexDirection: 'column' }}>
                                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'NGÂN HÀNG'}</Text>
                                        </View>
                                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                                <OHSelect text={'Chọn ngân hàng'} list={this.state.bankList} valueSelected={this.state.bankSelected} navigator={this.props.navigator} onSelected={(v) => this.onSelectedBankType(v)} />
                                            </View>
                                        </View>
                                    </View>
                                ) : null
                            }
                            {
                                (this.state.atmSource == ONEPAY) ? (this.renderOnePayCards()) : null
                            }
                            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'CHỌN SỐ TIỀN'}</Text>
                            </View>
                            <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    {this.renderMoney()}
                                </View>
                                <View style={{ flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EBEBEB', borderRadius: 20, minHeight: 40, marginBottom: 10, marginHorizontal: 20 }}>
                                    <TextInput
                                        onFocus={() => this.onPressMoney(-1)}
                                        underlineColorAndroid="transparent"
                                        placeholder={"Nhập mệnh giá khác"}
                                        placeholderTextColor={"#bbb"}
                                        keyboardType={"numeric"}
                                        textAlign={'center'}
                                        maxLength={20}
                                        style={{ width: widthScreen - 40, alignItems: 'center', justifyContent: 'center', minHeight: 40, fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}
                                        onChangeText={(text) => this.onChangeMoney(text)}
                                        value={this.state.textValueMoney}
                                    />
                                </View>
                            </View>
                        </View>
                    ) : null
                }
                {
                    (this.state.moneySource == 4) ? (
                        <View>
                            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'CỔNG THANH TOÁN'}</Text>
                            </View>
                            <View style={{ flexDirection: 'column', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 40, marginHorizontal: OHConfig.marginHorizontalApp, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}
                                    onPress={() => this.onPressCredit(ONEPAY)}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../image/payment/logo_onepay.png')} />
                                    <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.textColor, fontSize: 14 }}>{'OnePAY'}</Text>
                                    {
                                        (this.state.creditSource == ONEPAY) ? (
                                            <Image style={{ width: 24, height: 24, tintColor: OHConfig.OHColor }} source={require('../../image/payment/ic_tick.png')} />
                                        ) : null
                                    }
                                </TouchableOpacity>
                                {/* <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 40, marginHorizontal: OHConfig.marginHorizontalApp }}
                                    onPress={() => this.onPressCredit(ALEPAY)}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../image/payment/logo_alepay.png')} />
                                    <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.textColor, fontSize: 14 }}>{'ALEPAY'}</Text>
                                    {
                                        (this.state.creditSource == ALEPAY) ? (
                                            <Image style={{ width: 24, height: 24, tintColor: OHConfig.OHColor }} source={require('../../image/payment/ic_tick.png')} />
                                        ) : null
                                    }
                                </TouchableOpacity> */}
                            </View>
                            {
                                (this.state.creditSource == ONEPAY) ? (this.renderOnePayCards()) : null
                            }
                            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{'CHỌN SỐ TIỀN'}</Text>
                            </View>
                            <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    {this.renderMoney()}
                                </View>
                                <View style={{ flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EBEBEB', borderRadius: 20, minHeight: 40, marginBottom: 10, marginHorizontal: 20 }}>
                                    <TextInput
                                        onFocus={() => this.onPressMoney(-1)}
                                        underlineColorAndroid="transparent"
                                        placeholder={"Nhập mệnh giá khác"}
                                        placeholderTextColor={"#bbb"}
                                        keyboardType={"numeric"}
                                        textAlign={'center'}
                                        maxLength={20}
                                        style={{ width: widthScreen - 40, alignItems: 'center', justifyContent: 'center', minHeight: 40, fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}
                                        onChangeText={(text) => this.onChangeMoney(text)}
                                        value={this.state.textValueMoney}
                                    />
                                </View>
                            </View>
                        </View>
                    ) : null
                }
                {/* {
                    (this.state.moneySource == 3) ? (
                        <View style={{ width: widthScreen, marginBottom: 20 }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{'Thẻ ATM, tài khoản mở tại ngân hàng Việt Nam'}</Text>
                            <View style={{ width: widthScreen, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Image style={{ width: widthScreen, height: 150, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'stretch' }} source={require('../../image/accountpage/bank_napas.png')} />
                            </View>
                        </View>
                    ) : null
                } */}
            </View>
        );
    },

    renderButtonItem(icon, text, choice, value) {
        return (
            <TouchableOpacity onPress={() => this.onChoiceMoneySource(value)} style={{ borderWidth: 1, borderRadius: 8, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: ((choice) ? "#B5F5C6" : "white"), width: ((widthScreen - (50)) / 3), paddingVertical: 5 }}>
                <Image style={{ width: 30, height: 30, marginBottom: 3, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', resizeMode: 'cover' }} source={icon} />
                <Text numberOfLines={1} style={{ color: OHConfig.OHColor, backgroundColor: 'transparent', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>{text}</Text>
            </TouchableOpacity>
        );
    },

    renderButton() {
        var view = [];
        switch (this.state.moneySource) {
            case 1:
                view.push(this.renderButtonItem(require('../../image/cashin/ic_ohcard.png'), "THẺ OH", true, 1));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_card.png'), "THẺ CÀO", false, 2));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_atm.png'), "THẺ ATM", false, 3));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ CREDIT", false, 4));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ QUỐC TẾ", false, 4));
                break;
            case 2:
                view.push(this.renderButtonItem(require('../../image/cashin/ic_ohcard.png'), "THẺ OH", false, 1));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_card.png'), "THẺ CÀO", true, 2));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_atm.png'), "THẺ ATM", false, 3));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ CREDIT", false, 4));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ QUỐC TẾ", false, 4));
                break;
            case 3:
                view.push(this.renderButtonItem(require('../../image/cashin/ic_ohcard.png'), "THẺ OH", false, 1));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_card.png'), "THẺ CÀO", false, 2));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_atm.png'), "THẺ ATM", true, 3));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ CREDIT", false, 4));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ QUỐC TẾ", false, 4));
                break;
            case 4:
                view.push(this.renderButtonItem(require('../../image/cashin/ic_ohcard.png'), "THẺ OH", false, 1));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_card.png'), "THẺ CÀO", false, 2));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_atm.png'), "THẺ ATM", false, 3));
                //view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ CREDIT", false, 4));
                view.push(this.renderButtonItem(require('../../image/cashin/ic_visa.png'), "THẺ QUỐC TẾ", true, 4));
                break;
            default:
        }
        return (<View style={{ width: widthScreen, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 10 }}>
            {view}
        </View>);
    },

    renderMoneyItem: function (item) {
        var colorBG = "#EBEBEB";
        var colorText = "#6B6B6B";
        if (this.state.idMoneySelected == item.id) {
            colorBG = OHConfig.OHColor;
            colorText = "white";
        } else {
            colorBG = "#EBEBEB";
            colorText = "#6B6B6B";
        }
        return (
            <TouchableOpacity onPress={() => this.onPressMoney(item.id)} style={{ flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 20, height: 40, marginBottom: 10, paddingHorizontal: 10, marginRight: 10 }}>
                <Text style={{ textAlign: 'center', fontSize: 16, color: colorText, fontWeight: 'bold' }}>{item.text}</Text>
            </TouchableOpacity>
        );
    },

    renderMoney: function () {
        var view = [];
        for (var i = 0; i < this.moneyList.length; i++) {
            view.push(this.renderMoneyItem(this.moneyList[i]));
        }
        return (
            <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap' }}>
                    {view}
                </View>
            </View>
        );
    },


    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView extraScrollHeight={(Platform.OS === "android") ? 0 : -100}>
                    {this.renderButton()}
                    {this.renderListInfo()}
                </KeyboardAwareScrollView>
                <View style={{ borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                    <Button block disabled={this.state.disableConfirm} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }} onPress={() => this.onPressCashin()}>
                        <Text style={{ color: 'white' }}>{'TIẾP TỤC'}</Text>
                    </Button>
                </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor,
    },
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHPaymentMain;
AppRegistry.registerComponent('OHPaymentMain', () => OHPaymentMain);
