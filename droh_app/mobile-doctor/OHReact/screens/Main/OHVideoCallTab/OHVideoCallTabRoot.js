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

var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHContext = require('../../../controls/OHContext');

var createReactClass = require('create-react-class');

var OHVideoCallTabRoot = createReactClass({

  render: function () {
    var initialRoute = {
      name: 'OHVideoCallTabMain',
      title: 'Cuộc Gọi',
      component: require("./OHVideoCallTabMain"),
      leftButtonIcon: require('../../../image/navigation/ic_back.png'),
      onLeftButtonPress: () => {
        OHContext.finishActivity("OHVideoCallTabRoot", {});
      },
      passProps: {}
    };

    return (
      <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor} />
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

module.exports = OHVideoCallTabRoot;
AppRegistry.registerComponent('OHVideoCallTabRoot', () => OHVideoCallTabRoot);
