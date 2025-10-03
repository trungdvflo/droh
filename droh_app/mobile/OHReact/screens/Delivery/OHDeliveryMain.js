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
var OHSteps = require('../../component/OHSteps');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHDeliveryMain = createReactClass({

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function(){
    AppEventsLogger.logEvent(FacebookAppEventKeys.GIAO_HANG) 
    tracker.trackScreenView('Giao hàng');
  },

  componentDidMount: function(){

  },

  onPressNext: function(){
      this.props.navigator.push({
          title: "Dấu hiệu",
          name: 'OHDeliveryStep1',
          component: require('./OHDeliveryStep1'),
          passProps:{
              parameters:{
                  onUnmount: this.onUnmount
              }
          },
      });
  },

  render() {
    return (
        <View style={styles.containerSub}>
            <OHSteps length = {5} value = {0} />
            <Text>{'Bước 1'}</Text>
            <TouchableOpacity style={{width: 50, height: 30, backgroundColor: 'blue'}} onPress={() => this.onPressNext()} />
        </View>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    width: widthScreen - 10,
    backgroundColor: "white",
    flexDirection: 'column',
    marginTop: 10,
  },
  containerSub: {
    flex: 1,
    paddingTop: 10,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHDeliveryMain;
AppRegistry.registerComponent('OHDeliveryMain', () => OHDeliveryMain);
