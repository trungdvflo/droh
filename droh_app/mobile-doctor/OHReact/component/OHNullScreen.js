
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

var OHConfig = require('../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHNullScreen = createReactClass({

  getInitialState: function () {
    return {

    };
  },

  getDefaultProps: function () {
    return {
      backgroundColor: OHConfig.backgroundColor
    }
  },

  componentWillMount: function () {

  },

  componentDidMount: function () {

  },

  renderEmpty: function () {
    return (
      <View style={[styles.containerSub, { backgroundColor: this.props.backgroundColor }]}>
        <Image style={{ width: 150, height: 150, resizeMode: 'cover' }} source={require('../image/loading/icon_empty9.png')} />
        <Text style={{ color: OHConfig.OHColor, marginTop: 20, fontSize: 20, textAlign: 'center' }}>{this.props.text}</Text>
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
  containerSub: {
    marginTop: 50,
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center'
  },
});

module.exports = OHNullScreen;
AppRegistry.registerComponent('OHNullScreen', () => OHNullScreen);
