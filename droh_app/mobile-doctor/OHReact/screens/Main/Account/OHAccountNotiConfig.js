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
  ScrollView,
  Switch
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var TimerMixin = require('react-timer-mixin');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHAccountNotiConfig = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {
          infoNoti: true,
          sysNoti: true
      };
  },

  componentWillMount: function(){
      OHModel.getPreferencesWithKey("NotiInfo", (value) => {
          if(value) {
              this.setState({
                  infoNoti: (value.toLowerCase() == "true"),
              });
          }
      });
      TimerMixin.setTimeout(
      () => {
          OHModel.getPreferencesWithKey("NotiSys", (value) => {
              if(value) {
                  this.setState({
                      sysNoti: (value.toLowerCase() == "true"),
                  });
              }
          });
      },
      100);
  },

  onSwitchChange: function(value, type) {
      if(type == 'info') {
          OHModel.setPreferencesWithKey('NotiInfo', value.toString());
          this.setState({infoNoti: value})
      } else if (type == 'sys') {
          OHModel.setPreferencesWithKey('NotiSys', value.toString());
          this.setState({sysNoti: value})
      }
  },

  renderItem: function() {
      return (
          <View style={styles.container}>
              <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                  <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>THÔNG BÁO TIN TỨC</Text>
              </View>
              <View style = {{borderTopWidth: 1, borderBottomWidth: 1, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, borderColor: OHConfig.borderColor, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                  <Text style = {{marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', fontSize: 14}}>Nhận thông báo tin tức từ Doctor OH</Text>
                  <Switch
                      onValueChange={(value) => this.onSwitchChange(value, 'info')}
                      style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}
                      value={this.state.infoNoti} />
              </View>
              <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                  <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>THÔNG BÁO HỆ THỐNG</Text>
              </View>
              <View style = {{borderTopWidth: 1, borderBottomWidth: 1, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, borderColor: OHConfig.borderColor, backgroundColor: 'white', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
                  <Text style = {{marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', fontSize: 14}}>Nhận thông báo cuộc gọi, chat</Text>
                  <Switch
                      onValueChange={(value) => this.onSwitchChange(value, 'sys')}
                      style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}
                      value={this.state.sysNoti} />
              </View>
          </View>
      );
  },

  render() {
    return (
        <ScrollView style={styles.containerRoot}>
            {this.renderItem()}
        </ScrollView>
    );
  },
});

const styles = StyleSheet.create({
  containerRoot: {
      backgroundColor: OHConfig.backgroundColor,
  },
  container: {
      flex: 1,
      backgroundColor: "white",
  },
  containerSub: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-start'
  },
});

module.exports = OHAccountNotiConfig;
AppRegistry.registerComponent('OHAccountNotiConfig', () => OHAccountNotiConfig);
