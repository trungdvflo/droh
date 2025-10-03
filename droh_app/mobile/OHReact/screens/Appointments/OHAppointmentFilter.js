/**
 * Created by Hieu Le
 * 09/06/2017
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

import PropTypes from 'prop-types';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSelect = require('../../component/OHSelect');
var OHInputTextDateTime = require('../../component/OHInputTextDateTime');

var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHAppointmentFilter = createReactClass({

  getInitialState: function () {
    return {
      status: this.props.parameters.appointmentStatus,
      ohDate: this.props.parameters.dateFilterText,
      listDistrict: [],
      district: this.props.parameters.selectedDistrict,
      textDistrict: this.props.parameters.districtFilterText,
      textStatus: '',
      isLoading: true,
      patientId: ''
    };
  },

  componentWillMount: function () {
    this.overwriteNavBar()
  },

  componentDidMount: function () {
    if (this.ohView && this.state.isLoading) {
      this.ohView.showProgressBar();
    }
    setTimeout(() => {
      this.getAppointmentDistricts()
    }, 500);
  },

  async getAppointmentDistricts() {
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      this.setState({
        patientId: result,
      }, () => {
        var url = OHConfig.ohDomain + '/appointments/district?patient=' + this.state.patientId
        var _body = {}
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedAppointmentDistrict)
      });
    }
  },

  onDataReceivedAppointmentDistrict: function (responseData) {
    var listDistrict = []
    if (responseData.result == 'true') {
      if (responseData.one_health_msg) {
        for (var i in responseData.one_health_msg) {
          listDistrict.push({
            district_id: responseData.one_health_msg[i].district_id,
            vi_name: responseData.one_health_msg[i].vi_name,
            en_name: responseData.one_health_msg[i].en_name,
            text: responseData.one_health_msg[i].vi_name,
            id: responseData.one_health_msg[i]._id,
            value: responseData.one_health_msg[i].district_id,
          })
        }
        this.setState({
          listDistrict: listDistrict,
          isLoading: false
        })
        if (this.ohView && !this.state.isLoading) {
          this.ohView.hideProgressBar();
        }
      }
    } else {
      console.log("Khong load dc danh sach Quận")
      setTimeout(() => {
        this.setState({ isLoading: false })
      }, 500);
    }
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    let currentRoute = navigator.navigationContext.currentRoute;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      currentRoute.onRightButtonPress = this.onRightButtonPress;
      currentRoute.rightButtonIcon = require("../../image/navigation/ic_filter_clear.png");
      currentRoute.onLeftButtonPress = this.onLeftButtonPress;
    }
  },

  onLeftButtonPress: function () {
    if (this.props.parameters.onFilterChange)
      this.props.parameters.onFilterChange(this.state.status, this.state.ohDate, this.state.district, this.state.textDistrict);
    if (this.props.navigator)
      this.props.navigator.pop();
  },

  onRightButtonPress: function () {
    this.setState({
      status: -1,
      ohDate: '',
      district: -1,
    })
  },

  onSelectedDistrict: function (value, text) {
    if (!this.state.listDistrict || this.state.listDistrict.length == 0) {
      this.ohView.showAlertBarMessage('Bạn chưa có lịch khám nào!')
    } else {
      this.setState({
        district: value,
        textDistrict: text
      })
    }
  },

  onSelectedStatus: function (value, text) {
    this.setState({
      status: value,
      textStatus: text
    });
  },

  onDateChangeDate: function (date, isValid) {
    if (isValid) {
      this.setState({
        ohDate: OHModel.formatStringToDate(date),
      });
    }
  },

  render() {
    return (
      <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        <ScrollView style={{ backgroundColor: 'white' }}>
          {
            <View style={{ flex: 1 }}>
              <View style={{ marginTop: 10, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginHorizontal: OHConfig.marginHorizontalApp }}>
                <OHSelect text={'Theo trạng thái'} list={OHConfig.statusList} valueSelected={this.state.status} navigator={this.props.navigator}
                  onSelected={(v, t) => this.onSelectedStatus(v, t)}
                />
              </View>
              <OHInputTextDateTime placeholder={'Theo ngày (DD/MM/YYYY)'} value={OHModel.formatDate(this.state.ohDate)} onTextChanged={(date, isValid) => this.onDateChangeDate(date, isValid)} />
              {
                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                  <OHSelect text={'Theo Quận/Huyện'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator}
                    onSelected={(v, t) => this.onSelectedDistrict(v, t)}
                  />
                </View>
              }
            </View>
          }
        </ScrollView>
      </OHView>
    );
  }
})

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
    // justifyContent: 'flex-start',
    // alignItems: 'flex-start',
    backgroundColor: 'white'
  },
  buttonView: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#cccccc'
  },
  itemView: {
    height: 60,
    backgroundColor: 'white',
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row'
  }
});

module.exports = OHAppointmentFilter;
AppRegistry.registerComponent('OHAppointmentFilter', () => OHAppointmentFilter);
