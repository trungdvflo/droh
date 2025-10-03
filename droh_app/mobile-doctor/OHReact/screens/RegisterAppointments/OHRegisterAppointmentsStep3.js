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
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, ListItem, CheckBox, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHSelectCheckBox = require('../../component/OHSelectCheckBox');

var OHSelect = require('../../component/OHSelect');
var OHFloatingLabel = require('../../component/OHFloatingLabel');
var OHFloatingLabelMoney = require('../../component/OHFloatingLabelMoney');

import Geocoder from 'react-native-geocoder';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHRegisterAppointmentsStep3 = createReactClass({
  isNetworkConnected: true,
  lat: 10.8338229, // Position : Hong Duc 32 Thong Nhat, Go Vap, TP HCM
  lng: 106.6636453,
  oldListDistrictChecked: [],
  oldListDistrictText: [],
  isFirstLoad: true,
  isFirstRegister: true,
  getInitialState: function() {
      return {
        province: -1,
        district: -1,
        ward: -1,
        listProvince: [],
        listDistrict: [],
        listWard: [],
        listCheckBoxDistrict: [],
        address: "",
        amount: ""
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
      tracker.trackScreenView('Đăng ký khám tại nhà - Bước 3');
      //--------------------------------------------------------------------------
      NetInfo.removeEventListener('change', this._handleConnectionInfoChange);
      //------------------------------------------------------------------------------
      let oldTimeTable = this.props.parameters.oldTimeTable;
      if(oldTimeTable.length == 1){
          this.isFirstRegister = false;

          var province = oldTimeTable[0].province.province_id;
          var district = oldTimeTable[0].district.district_id;
          var address = oldTimeTable[0].address;

          var ward = -1;
          if(oldTimeTable[0].ward.ward_id){
              ward = oldTimeTable[0].ward.ward_id;
          }

          var amount = "";
          if(oldTimeTable[0].amount){
            amount = oldTimeTable[0].amount.toString();
          }

          //----------------------------------------------------
          var arrDistrict = [];
          var arrDistrictText = [];
          var arrAreas = oldTimeTable[0].areas;
          for(let i=0; i<arrAreas.length; i++){
              arrDistrict.push({
                text: arrAreas[i].district.vi_name,
                value: arrAreas[i].district.district_id
              });
              arrDistrictText.push(arrAreas[i].district.vi_name + "; ");
          }
          this.oldListDistrictChecked = arrDistrict;
          this.oldListDistrictText = arrDistrictText;
          //----------------------------------------------------
          this.getDistrict(province);
          this.getWard(district);
          this.setState({
              province: province,
              district: district,
              ward: ward,
              address: address,
              amount: amount
          });
      }else{
          this.getUserInfoFromDatabase();
      }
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
    this.getProvince();
  },

  componentWillUnmount: function () {

  },

  getUserInfoFromDatabase: function () {
      OHModel.getDatabaseUserInfoObject((result)=>{
        if(result){
            var province = (result.province) ? result.province : -1;
            var district = (result.district) ? result.district : -1;
            var ward = (result.ward) ? result.ward : -1;
            var address = (result.address) ? result.address : "";
            this.getDistrict(province);
            this.getWard(district);
            this.setState({
                province: province,
                district: district,
                ward: ward,
                address: address
            });
        }
        console.log("getUserInfoFromDatabase - " + JSON.stringify(result));
      });
  },

  getProvince: function () {
      this.sendMsgToBackendProvince();
  },

  sendMsgToBackendProvince: function() {
      var url = OHConfig.ohDomain + '/provinces';
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
  },

  onDataReceivedProvince: function(responseData) {
      var listProvince = [];
      if (responseData.result == "true") {
          if(responseData.one_health_msg) {
              for(var i in responseData.one_health_msg) {
                  listProvince.push({
                      province_id: responseData.one_health_msg[i].province_id,
                      vi_name: responseData.one_health_msg[i].vi_name,
                      en_name: responseData.one_health_msg[i].en_name,
                      code: responseData.one_health_msg[i].code,
                      text: responseData.one_health_msg[i].vi_name,
                      id: responseData.one_health_msg[i].province_id,
                      value: responseData.one_health_msg[i].province_id
                  })
              }
          }
      }
      this.setState({
          listProvince: listProvince,
      })
  },

  getDistrict: function (value) {
      this.sendMsgToBackendDistrict(value);
  },

  sendMsgToBackendDistrict: function(value) {
      var url = OHConfig.ohDomain + '/districts/find/province';
      var _body = {
          "data": {
              "province": {
                  "id": value
              }
          }
      };
      OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDistrict);
  },

  onDataReceivedDistrict: function(responseData) {
      var listDistrict = [];
      var listCheckBoxDistrict = [];
      if (responseData.result == "true") {
          if(responseData.one_health_msg) {
              for(var i in responseData.one_health_msg) {
                  listDistrict.push({
                      district_id: responseData.one_health_msg[i].district_id,
                      vi_name: responseData.one_health_msg[i].vi_name,
                      en_name: responseData.one_health_msg[i].en_name,
                      province_id: responseData.one_health_msg[i].province_id,
                      text: responseData.one_health_msg[i].vi_name,
                      id: responseData.one_health_msg[i].district_id,
                      value: responseData.one_health_msg[i].district_id
                  });
                  listCheckBoxDistrict.push({
                    text:responseData.one_health_msg[i].vi_name,
                    value:responseData.one_health_msg[i].district_id,
                    id:i
                  });
              }
          }
      }
      this.setState({
          listDistrict: listDistrict,
          listCheckBoxDistrict: listCheckBoxDistrict
      },()=>{
          if(this.selectCheckDistrict){
              if(this.isFirstLoad){
                  this.isFirstLoad = false;
                  console.log("onDataReceivedDistrict : FirstLoad -------------------- ");
                  for (let i=0; i<listCheckBoxDistrict.length; i++){
                      for (let j=0; j<this.oldListDistrictChecked.length; j++){
                          if(listCheckBoxDistrict[i].value == this.oldListDistrictChecked[j].value){
                              listCheckBoxDistrict[i].checked = true;
                          }
                      }
                  }
                  this.selectCheckDistrict.onSelecteChecked(listCheckBoxDistrict, this.oldListDistrictChecked, this.oldListDistrictText);
              }else{
                  this.selectCheckDistrict.onSelecteChecked(listCheckBoxDistrict, null, null);
              }
          }
      });
  },

  getWard: function (value) {
        this.sendMsgToBackendWard(value);
  },

  sendMsgToBackendWard: function(value) {
      var url = OHConfig.ohDomain + '/wards/find/district';
      var _body = {
          "data" : {
              "district" : {
                  "id" : value
              }
          }
      };
      OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedWard);
  },

  onDataReceivedWard: function(responseData) {
      var listWard = [];
      if (responseData.result == "true") {
          if(responseData.one_health_msg) {
              for(var i in responseData.one_health_msg) {
                  listWard.push({
                      district_id: responseData.one_health_msg[i].province_id,
                      auto_suggest_code: responseData.one_health_msg[i].auto_suggest_code,
                      ward_id: responseData.one_health_msg[i].ward_id,
                      vi_name: responseData.one_health_msg[i].vi_name,
                      en_name: responseData.one_health_msg[i].en_name,
                      text: responseData.one_health_msg[i].vi_name,
                      id: responseData.one_health_msg[i].ward_id,
                      value: responseData.one_health_msg[i].ward_id
                  })
              }
          }
      }
      this.setState({
          listWard: listWard,
      })
  },

  onSelectedProvince: function(value, text) {
      if(!this.state.listProvince || this.state.listProvince.length == 0) {
          this.ohView.showAlertBarMessage("Không có dữ liệu Tỉnh/Thành");
      } else {
          this.setState({
              province: value,
              district: -1,
              ward: -1
          });
          this.getDistrict(value)
      }
  },

  onSelectedDistrict: function(value, text) {
      if(!this.state.listDistrict || this.state.listDistrict.length == 0) {
          this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
      } else {
          this.setState({
              district: value,
              ward: -1
          });
      }
      this.getWard(value);
  },

  onSelectedWard: function(value, text) {
      if(!this.state.listWard || this.state.listWard.length == 0) {
          this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
      } else {
          this.setState({
              ward: value
          });
      }
  },

  checkSubmit: function(){
      if(this.state.province == -1){
        this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
        return false;
      }
      if(this.state.district == -1 && this.state.listDistrict.length > 0){
        this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
        return false;
      }
      if(this.state.ward == -1 && this.state.listWard.length > 0){
        this.ohView.showAlertBarMessage("Vui lòng chọn Phường/Xã");
        return false;
      }
      if(this.ohFloatingAddress.getValue().length == 0){
        this.ohView.showAlertBarMessage("Vui lòng nhập Số nhà, tên đường");
        return false;
      }
      if(this.selectCheckDistrict.getListChecked().length == 0){
        this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện có thể đến khám");
        return false;
      }
      if(this.ohFloatingAmount.getValue().length == 0){
        this.ohView.showAlertBarMessage("Vui lòng nhập Giá khám đề xuất");
        return false;
      }else{
          try{
              let sAmount = this.ohFloatingAmount.getValue();
              if(OHModel.checkIsNumber(sAmount)){
                  let amount = parseInt(this.ohFloatingAmount.getValue());
                  if(amount < 100000){
                    this.ohView.showAlertBarMessage("Giá khám tối thiểu 100.000đ");
                    return false;
                  }
              }else{
                  this.ohView.showAlertBarMessage("Giá khám không được nhập kí tự");
                  return false;
              }
          } catch(error) {
              this.ohView.showAlertBarMessage("Giá khám không được nhập kí tự");
              return false;
          }
      }
      return true;
  },

  getLatLngFromAddress: function(){
    let addr = this.ohFloatingAddress.getValue();
    if(this.ohSelectWard.getValue().text){
        addr = addr + ", " + this.ohSelectWard.getValue().text;
    }
    if(this.ohSelectDistrict.getValue().text){
        addr = addr + ", " + this.ohSelectDistrict.getValue().text;
    }
    if(this.ohSelectProvince.getValue().text){
        addr = addr + ", " + this.ohSelectProvince.getValue().text;
    }

    console.log("getLatLngFromAddress - addr : " + JSON.stringify(addr));
    Geocoder.geocodeAddress(addr).then(res => {
        console.log("getLatLngFromAddress - data : " + JSON.stringify(res));
        if(res.length > 0){
           this.lat = parseFloat(res[0].position.lat.toFixed(7));
           this.lng = parseFloat(res[0].position.lng.toFixed(7));
        }
        this.submitData();
    }).catch(err => {
        console.log("getLatLngFromAddress - err : " + err);
        this.submitData();
    });
  },

  // Submit Register Appointments -------------------------------------------------------------
  onPressNext: function(){
      if(this.isNetworkConnected){
          if(this.checkSubmit()){
              this.getLatLngFromAddress();
          }
      }else{
          this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
      }
  },

  submitData: async function(){
      // Create areas list ---
      var areas = [];
      var arrDistrictChecked = this.selectCheckDistrict.getListChecked();
      for(let i=0; i<arrDistrictChecked.length; i++){
          let itemData = {
              "province": parseInt(this.state.province),
              "district": parseInt(arrDistrictChecked[i].value)
          };
          areas.push(itemData);
      }
      //--------------------------------------------------------------------------------------
    //   AsyncStorage.getItem("ID").then((result) => {
    //     var url = OHConfig.ohDomain + '/schedules';
    //     var _body = {
    //             "doctor" : result,
    //             "schedule" : this.props.parameters.schedule,
    //             "repeat_week" : this.props.parameters.isRepeatWeek,
    //             "active_date" : this.props.parameters.fromDate,
    //             "expire_date" : this.props.parameters.toDate,
    //             "province" : parseInt(this.state.province),
    //             "district" : parseInt(this.state.district),
    //             "ward" : parseInt(this.state.ward),
    //             "address" : this.ohFloatingAddress.getValue(),
    //             "amount" : parseInt(this.ohFloatingAmount.getValue()),
    //             "areas" : areas,
    //             "lat" : this.lat,
    //             "lng" : this.lng,
    //             "disabled" : 0
    //     };
    //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedRegisterAppointments);
    //   }).done();
      try {
        const result = await AsyncStorage.getItem('ID')
            var url = OHConfig.ohDomain + '/schedules';
            var _body = {
                    "doctor" : result,
                    "schedule" : this.props.parameters.schedule,
                    "repeat_week" : this.props.parameters.isRepeatWeek,
                    "active_date" : this.props.parameters.fromDate,
                    "expire_date" : this.props.parameters.toDate,
                    "province" : parseInt(this.state.province),
                    "district" : parseInt(this.state.district),
                    "ward" : parseInt(this.state.ward),
                    "address" : this.ohFloatingAddress.getValue(),
                    "amount" : parseInt(this.ohFloatingAmount.getValue()),
                    "areas" : areas,
                    "lat" : this.lat,
                    "lng" : this.lng,
                    "disabled" : 0
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedRegisterAppointments);
      } catch(e) {
        // error reading value
      }
  },

  onDataReceivedRegisterAppointments: function(responseData) {
    console.log("OHRegisterAppointmentsStep3 - onDataReceivedRegisterAppointments: "+ JSON.stringify(responseData));
    if (responseData.result == "true") {
        tracker.trackEvent('Đăng ký khám tại nhà', 'Bác sĩ đăng ký thời gian rãnh khám tại nhà thành công');
        //-----------------------------------------------------------------------------------------------------------------------

        var msg = "Bạn đã đăng ký khám tại nhà thành công! Lịch khám của bạn sẽ được hệ thống xác nhận và thông báo cho bạn sớm!";
        this.ohView.showAlertView("Thành công", msg, ["ĐỒNG Ý"], (indexSelected) => {
          if (indexSelected == 0) {
              this.props.navigator.popToTop();
          }
        },
        false,
        null,
        true
      );
    } else {
        var msg = (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "";
        this.ohView.showAlert("Thất bại", msg, ["Đóng"], (indexSelected) => {

        });
    }
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
              <View style={{flexDirection: 'column'}}>
                <View style={{borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                  <Label
                      style={{
                          marginVertical: 12,
                          marginHorizontal: OHConfig.marginHorizontalApp,
                          fontSize: 14,
                          color: '#7f7f7f'
                      }}>{'ĐỊA CHỈ BÁC SĨ'}</Label>
                </View>
                <View style={{backgroundColor: 'white', paddingVertical: 10}}>
                  <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp}}>
                      <OHSelect
                          ref={ref => { this.ohSelectProvince = ref; }}
                          text={'Tỉnh/Thành'}
                          list={this.state.listProvince}
                          valueSelected={this.state.province}
                          navigator={this.props.navigator}
                          onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                  </View>
                  <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp}}>
                      <OHSelect
                          ref={ref => { this.ohSelectDistrict = ref; }}
                          text={'Quận/Huyện'}
                          list={this.state.listDistrict}
                          valueSelected={this.state.district}
                          navigator={this.props.navigator}
                          onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                  </View>
                  <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp}}>
                      <OHSelect
                          ref={ref => { this.ohSelectWard = ref; }}
                          text={'Phường/Xã'}
                          list={this.state.listWard}
                          valueSelected={this.state.ward}
                          navigator={this.props.navigator}
                          onSelected={(v, t) => this.onSelectedWard(v, t)} />
                  </View>
                  <OHFloatingLabel
                      ref={ref => { this.ohFloatingAddress = ref; }}
                      style={{
                          width: widthScreen - OHConfig.marginHorizontalApp * 2,
                          marginTop: 10,
                          marginLeft: OHConfig.marginHorizontalApp,
                          marginHorizontal: OHConfig.marginHorizontalApp
                      }}
                      value={this.state.address}
                      placeHolder={"Số nhà, tên đường"}/>
                </View>
                <View style={{borderTopWidth: 1,
                              borderBottomWidth: 1,
                              borderColor: OHConfig.borderColor}}>
                  <Label
                      style={{
                          marginVertical: 12,
                          marginHorizontal: OHConfig.marginHorizontalApp,
                          fontSize: 14,
                          color: '#7f7f7f'
                      }}>{'CÁC QUẬN/HUYỆN BÁC SĨ CÓ THỂ ĐẾN KHÁM'}</Label>
                </View>
                <View style={{backgroundColor: 'white', paddingHorizontal: OHConfig.marginHorizontalApp, paddingBottom: 10}}>
                  <OHSelectCheckBox ref={ref => { this.selectCheckDistrict = ref; }}
                      text={'Quận/Huyện'} listCheckBox={this.state.listCheckBoxDistrict}
                      navigator={this.props.navigator} onSelected={(v) => {}} />
                </View>
                <View style={{borderTopWidth: 1,
                              borderBottomWidth: 1,
                              borderColor: OHConfig.borderColor}}>
                  <Label
                      style={{
                          marginVertical: 12,
                          marginHorizontal: OHConfig.marginHorizontalApp,
                          fontSize: 14,
                          color: '#7f7f7f'
                      }}>{'GIÁ KHÁM CHỮA BỆNH TẠI NHÀ'}</Label>
                </View>
                <View style={{backgroundColor: 'white', paddingBottom: 10}}>
                  {
                      this.isFirstRegister?(
                        <OHFloatingLabelMoney
                            ref={ref => { this.ohFloatingAmount = ref; }}
                            style={{
                                width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                marginTop: 10,
                                marginLeft: OHConfig.marginHorizontalApp,
                                marginHorizontal: OHConfig.marginHorizontalApp
                            }}
                            keyboardType = 'numeric'
                            maxLength = {10}
                            value={this.state.amount}
                            placeHolder={"Giá khám đề xuất"}/>
                      ):(
                        <OHFloatingLabelMoney
                            disabled={true}
                            ref={ref => { this.ohFloatingAmount = ref; }}
                            style={{
                                width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                marginTop: 10,
                                marginLeft: OHConfig.marginHorizontalApp,
                                marginHorizontal: OHConfig.marginHorizontalApp
                            }}
                            styleInput={{color: 'red'}}
                            keyboardType = 'numeric'
                            maxLength = {10}
                            value={this.state.amount}
                            placeHolder={"Giá khám"}/>
                      )
                  }
                </View>
              </View>
            </KeyboardAwareScrollView>
            <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                <Text style={{color: 'white'}}>{'XÁC NHẬN'}</Text>
            </Button>
        </OHView>
    );
  }

});

const styles = StyleSheet.create({
    container: {
      width: widthScreen,
      flexDirection: 'column',
    }
});

module.exports = OHRegisterAppointmentsStep3;
AppRegistry.registerComponent('OHRegisterAppointmentsStep3', () => OHRegisterAppointmentsStep3);
