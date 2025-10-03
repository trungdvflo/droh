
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
    RefreshControl,
    ListView,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');

var OHNullScreen = require('../../../../component/OHNullScreen');

import InCallManager from 'react-native-incall-manager';

import VideoPlayer from 'react-native-video-player';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkVideo = createReactClass({

  mixins: [TimerMixin],

  rowID: -1,

  getInitialState: function() {
      return {
        //   video: { width: undefined, height: undefined, duration: undefined },
        //   thumbnailUrl: undefined,
          videoData: this.props.data,
          muted: false,
          width: widthScreen,
          height: widthScreen / (16/9),
          controls: true,
          muted: true,
      };
  },

  componentWillReceiveProps: function(newProps){
      if(this.props.data !== newProps.data){
          this.setState({
              videoData: newProps.data
          });
      }
  },

  componentWillMount: function() {
      // OHModel.removeAllListenerBroadCast([
      //     {
      //         "broadCastName": "StopVideo",
      //         "broadCastFunc": this.stopVideo
      //     },
      //     {
      //         "broadCastName": "onChangeVisibleRows",
      //         "broadCastFunc": this.onChangeVisibleRows
      //     }
      // ]);
      if (Platform.OS === "android") {
          OHModel.registerListenerBroadCast([
              {
                  "broadCastName": "StopVideo",
                  "onReceivedBroadCast": this.stopVideo
              }
          ]);
      } else {
          OHModel.registerListenerBroadCast([
              {
                  "broadCastName": "StopVideo",
                  "onReceivedBroadCast": this.stopVideo
              },
              {
                  "broadCastName": "onChangeVisibleRows",
                  "onReceivedBroadCast": this.onChangeVisibleRows
              }
          ]);
      }
      this.rowID = this.props.rowID;
      InCallManager.setKeepScreenOn(true);
  },

  componentWillUnmount: function() {
      // OHModel.removeAllListenerBroadCast([
      //     {
      //         "broadCastName": "StopVideo",
      //         "broadCastFunc": this.stopVideo
      //     },
      //     {
      //         "broadCastName": "onChangeVisibleRows",
      //         "broadCastFunc": this.onChangeVisibleRows
      //     }
      // ]);
  },

  componentDidMount: function() {
      console.log("componentDidMount video");
  },

  componentWillUpdate: function() {
      console.log("componentWillUpdate video");
  },

  onRightButtonPress: function(){

  },

  onToggleFullScreen: function(){
      this.setState({muted: false});
  },

  onChangeVisibleRows: function(result){
      var changedRows = JSON.parse(result);
      var s1 = (changedRows != null && changedRows.s1 != null) ? changedRows.s1 : {};
      try {
          var rowIDInt = parseInt(this.rowID);
      } catch (e) {

      }
      if(s1[rowIDInt] == false) {
          this.stopVideo();
      }
  },

  stopVideo: function(){
      if(this.player){
          this.player.onStopPress();
      }
  },

  render() {
      return (
          <View key={"v1"} style={styles.container}>
              <VideoPlayer key={"vp1"}
                  ref={(ref) => { this.player = ref }}
                  thumbnail={{uri: this.state.videoData ? this.state.videoData.thumbnail : '',
                                headers: {
                                    "oh_token": this.props.token
                                }}
                  }
                  resizeMode={'contain'}
                  video={{uri: this.state.videoData ? this.state.videoData.url + `?oh_token=${this.props.token}`: ''}}
                  onToggleFullScreen={this.onToggleFullScreen}
                  defaultMuted={this.state.muted}
                  loop={false}
                  endWithThumbnail={true}
              />
          </View>
      );
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
  },
  closeButton: {
    color: 'white',
    borderWidth: 1,
    borderColor: 'white',
    padding: 8,
    borderRadius: 3,
    textAlign: 'center',
    margin: 10,
    alignSelf: 'flex-end',
  },
  col: {
    flex: 1,
  },
});

module.exports = OHSocialNetworkVideo;
AppRegistry.registerComponent('OHSocialNetworkVideo', () => OHSocialNetworkVideo);
