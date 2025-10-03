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
var OHNavigation = require('../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHAuthRoot = createReactClass({

    render: function() {
        var initialRoute = {
            name: 'OHAuthSignPhone',
            title: '',
            component: require("./OHAuthSignPhone"),
            leftButtonIcon:require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => OHReactToNative.finish(),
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

module.exports = OHAuthRoot;
AppRegistry.registerComponent('OHAuthRoot', () => OHAuthRoot);
