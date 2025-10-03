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

var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext');

var createReactClass = require('create-react-class');

var OHSocialNetworkProfileRoot = createReactClass({

    render: function() {
        let profileTmp = {
            avatar: '',
            name: '',
            creatorId: ''
        };
        if(this.props.REACT_DEFAULT && this.props.REACT_DEFAULT != ""){
          let props = JSON.parse(this.props.REACT_DEFAULT);
          profileTmp.creatorId = props.profile.creatorId;
          profileTmp.avatar = props.profile.avatar;
        }

        var initialRoute = {
            name: 'OHSocialNetworkProfileMain',
            title: 'Trang cá nhân',
            component: require("./OHSocialNetworkProfileMain"),
            leftButtonIcon:require('../../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
              OHContext.finishActivity("OHSocialNetworkProfileRoot", {})
            },
            passProps:{
              parameters: {
                profile: profileTmp,
                avatarUrl: ''
              }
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

module.exports = OHSocialNetworkProfileRoot;
AppRegistry.registerComponent('OHSocialNetworkProfileRoot', () => OHSocialNetworkProfileRoot);
