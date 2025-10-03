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

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSteps = require('../../component/OHSteps');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHIssueMedicalMain = createReactClass({

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function(){
      // this.overwriteNavBar();
  },

  componentDidMount: function(){

  },

  // overwriteNavBar: function(){
  //     let {navigator, parameters} = this.props;
  //     if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
  //         var route = navigator.navigationContext.currentRoute;
  //         route.rightButtonTitle = "Tiếp 1";
  //         route.onRightButtonPress = this.onRightButtonPress;
  //         if(Platform.OS == "ios")
  //             navigator.replace(route);
  //     }
  // },

  // onUnmount: function(){
  //     this.overwriteNavBar();
  // },
  //
  // onRightButtonPress: function(){
  //     this.props.navigator.push({
  //         title: "Dấu hiệu",
  //         name: 'OHIssueMedicalStep1',
  //         component: require('./OHIssueMedicalStep1'),
  //         passProps:{
  //             parameters:{
  //                 onUnmount: this.onUnmount
  //             }
  //         },
  //     });
  // },

  onPressNext: function(){
      this.props.navigator.push({
          title: "Dấu hiệu",
          name: 'OHIssueMedicalStep1',
          component: require('./OHIssueMedicalStep1'),
          passProps:{
              parameters:{
                  onUnmount: this.onUnmount
              }
          },
      });
  },

  render() {
    return (
        <View style={styles.containerSub}>
            <OHSteps length = {5} value = {0} />
            <Text>{'Bước 1'}</Text>
            <TouchableOpacity style={{width: 50, height: 30, backgroundColor: 'blue'}} onPress={() => this.onPressNext()} />
        </View>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    width: widthScreen - 10,
    backgroundColor: "white",
    flexDirection: 'column',
    marginTop: 10,
  },
  containerSub: {
    flex: 1,
    paddingTop: 10,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHIssueMedicalMain;
AppRegistry.registerComponent('OHIssueMedicalMain', () => OHIssueMedicalMain);
