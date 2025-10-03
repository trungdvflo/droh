/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform
} from 'react-native';

var OHReactToNative = require('../../native/OHReactToNative');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHLockScreenRoot = createReactClass({

    componentWillUnmount: function() {

    },

    render: function() {
        var initialRoute = {
            name: 'OHLockScreenMain',
            title: 'Thiết lập bảo vệ',
            component: require("./OHLockScreenMain"),
            leftButtonIcon:require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                 OHContext.finishActivity("OHLockScreenRoot", {});
            },
            passProps:{
                parameters: this.props.REACT_DEFAULT
            }
        };
        return (
          <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor}/>
        );
    },

});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
  },
  welcome: {
    fontSize: 20,
    textAlign: 'center',
    margin: 10,
  },
  instructions: {
    textAlign: 'center',
    color: '#333333',
    marginBottom: 5,
  },
});

module.exports = OHLockScreenRoot;
AppRegistry.registerComponent('OHLockScreenRoot', () => OHLockScreenRoot);
