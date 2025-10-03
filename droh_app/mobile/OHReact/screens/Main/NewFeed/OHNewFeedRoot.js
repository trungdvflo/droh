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
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHNavigation = require('../../../controls/OHNavigation');

var OHNewFeedRoot = createReactClass({

    render: function() {
        var initialRoute = {
            name: 'OHNewFeedMain',
            title: 'HỎI ĐÁP',
            component: require("./OHNewFeedMain"),
            leftButtonIcon:require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => 
            OHContext.finishActivity("OHNewFeedRoot", {}),
            passProps:{}
        };
        if(this.props.REACT_DEFAULT){
          let title = "HỎI ĐÁP";
          let prop = this.props.REACT_DEFAULT;
          try {
            title = JSON.parse(this.props.REACT_DEFAULT).item == undefined ? "HỎI ĐÁP": "Câu hỏi";
            prop = JSON.parse(this.props.REACT_DEFAULT);
          } catch (ex){
            console.log(ex);
          }
          if (this.props.REACT_DEFAULT.item != undefined){
            initialRoute = {
                title: title,
                name: 'OHNewFeedDetails',
                component: require('../NewFeed/OHNewFeedDetails'),
                passProps:{
                  parameters: prop
                },
                onLeftButtonPress: () => 
                OHContext.finishActivity("OHNewFeedRoot", {}),
            };
          }
        }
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHNewFeedRoot;
AppRegistry.registerComponent('OHNewFeedRoot', () => OHNewFeedRoot);
