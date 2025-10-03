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

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHStepsDelivery = require('../../component/OHStepsDelivery');
var OHView = require('../../component/OHView');
var OHSelect = require('../../component/OHSelect');
var TexboxKeyValue = require('../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../component/Item/TextBoxKeyValueItem');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalConfirm = createReactClass({

    getInitialState: function () {
        return {
            reasonText: "",
            disableConfirm: false,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.GIAO_HANG_DANG_KY)
        tracker.trackScreenView('Giao hàng - Đăng ký');
    },

    componentDidMount: function () {

    },

    async sendMsgToBackendConfirm() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/prescriptions/change-status';
            var status = (this.props.parameters.payment == 1) ? 4 : 3;
            var _body = {
                "confrim_info": {
                    "patient": {
                        "id": result
                    },
                    "prescription": {
                        "id": this.props.parameters.prescriptionId
                    },
                    "status": status
                },
                "delivery_info": {
                    "create_user": {
                        "id": result
                    },
                    "first_name": this.props.parameters.firstname,
                    "last_name": this.props.parameters.lastname,
                    "mobile": this.props.parameters.phonenumber,
                    "address": this.props.parameters.address,
                    "province": {
                        "id": this.props.parameters.province
                    },
                    "district": {
                        "id": this.props.parameters.district
                    },
                    "ward": {
                        "id": this.props.parameters.ward
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedConfirm);
        }
    },

    onDataReceivedConfirm: function (responseData) {
        var listWard = [];
        if (responseData.result == "true") {
            AppEventsLogger.logEvent(FacebookAppEventKeys.DON_HANG_DA_XAC_NHAN_DON_HANG,{note: FacebookAppEventKeys.XN})
            tracker.trackEvent('Đơn hàng', 'Đã xác nhận đơn hàng');
            //--------------------------------------------------------------------------

            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thành công",
                "Bạn đã xác nhận thành công đơn hàng.",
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
                disableConfirm: false,
            });
            var button = [];
            if (responseData.error && "A005" === responseData.error.code) {
                button.push("Nạp tiền");
                this.needCashIn = true;
            } else {
                this.needCashIn = false;
            }
            button.push("HỦY");
            setTimeout(
                () => {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thất bại",
                        responseData.error.description,
                        button,
                        (selectedIndex) => {
                            if (selectedIndex == 0 && this.needCashIn) {
                                this.onPressCashIn();
                            }
                        }
                    );}
                }, 500
            );
        }
    },

    onPressCashIn: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../Payment/OHPaymentMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPressNext: function () {
        this.setState({
            disableConfirm: true,
        });
        this.sendMsgToBackendConfirm();
    },

    render() {

        var address = this.props.parameters.address + ", " + this.props.parameters.textWard + ", " + this.props.parameters.textDistrict + ", " + this.props.parameters.textProvince;
        var delivery = OHConfig.delivery[0].text;
        var payment = OHConfig.payment[this.props.parameters.payment - 1].text;
        var name = OHModel.getFullName_2(this.props.parameters.firstname, this.props.parameters.lastname);

        var originPrice = "";
        var discountPrice = "";
        var totalPrice = "";
        let dataDetail = this.props.parameters.dataDetail;
        totalPrice = OHModel.formatNumberToMoney(dataDetail.total_credit) + "đ";

        if (this.props.parameters.payment == 1) { // cash
            if (dataDetail.invoicePostPaid && dataDetail.invoicePostPaid.promotion) {
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.totalCredit) + "đ";
            }
        } else { // credit
            if (dataDetail.invoice && dataDetail.invoice.promotion) {
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoice.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoice.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoice.totalCredit) + "đ";
            }
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{ paddingVertical: 10, backgroundColor: 'white', borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <OHStepsDelivery length={3} icon={OHConfig.iconDelivery} text={OHConfig.textDelivery} value={2} />
                </View>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>ĐỊA CHỈ NGƯỜI NHẬN</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: 'black', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{name}</Text>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{this.props.parameters.phonenumber}</Text>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{address}</Text>
                        </View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>HÌNH THỨC GIAO HÀNG</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{delivery}</Text>
                        </View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>HÌNH THỨC THANH TOÁN</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{payment}</Text>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                {
                    (discountPrice != "") ? (
                        <View style={{ flexDirection: 'column', borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10 }}>
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginLeft: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14 }}>{'Giá tiền:'}</Text>
                                <Text style={{ marginRight: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontWeight: 'bold', textAlign: "right", fontSize: 14 }}>{originPrice}</Text>
                            </View>
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginLeft: OHConfig.marginHorizontalApp, marginVertical: 5, color: OHConfig.textColor, fontSize: 14 }}>{'Khuyến mãi:'}</Text>
                                <Text style={{ marginRight: OHConfig.marginHorizontalApp, marginVertical: 5, color: OHConfig.textColor, fontWeight: 'bold', textAlign: "right", fontSize: 14 }}>{discountPrice}</Text>
                            </View>
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginLeft: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                <Text style={{ marginRight: OHConfig.marginHorizontalApp, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
                            </View>
                        </View>
                    ) : (
                            <View style={{ width: widthScreen, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginLeft: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                <Text style={{ marginRight: OHConfig.marginHorizontalApp, marginVertical: 10, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
                            </View>
                        )
                }
                <Text style={{ marginRight: OHConfig.marginHorizontalApp, marginBottom: 10, color: OHConfig.textColor, textAlign: "right", fontSize: 14 }}>{'Phí giao hàng (< 30.000vnđ)'}</Text>
                <Button block disabled={this.state.disableConfirm} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }} onPress={() => this.onPressNext()}>
                    <Text style={{ color: 'white' }}>{'XÁC NHẬN'}</Text>
                </Button>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
    }
});

module.exports = OHIssueMedicalConfirm;
AppRegistry.registerComponent('OHIssueMedicalConfirm', () => OHIssueMedicalConfirm);
