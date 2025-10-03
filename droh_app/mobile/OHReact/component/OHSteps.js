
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

import PropTypes from 'prop-types';

var borderColor = "#D2CECE";

var createReactClass = require('create-react-class');

var OHSteps = createReactClass({

  propTypes: {
      length: PropTypes.number,
      value: PropTypes.number
  },

  getInitialState: function() {
      return {
          length: this.props.length,
          value: this.props.value
      };
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {

  },

  componentWillReceiveProps: function(newProps){
      if(this.props.length !== newProps.length){
          this.setState({
              length: newProps.length
          })
      }
      if(this.props.value !== newProps.value){
          this.setState({
              value: newProps.value
          })
      }
  },

  renderNot: function(number) {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: '#999999'}}>
              <Text style={{color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 20}}>{number + 1}</Text>
          </View>
      );
  },

  renderDone: function() {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: OHConfig.OHColor}}>
              <Image source={require('../image/steps/ic_tick2_white.png')} style={{height: 20, width: 20}} />
          </View>
      );
  },

  renderProcess: function(number) {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: '#28B6F0'}}>
              <Text style={{color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 20}}>{number + 1}</Text>
          </View>
      );
  },

  renderLine: function() {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 20, height: 40}}>
              <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 20, height: 4, backgroundColor: borderColor}}/>
          </View>
      );
  },

  render() {
      var view = [];
      for(var i = 0 ; i < this.state.length ; i++) {
          if((i == (this.state.length - 1)) && (this.state.value == (this.state.length))) {
              view.push(this.renderDone());
          } else {
              if(i < this.state.value) {
                  view.push(this.renderDone());
              } else if (i == this.state.value) {
                  view.push(this.renderProcess(i));
              } else {
                  view.push(this.renderNot(i));
              }
          }
          if(i != (this.state.length - 1)) {
              view.push(this.renderLine());
          }
      }
      return (
          <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center'}}>
              {view}
          </View>
      );
  },
});

const styles = StyleSheet.create({
  container: {
    width: widthScreen,
    backgroundColor: OHConfig.backgroundColor,
  },
  containerSub: {
    flex: 1,
    width: widthScreen,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: OHConfig.backgroundColor,
  },
});

module.exports = OHSteps;
AppRegistry.registerComponent('OHSteps', () => OHSteps);
