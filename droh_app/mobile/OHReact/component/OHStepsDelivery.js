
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

var OHStepsDelivery = createReactClass({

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

  renderNot: function(icon, text) {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: '#999999'}}>
              <Image source={icon} style={{height: 30, width: 30}} />
          </View>
      );
  },

  renderDone: function(icon, text) {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: OHConfig.OHColor}}>
              <Image source={icon} style={{height: 30, width: 30}} />
          </View>
      );
  },

  renderProcess: function(icon, text) {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: '#28B6F0'}}>
              <Image source={icon} style={{height: 30, width: 30}} />
          </View>
      );
  },

  renderLine: function() {
      var width = (widthScreen - 60 - (this.state.length * 40)) / (this.state.length -1);
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: width, height: 40}}>
              <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: width, height: 4, backgroundColor: borderColor}}/>
          </View>
      );
  },

  renderText: function(icon, text) {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 80, paddingTop: 10}}>
              <Text style={{color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 12}}>{text}</Text>
          </View>
      );
  },

  renderLineText: function() {
      var width = (widthScreen - 20 - (this.state.length * 80)) / (this.state.length -1);
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: width}}/>
      );
  },

  render() {
      var view = [];
      var viewText = [];
      for(var i = 0 ; i < this.state.length ; i++) {
          if((i == (this.state.length - 1)) && (this.state.value == (this.state.length))) {
              var icon = (this.props.icon) ? this.props.icon[i].icon : "";
              var text = (this.props.text) ? this.props.text[i].text : "";
              view.push(this.renderDone(icon, text));
              viewText.push(this.renderText(icon, text))
          } else {
              if(i < this.state.value) {
                  var icon = (this.props.icon) ? this.props.icon[i].icon : "";
                  var text = (this.props.text) ? this.props.text[i].text : "";
                  view.push(this.renderDone(icon, text));
                  viewText.push(this.renderText(icon, text))
              } else if (i == this.state.value) {
                  var icon = (this.props.icon) ? this.props.icon[i].icon : "";
                  var text = (this.props.text) ? this.props.text[i].text : "";
                  view.push(this.renderProcess(icon, text));
                  viewText.push(this.renderText(icon, text))
              } else {
                  var icon = (this.props.icon) ? this.props.icon[i].icon : "";
                  var text = (this.props.text) ? this.props.text[i].text : "";
                  view.push(this.renderNot(icon, text));
                  viewText.push(this.renderText(icon, text))
              }
          }
          if(i != (this.state.length - 1)) {
              view.push(this.renderLine());
              viewText.push(this.renderLineText())
          }
      }
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center'}}>
                  {view}
              </View>
              <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center'}}>
                  {viewText}
              </View>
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

module.exports = OHStepsDelivery;
AppRegistry.registerComponent('OHStepsDelivery', () => OHStepsDelivery);
