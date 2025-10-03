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

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNavigation = require('../../controls/OHNavigation');
var OHConfig = require('../../controls/OHConfig');

var createReactClass = require('create-react-class');

var OHIssueMedicalRoot = createReactClass({

    render: function() {
        var initialRoute = {
            name: 'OHIssueMedicalMain',
            title: '',
            component: require("./OHIssueMedicalMain"),
            leftButtonIcon:require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => OHReactToNative.finish(),
            passProps:{
                parameters: {

                }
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
    backgroundColor: "white",
  },
  containerSub: {
    flex: 1,
    marginTop: 20,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    backgroundColor: "white",
  },
});

module.exports = OHIssueMedicalRoot;
AppRegistry.registerComponent('OHIssueMedicalRoot', () => OHIssueMedicalRoot);
