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

var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHSubclinicalDetailsRoot = createReactClass({

    render: function() {
          var initialRoute = {
                title: "Chỉ định cận lâm sàng",
                name: 'OHSubclinicalDetails',
                component: require('./OHSubclinicalDetails'),
                passProps:{
                    parameters: JSON.parse(this.props.REACT_DEFAULT)
                },
                onLeftButtonPress: () => 
                OHContext.finishActivity("OHSubclinicalDetailsRoot", {}),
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

module.exports = OHSubclinicalDetailsRoot;
AppRegistry.registerComponent('OHSubclinicalDetailsRoot', () => OHSubclinicalDetailsRoot);
