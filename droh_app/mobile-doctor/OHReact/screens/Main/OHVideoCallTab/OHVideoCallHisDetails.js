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
  ScrollView,
  NativeModules,
  DatePickerAndroid
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import Moment from 'moment';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHVideoCallHisDetails = createReactClass({

  listMyHealth: {
      id: 0,
      text: 'Cuộc gọi video',
      status: 1,
      amount: 12,
      time: "15:30 01/04/2017",
      type: 2,
      io: 1,
      to: "Bác sĩ: Phạm Hoàng Minh Phú",
      timeCall: "06:30",
      transID: "123456789"
  },

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function(){
      tracker.trackScreenView('Tab Cuộc gọi - Xem chi tiết');
      //--------------------------------------------------------------------------

      this.sendMsgToBackendPaymentHisDetails();
  },

  sendMsgToBackendPaymentHisDetails: function() {
      var url = OHConfig.ohDomain + '/call-history/' + this.props.parameters.id + "?type_user=doctor";
      var _body = {};
      console.log("[React] _body: "+ JSON.stringify(_body));
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPaymentHisDetails);
  },

  onDataReceivedPaymentHisDetails: function(responseData) {
      console.log("[React] Received result: "+ JSON.stringify(responseData));
      if (responseData.result == "true") {
          if(responseData.one_health_msg && responseData.one_health_msg[0]) {
              this.setState({
                  itemPaymentHisDetails: responseData.one_health_msg[0],
              });
          }
      }
  },

  getTitle: function(item) {

      var title = "";
      if(item && item.in_out == 1) {
          title = this.getNameCashInFromType(item.cash_in.type);
      } else if (item && item.in_out == 2) {
          title = this.getNameCashOutFromType(item.cash_out.type);
      } else {
          title = "KHÔNG XÁC ĐỊNH";
      }
      return title;

  },

  getDetails: function(item) {
      var result = null;
      if(item && item.in_out == 1) {
          result = this.getDetailsCashIn(item);
      } else if (item && item.in_out == 2) {
          result = this.getDetailsCashOut(item);
      } else {
          result = null;
      }
      return result;
  },

  getDetailsCashOut: function(item) {
      var result = null;
      switch (item.cash_out.type) {
        case "-1":
          return result;
          break;
        case "1":
          if(item && item.cash_out && item.cash_out.call_history) {
              var name = OHModel.getFullName(item.cash_out.call_history.to);
              var time = this.formatTime(item.cash_out.call_history.duration)
              result = (<View>
                            <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5}}>
                                <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Gọi đến:</Text>
                                <Text style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{name}</Text>
                            </View>
                            <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5}}>
                                <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Thời gian</Text>
                                <Text style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{time}</Text>
                            </View>
                        </View>);

          }
          return result;
          break;
        case "2":
          return result;
          break;
        default:
          return result;
          break;
      }
  },

  getDetailsCashIn: function(item) {
      var result = null;
      switch (item.transaction.type) {
        case -1:
          return result;
          break;
        case 1:

          if(item && item.transaction && item.transaction.card_info) {

              var cardNumber = item.transaction.card_info.card_num;

              result = (<View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5}}>
                            <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Số thẻ:</Text>
                            <Text style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{cardNumber}</Text>
                        </View>)

          }

          return result;
          break;
        case 2:
          return result;
          break;
          return result;
          break;
        default:
          return result;
          break;
      }
  },

  formatTime: function(time) {
      var hour = Math.floor(time /3600);
      var minute = Math.floor((time - hour*3600)/60);
      var seconds = time - (hour*3600 + minute*60);
      if(hour != 0) {
          return this.renderTimerHour(hour, minute, seconds);
      } else {
          return this.renderTimer(minute, seconds);
      }
  },

  renderTimerHour(hour, minute, seconds) {
      var timeCall = ((hour < 10) ? ("0" + hour) : hour) + ":" + ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds);
      return timeCall;
  },

  renderTimer(minute, seconds) {
      var timeCall = ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds);
      return timeCall;
  },

  getNameCashInFromType: function(type) {
      switch (type) {
        case "-1":
          return "KHÔNG XÁC ĐỊNH"
          break;
        case "1":
          return "NẠP ĐIỂM"
          break;
        case "2":
          return "CHAT VỚI BÁC SĨ"
          break;
        default:
          return "KHÔNG XÁC ĐỊNH"
          break;
      }
  },

  getNameCashOutFromType: function(type) {
      switch (type) {
        case "-1":
          return "KHÔNG XÁC ĐỊNH"
          break;
        case "1":
          return "CUỘC GỌI VIDEO"
          break;
        case "2":
          return "CHAT VỚI BÁC SĨ"
          break;
        default:
          return "KHÔNG XÁC ĐỊNH"
          break;
      }
  },

  getTransIdCashOut: function(item) {
      return item.tran_id;
  },

  getTransIdCashIn: function(item) {
      var result = "";
      switch (item && item.transaction && item.transaction.type) {
        case -1:
          return ""
          break;
        case 1:
          if(item && item.transaction && item.transaction.card_info) {
              result = item.transaction.card_info._id
          }
          return result;
          break;
        case 2:
          return "CHAT VỚI BÁC SĨ"
          break;
        default:
          return ""
          break;
      }
  },

  getTransId: function(item) {
      var transId = "";
      if(item && item.in_out == 1) {
          transId = this.getTransIdCashIn(item);
      } else if (item && item.in_out == 2) {
          transId = this.getTransIdCashOut(item);
      } else {
          transId = "";
      }
      return transId;
  },

  renderDetails: function() {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 10, borderColor: OHConfig.borderColor}}>
              <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                  <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CHI TIẾT</Text>
              </View>
              <View style={{width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', paddingVertical: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                  {this.getDetails(this.state.itemPaymentHisDetails)}
              </View>
          </View>
      );
  },

  renderTransID: function() {
      return (
          <View style={{width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, backgroundColor: 'white', paddingVertical: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
              <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Mã giao dịch: </Text>
              <Text style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{this.getTransId(this.state.itemPaymentHisDetails)}</Text>
          </View>
      );
  },

  renderHead: function() {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', paddingBottom: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
              <Text style={{color: OHConfig.textColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 18}}>{this.getTitle(this.state.itemPaymentHisDetails)}</Text>
              <View style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                  <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Số tiền: </Text>
                  <Text style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{(this.state.itemPaymentHisDetails) ? (this.state.itemPaymentHisDetails.value + 'đ') : ""}</Text>
              </View>
              <View style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                  <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Trạng thái: </Text>
                  <Text style={{flex: 1, color: (this.listMyHealth.status == 1) ? OHConfig.OHColor : 'red', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{(((this.state.itemPaymentHisDetails) ? this.state.itemPaymentHisDetails.status : -1) == 1) ? "Thành công" : "Thất bại"}</Text>
              </View>
              <View style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                  <Text style={{flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>Thời gian: </Text>
                  <Text style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{OHModel.convertTime(new Date((this.state.itemPaymentHisDetails) ? this.state.itemPaymentHisDetails.modified_time : 0).getTime())}</Text>
              </View>
          </View>
      );
  },

  render() {

    return (
        <ScrollView style={styles.containerRoot}>
            {this.renderHead()}
            {this.renderTransID()}
            {this.renderDetails()}
        </ScrollView>
    );
  },
});

const styles = StyleSheet.create({
  containerRoot: {
      backgroundColor: OHConfig.backgroundColor
  },
  container: {
      flex: 1,
      backgroundColor: "white",
  },
  containerSub: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-start'
  },
});

module.exports = OHVideoCallHisDetails;
AppRegistry.registerComponent('OHVideoCallHisDetails', () => OHVideoCallHisDetails);
