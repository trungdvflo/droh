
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
    Dimensions,
    TouchableOpacity,
    Image
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext')

var OHNullScreen = require('../../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

import LinkPreview from 'react-native-link-preview';

var createReactClass = require('create-react-class');

var OHSocialNetworkShareLink = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {
          dataLink: null,
      };
  },

  componentWillReceiveProps: function(newProps){
      if(this.props.url !== newProps.url){
          this.getLinkPreview(newProps.url);
      }
  },

  componentWillMount: function() {
      OHReactToNative.broadcastData("StopVideo", "{}");

      let url = this.props.url;

      this.getLinkPreview(url);
  },

  componentDidMount: function() {

  },

  getLinkPreview: function(url){

      url = url.replace(/https/gi, "https");
      url = url.replace(/http/gi, "http");

        //Check url have protocol https/http
      if (!url.match(/^(http:\/\/|https:\/\/)/)) {
        url = 'http://' + url
      }
      LinkPreview.getPreview(url)
      .then(data => {
        // var hostName = OHHelper.getHostname(data.url);
        this.setState({
          dataLink: data,
          // hostName: hostName
        })
      })
      .catch(err => console.warn(err))
  },

  onPressLink: function(url){
      OHContext.startActivity("OHSocialNetworkWebviewRoot", {url: url});
  },

  render() {
      return (
          <View style={styles.container} aspectRatio={1.45}>
              {this.state.dataLink &&
                  <TouchableOpacity style={styles.cardLinkSection} onPress={() => this.onPressLink((this.state.dataLink != null && this.state.dataLink.url != null) ? this.state.dataLink.url : "")}>
                      <Image style={{height: widthScreen * 2 / 3 - 80, width: widthScreen - 40, justifyContent: 'flex-start', alignItems: 'flex-start'}} source={{uri: (this.state.dataLink != null && this.state.dataLink.images != null && this.state.dataLink.images.length > 0) ? this.state.dataLink.images[0] : ""}}/>
                      <View style={{height: 80, width: widthScreen - 40, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: 10}}>
                          <Text numberOfLines={2} style={{fontWeight: '500'}}>{(this.state.dataLink != null && this.state.dataLink.title != null) ? this.state.dataLink.title : ""}</Text>
                          <Text numberOfLines={1}>{(this.state.dataLink != null && this.state.dataLink.url != null) ? this.state.dataLink.url : ""}</Text>
                      </View>
                  </TouchableOpacity>
              }
          </View>
      );
  },
});

const styles = StyleSheet.create({
    container: {
      backgroundColor: 'white',
      width:"100%",
    },
    cardLinkSection: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: OHConfig.borderColor,
        justifyContent: 'space-between',
        alignItems: 'center',
        height: widthScreen * 2 / 3,
        width: widthScreen - 40,
        marginHorizontal: 20,
        flexDirection: 'column'
    },
});

module.exports = OHSocialNetworkShareLink;
AppRegistry.registerComponent('OHSocialNetworkShareLink', () => OHSocialNetworkShareLink);
