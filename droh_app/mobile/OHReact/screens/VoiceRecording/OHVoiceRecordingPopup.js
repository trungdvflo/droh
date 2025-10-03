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
  Dimensions,
  Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');

var OHVoiceRecordingRecording = require('./OHVoiceRecordingRecording');
import OHVoiceRecordingPlay from './OHVoiceRecordingPlay';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHVoiceRecordingPopup = createReactClass({

  mixins: [TimerMixin],

  audioFile: '',

  getInitialState: function() {
      return {
          typeRender: 0,
          modalVisible: false
      };
  },

  componentWillMount: function(){

  },

  componentWillReceiveProps: function(newProps){

  },

  showPopup: function(show) {
      this.setState({
          modalVisible: show,
          typeRender: 0,
      }, () => {
        if (this.refs.ohVoiceRecordingRecording) {
            this.refs.ohVoiceRecordingRecording.initData();
        }
      });
      this.audioFile = '';
  },

  onPressClose: function() {
      this.setState({
        typeRender: 0,
      }, () => {
        if(this.audioFile != null && this.audioFile != "") {
            this.props.onStopRecording(this.audioFile);
        }
        if (this.refs.ohVoiceRecordingPlay) {
            this.refs.ohVoiceRecordingPlay.stopAudio();
        }
        this.showPopup(false);
      })
  },

  onStopRecording: function(audioFile) {
      this.audioFile = audioFile;
      this.setState({
        typeRender: 1,
      }, () => {
          if (this.refs.ohVoiceRecordingPlay) {
              this.refs.ohVoiceRecordingPlay.setAudioFile(audioFile);
          }
          // this.props.onStopRecording(audioFile);
      })
  },

  onReRecording: function() {
      this.setState({
        typeRender: 0,
      }, () => {
        if (this.refs.ohVoiceRecordingRecording) {
            this.refs.ohVoiceRecordingRecording.initData();
        }
      })
  },

  renderContent(){
      return(
        <TouchableOpacity activeOpacity = {1} onPress={() => this.onPressClose()} style={styles.container}>
            <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                {
                  (this.state.typeRender == 0) ?
                    <OHVoiceRecordingRecording ref="ohVoiceRecordingRecording" onStopRecording={(af) => this.onStopRecording(af)} /> :
                    <OHVoiceRecordingPlay ref="ohVoiceRecordingPlay" onReRecording={(af) => this.onReRecording(af)} reRecording ={true}/>
                }
                {this.renderButton()}
            </TouchableOpacity>
        </TouchableOpacity>
      );
  },

  renderButton: function(){
      return(<View style={{width: widthScreen - OHConfig.marginHorizontalApp * 2, marginVertical: 10, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end'}}>
                <TouchableOpacity onPress={() => this.onPressClose()} style={{height: 50, width: 120, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{color: OHConfig.textColor}}>{"Đóng"}</Text>
                </TouchableOpacity>
            </View>);
  },

  render() {
    return (
        <Modal animationType={'fade'}
               transparent={true}
               visible={this.state.modalVisible}
               onRequestClose={() => this.onModalClose()} >
              {this.renderContent()}
        </Modal>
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

module.exports = OHVoiceRecordingPopup;
AppRegistry.registerComponent('OHVoiceRecordingPopup', () => OHVoiceRecordingPopup);
