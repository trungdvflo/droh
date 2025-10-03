/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
} from 'react-native';

var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext');

var createReactClass = require('create-react-class');

var OHSocialNetworkPostRoot = createReactClass({

    render: function() {
        var initialRoute = {
            name: 'OHSocialNetworkPostMain',
            title: 'Đăng bài mới',
            component: require("./OHSocialNetworkPostMain"),
            leftButtonIcon:require('../../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHSocialNetworkPostRoot", {})
            },
            passProps:{
                parameters: this.props.REACT_DEFAULT
            }
        };

        return (
          <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor}/>
        );
    },

});

module.exports = OHSocialNetworkPostRoot;
AppRegistry.registerComponent('OHSocialNetworkPostRoot', () => OHSocialNetworkPostRoot);