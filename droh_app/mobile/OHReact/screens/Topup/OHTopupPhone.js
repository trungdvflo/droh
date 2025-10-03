/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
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
import OHLoading from '../../component/OHLoading';
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHTopupPhone = createReactClass({

  mixins: [TimerMixin],

  uniqueID: function () {
      return Math.random().toString(36).substr(2, 9);
  },

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {

  },

  componentWillUnmount: function() {

  },

  componentWillReceiveProps: function(newProps){

  },

  render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} style={{flex: 1, backgroundColor: OHConfig.backgroundColor}}>

          </OHView>
      );
  },

});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerSub: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

module.exports = OHTopupPhone;
AppRegistry.registerComponent('OHTopupPhone', () => OHTopupPhone);
