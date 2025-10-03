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
  Dimensions
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');

import Permissions from 'react-native-permissions';
import Sound from 'react-native-sound';
import AudioRecord from 'react-native-audio-record';

import { Buffer } from 'buffer';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var clearId;

var createReactClass = require('create-react-class');

var OHVoiceRecordingRecording = createReactClass({

  mixins: [TimerMixin],

  totalSeconds: 0,

  getInitialState: function() {
      return {
          typeRender: 0,
          modalVisible: false,
          startRecording: false,
          timeCall: "00:00"
      };
  },

  async componentDidMount() {

    if(Platform.OS === "android") {
      await this.checkPermission();
    }

    const options = {
      sampleRate: 16000,
      channels: 1,
      bitsPerSample: 16,
      wavFile: 'audio.wav'
    };

    AudioRecord.init(options);

    AudioRecord.on('data', data => {
      const chunk = Buffer.from(data, 'base64');
      // do something with audio chunk
    });
  },

  componentWillMount: function(){

  },

  componentWillUnMount: function(){
      if (clearId) this.clearTimeout(clearId);
      clearId = null;
  },

  componentWillReceiveProps: function(newProps){

  },

  //Recording

  async checkPermission(){
    const p = await Permissions.check('microphone');
    console.log('permission check', p);
    if (p === 'authorized') return;
    this.requestPermission();
  },

  async requestPermission() {
    const p = await Permissions.request('microphone');
    console.log('permission request', p);
  },

  start() {
    console.log('start record');
    this.setState({ audioFile: '', recording: true, loaded: false });
    AudioRecord.start();
  },

  async stop() {
    if (!this.state.recording) return;
    console.log('stop record');
    let audioFile = await AudioRecord.stop();
    console.log('audioFile', audioFile);
    this.setState({ audioFile, recording: false });
    this.props.onStopRecording(audioFile);
  },

  load() {
    return new Promise((resolve, reject) => {
      if (!this.state.audioFile) {
        return reject('file path is empty');
      }

      this.sound = new Sound(this.state.audioFile, '', error => {
        if (error) {
          console.log('failed to load the file', error);
          return reject(error);
        }
        this.setState({ loaded: true });
        return resolve();
      });
    });
  },

  async play() {
    if (!this.state.loaded) {
      try {
        await this.load();
      } catch (error) {
        console.log(error);
      }
    }

    this.setState({ paused: false });
    Sound.setCategory('Playback');

    this.sound.play(success => {
      if (success) {
        console.log('successfully finished playing');
      } else {
        console.log('playback failed due to audio decoding errors');
      }
      this.setState({ paused: true });
      // this.sound.release();
    });
  },

  pause() {
    this.sound.pause();
    this.setState({ paused: true });
  },

  initData: function() {
      if (clearId) {
        this.clearTimeout(clearId);
        clearId = null;
      }
  },

  onStartRecording() {
      clearId = this.setTimeout(
          () => {
              ++this.totalSeconds;
              var hour = Math.floor(this.totalSeconds / 3600);
              var minute = Math.floor((this.totalSeconds - hour * 3600) / 60);
              var seconds = this.totalSeconds - (hour * 3600 + minute * 60);
              if (hour != 0) {
                  this.compTimerHour(hour, minute, seconds);
              } else {
                  this.compTimer(minute, seconds);
              }
              this.onStartRecording();
          },
          1000
      );
  },

  compTimerHour(hour, minute, seconds) {
      this.setState({
          timeCall: ((hour < 10) ? ("0" + hour) : hour) + ":" + ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds),
      });
  },

  compTimer(minute, seconds) {
      this.setState({
          timeCall: ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds),
      });
  },

  onPressRecording: function() {
      this.setState({
        startRecording: !this.state.startRecording
      })
      if(!this.state.startRecording) {
        if (clearId == null) this.onStartRecording();
        this.start();
      } else {
        if (clearId) this.clearTimeout(clearId);
        this.stop();
      }
  },

  renderIcon(){

      var srcImage = require('../../image/voicerecording/ic_recording1.png');
      if(!this.state.startRecording) {
        srcImage = require('../../image/voicerecording/ic_recording1.png');
      } else {
        srcImage = require('../../image/voicerecording/ic_voice.gif');
      }

      return(
        <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 5}}>
            <Image style={{width: 150, height: 150, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={srcImage} />
        </View>
      );
  },

  renderContent(){
      return(
        <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            {this.renderIcon()}
            {this.renderButton()}
        </View>
      );
  },

  renderButton: function(){

      var text = "THU ÂM";
      var colorText = "red";
      if(this.state.startRecording) {
        text = "DỪNG";
        colorText = "gray";
      } else {
        text = "THU ÂM";
        colorText = "red";
      }

      return(<View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <Text style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'black', fontSize: 30, marginRight: 20 }} >
                    {this.state.timeCall}
                </Text>
                <TouchableOpacity onPress={() => this.onPressRecording()} style={{height: 40, width: 100, borderWidth: 1, marginLeft: 5, borderColor: colorText, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{color: colorText}}>{text}</Text>
                </TouchableOpacity>
            </View>);
  },


  render() {
      return (
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              {this.renderContent()}
          </View>
      );
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  containerSub: {
    width: widthScreen - OHConfig.marginHorizontalApp * 2,
    paddingVertical: 10,
    borderRadius: 7,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHVoiceRecordingRecording;
AppRegistry.registerComponent('OHVoiceRecordingRecording', () => OHVoiceRecordingRecording);
