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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHStepsDelivery = require('../../../component/OHStepsDelivery');
var OHView = require('../../../component/OHView');
var OHSelect = require('../../../component/OHSelect');
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHServicesPayment = createReactClass({

    getInitialState: function () {
        this.paymentList = OHConfig.paymentServices;

        return {
            reasonText: "",
            disableConfirm: false,
            payment: 1              // 1 cash , 2 credit
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.CTDV_THONG_TIN_THANH_TOAN,{note:FacebookAppEventKeys.CTDV}) 
        tracker.trackScreenView('Chi tiết dịch vụ - Thông tin thanh toán');
    },

    componentDidMount: function () {
        if (this.props.parameters && this.props.parameters.item && this.props.parameters.item.payment_only) {
            let pay_only = this.props.parameters.item.payment_only;
            // ['all', 'prepay', 'postpaid']
            if (pay_only == "postpaid") {
                this.paymentList = [];
                this.paymentList.push(OHConfig.paymentServices[0]);
                this.setState({
                    payment: 1
                });
            } else if (pay_only == "prepay") {
                this.paymentList = [];
                this.paymentList.push(OHConfig.paymentServices[1]);
                this.setState({
                    payment: 2
                });
            }
        }
    },

    onPressNext: function () {
        let {parameters} = this.props;
        let lixiScreen = parameters && parameters.lixiScreen ? true : false;
        let typeLixiScreen = parameters && parameters.typeLixiScreen;
        let detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        this.props.navigator.push({
            title: "Xác nhận thông tin",
            name: 'OHServicesConfirm',
            component: require('./OHServicesConfirm'),
            passProps: {
                parameters: {
                    profileId: (this.props.parameters.profileId ? this.props.parameters.profileId : ''),
                    relationship: this.props.parameters.relationship,
                    sex: this.props.parameters.sex,
                    birthday: this.props.parameters.birthday,
                    firstname: this.props.parameters.firstname,
                    lastname: this.props.parameters.lastname,
                    phonenumber: this.props.parameters.phonenumber,
                    province: this.props.parameters.province,
                    textProvince: this.props.parameters.textProvince,
                    district: this.props.parameters.district,
                    textDistrict: this.props.parameters.textDistrict,
                    ward: this.props.parameters.ward,
                    textWard: this.props.parameters.textWard,
                    address: this.props.parameters.address,
                    payment: this.state.payment,
                    item: this.props.parameters.item,
                    getConfirmServiceData: parameters.getConfirmServiceData,
                    lixiScreen,
                    typeLixiScreen,
                    detailLuckyMoney
                }
            },
        });
    },

    onSelectedPayment: function (value) {
        this.setState({
            payment: value
        });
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

    render() {

        var address = this.props.parameters.address + ", " + this.props.parameters.textWard + ", " + this.props.parameters.textDistrict + ", " + this.props.parameters.textProvince;
        var delivery = OHConfig.delivery[0].text;
        var name = OHModel.getFullName_2(this.props.parameters.firstname, this.props.parameters.lastname);

        let originPrice = "";
        let discountPrice = "";
        let totalPrice = "";
        totalPrice = OHModel.formatNumberToMoney(this.props.parameters.item.price) + "đ";

        let dataDetail = this.props.parameters.item;
        if (this.state.payment == 1) { // cash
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

        let {parameters} = this.props;

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {this.renderServiceInfo()}
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        {
                            parameters && parameters.lixiScreen ? null : (
                                <View>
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
                                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CHỌN HÌNH THỨC THANH TOÁN</Text>
                                    </View>
                                    <View style={{ flex: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                                        <OHSelect text={'Thanh Toán'} list={this.paymentList} isTouch={(this.paymentList.length > 1) ? true : false} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                                    </View>
                                </View>
                            )
                        }
                    </View>
                </KeyboardAwareScrollView>
                {
                    (originPrice != "" && discountPrice != "") ? (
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

                <Button block disabled={this.state.disableConfirm} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }} onPress={() => this.onPressNext()}>
                    <Text style={{ color: 'white' }}>{'TIẾP TỤC'}</Text>
                </Button>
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

module.exports = OHServicesPayment;
AppRegistry.registerComponent('OHServicesPayment', () => OHServicesPayment);
