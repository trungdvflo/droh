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
  Switch,
  NetInfo
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from 'react-native-datepicker';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHRegisterAppointmentsStep1 = createReactClass({
  isNetworkConnected: true,
  oldTimeTable: [],
  getInitialState: function() {
      return {
          enableRegister: false,
          waitingRegister: false,
          tabId: 1, // monday
          fromTime: "07:00",
          toTime: "11:00",
          listCN: [],
          listT2: [],
          listT3: [],
          listT4: [],
          listT5: [],
          listT6: [],
          listT7: []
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
      tracker.trackScreenView('Đăng ký khám tại nhà - Bước 1');
      //--------------------------------------------------------------------------

      NetInfo.removeEventListener('change', this._handleConnectionInfoChange);
  },

  componentDidMount: async function(){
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
      // AsyncStorage.getItem("ID").then((result) => {
      //     var url = OHConfig.ohDomain + '/schedules/users/' + result;
      //     var _body = {};
      //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedGetRegisterAppointments);
      // }).done();
      try {
        const result = await AsyncStorage.getItem('ID')
          var url = OHConfig.ohDomain + '/schedules/users/' + result;
          var _body = {};
          OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedGetRegisterAppointments);
      } catch(e) {
        // error reading value
      }
  },

  // Get Schedules From Backend
  onDataReceivedGetRegisterAppointments: function(responseData) {
    console.log("OHRegisterAppointmentsStep1 - onDataReceivedGetRegisterAppointments: "+ JSON.stringify(responseData));
    if (responseData.result == "true") {
        this.oldTimeTable = responseData.one_health_msg;
        if(this.oldTimeTable.length == 1){
            this.setTimeTable();
        }
    } else {
        var msg = (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "";
        this.ohView.showAlert("Thất bại", msg, ["Đóng"], (indexSelected) => {

        });
    }
  },

  setTimeTable: function(){
      let arrCN = [];
      let arrT2 = [];
      let arrT3 = [];
      let arrT4 = [];
      let arrT5 = [];
      let arrT6 = [];
      let arrT7 = [];

      let schedule = this.oldTimeTable[0].schedule; // list schedules
      for(let i=0; i<schedule.length; i++){
          let arrDay = schedule[i];
          switch (arrDay.day_of_week) {
            case 0: // CN
              arrCN = this.getListTime(arrDay.time_set);
              break;
            case 1: // T2
              arrT2 = this.getListTime(arrDay.time_set);
              break;
            case 2: // T3
              arrT3 = this.getListTime(arrDay.time_set);
              break;
            case 3: // T4
              arrT4 = this.getListTime(arrDay.time_set);
              break;
            case 4: // T5
              arrT5 = this.getListTime(arrDay.time_set);
              break;
            case 5: // T6
              arrT6 = this.getListTime(arrDay.time_set);
              break;
            case 6: // T7
              arrT7 = this.getListTime(arrDay.time_set);
              break;
          }
      }

      let visible = false;
      if(!this.oldTimeTable[0].disabled || this.oldTimeTable[0].disabled == 0){
        visible = true;
      }
      let waiting = false;
      if(this.oldTimeTable[0].status && this.oldTimeTable[0].status == -1){
        waiting = true;
      }
      //------ set default schedules ------------------------------------
      this.setState({
          enableRegister: visible,
          waitingRegister: waiting,
          listCN: arrCN,
          listT2: arrT2,
          listT3: arrT3,
          listT4: arrT4,
          listT5: arrT5,
          listT6: arrT6,
          listT7: arrT7
      });
  },

  getListTime: function(arrTime){
    let arrResult = [];
    for(let j=0; j<arrTime.length; j++){
      let itemTime = {
        fromTime: this.convertMinutesToTime(arrTime[j].from),
        toTime: this.convertMinutesToTime(arrTime[j].to)
      }
      arrResult.push(itemTime);
    }
    return arrResult;
  },

  convertMinutesToTime: function(minutes){  // 435 --> "07:15"
      let hh = OHModel.padder(Math.floor(minutes/60));
      let mm = OHModel.padder(minutes%60);
      let time = hh + ":" + mm;
      return time;
  },

  //-------------------------------------------------------------------------------
  convertTimeToMinutes: function(time){  // "07:15" --> 435
      let parts = time.split(":");
      let minutes = parseInt(parts[0]*60) + parseInt(parts[1]);
      return minutes;
  },

  createJsonSchedule: function(dayOfWeek, arrData){
      let timeSet = [];
      for(let i=0; i<arrData.length; i++){
        let from = this.convertTimeToMinutes(arrData[i].fromTime);
        let to = this.convertTimeToMinutes(arrData[i].toTime);
        let itemTime = {
            "from": from,
            "to": to
        };
        timeSet.push(itemTime);
      }
      let itemSchedule = {
        "day_of_week": dayOfWeek,
        "time_set": timeSet
      };
      return itemSchedule;
  },

  checkValidSchedule: function(schedule){
    if(schedule.length == 0){
      this.ohView.showAlertBarMessage("Vui lòng thêm giờ khám");
      return false;
    }
    return true;
  },

  // Go to step 2
  onPressNext: function(){
    if(this.isNetworkConnected){
        // Create json data ----------------------------------------------------------
        var schedule = [];
        if(this.state.listCN.length > 0){
            schedule.push(this.createJsonSchedule(0, this.state.listCN));
        }
        if(this.state.listT2.length > 0){
            schedule.push(this.createJsonSchedule(1, this.state.listT2));
        }
        if(this.state.listT3.length > 0){
            schedule.push(this.createJsonSchedule(2, this.state.listT3));
        }
        if(this.state.listT4.length > 0){
            schedule.push(this.createJsonSchedule(3, this.state.listT4));
        }
        if(this.state.listT5.length > 0){
            schedule.push(this.createJsonSchedule(4, this.state.listT5));
        }
        if(this.state.listT6.length > 0){
            schedule.push(this.createJsonSchedule(5, this.state.listT6));
        }
        if(this.state.listT7.length > 0){
            schedule.push(this.createJsonSchedule(6, this.state.listT7));
        }

        if(this.checkValidSchedule(schedule)){
            this.props.navigator.push({
                title: "Đăng ký khám tại nhà",
                name: 'OHRegisterAppointmentsStep2',
                component: require('./OHRegisterAppointmentsStep2'),
                passProps:{
                    parameters:{
                        schedule: schedule,
                        oldTimeTable: this.oldTimeTable,
                    }
                },
            });
        }
    }else{
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
    }
  },

  // Switch register appointments
  onSwitchChange: function(value) {
      if(this.isNetworkConnected){
          if(this.oldTimeTable.length == 1){ // exist time table
              var url = OHConfig.ohDomain + '/schedules/' + this.oldTimeTable[0]._id + '/updateDisable';
              var _body = {
                  "disabled" : (value?0:1)
              };
              OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedRegisterAppointmentsDisabled);
          }
          this.setState({
            enableRegister: value
          });
      }else{
          this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
      }
  },

  onDataReceivedRegisterAppointmentsDisabled: function(responseData) {
      console.log("OHRegisterAppointmentsStep1 - onDataReceivedRegisterAppointmentsDisabled: "+ JSON.stringify(responseData));
      if (responseData.result == "true") {

      } else {
          var msg = (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "";
          this.ohView.showAlert("Thất bại", msg, ["Đóng"], (indexSelected) => {

          });
      }
  },

  // select on tabs time table
  onChoiceTab: function(value) {
      this.setState({
          tabId: value,
          fromTime: "07:00",
          toTime: "11:00",
      });
  },

  renderTabItem(text, choice, value) {
      return (
        <TouchableOpacity onPress={() => this.onChoiceTab(value)}
            style={{
            borderWidth: 1,
            borderTopRightRadius: 6,
            borderColor: ((choice) ? OHConfig.OHColor : OHConfig.borderColor),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: ((choice) ? OHConfig.OHColor : "white"),
            width: (widthScreen / 7), height: 45}}>

            <Text style={{
              color: ((choice) ? "white" : OHConfig.textColor),
              fontSize: 14}}>{text}</Text>

        </TouchableOpacity>
      );
  },

  // create tabs button t2, t3, t4, t5, t6, t7, cn
  renderTabs() {
        var view = [];
        switch (this.state.tabId) {
          case 0: // cn
            view.push(this.renderTabItem("T2", false, 1));
            view.push(this.renderTabItem("T3", false, 2));
            view.push(this.renderTabItem("T4", false, 3));
            view.push(this.renderTabItem("T5", false, 4));
            view.push(this.renderTabItem("T6", false, 5));
            view.push(this.renderTabItem("T7", false, 6));
            view.push(this.renderTabItem("CN", true, 0));
            break;
          case 1: // t2
            view.push(this.renderTabItem("T2", true, 1));
            view.push(this.renderTabItem("T3", false, 2));
            view.push(this.renderTabItem("T4", false, 3));
            view.push(this.renderTabItem("T5", false, 4));
            view.push(this.renderTabItem("T6", false, 5));
            view.push(this.renderTabItem("T7", false, 6));
            view.push(this.renderTabItem("CN", false, 0));
            break;
          case 2: // t3
            view.push(this.renderTabItem("T2", false, 1));
            view.push(this.renderTabItem("T3", true, 2));
            view.push(this.renderTabItem("T4", false, 3));
            view.push(this.renderTabItem("T5", false, 4));
            view.push(this.renderTabItem("T6", false, 5));
            view.push(this.renderTabItem("T7", false, 6));
            view.push(this.renderTabItem("CN", false, 0));
            break;
          case 3: // t4
            view.push(this.renderTabItem("T2", false, 1));
            view.push(this.renderTabItem("T3", false, 2));
            view.push(this.renderTabItem("T4", true, 3));
            view.push(this.renderTabItem("T5", false, 4));
            view.push(this.renderTabItem("T6", false, 5));
            view.push(this.renderTabItem("T7", false, 6));
            view.push(this.renderTabItem("CN", false, 0));
            break;
          case 4: // t5
            view.push(this.renderTabItem("T2", false, 1));
            view.push(this.renderTabItem("T3", false, 2));
            view.push(this.renderTabItem("T4", false, 3));
            view.push(this.renderTabItem("T5", true, 4));
            view.push(this.renderTabItem("T6", false, 5));
            view.push(this.renderTabItem("T7", false, 6));
            view.push(this.renderTabItem("CN", false, 0));
            break;
          case 5: // t6
            view.push(this.renderTabItem("T2", false, 1));
            view.push(this.renderTabItem("T3", false, 2));
            view.push(this.renderTabItem("T4", false, 3));
            view.push(this.renderTabItem("T5", false, 4));
            view.push(this.renderTabItem("T6", true, 5));
            view.push(this.renderTabItem("T7", false, 6));
            view.push(this.renderTabItem("CN", false, 0));
            break;
          case 6: // t7
            view.push(this.renderTabItem("T2", false, 1));
            view.push(this.renderTabItem("T3", false, 2));
            view.push(this.renderTabItem("T4", false, 3));
            view.push(this.renderTabItem("T5", false, 4));
            view.push(this.renderTabItem("T6", false, 5));
            view.push(this.renderTabItem("T7", true, 6));
            view.push(this.renderTabItem("CN", false, 0));
            break;
        }
        return (<View style={{
                    borderTopWidth: 1,
                    borderBottomWidth: 1,
                    borderColor: OHConfig.borderColor,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 10}}>
                      {view}
                </View>);
  },

  renderTabsContent: function(){
      return (<View style={{backgroundColor: 'white'}}>
                <View style={{paddingHorizontal: OHConfig.marginHorizontalApp}}>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <Text style={{width: 100, marginTop: 10, color: OHConfig.textColor, fontSize: 14}}>
                      {'Từ giờ'}
                    </Text>
                    <DatePicker
                      style={{width: widthScreen - 140}}
                      date={this.state.fromTime}
                      mode="time"
                      format="HH:mm"
                      confirmBtnText="Confirm"
                      cancelBtnText="Cancel"
                      minuteInterval={10}
                      onDateChange={(time) => {this.setState({fromTime: time});}}
                    />
                  </View>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <Text style={{width: 100, marginTop: 10, color: OHConfig.textColor, fontSize: 14}}>
                      {'Đến giờ'}
                    </Text>
                    <DatePicker
                      style={{width: widthScreen - 140}}
                      date={this.state.toTime}
                      mode="time"
                      format="HH:mm"
                      confirmBtnText="Confirm"
                      cancelBtnText="Cancel"
                      minuteInterval={10}
                      onDateChange={(time) => {this.setState({toTime: time});}}
                    />
                  </View>
                  <View style={{
                          flexDirection:'row',
                          justifyContent:'flex-end',
                          marginVertical: 10}}>
                    <TouchableOpacity
                        onPress={()=> this.addItemTime()}
                        style={{borderWidth: 1, borderRadius: 1, borderStyle: 'dashed', borderColor: OHConfig.borderColor,
                        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 5}}>
                          <Text style={{alignItems: 'center', justifyContent: 'center', marginRight: 5, color: OHConfig.textColor}}>
                            {"Thêm"}
                          </Text>
                        <Image
                            style={{width:25, height:25, tintColor:'red'}}
                            source={require('../../image/prescription/ic_plus_enable.png')}
                            //resizeMode={Image.resizeMode.contain}
                            resizeMode={'contain'}
                        />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, paddingBottom: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                  <Text style={{color: '#7f7f7f', fontSize: 14}}>
                    {'GIỜ BẠN ĐÃ CHỌN'}
                  </Text>
                </View>
                <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                  {this.renderListTime()}
                </View>
              </View>);
  },

  // Compare time 1, time 2
  timeCompare: function(time1, time2) {
      var t1 = new Date();
      var parts = time1.split(":");
      t1.setHours(parts[0], parts[1], 0, 0); // Date.setHours(hour, min, sec, millisec)
      var t2 = new Date();
      parts = time2.split(":");
      t2.setHours(parts[0], parts[1], 0, 0); // Date.setHours(hour, min, sec, millisec)

      // returns 1 if greater, -1 if less and 0 if the same
      if (t1.getTime()>t2.getTime()) return 1;
      if (t1.getTime()<t2.getTime()) return -1;
      return 0;
  },

  // check valid item time to add list time
  checkItemTimeValid: function(itemTime, listTime){
    console.log("OHRegisterAppointmentsStep1 - checkItemTimeValid - itemTime: " + JSON.stringify(itemTime));
    console.log("OHRegisterAppointmentsStep1 - checkItemTimeValid - listTime: " + JSON.stringify(listTime));

    if(this.timeCompare(itemTime.fromTime, itemTime.toTime) >= 0){
      this.ohView.showAlertBarMessage("TỪ GIỜ phải bé hơn ĐẾN GIỜ!");
      return false;
    }

    for(var i=0; i<listTime.length; i++){
      if((this.timeCompare(itemTime.fromTime, listTime[i].fromTime) >= 0 && this.timeCompare(itemTime.fromTime, listTime[i].toTime) <= 0) ||  // old 06:00 < new 07:00 < old 11:00
          (this.timeCompare(itemTime.toTime, listTime[i].fromTime) >= 0 && this.timeCompare(itemTime.toTime, listTime[i].toTime) <= 0 ) ||    // old 06:00 < new 10:00 < old 11:00
          (this.timeCompare(itemTime.fromTime, listTime[i].fromTime) <= 0 && this.timeCompare(itemTime.toTime, listTime[i].toTime) >= 0)){    // new 05:00 < old 06:00 , new 13:00 > old 11:00
            this.ohView.showAlertBarMessage("Giờ khám đã tồn tại trong danh sách!");
            return false;
      }
    }
    return true;
  },

  // add item time to list time
  addItemTime: function(){
    var itemTime = {fromTime: this.state.fromTime, toTime: this.state.toTime};
    switch (this.state.tabId) {
      case 0: // cn
        var listTime = this.state.listCN;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listCN: listTime
          });
        }
        break;
      case 1: // t2
        var listTime = this.state.listT2;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listT2: listTime
          });
        }
        break;
      case 2: // t3
        var listTime = this.state.listT3;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listT3: listTime
          });
        }
        break;
      case 3: // t4
        var listTime = this.state.listT4;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listT4: listTime
          });
        }
        break;
      case 4: // t5
        var listTime = this.state.listT5;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listT5: listTime
          });
        }
        break;
      case 5: // t6
        var listTime = this.state.listT6;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listT6: listTime
          });
        }
        break;
      case 6: // t7
        var listTime = this.state.listT7;
        if(this.checkItemTimeValid(itemTime, listTime)){
          listTime.push(itemTime);
          this.setState({
            listT7: listTime
          });
        }
        break;
    }
  },

  // delete item time our list time
  deleteItemTime: function(item){
      switch (this.state.tabId) {
        case 0: // cn
            var index = -1;
            var listTime = this.state.listCN;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listCN: listTime
              });
            }
          break;
        case 1: // t2
            var index = -1;
            var listTime = this.state.listT2;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listT2: listTime
              });
            }
          break;
        case 2: // t3
            var index = -1;
            var listTime = this.state.listT3;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listT3: listTime
              });
            }
          break;
        case 3: // t4
            var index = -1;
            var listTime = this.state.listT4;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listT4: listTime
              });
            }
          break;
        case 4: // t5
            var index = -1;
            var listTime = this.state.listT5;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listT5: listTime
              });
            }
          break;
        case 5: // t6
            var index = -1;
            var listTime = this.state.listT6;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listT6: listTime
              });
            }
          break;
        case 6: // t7
            var index = -1;
            var listTime = this.state.listT7;
            for(var i=0; i<listTime.length; i++){
              if(item.fromTime == listTime[i].fromTime && item.toTime == listTime[i].toTime){
                index = i;
                break;
              }
            }
            if(index != -1){
              listTime.splice(index, 1);   // Remove 1 item at 'index'
              this.setState({
                listT7: listTime
              });
            }
          break;
      }
  },

  // Create content list time
  renderListTime: function(){
    var view = [];
    switch (this.state.tabId) {
      case 0: // cn
        view.push(
          this.state.listCN.map((item, index) => (
             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
               <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                  {"- Từ " + item.fromTime + " đến " + item.toTime}
               </Text>
               <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                  <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
               </TouchableOpacity>
             </View>
           )));
        break;
      case 1: // t2
        view.push(
          this.state.listT2.map((item, index) => (
           <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
             <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                {"- Từ " + item.fromTime + " đến " + item.toTime}
             </Text>
             <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
             </TouchableOpacity>
           </View>
         )));
        break;
      case 2: // t3
        view.push(
          this.state.listT3.map((item, index) => (
             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
               <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                  {"- Từ " + item.fromTime + " đến " + item.toTime}
               </Text>
               <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                  <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
               </TouchableOpacity>
             </View>
           )));
        break;
      case 3: // t4
        view.push(
          this.state.listT4.map((item, index) => (
             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
               <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                  {"- Từ " + item.fromTime + " đến " + item.toTime}
               </Text>
               <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                  <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
               </TouchableOpacity>
             </View>
           )));
        break;
      case 4: // t5
        view.push(
          this.state.listT5.map((item, index) => (
             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
               <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                  {"- Từ " + item.fromTime + " đến " + item.toTime}
               </Text>
               <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                  <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
               </TouchableOpacity>
             </View>
           )));
        break;
      case 5: // t6
        view.push(
          this.state.listT6.map((item, index) => (
             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
               <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                  {"- Từ " + item.fromTime + " đến " + item.toTime}
               </Text>
               <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                  <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
               </TouchableOpacity>
             </View>
           )));
        break;
      case 6: // t7
        view.push(
          this.state.listT7.map((item, index) => (
             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
               <Text style={{color: OHConfig.textColor, fontSize: 14}}>
                  {"- Từ " + item.fromTime + " đến " + item.toTime}
               </Text>
               <TouchableOpacity onPress = {() => this.deleteItemTime(item)}>
                  <Image style={{width:20, height:20}} source={require('../../image/system/ic_delete.png')}/>
               </TouchableOpacity>
             </View>
           )));
        break;
    }
    return (<View>{view}</View>);
  },

  render() {
    if(this.state.enableRegister){
      return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <View style = {{borderTopWidth: 1, borderBottomWidth: 1,
              paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, borderColor: OHConfig.borderColor,
              backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                <Text style = {{
                  color: OHConfig.textColor,
                  marginVertical: 5,
                  fontSize: 14}}>{'Đăng ký khám tại nhà'}</Text>
                <Switch
                    onValueChange={(value) => this.onSwitchChange(value)}
                    style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}
                    value={this.state.enableRegister} />
            </View>
            {this.renderTabs()}
            <View style = {{ paddingHorizontal: OHConfig.marginHorizontalApp,
                  paddingVertical: 10, borderBottomWidth: 1,
                  borderColor: OHConfig.borderColor, backgroundColor: 'white'}}>
              <Text style={{color: '#7f7f7f', fontSize: 14}}>{'CHỌN GIỜ BẠN CÓ THỂ KHÁM BỆNH'}</Text>
            </View>
            <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
              {this.renderTabsContent()}
            </KeyboardAwareScrollView>

            {
              this.state.waitingRegister?(
                <View style={{alignItems: 'center'}}>
                  <Text style={{
                        color: 'red',
                        marginHorizontal: OHConfig.marginHorizontalApp,
                        marginTop: 10,
                        fontSize: 16
                      }}>{'Lịch khám của bạn đang chờ xác nhận!'}</Text>
                  <Button block disabled={true} style={{
                          marginHorizontal: OHConfig.marginHorizontalApp,
                          marginTop: 10,
                          marginBottom: 20,
                          backgroundColor: OHConfig.borderColor
                      }}>
                      <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
                  </Button>
                </View>
              ):(
                <View>
                  <Button block style={{
                    marginHorizontal: OHConfig.marginHorizontalApp,
                    marginTop: 20,
                    marginBottom: 20,
                    backgroundColor: OHConfig.OHColor
                  }} onPress={() => this.onPressNext()}>
                      <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
                  </Button>
                </View>
              )
            }

        </OHView>
      );
    }else{
      return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style = {{borderTopWidth: 1, borderBottomWidth: 1,
                  paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, borderColor: OHConfig.borderColor,
                  backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                    <Text style = {{
                      color: OHConfig.textColor,
                      marginVertical: 5,
                      fontSize: 14}}>{'Đăng ký khám tại nhà'}</Text>
                    <Switch
                        onValueChange={(value) => this.onSwitchChange(value)}
                        style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}
                        value={this.state.enableRegister} />
                </View>
            </OHView>
        );
      }
  },

});

const styles = StyleSheet.create({
    container: {
      width: widthScreen,
      flexDirection: 'column',
    }
});

module.exports = OHRegisterAppointmentsStep1;
AppRegistry.registerComponent('OHRegisterAppointmentsStep1', () => OHRegisterAppointmentsStep1);
