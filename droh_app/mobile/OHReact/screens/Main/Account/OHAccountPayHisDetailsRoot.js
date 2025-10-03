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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNavigation = require('../../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHAccountPayHisDetailsRoot = createReactClass({

    render: function() {
      var initialRoute = {
            title: "Chi tiết giao dịch",
            name: 'OHAccountPayHisDetails',
            component: require('./OHAccountPayHisDetails'),
            passProps:{
                parameters: JSON.parse(this.props.REACT_DEFAULT)
            },
            onLeftButtonPress: () => 
              OHContext.finishActivity("OHAccountPayHisDetailsRoot", {}),
        };
      return (
        <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor}/>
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
    backgroundColor: "white",
  },
});

module.exports = OHAccountPayHisDetailsRoot;
AppRegistry.registerComponent('OHAccountPayHisDetailsRoot', () => OHAccountPayHisDetailsRoot);
