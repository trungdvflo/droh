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

    getInitialState: function() {
        return {
            total_credit: 0,
            total: 0,
            delivery_fee: 0,
            firstname: "",
            lastname: "",
            phonenumber: "",
            province: "",
            textProvince: "",
            district: "",
            textDistrict: "",
            ward: "",
            textWard: "",
            address: "",
            delivery: "",
            payment_type: this.props.parameters.payment_type,
            status: 0
        };
    },

    componentWillMount: function(){
        AppEventsLogger.logEvent(FacebookAppEventKeys.GIAO_HANG_THONG_TIN_DON_HANG)
        tracker.trackScreenView('Giao hàng - Thông tin đơn hàng');
    },

    componentDidMount: function(){
        this.sendMsgToBackendDeliveryInfo();
    },

    sendMsgToBackendDeliveryInfo: function() {
        var url = OHConfig.ohDomain + '/deliveryInfo/find/prescription';
        var _body = {
            "data" : {
                "prescription" : {
                    "id" : this.props.parameters.id
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedsendMsgToBackendDeliveryInfo);
    },

    onDataReceivedsendMsgToBackendDeliveryInfo: function(responseData) {
      console.log("onDataReceivedsendMsgToBackendDeliveryInfo : " + JSON.stringify(responseData));
        var listWard = [];
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg[0]) {
                var data = responseData.one_health_msg[0];
                this.setState({
                    phonenumber: (data && data.mobile) ? data.mobile : "",
                    province: (data && data.province && data.province.province_id) ? data.province.province_id : "",
                    textProvince: (data && data.province && data.province.vi_name) ? data.province.vi_name : "",
                    district: (data && data.district && data.district.district_id) ? data.district.district_id : "",
                    textDistrict: (data && data.district && data.district.vi_name) ? data.district.vi_name : "",
                    ward: (data && data.ward && data.ward.ward_id) ? data.ward.ward_id : "",
                    textWard: (data && data.ward && data.ward.vi_name) ? data.ward.vi_name : "",
                    firstname: (data && data.first_name) ? data.first_name : "",
                    lastname: (data && data.last_name) ? data.last_name : "",
                    address: (data && data.address) ? data.address : "",
                    status: (data && data.prescription && data.prescription.status) ? data.prescription.status : "",
                    total: (data && data.prescription && data.prescription.total) ? data.prescription.total : "",
                    total_credit: (data && data.prescription && data.prescription.total_credit) ? data.prescription.total_credit : "",
                })
            }
        }
    },

    render() {
        var address = this.state.address + ", " + this.state.textWard + ", " + this.state.textDistrict + ", " + this.state.textProvince;
        var delivery = OHConfig.delivery[0].text;
        var payment = (this.state.payment_type == 1) ? OHConfig.payment[1].text : OHConfig.payment[0].text;
        var name = OHModel.getFullName_2(this.state.firstname, this.state.lastname);

        var originPrice = "";
        var discountPrice = "";
        var totalPrice = "";
        totalPrice = OHModel.formatNumberToMoney(this.state.total_credit) + "đ";
        let dataDetail = this.props.parameters.dataDetail;

        if(this.state.payment_type == 1){  // 1 cash
            if(dataDetail.invoicePostPaid && dataDetail.invoicePostPaid.promotion){
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.totalCredit) + "đ";
            }
        } else { // 2 credit
            if(dataDetail.invoice && dataDetail.invoice.promotion){
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoice.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoice.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoice.totalCredit) + "đ";
            }
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{paddingVertical: 10, backgroundColor: 'white', borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                    <OHStepsDelivery length = {3} icon = {OHConfig.iconDelivery} text = {OHConfig.textDelivery} value = {3} />
                </View>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{backgroundColor:  'white'}}>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>ĐỊA CHỈ NGƯỜI NHẬN</Text>
                        </View>
                        <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: 'black', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>{name}</Text>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>{this.state.phonenumber}</Text>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>{address}</Text>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>HÌNH THỨC GIAO HÀNG</Text>
                        </View>
                        <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>{delivery}</Text>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>HÌNH THỨC THANH TOÁN</Text>
                        </View>
                        <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>{payment}</Text>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>MÃ ĐƠN HÀNG</Text>
                        </View>
                        <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>{this.props.parameters.order_code}</Text>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                {
                  (discountPrice != "") ? (
                    <View style={{ flexDirection: 'column', borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10}}>
                        <View style = {{width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                            <Text style = {{marginLeft: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14}}>{'Giá tiền:'}</Text>
                            <Text style = {{marginRight: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontWeight: 'bold', textAlign: "right", fontSize: 14}}>{originPrice}</Text>
                        </View>
                        <View style = {{width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                            <Text style = {{marginLeft: OHConfig.marginHorizontalApp, marginVertical: 5, color: OHConfig.textColor, fontSize: 14}}>{'Khuyến mãi:'}</Text>
                            <Text style = {{marginRight: OHConfig.marginHorizontalApp, marginVertical: 5, color: OHConfig.textColor, fontWeight: 'bold', textAlign: "right", fontSize: 14}}>{discountPrice}</Text>
                        </View>
                        <View style = {{width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                            <Text style = {{marginLeft: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14}}>{'Thành tiền:'}</Text>
                            <Text style = {{marginRight: OHConfig.marginHorizontalApp, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16}}>{totalPrice}</Text>
                        </View>
                    </View>
                  ) : (
                    <View style = {{width: widthScreen, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                        <Text style = {{marginLeft: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.textColor, fontSize: 14}}>{'Thành tiền:'}</Text>
                        <Text style = {{marginRight: OHConfig.marginHorizontalApp, marginVertical: 10, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16}}>{totalPrice}</Text>
                    </View>
                  )
              }
              <Text style = {{marginRight: OHConfig.marginHorizontalApp, marginBottom: 10, color: OHConfig.textColor, textAlign: "right", fontSize: 14}}>{'Phí giao hàng (< 30.000vnđ)'}</Text>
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
