/**
 * Created by Hieu Le
 * 09/01/2017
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
  AsyncStorage,
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import Communications from 'react-native-communications';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHHelper = require('../../../utils/OHHelper');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var TimerMixin = require('react-timer-mixin');
// import DatePickerRoot from 'react-native-datepickerroot';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAppointmentDetail = createReactClass({
  mixins: [TimerMixin],
  getInitialState: function () {
    return {
      isLoading: true,
      appointmentData: this.props.parameters.data ? this.props.parameters.data : null,
      appointmentId: this.props.parameters.data ? this.props.parameters.data._id : this.props.parameters.id,
      isShowTooltip: false,
    };
  },

  componentWillMount: function () {
    tracker.trackScreenView('Xem chi tiết 1 lịch khám tại nhà');
    //---------------------------------------------------------------

    this.overwriteNavBar();
  },

  overwriteNavBar: function () {
    if (this.state.appointmentData && this.state.appointmentData.status && this.state.appointmentData.status == 1) {
      let { navigator, parameters } = this.props;
      if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
        var route = navigator.navigationContext.currentRoute;
        route.rightButtonIcon = require('../../../image/patientpage/forward.png');
        route.onRightButtonPress = this.onRightButtonPress;
      }
    } else {
      let { navigator, parameters } = this.props;
      if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
        var route = navigator.navigationContext.currentRoute;
        route.rightButtonIcon = null;
      }
    }

    this.setState({
      isLoading: false,
    });
  },

  onRightButtonPress: function () {
    this.props.navigator.push({
      title: "Chuyển đến khoa khác",
      name: 'OHAppointmentRefer',
      component: require('../../Medical/Appointment/OHAppointmentRefer'),
      passProps: {
        parameters: {
          appointmentId: this.state.appointmentId
        }
      },
    });
  },

  updateStatus: async function () {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }

    tracker.trackEvent('Đăng ký khám tại nhà', 'Bác sĩ đã cập nhật trạng thái của 1 cuộc hẹn');
    //----------------------------------------------------------------------------------------

    // AsyncStorage.getItem("ID").then((result) => {
    //   var url = OHConfig.ohDomain + "/appointments/doctors/" + result + "/updateStatus"
    //   var status = 1
    //   var _body = {
    //     "appointment": this.state.appointmentData._id
    //   };
    //   switch (this.state.appointmentData.status) {
    //     case 1:
    //       status = 2 // Chưa xác nhận -> Đã xác nhận
    //       _body.status = status
    //       break;
    //     case 2: status = 4 // -> Đã hoàn thành
    //       _body.status = status
    //       // _body.test = 1  // -> for server test
    //       break;
    //   }

    //   OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedData)
    // }).done();
    try {
      const result = await AsyncStorage.getItem('ID')
        var url = OHConfig.ohDomain + "/appointments/doctors/" + result + "/updateStatus"
      var status = 1
      var _body = {
        "appointment": this.state.appointmentData._id
      };
      switch (this.state.appointmentData.status) {
        case 1:
          status = 2 // Chưa xác nhận -> Đã xác nhận
          _body.status = status
          break;
        case 2: status = 4 // -> Đã hoàn thành
          _body.status = status
          // _body.test = 1  // -> for server test
          break;
      }

      OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedData)
    } catch(e) {
      // error reading value
    }
  },

  confirmCancel: function () {
    this.ohView.showAlert(
      "Xác nhận",
      "Bạn có thực sự muốn huỷ lịch đặt khám này!",
      ["ĐỒNG Ý", "HUỶ"],
      (selectedIndex) => {
        if (selectedIndex == 0) {
          this.cancelStatus()
        } else {
          console.log("dismiss popup")
        }
      }
    );
  },

  cancelStatus: async function () {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }

    tracker.trackEvent('Đăng ký khám tại nhà', 'Bác sĩ đã huỷ lịch khám');
    //-------------------------------------------------------------------

    // AsyncStorage.getItem("ID").then((result) => {
    //   var url = OHConfig.ohDomain + "/appointments/doctors/" + result + "/updateStatus"
    //   var _body = {
    //     "status": 3,
    //     "appointment": this.state.appointmentData._id
    //   };
    //   OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedData)
    // }).done();
    try {
      const result = await AsyncStorage.getItem('ID')
        var url = OHConfig.ohDomain + "/appointments/doctors/" + result + "/updateStatus"
        var _body = {
          "status": 3,
          "appointment": this.state.appointmentData._id
        };
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedData)
    } catch(e) {
      // error reading value
    }
  },

  onDataReceivedData: function (responseData) {
    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
    if (responseData.result == "true") {
      setTimeout(() => {
        this.ohView.showAlert(
          "Thành công",
          "Cập nhật thành công!",
          ["ĐỒNG Ý"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              if (this.props.parameters.onUpdateAppointment)
                this.props.parameters.onUpdateAppointment();
              if (this.props.navigator)
                this.props.navigator.pop();
            }
          }
        );
      }, 1000);
    } else {
      setTimeout(() => {
        this.ohView.showAlert(
          "Có lỗi",
          "Cập nhật không thành công!",
          ["ĐỒNG Ý"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              console.log("dismiss popup")
            }
          }
        );
      }, 1000)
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

  componentDidMount: async function () {
    // AsyncStorage.getItem("didShowedAppointmentReferTooltip").then((result) => {
    //   if (!result) {
    //     this.setState({
    //       isShowTooltip: true
    //     });
    //   }
    // }).done();
    try {
      const result = await AsyncStorage.getItem('didShowedAppointmentReferTooltip')
      if (!result) {
        this.setState({
          isShowTooltip: true
        });
      }
    } catch(e) {
      // error reading value
    }
  },

  _renderUpdateStatusButton: function () {
    return (
      <View>
        {this.state.appointmentData.status != 4 && this.state.appointmentData.status != 3 && this.state.appointmentData.status != 6 &&
          <View style={{ justifyContent: 'space-between', flexDirection: 'row', marginVertical: 40, marginHorizontal: 15 }}>
            <Button block style={{ flex: 1, alignSelf: 'center', marginTop: 10, backgroundColor: OHConfig.statusList[2].color }} onPress={() => this.confirmCancel()}>
              <Text style={{ color: 'white' }}>{'Huỷ khám'}</Text>
            </Button>
            <Button block style={{ flex: 1, marginLeft: 10, alignSelf: 'center', marginTop: 10, backgroundColor: OHConfig.statusList[this.state.appointmentData.status - 1].color }} onPress={() => this.updateStatus()}>
              {this.state.appointmentData.status == 1 &&
                <Text style={{ color: 'white' }}>{'Xác nhận'}</Text>
              }
              {this.state.appointmentData.status == 2 &&
                <Text style={{ color: 'white' }}>{'Hoàn thành'}</Text>
              }
            </Button>
          </View>
        }
      </View>
    );
  },
  closeToolTip: function () {
    AsyncStorage.setItem("didShowedAppointmentReferTooltip", 'true');
    this.setState({
      isShowTooltip: false
    });
  },

  onPressCall: function () {
    Communications.phonecall(this.state.appointmentData.phone, true);
  },

  render() {
    var isAppointment = (this.state.appointmentData != null) ? true : false
    return (
      <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        <ScrollView style={{ backgroundColor: 'white' }}>
          <View style={styles.headerSection}>
            <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN LỊCH KHÁM</Text>
          </View>
          <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
          <View style={styles.content}>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>{"Bác sĩ:"}</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  {OHModel.getFullName(this.state.appointmentData.doctor)}
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>{"Thời gian:"}</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  {OHHelper.getHourMinutesFormat(this.state.appointmentData.appointment_time)}
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>{"Bệnh nhân:"}</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  {OHModel.getFullName(this.state.appointmentData.patient)}
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>{"Mã khám bệnh:"}</Text>
              {isAppointment &&
                <Text style={styles.textContent}>
                  {this.state.appointmentData.code}
                </Text>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>{"Địa chỉ khám:"}</Text>
              {isAppointment &&
                <View style={{ flex: 1, paddingTop: 8 }}>
                  <Text>{this.state.appointmentData.location.address + ', '}</Text>
                  <Text style={{ fontSize: 14 }}>{this.state.appointmentData.location.ward.vi_name + ', '}</Text>
                  <Text style={{ fontSize: 14 }}>{this.state.appointmentData.location.district.vi_name + ', '}</Text>
                  <Text style={{ fontSize: 14 }}>{this.state.appointmentData.location.province.vi_name}</Text>
                </View>
              }
            </View>
            <View style={[styles.contentSub, { alignItems: 'center' }]}>
              <Text style={styles.textTitle}>{"Số điện thoại:"}</Text>
              {isAppointment &&
                <View style={{ flex: 1, paddingTop: 8 }}>
                  <TouchableOpacity onPress={() => this.onPressCall()} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                    <Image style={{ width: 25, height: 25, resizeMode: 'cover' }} source={require('../../../image/homepage/phone.png')} />
                    <Text style={{ color: OHConfig.OHColor, marginLeft: 5, fontWeight: 'bold' }}>{this.state.appointmentData.phone}</Text>
                  </TouchableOpacity>
                </View>
              }
            </View>
            <View style={styles.contentSub}>
              <Text style={styles.textTitle}>{"Trạng thái:"}</Text>
              {isAppointment &&
                <View style={{ flex: 1, paddingTop: 8 }}>
                  <Text style={{ color: OHConfig.statusList[this.state.appointmentData.status - 1]["color"] }}>{OHConfig.statusList[this.state.appointmentData.status - 1]["text"]}</Text>
                </View>
              }
            </View>
            <View style={[styles.contentSub, { marginVertical: 15 }]}>
              <View style={{ flex: 1 }} />
              {
                //   <View style={{flex:1, alignItems: 'center'}}>
                //   <TouchableOpacity
                //   >
                //   <View style={styles.buttonView}>
                //     <Text>Gọi điện thoại</Text>
                //   </View>
                //   </TouchableOpacity>
                // </View>
              }

            </View>
          </View>
          <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
          <View style={styles.headerSection}>
            <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>LÝ DO GẶP BÁC SĨ</Text>
          </View>
          <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
          <View style={styles.content}>
            {isAppointment &&
              <Text style={[styles.textContent]}>{this.state.appointmentData.reason}</Text>
            }
          </View>
          {isAppointment &&
            this._renderUpdateStatusButton()
          }
        </ScrollView>
        {(this.state.isShowTooltip) ?
          <TouchableOpacity style={{ position: "absolute", backgroundColor: '#00000090', top: 0, left: 0, bottom: 0, right: 0, }} onPress={this.closeToolTip} >
            <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start' }} >
              <Image style={{ marginRight: 25, marginTop: 5 }}
                source={require('../../../image/icon/up-arrow.png')}
              />
              <Text style={{ color: 'yellow', textAlign: 'right', marginRight: 5 }}>Tuỳ chọn: Chuyển khoa khác, {"\n"}nếu thấy bệnh nhân đặt lịch khám không đúng với chuyên khoa.</Text>
            </View>
          </TouchableOpacity>
          : null}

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

  buttonView: {
    width: 150,
    borderWidth: 1,
    borderRadius: 4,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: OHConfig.borderColor
  },

  headerSection: {
    height: 40,
    backgroundColor: OHConfig.backgroundColor,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15
  },
});

module.exports = OHAppointmentDetail;
AppRegistry.registerComponent('OHAppointmentDetail', () => OHAppointmentDetail);
