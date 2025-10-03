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

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var ScrollableTabView   = require('react-native-scrollable-tab-view');

var OHTopupPhone = require('./OHTopupPhone');
var OHTopupCard = require('./OHTopupCard');

var backgroundTab = OHConfig.OHColor;
var TabLineStyle = {backgroundColor: 'white', height: 5};
var ColorTextTabSelected = 'white';
var ColorTextTabUnSelected = 'white';

var OHTopupMain = createReactClass({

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

  renderBody: function() {
      return (
          <View style={{flex: 1}}>
              <ScrollableTabView
                    style={styles.container}
                    tabBarUnderlineStyle={TabLineStyle}
                    tabBarBackgroundColor={backgroundTab}
                    tabBarActiveTextColor={ColorTextTabSelected}
                    tabBarInactiveTextColor={ColorTextTabUnSelected}
                >
                    <View style={{flex:1}} tabLabel="TRẢ TRƯỚC">
                        <OHTopupPhone navigator={this.props.navigator}/>
                    </View>
                    <View style={{flex:1}} tabLabel="MUA MÃ THẺ">
                        <OHTopupCard navigator={this.props.navigator}/>
                    </View>
                </ScrollableTabView>
          </View>
      )
  },

  render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} style={{flex: 1, backgroundColor: OHConfig.backgroundColor}}>
              {this.renderBody()}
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
    backgroundColor: "black",
  }
});

module.exports = OHTopupMain;
AppRegistry.registerComponent('OHTopupMain', () => OHTopupMain);
