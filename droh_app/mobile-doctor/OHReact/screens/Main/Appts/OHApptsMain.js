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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHApptsMain = createReactClass({

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function(){
      this.overwriteNavBar();
  },

  onPressAppts: function() {

  },

  overwriteNavBar: function(){
      let {navigator, parameters} = this.props;
      if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
          var route = navigator.navigationContext.currentRoute;
          // route.overrideRightElement = this.renderRightElement();
          // iOS need replace current route
          route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
          route.leftButtonIcon = null;
          if(Platform.OS == "ios")
              navigator.replace(route);
      }
  },

  renderNonAppt: function() {
      return (
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 20}}>
              <Text style={{color: OHConfig.secondTextColor, backgroundColor: "transparent", flexDirection: 'column', marginLeft: 15, marginBottom: 10, alignItems: 'center', justifyContent: 'center', fontSize: 18}}>{'Chưa có lịch khám'}</Text>
              <Button block style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressAppts()}>
                  <Text style={{color: 'white'}}>{'Tạo lịch khám'}</Text>
              </Button>
          </View>
      );
  },

  rederBanner: function() {
      return(
          <View style={{width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
              <Image style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover'}} source={require('../../../image/myappointmentspage/img_myappointments.jpg')} />
              <View style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end'}}>
                  <Text style={{color: 'white' , backgroundColor: "transparent", flexDirection: 'column', marginLeft: 15, marginBottom: 10, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 24}}>{'My Appointments'}</Text>
              </View>
          </View>
      );
  },

  render() {

    return (
        <View style={styles.containerSub}>
            {this.rederBanner()}
            {this.renderNonAppt()}
        </View>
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
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHApptsMain;
AppRegistry.registerComponent('OHApptsMain', () => OHApptsMain);
