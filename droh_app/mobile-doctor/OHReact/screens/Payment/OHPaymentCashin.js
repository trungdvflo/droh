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
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import DatePicker from 'react-native-datepicker'
var ImagePicker = require('react-native-image-picker');

import Moment from 'moment';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSelect = require('../../component/OHSelect');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHPaymentCashin = createReactClass({

  amountList: [
      {id: 0, value: 50, text:'5.000 VNĐ (50 credit)'},
      {id: 1, value: 100, text:'10.000 VNĐ (100 credit)'},
      {id: 2, value: 200, text:'20.000 VNĐ (200 credit)'},
      {id: 3, value: 500, text:'50.000 VNĐ (500 credit)'},
      {id: 4, value: 1000, text:'100.000 VNĐ (1000 credit)'},
      {id: 5, value: 2000, text:'200.000 VNĐ (2000 credit)'},
      {id: 6, value: 5000, text:'500.000 VNĐ (5000 credit)'},
  ],

  moneySourceList: [
      {id: 0, value: 0, text:'Thẻ cào mạng điện thoại'},
      {id: 1, value: 1, text:'Thẻ ATM (Napas)'},
      {id: 2, value: 2, text:'Thẻ quốc tế (Visa/Master/JCB)'},
      {id: 3, value: 3, text:'Apple Pay'},
      {id: 4, value: 4, text:'Google Pay'},
  ],

  getInitialState: function() {
      return {
          moneySource: -1,
          amountValue: -1,
      };
  },

  componentWillMount: function(){
  },

  onSelectedAmount: function(value) {
      this.setState({
          amountValue: value
      })
  },

  onSelectedMoneySource: function(value) {
      this.setState({
          moneySource: value,
      })
  },

  onPressCashin: function() {
      this.sendMsgToBackend();
  },

  sendMsgToBackend: async function() {
    //   AsyncStorage.getItem("ID").then((result) => {
    //       var url = OHConfig.ohDomain + '/accounts/cash-in';
    //       var _body = {
    //           "cash_in" : {
    //               "type": 1,
    //               "user": {
    //                   "id" : result
    //               },
    //               "value" : this.state.amountValue,
    //               "tran" : {
    //                   "id" : "58f1cf0de5d046b5c7e449a4"
    //               }
    //           }
    //       }
    //       OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived)
    //   }).done();
      try {
        const result = await AsyncStorage.getItem('ID')
            var url = OHConfig.ohDomain + '/accounts/cash-in';
            var _body = {
                "cash_in" : {
                    "type": 1,
                    "user": {
                        "id" : result
                    },
                    "value" : this.state.amountValue,
                    "tran" : {
                        "id" : "58f1cf0de5d046b5c7e449a4"
                    }
                }
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived)
      } catch(e) {
        // error reading value
      }
  },

  onDataReceived: function(responseData) {
      console.log("[React] Received result: "+ JSON.stringify(responseData));
      if (responseData.result == "true") {
          this.popupSucc();
      } else {
          this.popupFail(responseData.error.description);
      }
  },

  popupSucc: function() {
      this.ohView.showAlert(
        "Thành công",
        "Bạn đã nạp thành công " + this.state.amountValue + " credit vào tài khoản.",
        ["ĐỒNG Ý"],
        (selectedIndex)=>{
            if (selectedIndex == 0) {
                this.props.navigator.pop();
            }
        }
      );

      OHReactToNative.broadcastData("updateBalance", "{}");

  },

  popupFail: function(error) {
      this.ohView.showAlert(
        "Thất bại",
        error,
        ["ĐỒNG Ý"],
        (selectedIndex)=>{
            if (selectedIndex == 0) {

            }
        }
      );
  },

  renderListInfo: function() {
      return (
          <OHView ref={ref => { this.ohView = ref; }}>
              <KeyboardAwareScrollView>
                  <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                      <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CHỌN SỐ TIỀN</Text>
                  </View>
                  <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', backgroundColor: 'white', paddingBottom: 10}}>
                      <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp}}>
                          <OHSelect text={'Số tiền'} list={this.amountList} value={this.state.amountValue} navigator={this.props.navigator} onSelected={(v) => this.onSelectedAmount(v)} />
                      </View>
                  </View>
                  <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                      <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CHỌN NGỒN TIỀN</Text>
                  </View>
                  <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', backgroundColor: 'white', paddingBottom: 10}}>
                      <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp}}>
                          <OHSelect text={'Ngồn tiền'} list={this.moneySourceList} value={this.state.moneySource} navigator={this.props.navigator} onSelected={(v) => this.onSelectedMoneySource(v)} />
                      </View>
                  </View>
              </KeyboardAwareScrollView>
              <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressCashin()}>
                  <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
              </Button>
          </OHView>
      );
  },

  render() {

    return (
        <ScrollView style={styles.containerRoot}>
            {this.renderListInfo()}
        </ScrollView>
    );
  },
});

const styles = StyleSheet.create({
  containerRoot: {
      backgroundColor: OHConfig.backgroundColor,
  },
  container: {
      flex: 1,
      backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-start'
  },
});

module.exports = OHPaymentCashin;
AppRegistry.registerComponent('OHPaymentCashin', () => OHPaymentCashin);
