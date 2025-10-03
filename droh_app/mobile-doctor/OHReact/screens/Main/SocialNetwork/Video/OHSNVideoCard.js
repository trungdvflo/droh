/**
 * Created by Hieu Le
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    ImageBackground
} from 'react-native';

import Video from 'react-native-video';
import VideoPlayer from 'react-native-video-player';
import Icon from 'react-native-vector-icons/FontAwesome';

var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHHelper = require('../../../../utils/OHHelper');
var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSNVideoCard = createReactClass({
  mixins: [TimerMixin],

  getInitialState: function() {
      return {
        videoSelected: this.props.videoSelected,
      };
  },

  componentWillMount: function() {
      OHModel.registerListenerBroadCast([
          {
              "broadCastName": "StopVideo",
              "onReceivedBroadCast": this.stopVideo
          }
      ]);
  },

  componentDidMount: function() {

  },

  shouldComponentUpdate: function(nextProps, nextState) {
    return this.state.videoSelected !== nextState.videoSelected
  },

  componentWillReceiveProps: function(nextProps) {
    this.setState({
      videoSelected: nextProps.videoSelected
    })
  },

  stopVideo: function(){
      if(this.player){
          this.player.onStopPress();
      }
  },

  onPressRemove: function() {
    this.props.removeVideo();
  },

  render() {
    const { videoSelected } = this.state
      return !videoSelected ? null : (
        <View style={[styles.cardVideoSection]}>
            <VideoPlayer ref={(ref) => { this.player = ref }}
              resizeMode='contain'
              video={{ uri: videoSelected.path }}
              thumbnail={{uri: videoSelected.thumbnail}}
              onToggleFullScreen={()=> {}}
            />
          <TouchableOpacity
            onPress={() => this.onPressRemove()}
            style={{alignSelf:'flex-end', padding:6, position: 'absolute'}}
          >
            <Icon name='times-circle' color={'#F96268'} size={20} style={{paddingLeft: 10, backgroundColor: 'transparent'}}/>
          </TouchableOpacity>
        </View>
      );
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: OHConfig.backgroundColor,
  },
  cardVideoSection: {
    backgroundColor:'#E6E6E6',
    borderWidth:1,
    borderColor:OHConfig.borderColor,
    margin: 10,
  },
  backgroundVideo: {
    position: 'absolute',
    resizeMode:'contain',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
});

module.exports = OHSNVideoCard;
AppRegistry.registerComponent('OHSNVideoCard', () => OHSNVideoCard);
