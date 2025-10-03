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
import Camera from 'react-native-camera';

var QRCodeMain = createReactClass({

  mixins: [TimerMixin],

  uniqueID: function () {
      return Math.random().toString(36).substr(2, 9);
  },

  flash: false,

  getInitialState: function() {
      return {
          cameraType: 'back',
          torchMode: Camera.constants.TorchMode.off,
          decs: "Vui lòng đặt QR Code thanh toán trước ống kính để thanh toán"
      };
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {
      var REACT_DEFAULT = this.props.parameters;
      var data = JSON.parse(REACT_DEFAULT);
      this.setState({
          decs: data.decs
      });
  },

  componentWillUnmount: function() {
      if(Platform.OS === "android") {
          // this._barCode.stopFlash();
      } else {
          this._stopScan();
      }
  },

  componentWillReceiveProps: function(newProps){

  },

  _onBarCodeRead: function(e) {
      this._stopScan();
      this.resultScaner(e.nativeEvent.data.type, e.nativeEvent.data.code);
  },

  barcodeReceived1: function(e) {
      // this._barcodeScanner.stopScan();
      console.log("barcodeReceived");
      this.resultScaner(e.type, e.data);
  },

  resultScaner: function(type, code) {
      if (this.ohView) {
                    this.ohView.showAlert(
        type,
        code,
        ["ĐỒNG Ý"],
        (selectedIndex)=>{
            if (selectedIndex == 0) {
                // this._startScan()
            }
            else {
                // this._startScan()
            }
        }
      );}
  },

  _startScan: function(e) {
      this._barCode.startScan()
  },

  _stopScan: function(e) {
      this._barCode.stopScan()
  },

  onPressTurnOnFlash: function() {
      if(Platform.OS === "ios") {
          OHReactToNative.toggleFlash();
      } else {
          this.setState({
              torchMode: this.state.torchMode == Camera.constants.TorchMode.off ?
                    Camera.constants.TorchMode.on : Camera.constants.TorchMode.off
          })
          // if(this.flash) {
          //     this.setState({
          //       torchMode: !this.state.torchMode
          //     })
          // } else {
          //     this.flash = true;
          //     this._barCode.startFlash();
          // }
      }
  },

  barcodeReceived: function(e) {
    // if (this.state.parsingResult ||
    //     this.state.generateModalVisible ||
    //     this.state.historyModalVisible) return;
    //
    // this.setState({
    //   parsingResult: e.data,
    //   resultModalVisible: true,
    //   history: [...this.state.history, {
    //     type: e.type,
    //     data: e.data
    //   }]
    // });

    // this.saveToHistory();
    this.resultScaner(e.type, e.data);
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

  // renderAndroid: function() {
  //     return (
  //         <OHView ref={ref => { this.ohView = ref; }} style={{flex: 1, backgroundColor: 'black'}}>
  //             <BarcodeScanner
  //                 ref={ ref => this._barcodeScanner = ref }
  //                 onBarCodeRead={this.barcodeReceived}
  //                 style={{ flex: 1 }}
  //                 torchMode={this.state.torchMode}
  //                 cameraType={this.state.cameraType}
  //             />
  //             {this.renderBotton()}
  //             {this.renderText()}
  //         </OHView>
  //     );
  // },

  renderAndroid: function() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} style={{flex: 1, backgroundColor: 'black'}}>
              <Camera
                onBarCodeRead={this.barcodeReceived1.bind(this)}
                barCodeScannerEnabled={true}
                style={{ flex: 1, backgroundColor: "black" }}
                torchMode={this.state.torchMode}
              >
                  <QRCodeFinder/>
              </Camera>
              {this.renderBotton()}
              {this.renderText()}
          </OHView>
      );
  },

  renderiOS: function() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} style={{flex: 1, backgroundColor: 'black'}}>
              <Barcode style={{flex: 1}}
                  ref={ component => this._barCode = component }
                  barCodeTypes = {["QR_CODE"]}
                  onBarCodeRead={this._onBarCodeRead}>
              </Barcode>
              {this.renderBotton()}
              {this.renderText()}
          </OHView>
      )
  },

  render() {
      return (
          <View style={{flex: 1, backgroundColor: 'black'}}>
              {
                  (Platform.OS === "ios") ? this.renderiOS() : this.renderAndroid()
              }
          </View>
      );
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
