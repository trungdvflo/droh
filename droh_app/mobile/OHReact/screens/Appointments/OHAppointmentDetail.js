/**
 * Created by Hieu Le
 * 06/09/2017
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
  DeviceEventEmitter
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');
var OHHelper = require('../../utils/OHHelper');
var OHContext = require('../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHAppointmentDetail = createReactClass({
  mixins: [TimerMixin],
  getInitialState: function () {
    return {
      isLoading: true,
      appointmentData: this.props.parameters.data ? this.props.parameters.data : null,
      appointmentId: this.props.parameters.data ? this.props.parameters.data._id : this.props.parameters.id,
    };
  },

  cancelAppoinment: function () {
    if (this.state.appointmentData.payment_type == 1) { // 1: CASH, 2: CREDIT
      if (this.ohView) {
                    this.ohView.showAlert(
        "Xác nhận",
        "Bạn có chắc muốn hủy lịch khám này!",
        ["ĐỒNG Ý", "HỦY"],
        (selectedIndex) => {
          if (selectedIndex == 0) {
            this.updateStatus();
          } else {
            console.log("dismiss popup");
          }
        }
      );}
    } else {
      this.checkCancelAppoinment(); // CREDIT
    }
  },

  checkCancelAppoinment: function () {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }
    var url = OHConfig.ohDomain + "/appointments/" + this.state.appointmentId + "/cancel/rate";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedCheckCancel);
  },

  onDataReceivedCheckCancel: function (responseData) {
    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
    if (responseData.result == "true" && responseData.one_health_msg) {
      let result = responseData.one_health_msg;
      let message = "⚬ Bạn có chắc muốn hủy lịch khám này!\n";
      if (result.expired) {
        message += "⚬ Thời gian đặt lịch khám đã vượt quá " + result.limit + " phút.\n";
        message += "⚬ Nếu tiếp tục hủy bạn sẽ nhận lại " + OHHelper.numberWithCommas(result.total_money) + "đ";
      } else {
        message += "⚬ Nếu tiếp tục hủy bạn sẽ nhận lại " + OHHelper.numberWithCommas(result.total_money) + "đ";
      }
      setTimeout(() => {
        if (this.ohView) {
                    this.ohView.showAlert(
          "Xác nhận",
          message,
          ["HỦY ĐẶT KHÁM", "THOÁT"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              this.updateStatus();
            } else {
              console.log("dismiss popup");
            }
          }
        );}
      }, 500);
    } else {

    }
  },

  async updateStatus() {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      var url = OHConfig.ohDomain + "/appointments/patient/" + result + "/updateStatus"
      var _body = {
        "status": 3,
        "appointment": this.state.appointmentData._id
      };
      OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedData)
    }
  },

  onDataReceivedData: function (responseData) {
    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
    if (responseData.result == "true") {
      setTimeout(() => {
        if (this.ohView) {
                    this.ohView.showAlert(
          "Thành công",
          "Hủy đặt khám thành công!",
          ["ĐỒNG Ý"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              if (this.props.parameters.onUpdateAppointment)
                this.props.parameters.onUpdateAppointment();
              if (this.props.navigator)
                this.props.navigator.pop();
            }
          }
        );}
      }, 1000);
    } else {
      setTimeout(() => {
        if (this.ohView) {
                    this.ohView.showAlert(
          "Có lỗi",
          "Cập nhật không thành công. Xin kiểm tra lại kết nối mạng!",
          ["ĐỒNG Ý"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              console.log("dismiss popup")
            }
          }
        );}
      }, 1000);
    }
    setTimeout(
      () => {
        this.setState({
          isLoading: false
        });
      },
      1000
    );
  },

  componentWillMount: function () {
    tracker.trackScreenView('Chi tiết lịch khám');
    AppEventsLogger.logEvent(FacebookAppEventKeys.CHI_TIET_LICH_KHAM);
  },

  componentDidMount: function () {
    if (this.ohView && this.state.isLoading) {
      this.ohView.showProgressBar();
    }
    setTimeout(() => {
      this.getAppointmentById();
    }, 500);
  },

  getAppointmentById: function () {
    var url = OHConfig.ohDomain + "/appointments/" + this.state.appointmentId + "?checkinvoice=true";
    var _body = {}
    OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedAppointment)
  },
  listener: null,
  addFishBookAppointmentListener: function () {
    var Me = this;
    listener = DeviceEventEmitter.addListener("finishActivity", function (result) {
      if (result && result.length > 0) {
        let ob = JSON.parse(result);
        if (ob && ob.REACT_COMPONENT) {
          let { REACT_COMPONENT, REACT_DEFAULT } = ob;
          if ("OHAppointmentsRoot" == REACT_COMPONENT) {
            if (listener) {
              listener.remove();
              listener = null;
            }
            if (REACT_DEFAULT && REACT_DEFAULT != "") {
              var result = (Platform.OS === 'android') ? JSON.parse(REACT_DEFAULT) : REACT_DEFAULT;
              if (result.result) {
                Me.getAppointmentById();
              }
            }
          }
        }
      }
    });
  },

  goToBookAppointment: function () {
    var specialityId = "";
    if (this.state.appointmentData && this.state.appointmentData.specialityIdRefer) {
      specialityId = this.state.appointmentData.specialityIdRefer;
    }
    var data = {
      specialityId: specialityId,
      reason: this.state.appointmentData.reason,
      appointmentId: this.state.appointmentId
    };

    OHContext.startActivity("OHAppointmentsRoot", data);
    this.addFishBookAppointmentListener();
  },
  onDataReceivedAppointment: function (responseData) {
    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
    if (responseData.result == 'true') {
      this.setState({
        appointmentData: responseData.one_health_msg[0],
        isLoading: false
      }, () => {
        if (this.state.appointmentData.status == 5) {
          setTimeout(() => {
            if (this.ohView) {
                    this.ohView.showAlert(
              "Thông báo",
              "Lịch khám của bạn được chỉ định chuyển khoa khác. ",
              ["Cập nhật"],
              (selectedIndex) => {
                if (selectedIndex == 0) {
                  this.goToBookAppointment();
                }
              }
            )}
          }, 200);
        }
      });
    } else {
      this.setState({
        isLoading: false,
      });
      if (this.ohView) {
                    this.ohView.showAlert(
        "Có Lỗi!",
        "Xin kiểm tra lại kết nối mạng.",
        ["Đồng ý"],
        (selectedIndex) => {
          if (selectedIndex == 0) {
            console.log("dismiss popup")
          }
        }
      )}
    }
  },

  _renderUpdateStatusButton: function () {
    return (
      <View>
        {(this.state.appointmentData.status != 4 && this.state.appointmentData.status != 3 && this.state.appointmentData.status != 6) ?
          <Button block style={{
            alignSelf: 'center',
            width: (widthScreen - OHConfig.marginHorizontalApp * 2),
            marginVertical: 10,
            backgroundColor: OHConfig.statusList[2].color
          }}
            onPress={() => this.cancelAppoinment()}>
            <Text style={{ color: 'white' }}>{'Hủy đặt khám'}</Text>
          </Button>
          : null
        }
      </View>
    );
  },

  render() {
    var isAppointment = (this.state.appointmentData != null) ? true : false;

    let paymentName = "";
    let originPrice = "";
    let discountPrice = "";
    let totalPrice = "";
    let dataDetail = this.state.appointmentData;

    if (dataDetail) {
      totalPrice = OHModel.formatNumberToMoney(dataDetail.total_credit) + "đ";
      if (dataDetail.payment_type == 1) { // 1 cash
        paymentName = "Trả sau";
        if (dataDetail.invoicePostPaid && dataDetail.invoicePostPaid.promotion) {
          originPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.originCredit) + "đ";
          discountPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.discountCredit) + "đ";
          totalPrice = OHModel.formatNumberToMoney(dataDetail.invoicePostPaid.totalCredit) + "đ";
        }
      } else { // 2 credit
        paymentName = "Trả trước";
        if (dataDetail.invoice && dataDetail.invoice.promotion) {
          originPrice = OHModel.formatNumberToMoney(dataDetail.invoice.originCredit) + "đ";
          discountPrice = OHModel.formatNumberToMoney(dataDetail.invoice.discountCredit) + "đ";
          totalPrice = OHModel.formatNumberToMoney(dataDetail.invoice.totalCredit) + "đ";
        }
      }
    }

    return (
      <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        <ScrollView style={{ backgroundColor: 'white' }}>
          <View style={styles.headerSection}>
            <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN LỊCH KHÁM</Text>
          </View>
          <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
          <View style={styles.content}>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Bác sĩ:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{OHModel.getFullName(this.state.appointmentData.doctor)}</Text>
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Thời gian:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{OHHelper.getHourMinutesFormat(this.state.appointmentData.appointment_time)}</Text>
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Bệnh nhân:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{OHModel.getFullName(this.state.appointmentData)}</Text>
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Mã khám bệnh:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{this.state.appointmentData.code}</Text>
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Địa chỉ khám:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{this.state.appointmentData.location.address + ', '}</Text>
                  <Text style={{ fontSize: 14 }}>{this.state.appointmentData.location.ward.vi_name + ', '}</Text>
                  <Text style={{ fontSize: 14 }}>{this.state.appointmentData.location.district.vi_name + ', '}</Text>
                  <Text style={{ fontSize: 14 }}>{this.state.appointmentData.location.province.vi_name}</Text>
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Số điện thoại:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{this.state.appointmentData.phone}</Text>
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Hình thức thanh toán:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text>{paymentName}</Text>
                </Text>
              }
            </View>
            {
              (discountPrice != "") ? (
                <View style={{ flexDirection: 'column' }}>
                  <View style={styles.contentSub}>
                    <Text style={styles.textTitle}>Giá tiền:</Text>
                    {isAppointment &&
                      <Text style={styles.textContent}>
                        <Text>{originPrice}</Text>
                      </Text>
                    }
                  </View>
                  <View style={styles.contentSub}>
                    <Text style={styles.textTitle}>Khuyến mãi:</Text>
                    {isAppointment &&
                      <Text style={styles.textContent}>
                        <Text>{discountPrice}</Text>
                      </Text>
                    }
                  </View>
                  <View style={styles.contentSub}>
                    <Text style={styles.textTitle}>Thành tiền:</Text>
                    {isAppointment &&
                      <Text style={styles.textContent}>
                        <Text style={{ color: 'red' }}>{totalPrice}</Text>
                      </Text>
                    }
                  </View>
                </View>
              ) : (
                  <View style={styles.contentSub}>
                    <Text style={styles.textTitle}>Thành tiền:</Text>
                    {isAppointment &&
                      <Text style={styles.textContent}>
                        <Text style={{ color: 'red' }}>{totalPrice}</Text>
                      </Text>
                    }
                  </View>
                )
            }
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>Trạng thái:</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  <Text style={{ color: OHConfig.statusList[this.state.appointmentData.status - 1].color }}>{OHConfig.statusList[this.state.appointmentData.status - 1].text}</Text>
                </Text>
              }
            </View>
            <View style={[styles.contentSub, { marginVertical: 15 }]}>
              <View style={{ flex: 1 }} />
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
          <View style={styles.headerSection}>
            <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>LÝ DO GẶP BÁC SĨ</Text>
          </View>
          <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
          <View style={[styles.content, { paddingBottom: 20 }]}>
            {isAppointment &&
              <Text style={[styles.textContent]}>{this.state.appointmentData.reason}</Text>
            }
          </View>
          {isAppointment &&
            this._renderUpdateStatusButton()
          }
        </ScrollView>
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  containerRoot: {
    backgroundColor: OHConfig.backgroundColor
  },
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
    flex: 1,
    backgroundColor: 'white'
  },
  content: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
  },
  contentSub: {
    flexDirection: 'row',
  },
  textTitle: {
    fontSize: 15,
    flex: 1,
    paddingTop: 8,
    color: OHConfig.secondTextColor
  },
  textContent: {
    fontSize: 15,
    flex: 1,
    paddingTop: 8,
    color: OHConfig.textColor
  },
  headerSection: {
    height: 50,
    backgroundColor: OHConfig.backgroundColor,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15
  },
});

module.exports = OHAppointmentDetail;
AppRegistry.registerComponent('OHAppointmentDetail', () => OHAppointmentDetail);
