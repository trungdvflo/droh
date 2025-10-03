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
import OHInputText from '../../component/OHInputText';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');
var TexboxKeyValue = require('../../component/TextBoxKeyValue');
var OHSelect = require('../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
var dateFormat = require('../../controls/OHDateformat');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHAppointmentConfirm = createReactClass({

  configs: null,

  async componentWillMount() {
    tracker.trackScreenView('Đặt lịch khám - Xác nhận đặt lịch');
    AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_XAC_NHAN_DAT_LICH,{note: FacebookAppEventKeys.DLK});
    //--------------------------------------------------------------------------

    let result = await AsyncStorage.getItem('CONFIGS');
    if (result) {
      this.configs = JSON.parse(result);
    }
  },

  componentWillUnmount() {
    // BackHandler.removeEventListener('hardwareBackPress',this.onBackPress);
  },

  onPressNext: function () {
    NetInfo.fetch().then(async (state) => {
      if (state.isConnected) {
        if (this.ohView) {
          this.ohView.showProgressBar();
        }
        let result = await AsyncStorage.getItem('ID');
        if (result) {
          var params = this.props.parameters;
          var url = OHConfig.ohDomain + '/appointments';
          var _body = {
            "doctor": params.doctor._id,
            "patient": result,
            "reason": params.reason,
            "note": "",
            "appointment_time": params.appointmentDateTime.toISOString(),
            "payment_type": params.payment,
            "profile": params.profileId,

            "address": params.address,
            "province": params.province,
            "district": params.district,
            "ward": params.ward,
            "phone": params.phonenumber,
            "first_name": params.firstname,
            "last_name": params.lastname
          };
          OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedSave)
        }
      } else {
        this.ohView.showAlertBarMessage(OHConfig.networkError);
      }
    });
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

  needCashIn: false,
  onDataReceivedSave: function (responseData) {
    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      tracker.trackEvent('Đặt lịch khám', 'Đã gửi thông tin đặt lịch khám đến bác sĩ.');
      AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_DA_GUI_THONG_TIN,{note: FacebookAppEventKeys.DA_GUI_THONG_TIN});
      //--------------------------------------------------------------------------

      setTimeout(
        () => {
          let message = "Đã gửi thông tin đặt lịch khám đến bác sĩ. Vui lòng chờ xác nhận.\n";
          if (this.props.parameters.payment == 2) { // 1: CASH, 2: CREDIT
            message += "- Nếu bạn hủy lịch khám trong vòng " + this.configs.appointment.patient_cancel.limit + " phút, hệ thống sẽ hoàn trả 100% số tiền.\n";
            message += "- Nếu bạn hủy lịch khám sau " + this.configs.appointment.patient_cancel.limit + " phút, hệ thống sẽ hoàn trả " + (this.configs.appointment.patient_cancel.rate * 100) + "% số tiền.";
          }
          if(this.ohView !== null){
            this.ohView.showAlertView(
              "Thành công",
              message,
              ["ĐỒNG Ý"],
              (selectedIndex) => {
                if (selectedIndex == 0) {
                  var params = {
                    result: true,
                  };
                  OHContext.finishActivity("OHAppointmentsRoot", params);
                  this.props.navigator.popToTop();
                }
              },
              false,
              null,
              true
            );
          }
          OHReactToNative.broadcastData("updateBalance", "{}");
          OHReactToNative.broadcastData("refreshDataPromotion", "{}");
        }, 500
      );
    } else {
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

  render() {
    var params = this.props.parameters;
    var doctor = params.doctor;
    var address = params.address + ", " + params.textWard + ", " + params.textDistrict + ", " + params.textProvince;
    var payments = OHConfig.paymentAppointment;
    var payment;
    for (var i in payments) {
      if (payments[i].value == params.payment) {
        payment = payments[i].shortName;
        break;
      }
    }

    let originPrice = "";
    let discountPrice = "";
    let totalPrice = "";
    let appDetail = params.appDetail;
    if(appDetail && appDetail.amount){
      totalPrice = OHModel.formatNumberToMoney(appDetail.amount) + 'đ';
    }
    if (params.payment == 1) { // 1 cash
      if (appDetail && appDetail.invoicePostPaid && appDetail.invoicePostPaid.promotion) {
        originPrice = OHModel.formatNumberToMoney(appDetail.invoicePostPaid.originCredit) + 'đ';
        discountPrice = OHModel.formatNumberToMoney(appDetail.invoicePostPaid.discountCredit) + 'đ';
        totalPrice = OHModel.formatNumberToMoney(appDetail.invoicePostPaid.totalCredit) + 'đ';
      }
    } else { // 2 credit
      if (appDetail && appDetail.invoice && appDetail.invoice.promotion) {
        originPrice = OHModel.formatNumberToMoney(appDetail.invoice.originCredit) + 'đ';
        discountPrice = OHModel.formatNumberToMoney(appDetail.invoice.discountCredit) + 'đ';
        totalPrice = OHModel.formatNumberToMoney(appDetail.invoice.totalCredit) + 'đ';
      }
    }

    return (
      <OHView ref={ref => { this.ohView = ref; }}>
        <KeyboardAwareScrollView style={{ backgroundColor: 'white' }} keyboardShouldPersistTaps='always'>
          <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN LỊCH KHÁM</Text>
          </View>
          <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10 }}>
            <TexboxKeyValue
              listTextBox={[
                { title: OHModel.getDoctorTitle(doctor) + ":", value: OHModel.getFullName(doctor) },
                { title: "Thời gian: ", value: dateFormat(params.appointmentDateTime, 'dateTime') },
                { title: "Bệnh nhân: ", value: OHModel.getFullName_2(params.firstname, params.lastname) },
                { title: "Địa chỉ khám: ", value: address, isShowFullText: true }
              ]}
            />
          </View>
          <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>LÝ DO GẶP BÁC SĨ</Text>
          </View>
          <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: 'black', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{params.reason}</Text>
          <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THANH TOÁN</Text>
          </View>
          <View style={{ backgroundColor: 'white', borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingTop: 10 }}>
            <TexboxKeyValue
              listTextBox={[
                { title: "Hình thức thanh toán: ", value: payment }
              ]}
            />
          </View>
        </KeyboardAwareScrollView>
        {
          (discountPrice != "") ? (
            <View style={{ flexDirection: 'column', paddingVertical: 7, borderTopWidth: 1, borderColor: OHConfig.borderColor }}>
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
                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, fontWeight: 'bold', color: 'red', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
              </View>
            </View>
          ) : (
              <View style={{ width: widthScreen, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, fontWeight: 'bold', color: 'red', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
              </View>
            )
        }

        <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
          <Text style={{ color: 'white' }}>{'ĐĂNG KÝ'}</Text>
        </Button>
      </OHView>
    );
  },
})
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: OHConfig.backgroundColor,
  },
});

module.exports = OHAppointmentConfirm;
AppRegistry.registerComponent('OHAppointmentConfirm', () => OHAppointmentConfirm);
