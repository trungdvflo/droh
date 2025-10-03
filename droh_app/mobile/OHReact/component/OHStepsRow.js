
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

var borderColor = "#D2CECE";

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHStepsRow = createReactClass({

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

  renderNot: function(icon, text, number) {
      return (
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: '#999999'}}>
              <Text style={{color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 20}}>{number + 1}</Text>
          </View>
      );
  },

  renderDone: function(icon, text, number) {
      return (
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: OHConfig.OHColor}}>
              <Text style={{color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 20}}>{number + 1}</Text>
          </View>
      );
  },

  renderProcess: function(icon, text, number) {
      return (
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: borderColor, backgroundColor: '#28B6F0'}}>
              <Text style={{color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 20}}>{number + 1}</Text>
          </View>
      );
  },

  renderLine: function() {
      return (
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 40, height: this.props.height}}>
              <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 4, height: this.props.height, backgroundColor: borderColor}}/>
          </View>
      );
  },

  renderText: function(icon, text, number) {
      return (
          <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', width: widthScreen - 80, height: this.props.height + 40}}>
              <Text style={{color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 16, marginTop: 10, marginLeft: 10}}>{text}</Text>
          </View>
      );
  },

  renderLineText: function() {
      return (
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 40, height: 60}}/>
      );
  },

  render() {
      var view = [];
      var viewText = [];
      for(var i = 0 ; i < this.state.length ; i++) {
          if((i == (this.state.length - 1)) && (this.state.value == (this.state.length))) {
              var icon = (this.props.icon) ? this.props.icon[i].icon : "";
              var text = (this.props.text) ? this.props.text[i].text : "";
              view.push(this.renderDone(icon, text, i));
              viewText.push(this.renderText(icon, text, i))
          } else {
              if(i < this.state.value) {
                  var icon = (this.props.icon) ? this.props.icon[i].icon : "";
                  var text = (this.props.text) ? this.props.text[i].text : "";
                  view.push(this.renderDone(icon, text, i));
                  viewText.push(this.renderText(icon, text, i))
              } else if (i == this.state.value) {
                  var icon = (this.props.icon) ? this.props.icon[i].icon : "";
                  var text = (this.props.text) ? this.props.text[i].text : "";
                  view.push(this.renderProcess(icon, text, i));
                  viewText.push(this.renderText(icon, text, i))
              } else {
                  var icon = (this.props.icon) ? this.props.icon[i].icon : "";
                  var text = (this.props.text) ? this.props.text[i].text : "";
                  view.push(this.renderNot(icon, text, i));
                  viewText.push(this.renderText(icon, text, i))
              }
          }
          if(i != (this.state.length - 1)) {
              view.push(this.renderLine());
              //viewText.push(this.renderLineText())
          }
      }
      return (
          <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
              <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                  {view}
              </View>
              <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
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
    backgroundColor: "white",
  },
});

module.exports = OHStepsRow;
AppRegistry.registerComponent('OHStepsRow', () => OHStepsRow);
