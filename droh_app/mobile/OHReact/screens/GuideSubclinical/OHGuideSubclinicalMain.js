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
  ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHStepsRow = require('../../component/OHStepsRow');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHGuideSubclinicalMain = createReactClass({

  iconGuideSubclinical: [
      {
          icon: require('../../image/delivery/ic_address.png')
      },
      {
          icon: require('../../image/delivery/ic_payment.png')
      },
      {
          icon: require('../../image/delivery/ic_tick.png')
      }
  ],

  textGuideSubclinical: [],

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function(){
    AppEventsLogger.logEvent(FacebookAppEventKeys.HDTH_CAN_LAM_SANG,{note:FacebookAppEventKeys.HDTH})
      tracker.trackScreenView('Hướng dẫn thực hiện cận lâm sàng');
      //--------------------------------------------------------------------------

      this.textGuideSubclinical = [
          {
              text: "Bạn hãy đem theo mã " + this.props.parameters.code + " đến Bệnh viện Đa khoa Hồng Đức (32/2 Thống Nhất, P.11, Q.Gò Vấp, Tp.HCM)."
          },
          {
              text: "Gặp nhân viên lễ tân để được hướng dẫn thực hiện cận lâm sàng."
          },
          {
              text: "Kết quả sẽ được trả cho bạn ở bệnh viện hoặc trên ứng dụng DR.OH."
          }
      ];
  },

  componentDidMount: function(){

  },

  onPressNext: function(){
      // this.props.navigator.push({
      //     title: "Dấu hiệu",
      //     name: 'OHGuideSubclinicalStep1',
      //     component: require('./OHGuideSubclinicalStep1'),
      //     passProps:{
      //         parameters:{
      //             onUnmount: this.onUnmount
      //         }
      //     },
      // });
  },

  render() {
    return (
        <ScrollView style={{flex: 1, backgroundColor: "white"}}>
            <View style={styles.containerSub}>
                <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                    <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CÁC BƯỚC ĐỂ THỰC HIỆN CẬN LÂM SÀNG</Text>
                </View>
                <View style = {{padding: 20, backgroundColor: 'white'}}>
                    <OHStepsRow length = {3} icon = {this.iconGuideSubclinical} text = {this.textGuideSubclinical} value = {3} height = {90} />
                </View>
            </View>
        </ScrollView>
    );
  },
});

const styles = StyleSheet.create({
  containerSub: {
    flex: 1,
    padding: 0,
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    backgroundColor: "white",
  },
});

module.exports = OHGuideSubclinicalMain;
AppRegistry.registerComponent('OHGuideSubclinicalMain', () => OHGuideSubclinicalMain);
