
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

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var OHNavigation = require('../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHNullScreen = createReactClass({

  getInitialState: function() {
      return {

      };
  },

  getDefaultProps: function() {
      return {
          colorText: OHConfig.secondTextColor,
          sourceImge: require('../image/screennull/icon_empty9.png'),
          backgroundColor: OHConfig.backgroundColor
      }
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {

  },

  renderEmpty: function() {
    return (
      <View style={[styles.containerSub, {backgroundColor: this.props.backgroundColor}]}>
        <Image style={{width: 150, height: 150, margin: 30, marginLeft: 60, resizeMode: 'cover'}} source={this.props.sourceImge} />
        <Text style={{color: this.props.colorText, fontSize: 18, textAlign: 'center'}}>{this.props.text}</Text>
      </View>
    );
  },

  render() {
    return (
      <View style={{marginBottom: 20}}>
        {this.renderEmpty()}
      </View>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    flex:1,
    backgroundColor: OHConfig.backgroundColor,
  },
  containerSub: {
    marginTop: 10,
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: OHConfig.backgroundColor,
  },
});

module.exports = OHNullScreen;
AppRegistry.registerComponent('OHNullScreen', () => OHNullScreen);
