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
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHStepsDelivery = require('../../../component/OHStepsDelivery');
var OHView = require('../../../component/OHView');
var OHSelect = require('../../../component/OHSelect');
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
var OHButtonConfirm = require('../../../component/OHButtonConfirm');
var OHContext = require('../../../controls/OHContext');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHServicesConfirm = createReactClass({

    getInitialState: function () {
        this.typeLixiScreen = '';
        return {
            reasonText: "",
            disableConfirm: false,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.CTDV_XAC_NHAN_DANG_KY,{note:FacebookAppEventKeys.CTDV}) 
        tracker.trackScreenView('Chi tiết dịch vụ - Xác nhận đăng ký');
        if (this.props.parameters) {
            if (this.props.parameters.typeLixiScreen) {
                this.typeLixiScreen = this.props.parameters.typeLixiScreen;
            }
        }
    },

    componentDidMount: function () {

    },

    async sendMsgToBackendConfirm() {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/order';
            var _body = {
                "user": result,
                "service": (this.props.parameters.item && this.props.parameters.item._id) ? this.props.parameters.item._id : "",
                "payment_type": this.props.parameters.payment,
                "profile": this.props.parameters.profileId
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedConfirm);
        }
    },

    onDataReceivedConfirm: function (responseData) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        AppEventsLogger.logEvent(FacebookAppEventKeys.DICH_VU_DKDV_THANH_CONG,{note:FacebookAppEventKeys.DKDV})
        tracker.trackEvent('Dịch vụ', 'Đăng ký dịch vụ thành công');
        //------------------------------------------------------------------------
        var listWard = [];
        if (responseData.result == "true") {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thành công",
                "Bạn đã xác nhận thành công dịch vụ.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.props.navigator.popToTop();
                    }
                },
                false,
                null,
                true
            );}
        } else {
            this.setState({
                disableConfirm: false
            });
            var button = [];
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.code && responseData.error.code === "A005") {
                button.push("NẠP TIỀN");
                message = responseData.error.description;
                this.needCashIn = true;
            } else {
                this.needCashIn = false;
                if (responseData.error && responseData.error.message) {
                    message = responseData.error.message;
                }
            }
            button.push("ĐÓNG");
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    message,
                    button,
                    (selectedIndex) => {
                        if (selectedIndex == 0 && this.needCashIn) {
                            this.onPressCashIn();
                        }
                    },
                    false,
                    null,
                    true
                );}
            }, 500);
        }
    },

    onPressCashIn: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../../Payment/OHPaymentMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPressNext: function () {
        let { parameters } = this.props;
        let services_reg = parameters && parameters.servicesReg ? parameters.servicesReg : [];
        console.log("onPressNext___", services_reg);
        if (this.state.disableConfirm == false) {
            this.setState({
                disableConfirm: true
            }, () => {
                if (parameters && parameters.lixiScreen) {
                    let _body = {
                        "service": (parameters.item && parameters.item._id) ? parameters.item._id : "",
                        "payment_type": parameters.payment,
                        "profile": parameters.profileId,
                        "services_reg": JSON.stringify(services_reg),
                        "totalPrice": parameters.item.price,
                    };
                    parameters.getConfirmServiceData(_body);
                    this.props.navigator.popToTop();
                } else {
                    this.sendMsgToBackendConfirm();
                }
            });
        }
    },

    renderServiceInfo: function () {
        var item = this.props.parameters.item;
        var img = (item && item.service_img && item.service_img.url) ? item.service_img.url : "";
        var title = (item && item.title) ? item.title : ""
        var price = (item && item.price) ? item.price : 0
        var provider = (item && item.provider && item.provider.name) ? item.provider.name : ""
        return (
            <View style={{ width: widthScreen, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Image style={{ width: widthScreen / 3, height: (widthScreen / 3) * 2 / 3, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', resizeMode: 'cover' }} source={{ uri: img }} />
                <View style={{ flex: 1, minHeight: (widthScreen / 3) * 2 / 3, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <Text style={{ color: OHConfig.textColor, fontWeight: 'bold', fontSize: 14 }} numberOfLines={3}>{title}</Text>
                    <Text style={{ color: OHConfig.OHColor, fontSize: 14 }}>{OHModel.formatNumberToMoney(price) + "đ"}</Text>
                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={1}>{provider}</Text>
                </View>
            </View>
        );
    },

    onPressUserService: function (historyId) {
        if (this.typeLixiScreen === 'OHLixiHistoryRecv') {
            this.sendMsgToBackendUseService(historyId);
        }
    },

    sendMsgToBackendUseService: function (historyId) {
        let _id = historyId || '';
        var url = OHConfig.ohDomain + '/lucky-money/service/use/' + _id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedUseService)
    },

    onDataReceivedUseService: function (responseData) {
        let { error = '' } = responseData;
        error = error.replace('Error:', '');
        if (responseData) {
            if (responseData.result === "true") {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    "Sử dụng dịch vụ thành công",
                    ["OK"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.props.navigator.popToTop();
                        }
                    }
                );}
            } else {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    error,
                    ["OK"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.props.navigator.popToTop();
                        }
                    }
                );}
            }
        }
    },

    render() {
        const { parameters } = this.props;
        var address = this.props.parameters.address + ", " + this.props.parameters.textWard + ", " + this.props.parameters.textDistrict + ", " + this.props.parameters.textProvince;
        var delivery = OHConfig.delivery[0].text;
        var payment = (this.props.parameters.payment) ? OHConfig.paymentServices[this.props.parameters.payment - 1].text : "";
        var name = OHModel.getFullName_2(this.props.parameters.firstname, this.props.parameters.lastname);

        let originPrice = "";
        let discountPrice = "";
        let totalPrice = "";
        totalPrice = OHModel.formatNumberToMoney(this.props.parameters.item.price) + "đ";
        const detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        const historyId = detailLuckyMoney && detailLuckyMoney._id;

        let dataDetail = this.props.parameters.item;
        let lixiScreen = parameters && parameters.lixiScreen ? true : false;
        if (lixiScreen) {
            payment = "Thanh toán trả trước";
        }
        if (this.props.parameters.payment == 1) { // cash
            if (dataDetail && dataDetail.invoicePostPaid && dataDetail.invoicePostPaid.promotion) {
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.totalCredit) + "đ";
            }
        } else { // credit
            if (dataDetail && dataDetail.invoice && dataDetail.invoice.promotion) {
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoice.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoice.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoice.totalCredit) + "đ";
            }
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {this.renderServiceInfo()}
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        {
                            lixiScreen ? null : (
                                <View>
                                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN ĐĂNG KÝ</Text>
                                    </View>
                                    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                            <Icon name="md-person" style={styles.icon} />
                                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{name}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                                            <Icon name="md-call" style={styles.icon} />
                                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{this.props.parameters.phonenumber}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10 }}>
                                            <Icon name="md-pin" style={styles.icon} />
                                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{address}</Text>
                                        </View>
                                    </View>
                                </View>
                            )
                        }
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>HÌNH THỨC THANH TOÁN</Text>
                        </View>
                        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                            <Icon name="md-cash" style={styles.icon} />
                            <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{payment}</Text>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                {
                    (discountPrice != "") ? (
                        <View style={{ flexDirection: 'column', borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 7 }}>
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14 }}>{'Giá tiền:'}</Text>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor, textAlign: "right", fontSize: 16 }}>{originPrice}</Text>
                            </View>
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, fontSize: 14 }}>{'Khuyến mãi:'}</Text>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, textAlign: "right", fontSize: 16 }}>{discountPrice}</Text>
                            </View>
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
                            </View>
                        </View>
                    ) : (
                            <View style={{ width: widthScreen, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
                            </View>
                        )
                }
                {
                    (this.typeLixiScreen !== 'OHLixiHistoryRecv' && this.typeLixiScreen !== 'OHLixiHistorySend') ? (
                        <OHButtonConfirm disabled={this.state.disableConfirm} textColor={'white'} text={'XÁC NHẬN'} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }} onPress={() => this.onPressNext()} />
                    ) : (
                            <OHButtonConfirm disabled={this.typeLixiScreen === 'OHLixiHistoryRecv' ? this.state.disableConfirm : false} textColor={'white'} text={this.typeLixiScreen === 'OHLixiHistoryRecv' ? 'SỬ DỤNG DỊCH VỤ' : 'ĐÃ TẶNG'} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }}
                                onPress={() => this.onPressUserService(historyId)}
                            />
                        )
                }
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor,
    },
});

module.exports = OHServicesConfirm;
AppRegistry.registerComponent('OHServicesConfirm', () => OHServicesConfirm);
