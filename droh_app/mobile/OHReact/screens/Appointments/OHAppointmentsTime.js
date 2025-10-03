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
  Dimensions,
  ScrollView,
  FlatList
} from "react-native";

import {
  Container,
  Header,
  Title,
  Content,
  Button,
  Item,
  Label,
  Input,
  Body,
  Left,
  Right,
  Icon,
  Form,
  Text,
  Spinner
} from "native-base";
import { Agenda } from "react-native-calendars";
import { LocaleConfig } from "react-native-calendars";
import PropTypes from "prop-types";
import {
  GoogleAnalyticsTracker,
  GoogleAnalyticsSettings,
  GoogleTagManager
} from "react-native-google-analytics-bridge";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../../redux/action/index";

var OHReactToNative = require("../../native/OHReactToNative");
var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHNavigation = require("../../controls/OHNavigation");
var OHView = require("../../component/OHView");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

var createReactClass = require("create-react-class");
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

LocaleConfig.locales["vi"] = {
  monthNames: [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12"
  ],
  monthNamesShort: [
    "Thg 1",
    "Thg 2",
    "Thg 3",
    "Thg 4",
    "Thg 5",
    "Thg 6",
    "Thg 7",
    "Thg 8",
    "Thg 9",
    "Thg 10",
    "Thg 11",
    "Thg 12"
  ],
  dayNames: [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy"
  ],
  dayNamesShort: ["CN", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy"]
  // dayNamesShort: ['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'],
};

LocaleConfig.defaultLocale = "vi";

var OHApptsMain = createReactClass({
  propTypes: {
    onSelectedDate: PropTypes.func
  },

  getInitialState: function () {
    var currentDate = new Date();
    return {
      selected: currentDate,
      minDate: currentDate,
      maxDate: currentDate,
      items: {},
      pastScrollRange: 0,
      futureScrollRange: 3,
      doctorId: this.props.doctorId
    };
  },

  componentWillMount: function () {
    tracker.trackScreenView("Đặt lịch khám - Danh sách thời gian");
    AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_DANH_SACH_THOI_GIAN,{note: FacebookAppEventKeys.DLK});
    //--------------------------------------------------------------------------
  },

  componentDidMount: function () {
    setTimeout(() => {
      if (this.ohView) {
        // this.ohView.showProgressBar();
      }
      this.getVisibleDates(this.state.doctorId);
    }, 1000);
  },
  componentWillReceiveProps: function (props) {
    const state = this.state;
    if (props.doctorId != state.doctorId) {
      setTimeout(() => {
        var currentDate = new Date();
        this.setState(
          {
            minDate: currentDate,
            maxDate: currentDate,
            items: {},
            doctorId: props.doctorId
          },
          () => {
            if (this.ohView) {
              this.ohView.showProgressBar();
            }
            this.getVisibleDates(props.doctorId);
          }
        );
      }, 200);
    }
  },

  getVisibleDates: function (doctorId) {
    var url = OHConfig.ohDomain + "/schedules/dateAvailable";
    const { GlobalAction } = this.props;
    var specialityId = this.props.specialityId;
    if (specialityId && specialityId != "") {
      if (url.indexOf("?") > 0) {
        url = url + "&speciality=" + specialityId;
      } else {
        url = url + "?speciality=" + specialityId;
      }
    } else {
      if (url.indexOf("?") > 0) {
        url = url + "&family_doctor=1";
      } else {
        url = url + "?family_doctor=1";
      }
    }
    var district = this.props.district;
    if (district && district != "") {
      if (url.indexOf("?") > 0) {
        url = url + "&district=" + district;
      } else {
        url = url + "?district=" + district;
      }
    }
    if (doctorId && doctorId != "") {
      if (url.indexOf("?") > 0) {
        url = url + "&";
      } else {
        url = url + "?";
      }
      url = url + "user=" + doctorId;
    }
    var _body = {};
    //OHModel.sendMsgToBackend(url, _body, "GET", this.onReceiveVisibleDates);
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "GET" },
      (response)=> this.onReceiveVisibleDates(response)
    );
  },

  timeToString(d) {
    var month = d.getMonth() + 1;
    var day = d.getDate();
    var year = d.getFullYear();
    if (month < 10) month = "0" + month;
    if (day < 10) day = "0" + day;
    return [year, month, day].join("-");
  },
  onReceiveVisibleDates: function (responseData) {
    console.log("onReceiveVisibleDates__", responseData);
    if (responseData.result == "true") {
      const dates = responseData.one_health_msg;
      const size = dates.length;
      if (size > 0) {
        const maxDate = new Date(dates[size - 1]);
        for (let i = 0; i < size; i++) {
          this.state.items[dates[i]] = [{ name: "Loading..." }];
        }
        const day = new Date();
        var oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
        const length = Math.round(
          Math.abs((maxDate.getTime() - day.getTime()) / oneDay)
        );
        for (let i = 0; i < length; i++) {
          var nextDate = new Date();
          nextDate.setDate(day.getDate() + i);
          const strTime = this.timeToString(nextDate);
          if (!this.state.items[strTime]) {
            this.state.items[strTime] = [];
          }
        }
        const newItems = {};
        Object.keys(this.state.items).forEach(key => {
          newItems[key] = this.state.items[key];
        });
        this.setState(
          {
            items: newItems,
            maxDate
          },
          () => {
            this.onWeekChange(day);
          }
        );
      } else {
        setTimeout(() => {
          this.props.onReload();

          var currentDate = new Date();
          this.setState({
            minDate: currentDate,
            maxDate: currentDate,
            items: {},
            doctorId: ''
          }, () => {
            if (this.ohView) {
              this.ohView.showProgressBar();
            }
            this.getVisibleDates("");
          });
        }, 500);

        setTimeout(() => {
          if (this.ohView) {
            this.ohView.hideProgressBar();
          }
          if(this.ohView !== null){
            this.ohView.showAlertView(
              "Thất bại",
              "Bạn không thể đăng ký lúc này do không có bác sĩ đăng ký khám hoặc lịch khám đã đầy",
              ["Đồng Ý"],
              selectedIndex => {
                if (selectedIndex == 0) {
                  OHContext.finishActivity("OHAppointmentsRoot", {});
                }
              },
              false,
              null,
              true
            );
          }
        }, 1000);
      }
    } else {
      // const { GlobalReducer } = this.props;
      // if (!GlobalReducer.tokenNotFound) {
      //   if (this.ohView) {
      //     this.ohView.hideProgressBar();
      //   }
      //   this.ohView.showAlertBarMessage(responseData.error);
      // }
      if (this.ohView) {
        this.ohView.hideProgressBar();
      }
      this.ohView.showAlertBarMessage(responseData.error);
    }
  },
  onSelectedDay: function (day) {
    const date = new Date(day.dateString);
    this.state.selected = date;
    if (date.getDay() == 0 || date.getDay() > 4) {
      var nextMonday = new Date(day.dateString);
      nextMonday.setDate(date.getDate() + 1);
      this.onWeekChange(nextMonday);
    }
  },
  onWeekChange(day) {
    var url =
      OHConfig.ohDomain + "/schedules/week?start_date=" + day.toISOString();
    var specialityId = this.props.specialityId;
    const { GlobalAction } = this.props;
    if (specialityId && specialityId != "") {
      if (url.indexOf("?") > 0) {
        url = url + "&speciality=" + specialityId;
      } else {
        url = url + "?speciality=" + specialityId;
      }
    } else {
      if (url.indexOf("?") > 0) {
        url = url + "&family_doctor=1";
      } else {
        url = url + "?family_doctor=1";
      }
    }
    var district = this.props.district;
    if (district && district != "") {
      if (url.indexOf("?") > 0) {
        url = url + "&district=" + district;
      } else {
        url = url + "?district=" + district;
      }
    }
    var doctorId = this.state.doctorId;
    if (doctorId && doctorId != "") {
      if (url.indexOf("?") > 0) {
        url = url + "&";
      } else {
        url = url + "?";
      }
      url = url + "user=" + doctorId;
    }
    var _body = {};
    //OHModel.sendMsgToBackend(url, _body, "GET", this.onReceiveVisibleTimes);
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "GET" },
      (response) => this.onReceiveVisibleTimes(response)
    );
  },
  onReceiveVisibleTimes: function (responseData) {
    if (responseData.result == "true") {
      const dates = responseData.one_health_msg;
      const size = dates.length;
      dates.sort(function (a, b) {
        return a.time_set.from - b.time_set.from;
      });
      for (let i = 0; i < size; i++) {
        const date = dates[i];
        const times = date.time_set;
        times.sort(function (a, b) {
          return a.from - b.from;
        });
        const timesSize = times.length;
        const dateString = this.timeToString(new Date(date.date));
        this.state.items[dateString] = [];
        for (var j = 0; j < timesSize; j++) {
          const time = times[j];
          this.state.items[dateString].push({
            name:
              OHModel.numberToTimeFormat(time.from) +
              " - " +
              OHModel.numberToTimeFormat(time.to),
            from: time.from,
            to: time.to,
            date: dateString
          });
        }
      }
      const newItems = {};
      Object.keys(this.state.items).forEach(key => {
        newItems[key] = this.state.items[key];
      });
      this.setState({
        items: newItems
      });
      if (this.ohView) {
        this.ohView.hideProgressBar();
      }
    } else {
      // const { GlobalReducer } = this.props;
      // if (!GlobalReducer.tokenNotFound) {
      //   if (this.ohView) {
      //     this.ohView.hideProgressBar();
      //   }
      //   this.ohView.showAlertBarMessage(responseData.error);
      // }
      if (this.ohView) {
        this.ohView.hideProgressBar();
      }
      this.ohView.showAlertBarMessage(responseData.error);
    }
  },

  renderItem(item, firstItemInDay) {
    return (
      <View style={styles.item}>
        <TouchableOpacity
          style={{ flex: 1, justifyContent: "center" }}
          onPress={() => this.props.onSelectedDate(item)}
          underlayColor="red"
        >
          <Text
            style={{
              color: OHConfig.OHColor,
              fontSize: 16,
              fontWeight: "bold"
            }}
          >
            {item.name}
          </Text>
        </TouchableOpacity>
      </View>
    );
  },
  renderEmptyDate() {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text style={{ color: OHConfig.secondTextColor }}>
          Không có bác sĩ đăng ký khám
        </Text>
      </View>
    );
  },

  render() {
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
        backgroundColor="white"
      >
        <Agenda
          items={this.state.items}
          // loadItemsForMonth={this.loadItems}
          renderItem={this.renderItem}
          renderEmptyDate={this.renderEmptyDate}
          minDate={this.state.minDate}
          maxDate={this.state.maxDate}
          headerHeight={80}
          itemHeight={50}
          dividerHeight={10}
          onWeekChange={this.onWeekChange}
          onDayChange={this.onSelectedDay}
          onDayPress={this.onSelectedDay}
          // pastScrollRange={this.state.pastScrollRange}
          // futureScrollRange={this.state.futureScrollRange}
          firstDay={1}
        />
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
  },
  item: {
    backgroundColor: "white",
    flex: 1,
    justifyContent: "center",
    borderRadius: 5,
    padding: 10
  }
});

// reducer
const mapStateToProps = state => ({
  GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
  GlobalAction: bindActionCreators(GlobalAction, dispatch)
});

const OHApptsMainSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHApptsMain);

module.exports = OHApptsMainSaga;
AppRegistry.registerComponent("OHApptsMain", () => OHApptsMainSaga);
