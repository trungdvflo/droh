/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from "react";
import {
  AppRegistry,
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions
} from "react-native";

import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require("../../native/OHReactToNative");
var OHModel = require("../../controls/OHModel");
var OHContext = require("../../controls/OHContext");
var OHConfig = require("../../controls/OHConfig");
var OHNavigation = require("../../controls/OHNavigation");
var OHView = require("../../component/OHView");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

var ScrollableTabView = require("react-native-scrollable-tab-view");

var OHAppointmentsTime = require("./OHAppointmentsTime");
var OHAppointmentsDoctor = require("./OHAppointmentsDoctor");

var backgroundTab = OHConfig.OHColor;
var TabLineStyle = { backgroundColor: "white", height: 5 };
var ColorTextTabSelected = "white";
var ColorTextTabUnSelected = "white";

var createReactClass = require("create-react-class");

var OHAppointmentsMain = createReactClass({
  lBadge: false,
  tabIndex: 0,
  lastClickTime: 0,

  getInitialState: function () {
    return {
      doctorSchedule: null,
      date: null,
      doctorId: null
    };
  },

  componentWillMount: function () {
    OHModel.registerListenerBroadCast([
      {
        broadCastName: "leftBadge",
        onReceivedBroadCast: this.leftBadge
      }
    ]);
    this.overwriteNavBar();
  },

  async componentDidMount() {
    let result = await AsyncStorage.getItem('LEFT_BADGE');
    if (result && result != "") {
      this.leftBadge(result);
    }

    var param = this.props.parameters;
    if (param && param.refer) {
      //------- GET Specialities List ---------------------------------------------------------------------------------------------
      OHModel.sendMsgToBackend(
        OHConfig.ohDomain + "/specialities?showAll=1",
        null,
        "GET",
        data => {
          OHModel.ShowFullLog(
            "OHAppointmentReason - componentDidMount - specialities : " +
            JSON.stringify(data)
          );
          if (
            data.result &&
            data.one_health_msg &&
            data.one_health_msg.length > 0
          ) {
            let list = data.one_health_msg;
            let specialityValue = "";
            for (const item of list) {
              if (
                param &&
                param.specialityId &&
                param.specialityId == item._id
              ) {
                specialityValue = item.name;
              }
            }
            if (this.ohView) {
                    this.ohView.showAlert(
              "Thông báo!",
              'Cuộc khám của bạn đã được bác sĩ chuyển đến chuyên khoa "' +
              specialityValue +
              '". Bạn vui lòng đặt lại lịch khám.',
              ["Đồng ý"],
              selectedIndex => {
                if (selectedIndex == 0) {
                }
              }
            );}
          }
        }
      );
    }
  },

  componentWillUnmount() {

  },

  reloadData: function () {
    this.setState({
      date: null,
      doctorSchedule: null,
      doctorId: null
    });
  },

  leftBadge: function (result) {
    let data = JSON.parse(result);
    if (data && data.count && data.count > 0) {
      this.lBadge = true;
    } else {
      this.lBadge = false;
    }
    this.overwriteNavBar();
  },

  onLeftButtonPress: function () {
    OHReactToNative.broadcastData("openDrawer", "{}");
  },

  onLeftButtonPopupAdsPress: function () {
    //OHReactToNative.broadcastData("openDrawer", "{}");
    OHContext.finishActivity("OHHomeMainRoot", {});
  },

  onRightButtonPress: function () {
    //------- catch double press ------------------------
    let d = new Date();
    if (d.getTime() - this.lastClickTime < 2000) {
      return;
    }
    this.lastClickTime = d.getTime();
    //------- end catch double press ---------------------
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        console.log("OHAppointmentsMain - onRightButtonPress");
        OHReactToNative.checkLocationServiceEnabled(result => {
          if (result) {
            this.props.navigator.push({
              title: "Bản đồ",
              name: "OHAppointmentMap",
              component: require("./OHAppointmentMap"),
              passProps: {
                parameters: {
                  mainCallback: this.callbackFromDoctorDetail
                }
              }
            });
          } else {
            if (this.ohView) {
              if (this.ohView) {
                    this.ohView.showAlert(
                "Thông báo",
                "Bạn chưa mở quyền truy cập location. Hãy vào cài đặt để bật tính năng này.",
                ["CÀI ĐẶT", "HỦY"],
                selectedIndex => {
                  if (selectedIndex == 0) {
                    OHReactToNative.gotoSettingLocationService();
                  }
                }
              );}
            }
          }
        });
      } else {
        this.ohView.showAlertBarMessage(OHConfig.networkError);
      }
    });
  },

  callbackFromDoctorDetail: function (doctor) {
    console.log(
      "OHAppointmentsMain - mainCallback : " + JSON.stringify(doctor)
    );
    if (this.tabIndex == 0) {
      this.setState({
        doctorSchedule: doctor,
        doctorId: doctor.doctor._id
      });
    } else {
      this.setState(
        {
          doctorSchedule: doctor,
          doctorId: doctor.doctor._id
        },
        () => {
          this.tabIndex = 0;
          this.tabBar.goToPage(0);
        },
        200
      );
    }
  },

  overwriteNavBar: function () {
    var param = this.props.parameters;
    let { navigator } = this.props;
    if (
      navigator &&
      navigator.navigationContext &&
      navigator.navigationContext.currentRoute
    ) {
      var route = navigator.navigationContext.currentRoute;
      // iOS need replace current route
      if (param) {
        // Left is Backif (param !== null) {
        if (param.specialityId || param.fromPromotion) {
        }
        if (param.popupAds) {
          route.leftBadge = this.lBadge;
          route.leftButtonTitle = "back";
          route.leftButtonIcon = require("../../image/navigation/ic_back.png");
          route.onLeftButtonPress = this.onLeftButtonPopupAdsPress;
        }
      } else {
        // Left is Menu
        route.leftBadge = this.lBadge;
        route.leftButtonTitle = "menu";
        route.leftButtonIcon = require("../../image/home/ic_menu.png");
        route.onLeftButtonPress = this.onLeftButtonPress;
      }
      route.rightButtonIcon = require("../../image/home/ic_map.png");
      route.onRightButtonPress = this.onRightButtonPress;
    }
  },

  goToReason: function (doctorSchedule, date) {
    var param = this.props.parameters;
    this.props.navigator.push({
      title: "Lí do khám bệnh",
      name: "OHAppointmentReason",
      component: require("./OHAppointmentReason"),
      passProps: {
        parameters: {
          doctorSchedule: doctorSchedule,
          date: date,
          specialityId: param && param.specialityId ? param.specialityId : "",
          appointmentId:
            param && param.appointmentId ? param.appointmentId : "",
          reason: param && param.reason ? param.reason : ""
        }
      }
    });
  },

  onSelectedDoctorSchedule: function (item) {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        if (this.state.date) {
          this.goToReason(item, this.state.date);
        } else {
          this.setState(
            {
              doctorSchedule: item,
              doctorId: item.doctor._id
            },
            () => {
              this.tabIndex = 0;
              this.tabBar.goToPage(0);
            },
            200
          );
        }
      } else {
        this.ohView.showAlertBarMessage(OHConfig.networkError);
      }
    });
  },

  onSelectedDate: function (date) {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        if (date.date) {
          if (this.state.doctorSchedule) {
            this.goToReason(this.state.doctorSchedule, date);
          } else {
            this.setState(
              {
                date: date
              },
              () => {
                this.tabIndex = 1;
                this.tabBar.goToPage(1);
              }
            );
          }
        }
      } else {
        this.ohView.showAlertBarMessage(OHConfig.networkError);
      }
    });
  },

  onChangeTab: function (tab) {
    this.tabIndex = tab.i;
    if (
      (this.state.date && tab.i == 0) ||
      (this.state.doctorSchedule && tab.i == 1) ||
      tab.i == tab.from
    ) {
      this.setState({
        date: null,
        doctorSchedule: null,
        doctorId: null
      });
    }
  },

  render() {
    let param = this.props.parameters;
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
      >
        <ScrollableTabView
          ref={ref => {
            this.tabBar = ref;
          }}
          style={styles.container}
          onChangeTab={this.onChangeTab}
          tabBarUnderlineStyle={TabLineStyle}
          tabBarBackgroundColor={backgroundTab}
          tabBarActiveTextColor={ColorTextTabSelected}
          tabBarInactiveTextColor={ColorTextTabUnSelected}
        >
          <View style={{ flex: 1 }} tabLabel="Thời gian">
            <OHAppointmentsTime
              navigator={this.props.navigator}
              doctorId={this.state.doctorId}
              district={param && param.district ? param.district : ""}
              specialityId={
                param && param.specialityId ? param.specialityId : ""
              }
              onSelectedDate={this.onSelectedDate}
              onReload={this.reloadData}
            />
          </View>
          <View style={{ flex: 1 }} tabLabel="Bác sĩ">
            <OHAppointmentsDoctor
              navigator={this.props.navigator}
              district={param && param.district ? param.district : ""}
              specialityId={
                param && param.specialityId ? param.specialityId : ""
              }
              date={this.state.date}
              onSelectedDoctorSchedule={this.onSelectedDoctorSchedule}
            />
          </View>
        </ScrollableTabView>
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white"
  },
  containerSub: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "white"
  }
});

module.exports = OHAppointmentsMain;
AppRegistry.registerComponent("OHAppointmentsMain", () => OHAppointmentsMain);
