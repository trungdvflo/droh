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

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHNavigation = require('../../../../controls/OHNavigation');

var OHNewsFeedListProfileRoot = createReactClass({

    render: function() {
      let title = 'Chi tiết bài đăng';
      let prop = this.props.REACT_DEFAULT;
      try {
        title = JSON.parse(this.props.REACT_DEFAULT).creatorId == undefined ? 'Chi tiết bài đăng': 'Người theo dõi'
        prop = JSON.parse(this.props.REACT_DEFAULT);
      } catch (ex){
        console.log(ex);
      }
        var initialRoute = {
            name: 'OHNewsFeedListProfileMain',
            title: title,
            component: require("./OHNewsFeedListProfileMain"),
            leftButtonIcon:require('../../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHNewsFeedListProfileRoot", {})
            },
            passProps:{
                parameters: prop
            }
        };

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

module.exports = OHNewsFeedListProfileRoot;
AppRegistry.registerComponent('OHNewsFeedListProfileRoot', () => OHNewsFeedListProfileRoot);
