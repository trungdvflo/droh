import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions
} from 'react-native';
import OHInputText from '../../component/OHInputText';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import BottomSheet from 'react-native-bottomsheet';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');
var OHSelect = require('../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
var dateFormat = require('../../controls/OHDateformat');

var OHAppointmentPayment = createReactClass({
  getInitialState: function () {
    var appointmentDate = new Date(this.props.parameters.date.date);
    var options = this.getTimeOptions();
    return {
      payment: 2,                     // 1 cash, 2 credit
      optionalTimes: options,
      selectedTime: options[0],
      appointmentDate: appointmentDate,
      appDetail: null
    };
  },

  componentDidMount: function () {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }
    setTimeout(() => {
      this.sendMsgToBackendAppointmentDetails();
    }, 800);

    var options = this.state.optionalTimes;
    if (options.length == 1) {
      if (this.ohView) {
                    this.ohView.showAlert(
        "Thất bại",
        "Bạn không thể đặt lịch khám trong khoảng thời gian này",
        ["HỦY"],
        (selectedIndex) => {
          if (selectedIndex == 0) {
            this.props.navigator.pop();
          }
        }
      );}
    }
  },

  sendMsgToBackendAppointmentDetails: function () {
    var id = "";
    if (this.props.parameters && this.props.parameters.doctorSchedule && this.props.parameters.doctorSchedule._id) {
      id = this.props.parameters.doctorSchedule._id;
    }
    var url = OHConfig.ohDomain + '/schedules/' + id + "?checkinvoice=true";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedAppointmentDetails);
  },

  onDataReceivedAppointmentDetails: function (responseData) {
    this.ohView.hideProgressBar();
    
    if (responseData.result == "true") {
      if (responseData.one_health_msg && responseData.one_health_msg[0]) {
        this.setState({
          appDetail: responseData.one_health_msg[0]
        });
      }
    }
  },

  timeToString(d) {
    var month = d.getMonth() + 1;
    var day = d.getDate();
    var year = d.getFullYear();
    if (month < 10) month = '0' + month;
    if (day < 10) day = '0' + day;
    return [year, month, day].join('-');
  },

  onPressNext: function () {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        const param = this.props.parameters;
        const dateString = this.timeToString(this.state.appointmentDate);
        var times = this.state.selectedTime.split(":");
        const appointmentDateTime = new Date(dateString);
        appointmentDateTime.setHours(times[0], times[1], 0, 0);
        this.props.navigator.push({
          title: "Xác nhận thông tin lịch khám",
          name: 'OHAppointmentConfirm',
          component: require('./OHAppointmentConfirm'),
          passProps: {
            parameters: {
              doctor: param.doctorSchedule.doctor,
              reason: param.reason,
              payment: this.state.payment,
              appointmentDateTime: appointmentDateTime,
              amount: param.doctorSchedule.amount,
              appointmentId: param.appointmentId,
              appDetail: this.state.appDetail,

              profileId: param.profileId,
              relationship: param.relationship,
              sex: param.sex,
              birthday: param.birthday,
              firstname: param.firstname,
              lastname: param.lastname,
              phonenumber: param.phonenumber,
              province: param.province,
              textProvince: param.textProvince,
              district: param.district,
              textDistrict: param.textDistrict,
              ward: param.ward,
              textWard: param.textWard,
              address: param.address
            }
          },
        });
      } else {
        this.ohView.showAlertBarMessage(OHConfig.networkError);
      }
    });
  },

  getTimeOptions: function () {
    var options = [];
    var schedules = this.props.parameters.doctorSchedule.schedule;
    const date = this.props.parameters.date;
    var maxFrom = date.from;
    const maxTo = date.to;
    const day = (new Date(date.date)).getDay();
    const currentDate = new Date();
    if (this.timeToString(new Date(date.date)) == this.timeToString(currentDate)) {
      const currentHour = currentDate.getHours();
      const currentMinute = currentDate.getMinutes();
      const minTime = currentHour * 60 + currentMinute + 60;
      for (var i = 0; i < schedules.length; i++) {
        const schedule = schedules[i];
        if (day == schedule.day_of_week) {
          var timeSets = schedule.time_set;
          timeSets.sort(function (a, b) { return a.from - b.from });
          for (var j = 0; j < timeSets.length; j++) {
            const timeSet = timeSets[j];
            if (timeSet.to > maxFrom && timeSet.from < maxTo) {
              var from = Math.max(timeSet.from, maxFrom, minTime);
              var to = Math.min(timeSet.to, maxTo);
              if (to >= from) {
                do {
                  options.push(OHModel.numberToTimeFormat(from));
                } while ((from += 60) <= to);
              }
            }
          }
          break;
        }
      }
    } else {
      for (var i = 0; i < schedules.length; i++) {
        const schedule = schedules[i]
        if (day == schedule.day_of_week) {
          var timeSets = schedule.time_set;
          timeSets.sort(function (a, b) { return a.from - b.from });
          for (var j = 0; j < timeSets.length; j++) {
            const timeSet = timeSets[j];
            if (timeSet.to > maxFrom && timeSet.from < maxTo) {
              var from = Math.max(timeSet.from, maxFrom);
              var to = Math.min(timeSet.to, maxTo);
              do {
                options.push(OHModel.numberToTimeFormat(from));
              } while ((from += 60) <= to);
            }
          }
          break;
        }
      }
    }
    options.push("Đóng");
    return options;
  },

  onSelectedPayment: function (value) {
    this.setState({
      payment: value
    });
  },
  onPressDoctorAvatar: function (item) {
    var doctorName = OHModel.getDisplayName(item);
    this.props.navigator.push({
      title: doctorName,
      name: 'OHDoctorDetail',
      component: require('../Main/Home/OHDoctorDetail'),
      passProps: {
        parameters: {
          doctor: item
        }
      },
    });
  },
  renderStatusOnline: function (online, index) {
    var colorStatus = "";
    if (online) {
      colorStatus = "#80FF00";
    } else {
      colorStatus = "#B2B3B2";
    }

    return (<View key={"v7" + index} style={{ position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: "white", backgroundColor: colorStatus }}>
    </View>)
  },
  getSpecialist: function (item) {
    var specialisties = "Chưa cập nhật";
    if (item.doctor_profile && item.doctor_profile.specialities) {
      var specialist = "";
      for (var i in item.doctor_profile.specialities) {
        if (specialist == "") {
          specialist = specialist + item.doctor_profile.specialities[i].name;
        } else {
          specialist = specialist + ", " + item.doctor_profile.specialities[i].name;
        }
      }
      specialisties = specialist
    }
    return specialisties;
  },
  renderDoctor: function (item, index) {
    var doctor = item.doctor;
    var name = "";
    if (!doctor.first_name && !doctor.last_name) {
      name = "Chưa cập nhật";
    } else {
      name = OHModel.getDisplayName(doctor);
    }
    var urlAvatar = OHModel.getAvatar(doctor);
    var statusOnline = (doctor && doctor.status_online);
    return (
      <TouchableOpacity>
        <View style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          <TouchableOpacity onPress={() => this.onPressDoctorAvatar(doctor)}>
            <View style={{ width: 50, height: 50, borderRadius: 25, marginRight: 10, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
              <Image style={{ width: 50 - 2, height: 50 - 2, borderRadius: 25, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={urlAvatar} />
              {this.renderStatusOnline(statusOnline, index)}
            </View>
          </TouchableOpacity>
          <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
            <Text style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{name}</Text>
            <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{this.getSpecialist(doctor) + (doctor.doctor_profile.work_at ? ("\n" + doctor.doctor_profile.work_at) : "")}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  },
  renderSectionItem: function (text) {
    return (
      <Text style={{ color: OHConfig.textColorPlaceHolder, marginTop: 15, fontSize: 16 }}>{text}</Text>
    );
  },

  renderItem: function (text) {
    return (
      <Text style={{ flex: 1, color: OHConfig.textColor, marginTop: 15, textAlign: 'right', fontSize: 16 }}>{text}</Text>
    );
  },
  onSelectedTime: function () {
    var options = this.state.optionalTimes;
    BottomSheet.showBottomSheetWithOptions({
      options: options,
      title: 'Vui lòng chọn giờ khám bệnh',
      dark: false,
      cancelButtonIndex: options.length - 1,
    }, (value) => {
      if (value < this.state.optionalTimes.length - 1) {
        this.setState({
          selectedTime: this.state.optionalTimes[value]
        });
      }
    });
  },
  render() {
    var params = this.props.parameters;
    var doctor = params.doctorSchedule.doctor;
    var address = params.address + ", " + params.textWard + ", " + params.textDistrict + ", " + params.textProvince;
    // var amount=params.doctorSchedule.amount.toString().replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1,");
    var amount = OHModel.formatNumberToMoney(params.doctorSchedule.amount) + 'đ';

    let originPrice = "";
    let discountPrice = "";
    let totalPrice = "";
    let appDetail = this.state.appDetail;
    totalPrice = OHModel.formatNumberToMoney(params.doctorSchedule.amount) + 'đ';

    if (this.state.payment == 1) { // 1 cash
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
            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN BÁC SĨ</Text>
          </View>
          {this.renderDoctor(params.doctorSchedule)}
          <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN LỊCH KHÁM</Text>
          </View>

          <View style={{ backgroundColor: 'white', marginHorizontal: OHConfig.marginHorizontalApp, flex: 1 }}>
            <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <Text style={{ color: OHConfig.secondTextColor, paddingTop: 10, textAlign: 'left', fontSize: 16 }}>Giờ khám:</Text>
              <TouchableOpacity onPress={() => this.onSelectedTime()}>
                <View style={{ borderWidth: 1, borderRadius: 5, padding: 5, borderColor: OHConfig.OHColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: OHConfig.textColor, marginRight: 5, textAlign: 'right', fontSize: 16 }}>{this.state.selectedTime}</Text>
                  <Image style={{ width: 16, height: 16, resizeMode: 'center' }} source={require('../../image/icon/time_clock.png')} />
                </View>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              {this.renderSectionItem("Ngày khám:")}
              {this.renderItem(dateFormat(this.state.appointmentDate, "fullDate"))}
            </View>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              {this.renderSectionItem("Địa chỉ khám:")}
              {this.renderItem(address)}
            </View>
          </View>
          <View style={{ backgroundColor: OHConfig.backgroundColor, marginVertical: 10, paddingVertical: 10, width: widthScreen }}>
            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>HÌNH THỨC THANH TOÁN</Text>
          </View>
          <View style={{ backgroundColor: 'white', paddingBottom: 10 }}>
            <View style={{ marginHorizontal: OHConfig.marginHorizontalApp, flex: 1 }}>
              <OHSelect text={'Thanh Toán'} list={OHConfig.paymentAppointment} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
            </View>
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
          <Text style={{ color: 'white' }}>{'TIẾP TỤC'}</Text>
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

module.exports = OHAppointmentPayment;
AppRegistry.registerComponent('OHAppointmentPayment', () => OHAppointmentPayment);
