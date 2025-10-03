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
  NativeModules,
  ListView,
  RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import PropTypes from 'prop-types';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

import OHLoading from '../../../component/OHLoading';
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHHelper = require('../../../utils/OHHelper');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
import Moment from 'moment';
var TimerMixin = require('react-timer-mixin');
import { SwipeListView } from 'react-native-swipe-list-view';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAppointmentList = createReactClass({
  mixins: [TimerMixin],
  getInitialState: function () {
    this.pageCount = 1;
    this._hasMore = false;
    this.appointmentStatus = -1;
    this.dateFilterText = "";
    this.districtFilter = -1;
    this.districtFilterText = "";
    this.isFiltered = false,
      this.ds = new ListView.DataSource({ sectionHeaderHasChanged: (row1, row2) => row1 !== row2, rowHasChanged: (row1, row2) => row1 !== row2 });
    return {
      isLoading: true,
      appointmentData: [],
      doctorId: ""
    };
  },

  componentWillMount: function () {
    tracker.trackScreenView('Danh sách khám tại nhà');
    //--------------------------------------------------------------------------

    this.overwriteNavBar();
  },

  componentDidMount: function () {
    setTimeout(async () => {
      // AsyncStorage.getItem("ID").then((result) => {
      //   this.setState({
      //     doctorId: result,
      //   }, () => {
      //     this.getAppointmentListWithStatus(this.pageCount)
      //   })
      // }).done();
      try {
        const result = await AsyncStorage.getItem('ID')
          this.setState({
            doctorId: result,
          }, () => {
            this.getAppointmentListWithStatus(this.pageCount)
          })
      } catch(e) {
        // error reading value
      }
    }, 800);
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    let currentRoute = navigator.navigationContext.currentRoute;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      currentRoute.onRightButtonPress = this.onRightButtonPress;
      currentRoute.rightButtonIcon = require("../../../image/navigation/ic_filter.png");
    }
  },

  onRightButtonPress: function () {
    this.props.navigator.push({
      title: "Cài đặt lọc danh sách",
      name: 'OHAppointmentFilter',
      component: require('../../Medical/Appointment/OHAppointmentFilter'),
      passProps: {
        parameters: {
          appointmentStatus: this.appointmentStatus,
          dateFilterText: this.dateFilterText,
          selectedDistrict: this.districtFilter,
          districtFilterText: this.districtFilterText,
          onFilterChange: this.onFilterChange,
        }
      },
    });
  },

  onFilterChange: function (status, dateText, district, districtText) {
    this._hasMore = false
    this.pageCount = 1
    this.appointmentStatus = status
    this.dateFilterText = dateText
    this.districtFilter = district
    this.districtFilterText = districtText
    if (this.districtFilter != -1 || this.dateFilterText != "" || this.appointmentStatus != -1) {
      this.isFiltered = true
    } else {
      this.isFiltered = false
    }
    this.getAppointmentListWithStatus(this.pageCount)
  },

  loadMoreData: function () {
    this._hasMore = true
    this.getAppointmentListWithStatus(this.pageCount);
  },

  onRefresh: function () {
    this.pageCount = 1
    this._hasMore = false
    this.setState({
      isLoading: true,
    });
    this.getAppointmentListWithStatus(this.pageCount);
    setTimeout(() => {
      this.setState({
        isLoading: false
      });
    }, 10000);
  },

  getAppointmentListWithStatus: function (page) {
    var url = OHConfig.ohDomain + "/appointments?doctor=" + this.state.doctorId + "&&page=" + page
    if (this.appointmentStatus != -1) url = url + "&&status=" + this.appointmentStatus
    if (this.dateFilterText != "") url = url + "&date=" + OHModel.convertJSDate(this.dateFilterText)
    if (this.districtFilter != -1) url = url + "&district=" + this.districtFilter

    var _body = {};
    OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedAppointmentList)
  },

  onDataReceivedAppointmentList: function (responseData) {
    if (responseData.result == "true") {
      let newData = []
      if (this._hasMore) {
        newData = this.state.appointmentData.concat(responseData.one_health_msg)
        if (responseData.one_health_msg.length > 0) {
          this.pageCount++
        }
      } else {
        newData = responseData.one_health_msg.slice();
        if (responseData.one_health_msg.length > 0) {
          this.pageCount = 2
        }
      }
      newData.sort(function (a, b) {
        if (a.appointment_time > b.appointment_time) //appointment_time created_time
          return -1;
        if (a.appointment_time < b.appointment_time)
          return 1;
        return 0;
      });
      this.setState({
        appointmentData: newData,
        isLoading: false
      });
    } else {
      this.setState({
        isLoading: false
      });
    }
    this._hasMore = false
  },

  onPressItem: function (data) {
    this.props.navigator.push({
      title: "Chi tiết đặt khám",
      name: 'OHExaminationDetail',
      component: require('../../Medical/Appointment/OHAppointmentDetail'),
      passProps: {
        parameters: {
          data: data,
          onUpdateAppointment: this.onUpdateAppointment
        }
      },
    });
  },

  onUpdateAppointment: function () {
    this.pageCount = this.pageCount - 1 //previous page
    this.getAppointmentListWithStatus(this.pageCount)
  },

  onConfirmDelete: function (item) { // Waiting API Phu Pham

  },

  renderRefreshControl() {
    return (
      <RefreshControl
        style={{ backgroundColor: "transparent" }}
        refreshing={this.state.isLoading}
        onRefresh={this.onRefresh}
        tintColor="#4d4d4d"
        title={"Cập nhật"}
        titleColor="#4d4d4d"
        colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
        progressBackgroundColor="#ffffff"
      />
    );
  },

  renderListViewData(dataList) {
    var data = {};
    var sectionIds = [];

    dataList.map((item) => {
      var section = OHHelper.getDistanceTimeFormat(item.appointment_time)
      if (sectionIds.indexOf(section) === -1) {
        sectionIds.push(section);
        data[section] = [];
      }
      data[section].push(item);
    });
    return { data, sectionIds };
  },

  _renderSectionHeader: function (data, sectionID) {
    return (
      <View style={[styles.container, { backgroundColor: OHConfig.backgroundColor }]}>
        <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
          <Text style={{ fontSize: 16, color: '#7f7f7f' }}>{sectionID}</Text>
        </View>
        <View style={{ height: 1, backgroundColor: OHConfig.borderColor }} />
      </View>
    );
  },

  _renderItem: function (data, sectionID, rowID) {
    return (
      <View style={{ flex: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
        <TouchableOpacity style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10 }}
          onPress={() => this.onPressItem(data)}>
          <View style={{ flexDirection: 'row' }}>
            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{"Bệnh nhân: "}</Text>
            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{OHModel.getFullName(data.patient)}</Text>
          </View>
          <View style={{ flexDirection: 'row', marginTop: 5 }}>
            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{"Thời gian: "}</Text>
            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{OHHelper.getHourMinutesFormat(data.appointment_time)}</Text>
          </View>
          <View style={{ flexDirection: 'row', fontSize: 15, marginTop: 5 }}>
            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{"Trạng thái: "}</Text>
            <Text style={{ fontSize: 16, color: OHConfig.statusList[data.status - 1].color }}>{OHConfig.statusList[data.status - 1].text}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  },

  renderEmpty: function () {
    var nullText = 'Không có lịch khám nào '
    var arrText = []
    if (this.appointmentStatus != -1) arrText.push(OHConfig.statusList[this.appointmentStatus - 1]["text"])
    if (this.dateFilterText != "") arrText.push(this.dateFilterText)
    if (this.districtFilter != -1) arrText.push(this.districtFilterText)
    if (this.isFiltered) {
      nullText = nullText + "được lọc theo: " + arrText.join(', ')
    }
    return (
      <ScrollView style={styles.container}
        refreshControl={this.renderRefreshControl()}
      >
        <OHNullScreen text={nullText} />
      </ScrollView>
    );
  },

  renderListView: function () {
    let dataSource = this.ds.cloneWithRowsAndSections([]);
    if (this.state.appointmentData.length > 0) {
      let { data, sectionIds } = this.renderListViewData(this.state.appointmentData);
      dataSource = this.ds.cloneWithRowsAndSections(data, sectionIds)
    }
    var arrText = []
    if (this.appointmentStatus != -1) arrText.push(OHConfig.statusList[this.appointmentStatus - 1]["text"])
    if (this.dateFilterText != "") arrText.push(this.dateFilterText)
    if (this.districtFilter != -1) arrText.push(this.districtFilterText)
    var nullText = 'Kết quả cho lọc theo: ' + arrText.join(', ')
    return (
      <View style={{ flex: 1 }}>
        {this.isFiltered &&
          <View style={{ padding: 12, borderColor: OHConfig.borderColor, borderWidth: 1, backgroundColor: 'white' }}>
            <Text>{nullText}</Text>
          </View>
        }
        <SwipeListView
          dataSource={dataSource}
          renderRow={this._renderItem}
          renderSectionHeader={this._renderSectionHeader}
          enableEmptySections={true}
          refreshControl={this.renderRefreshControl()}
          onEndReached={this.loadMoreData}
          onEndReachedThreshold={200}
          renderHiddenRow={
            (item) => (
              <TouchableOpacity style={styles.rowBack}
                onPress={this.onConfirmDelete}>
                <Text></Text>
                <Text style={[styles.text, { color: 'white' }]}>Xoá</Text>
              </TouchableOpacity>
            )
          }
          rightOpenValue={-75}
          disableRightSwipe={true}
          disableLeftSwipe={true}
        />
      </View>
    );
  },

  renderLoading: function () {
    return (
      <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
    );
  },

  render() {
    let view = [];
    if (this.state.appointmentData.length > 0) {
      view.push(this.renderListView());
    } else if (this.state.isLoading) {
      view.push(this.renderLoading());
    } else {
      view.push(this.renderEmpty());
    }

    return (
      <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        {view}
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
    flex: 1,
    backgroundColor: 'white'
  },
  rowBack: {
    alignItems: 'center',
    backgroundColor: 'red',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingRight: 20,
  },
});
module.exports = OHAppointmentList;
AppRegistry.registerComponent('OHAppointmentList', () => OHAppointmentList);
