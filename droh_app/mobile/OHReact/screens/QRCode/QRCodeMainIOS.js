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
  Dimensions
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');

import QRCodeFinder from './QRCodeFinder';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

import Barcode from 'react-native-smart-barcode';

var QRCodeMain = createReactClass({

  mixins: [TimerMixin],

  uniqueID: function () {
      return Math.random().toString(36).substr(2, 9);
  },

  getInitialState: function() {
      return {
          decs: "Vui lòng đặt QR Code thanh toán trước ống kính để thanh toán",
          ref: ""
      };
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {
      var REACT_DEFAULT = this.props.parameters;
      var data = JSON.parse(REACT_DEFAULT);
      this.setState({
          decs: data.decs,
          ref: data.ref
      });
  },

  componentWillUnmount: function() {
      this._stopScan();
  },

  componentWillReceiveProps: function(newProps){

  },

  resultScaner: function(type, code) {

      var params = {
        type: type,
        code: code,
        ref: this.state.ref
      };
      console.log("resultScaner___",type,code);
      OHReactToNative.broadcastData("revcDataQRCode", JSON.stringify(params));
      OHContext.finishActivity("QRCodeRoot", params);

      // if (this.ohView) {
      //               this.ohView.showAlert(
      //   type,
      //   code,
      //   ["ĐỒNG Ý"],
      //   (selectedIndex)=>{
      //       if (selectedIndex == 0) {
      //           this._startScan()
      //       }
      //       else {
      //           this._startScan()
      //       }
      //   }
      // );}
  },

  throttle(func,limit){
      let inThrottle;
      return function(){
        const agrs = arguments;
        const context = this;
        if(!inThrottle){
            func.apply(context,agrs);
            inThrottle = true;
            setTimeout(()=> inThrottle = false, limit);
        }
      }
  },

  _onBarCodeRead: function(e) {
      this._stopScan();
      const { data } = e.nativeEvent;
      console.log("_onBarCodeRead_",e);
      this.resultScaner(data.type,data.code);
  },

  _startScan: function(e) {
      this._barCode.startScan()
  },

  _stopScan: function(e) {
      this._barCode.stopScan()
  },

  onPressTurnOnFlash: function() {
      OHReactToNative.toggleFlash();
  },

  renderBotton: function() {
      return (
          <View style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: 175, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <TouchableOpacity style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 150, height: 40, borderWidth: 1, borderRadius: 20, borderColor: "white"}} onPress={() => this.onPressTurnOnFlash()}>
                  <Image style={{width: 20, height: 20, marginRight: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/qrcode/icon_flash.png')} />
                  <Text style={{fontSize: 14, color: "white", textAlign: "center", flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>{"Bật/Tắt flash"}</Text>
              </TouchableOpacity>
          </View>
      );
  },

  renderText: function() {
      return (
          <View style={{position: 'absolute', bottom: 0, left: 0, width: widthScreen - 40, height: 100, marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{fontSize: 14, color: "white", textAlign: "center", flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>{this.state.decs}</Text>
          </View>
      );
  },

  render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} style={{flex: 1, backgroundColor: 'black'}}>
              <Barcode style={{flex: 1}}
                  ref={ component => this._barCode = component }
                  onBarCodeRead={this.throttle(this._onBarCodeRead,1000)}/>
              {this.renderBotton()}
              {this.renderText()}
          </OHView>
      )
  },

});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  containerSub: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "black",
  }
});

module.exports = QRCodeMain;
AppRegistry.registerComponent('QRCodeMain', () => QRCodeMain);
