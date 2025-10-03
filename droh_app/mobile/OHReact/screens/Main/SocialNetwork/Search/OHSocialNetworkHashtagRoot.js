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

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHSocialNetworkHashtagRoot = createReactClass({

    render: function() {
      var parameters=this.props.REACT_DEFAULT;
      var initialRoute = {
          name: 'OHSocialNetworkHashtag',
          title: '#Hashtag',
          component: require("./OHSocialNetworkHashtag"),
          leftButtonIcon:require('../../../../image/navigation/ic_back.png'),
          onLeftButtonPress: () => OHContext.finishActivity("OHSocialNetworkHashtagRoot", {}),
          passProps:{parameters}
      };

      return (
        <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor}/>
      );
    },

});

module.exports = OHSocialNetworkHashtagRoot;
AppRegistry.registerComponent('OHSocialNetworkHashtagRoot', () => OHSocialNetworkHashtagRoot);
