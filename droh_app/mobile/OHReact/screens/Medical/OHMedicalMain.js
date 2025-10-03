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
  TextInput,
  ListView,
  Animated
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');

import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

import SocketIOClient from 'socket.io-client';
import { GiftedChat, Actions } from 'react-native-gifted-chat';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHMedicalMain = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function() {
      AppEventsLogger.logEvent(FacebookAppEventKeys.KE_TOA_CAN_LAM_SANG) 
      tracker.trackScreenView('Kê toa - Cận lâm sàng');
  },

  componentDidMount: function() {

  },

  componentWillUnmount: function() {

  },

  onPressPrescription: function() {
      var dataReact = JSON.parse(this.props.parameters);
      var roomId = dataReact.roomId;
      var userId = dataReact.userId;
      var type = dataReact.type;
      this.props.navigator.push({
          title: "Toa thuốc",
          name: 'OHPrescriptionMain',
          component: require('./Prescription/OHPrescriptionDetails'),
          passProps:{
              parameters:{
                  userId: userId,
                  roomId: roomId,
                  type: type
              }
          },
      });
  },

  onPressSubclinical: function() {
      var dataReact = JSON.parse(this.props.parameters);
      var roomId = dataReact.roomId;
      var userId = dataReact.userId;
      var type = dataReact.type;
    //   this.props.navigator.push({
    //       title: "Chỉ định cận lâm sàng",
    //       name: 'OHSubclinicalSearch',
    //       component: require('./Subclinical/OHSubclinicalSearch'),
    //       passProps:{
    //           parameters:{
    //               userId: userId,
    //               roomId: roomId,
    //               type: type
    //           }
    //       },
    //   });
  },

  onPressClose: function() {
      OHContext.finishActivity("OHMedicalRoot", {});
  },

  renderPrescription: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white'}}>
                <TouchableOpacity onPress={() => this.onPressPrescription()} style={{height: 60, width: widthScreen - OHConfig.marginHorizontalApp * 2, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start'}}>
                    <Image style={{width: 35, height: 35, marginHorizontal: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/chat/ic_visit_doctor_gray.png')} />
                    <Text style={{color: OHConfig.textColor, fontSize: 20}}>{"Kê toa thuốc"}</Text>
                </TouchableOpacity>
            </View>);
  },

  renderSubclinical: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white'}}>
                <TouchableOpacity onPress={() => this.onPressSubclinical()} style={{height: 60, width: widthScreen - OHConfig.marginHorizontalApp * 2, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start'}}>
                    <Image style={{width: 35, height: 35, marginHorizontal: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/chat/ic_meste.png')} />
                    <Text style={{color: OHConfig.textColor, fontSize: 20}}>{"Chỉ định cận lâm sàng"}</Text>
                </TouchableOpacity>
            </View>);
  },

  renderButton: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <TouchableOpacity onPress={() => this.onPressClose()} style={{height: 50, width: widthScreen - OHConfig.marginHorizontalApp * 2, borderWidth: 1, borderColor: OHConfig.textColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{color: OHConfig.textColor}}>{"Đóng"}</Text>
                </TouchableOpacity>
            </View>);
  },

  render(){
      return(
          <View style={styles.container}>
              <View style={{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                  <Text style={{color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 20}}>{"Bạn có muốn chỉ định điều trị cho bệnh nhân này?"}</Text>
              </View>
              {this.renderPrescription()}
              {this.renderSubclinical()}
              {this.renderButton()}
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

module.exports = OHMedicalMain;
AppRegistry.registerComponent('OHMedicalMain', () => OHMedicalMain);
