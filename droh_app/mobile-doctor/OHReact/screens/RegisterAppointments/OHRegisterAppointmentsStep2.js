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
  NetInfo
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, ListItem, CheckBox, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from 'react-native-datepicker';
import RadioButton from 'react-native-radio-button';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHRegisterAppointmentsStep2 = createReactClass({
  isNetworkConnected: true,
  getInitialState: function() {
      // Set default FromDate = today, ToDate = nextWeek
      var now = new Date();
      var fDate = OHModel.padder(now.getDate()) + "/" + OHModel.padder(now.getMonth() + 1) + "/" + now.getFullYear();
      var nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      var tDate = OHModel.padder(nextWeek.getDate()) + "/" + OHModel.padder(nextWeek.getMonth() + 1) + "/" + nextWeek.getFullYear();
      //--------------------
      return {
        isRepeatWeek: true,
        fromDate: fDate,
        toDate: tDate
      };
  },

  _handleConnectionInfoChange: function(connectionInfo) {
      if(connectionInfo.toUpperCase() == 'NONE') {
          this.isNetworkConnected = false;
      }else{
          this.isNetworkConnected = true;
      }
  },

  componentWillMount: function(){
      tracker.trackScreenView('Đăng ký khám tại nhà - Bước 2');
      //--------------------------------------------------------------------------

      NetInfo.removeEventListener('change', this._handleConnectionInfoChange);
  },

  componentDidMount: function(){
      NetInfo.addEventListener('change', this._handleConnectionInfoChange);
      // NetInfo.fetch().done(
      //     (connectionInfo) => {
      //         this._handleConnectionInfoChange(connectionInfo);
      //     }
      // );
      NetInfo.fetch().then((connectionInfo) => {
        this._handleConnectionInfoChange(connectionInfo);
      });
      //-----------------------------------------------------------------------------------------
      let oldTimeTable = this.props.parameters.oldTimeTable;
      if(oldTimeTable.length == 1){
          let repeat_week = oldTimeTable[0].repeat_week;
          if(repeat_week == 0){
            let fDate = "";
            let tDate = "";

            let fromTemp = new Date(oldTimeTable[0].active_time);
            fDate = OHModel.padder(fromTemp.getDate()) + "/" + OHModel.padder(fromTemp.getMonth() + 1) + "/" + fromTemp.getFullYear();
            let toTemp = new Date(oldTimeTable[0].expire_time);
            tDate = OHModel.padder(toTemp.getDate()) + "/" + OHModel.padder(toTemp.getMonth() + 1) + "/" + toTemp.getFullYear();

            console.log("ISO Date from - to : " + fromTemp + " - " + toTemp);
            console.log("from - to : " + fDate + " - " + tDate);

            this.setState({
              isRepeatWeek: false,
              fromDate: fDate,
              toDate: tDate
            });
          }
      }
  },

  componentWillUnmount: function () {

  },

  // Check Date valid
  checkDateValid: function(){
    if(this.state.isRepeatWeek){
      return true;
    }

    var now = new Date();

    var parts = this.state.fromDate.split('/');                 // dd/mm/yyyy
    var fromDate = new Date(parts[2], parts[1]-1, parts[0]);    // new Date(yyyy, mm, dd);
    parts = this.state.toDate.split('/');
    var toDate = new Date(parts[2], parts[1]-1, parts[0]);

    if(now >= fromDate){
        this.ohView.showAlertBarMessage("TỪ NGÀY phải lớn hơn ngày hiện tại!");
        return false;
    }
    if(fromDate >= toDate){
        this.ohView.showAlertBarMessage("TỪ NGÀY phải bé hơn ĐẾN NGÀY!");
        return false;
    }
    return true;
  },

  // Go to step 3
  onPressNext: function(){
    if(this.isNetworkConnected){
        if(this.checkDateValid()){

          var parts = this.state.fromDate.split('/');
          var fromDate = new Date(parts[2], parts[1]-1, parts[0], 0, 0, 0, 0); // new Date(year, month, day, hours, minutes, seconds, milliseconds)
          var isoFromDate = fromDate.toISOString();

          parts = this.state.toDate.split('/');
          var toDate = new Date(parts[2], parts[1]-1, parts[0], 23, 59, 59, 0);
          var isoToDate = toDate.toISOString();

          console.log("from - to : " + fromDate + " - " + toDate);
          console.log("ISO Date from - to : " + isoFromDate + " - " + isoToDate);

          this.props.navigator.push({
              title: "Đăng ký khám tại nhà",
              name: 'OHRegisterAppointmentsStep3',
              component: require('./OHRegisterAppointmentsStep3'),
              passProps:{
                  parameters:{
                      oldTimeTable: this.props.parameters.oldTimeTable,
                      schedule: this.props.parameters.schedule,
                      isRepeatWeek: (this.state.isRepeatWeek?1:0),
                      fromDate: isoFromDate,
                      toDate: isoToDate
                  }
              },
          });
        }
    }else{
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
    }
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
              <View style={{flexDirection: 'column'}}>
                <View>
                  <Label
                      style={{
                          marginVertical: 12,
                          marginHorizontal: OHConfig.marginHorizontalApp,
                          fontSize: 14,
                          color: '#7f7f7f'
                      }}>{'THỜI GIAN KHÁM'}</Label>
                </View>
                <View style = {{borderTopWidth: 1, borderBottomWidth: 1, paddingHorizontal: OHConfig.marginHorizontalApp,
                    paddingVertical: 10, borderColor: OHConfig.borderColor, backgroundColor: 'white'}}>
                    <View style={{flexDirection:'row',alignItems:'center', marginVertical: 10}}>
                        <RadioButton
                            isSelected={this.state.isRepeatWeek} size={10}
                            onPress={()=>{this.setState({isRepeatWeek: true});}}
                            innerColor={OHConfig.OHColor}
                            outerColor={OHConfig.OHColor}/>

                            <TouchableOpacity onPress={()=>{this.setState({isRepeatWeek: true});}}>
                                <Text style={{color:OHConfig.textColor, fontSize: 14, marginLeft:10}}>
                                    {'Lặp theo tuần'}
                                </Text>
                            </TouchableOpacity>
                    </View>
                    <View style={{flexDirection:'row',alignItems:'center', marginVertical: 10}}>
                        <RadioButton isSelected={!this.state.isRepeatWeek} size={10}
                            onPress={()=>{this.setState({isRepeatWeek: false});}}
                            innerColor={OHConfig.OHColor}
                            outerColor={OHConfig.OHColor}/>

                            <TouchableOpacity onPress={()=>{this.setState({isRepeatWeek: false});}}>
                                <Text style={{color:OHConfig.textColor, fontSize: 14, marginLeft:10}}>
                                    {'Chọn thời gian'}
                                </Text>
                            </TouchableOpacity>
                    </View>
                </View>
                {
                  this.state.isRepeatWeek ? null : (
                    <View style={{backgroundColor: 'white',
                                  paddingBottom: 10,
                                  paddingHorizontal: OHConfig.marginHorizontalApp,
                                  borderBottomWidth: 1,
                                  borderColor: '#cccccc'}}>
                      <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        <Text style={{width: 100, marginTop: 10, color: OHConfig.textColor, fontSize: 14}}>
                          {'Từ ngày'}
                        </Text>
                        <DatePicker
                          style={{width: widthScreen - 140}}
                          date={this.state.fromDate}
                          mode="date"
                          format="DD/MM/YYYY"
                          confirmBtnText="Confirm"
                          cancelBtnText="Cancel"
                          minuteInterval={10}
                          onDateChange={(date) => {this.setState({fromDate: date});}}
                        />
                      </View>
                      <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        <Text style={{width: 100, marginTop: 10, color: OHConfig.textColor, fontSize: 14}}>
                          {'Đến ngày'}
                        </Text>
                        <DatePicker
                          style={{width: widthScreen - 140}}
                          date={this.state.toDate}
                          mode="date"
                          format="DD/MM/YYYY"
                          confirmBtnText="Confirm"
                          cancelBtnText="Cancel"
                          minuteInterval={10}
                          onDateChange={(date) => {this.setState({toDate: date});}}
                        />
                      </View>
                    </View>
                  )
                }
              </View>
            </KeyboardAwareScrollView>
            <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
            </Button>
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

module.exports = OHRegisterAppointmentsStep2;
AppRegistry.registerComponent('OHRegisterAppointmentsStep2', () => OHRegisterAppointmentsStep2);
