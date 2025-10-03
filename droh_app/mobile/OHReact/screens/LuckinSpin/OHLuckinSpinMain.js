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
  Animated,
  Easing
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

import AsyncStorage from '@react-native-community/async-storage';
var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';
var OHNullScreen = require('../../component/OHNullScreen');

import LinearGradient from './LinearGradient';

const Sound = require('react-native-sound');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var spinRotate = null;

const colorListLinear = [
  {offset: '0%', color: '#656acf', opacity: '1'},
  {offset: '29%', color: '#d6b2be', opacity: '1'},
  {offset: '67%', color: '#bf667b', opacity: '1'},
  {offset: '100%', color: '#5c2166', opacity: '1'}
]

var OHLuckinSpinMain = createReactClass({

  mixins: [TimerMixin],
  soundToc: null,
  soundBG: null,
  soundSucc: null,
  dividere: 0,
  finishRotate: 0,
  addListener: null,
  rotate: 0,
  outputRangeStart: 0,
  number: 0,
  listColor: [
      {id: 0, color: "vàng"},
      {id: 1, color: "xanh lơ"},
      {id: 2, color: "xanh đọt chuối"},
      {id: 3, color: "hồng"},
      {id: 4, color: "xanh tím"},
      {id: 5, color: "tím"},
      {id: 6, color: "xanh nước biển"},
      {id: 7, color: "cam"},
      {id: 8, color: "tím đậm"},
      {id: 9, color: "đỏ"}
  ],

  getInitialState: function() {
      return {
          spinValue: new Animated.Value(0),
          disableButton: false,
          mute: true
      };

  },

  componentDidMount: function() {
    this.playSoundBackground();
    this.handleAnimation();
    AsyncStorage.getItem("LUCKY_SPIN_MUTE").then((result) => {
        if (result === "true") {
            this.setState({
                mute: true
            }, () => {
              this.onMute();
            });
        } else {
            this.setState({
                mute: false
            }, () => {
              this.onUnMute();
            });
        }
    }).done();
  },

  componentWillMount: function() {
      this.animatedValue = new Animated.Value(0);
  },

  componentWillUnmount: function() {
      if(this.soundToc != null) {
          this.soundToc.pause();
      }
      if(this.soundBG != null) {
          this.soundBG.pause();
      }
      if(this.soundSucc != null) {
          this.soundSucc.pause();
      }
      if (this.timerHandle) {                  // ***
          clearTimeout(this.timerHandle);      // ***
          this.timerHandle = 0;                // ***
      }
  },

  componentWillReceiveProps: function(newProps){

  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    let currentRoute = navigator.navigationContext.currentRoute;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      currentRoute.onRightButtonPress = this.onRightButtonPress;
      currentRoute.rightButtonIcon = (!this.state.mute) ? require("../../image/luckyspin/ic_mute.png") : require("../../image/luckyspin/ic_unmute.png");
      navigator.replace(currentRoute);
    }
  },

  onMute: function() {
      this.overwriteNavBar();
      if(this.soundToc != null) {
          this.soundToc.pause();
      }
      if(this.soundBG != null) {
          this.soundBG.pause();
      }
      if(this.soundSucc != null) {
          this.soundSucc.pause();
      }
  },

  onUnMute: function() {
      this.overwriteNavBar();
      this.playSoundBackground();
  },

  onRightButtonPress: function () {
      this.setState({
          mute: !this.state.mute
      }, () => {
          AsyncStorage.setItem("LUCKY_SPIN_MUTE", this.state.mute.toString());
          if(this.state.mute) {
              this.onMute();
          } else {
              this.onUnMute();
          }
      });
  },

  playSoundBackground: function() {
      var Me = this;
      if(!this.state.mute) {
          this.soundBG = new Sound('bg_lucky_spin.mp3', Sound.MAIN_BUNDLE, (error) => {
              if (error) {
                  console.log('failed to load the sound', error);
              } else {
                  this.soundBG.play((success) => {
                      if (success) {
                          Me.playSoundBackground();
                      } else {
                          console.log('playback failed due to audio decoding errors');
                      }
                  });
              }
          });
      }
  },

  playSoundToc: function() {
      console.log("playSoundToc:");
      var Me = this;
      if(!this.state.mute) {
          this.soundToc = new Sound('sound_toc.mp3', Sound.MAIN_BUNDLE, (error) => {
              if (error) {
                  console.log('failed to load the sound', error);
              } else {
                  Me.soundToc.play((success) => {
                      if (success) {

                      } else {
                          console.log('playback failed due to audio decoding errors');
                          Me.soundToc.release();
                      }
                  });
              }
          });
      }
  },

  playSoundSuccess: function() {
      console.log("playSoundSuccess:");
      var Me = this;
      if(!this.state.mute) {
          this.soundSucc = new Sound('success.mp3', Sound.MAIN_BUNDLE, (error) => {
              if (error) {
                  console.log('failed to load the sound', error);
              } else {
                  Me.soundSucc.play((success) => {
                      if (success) {

                      } else {
                          console.log('playback failed due to audio decoding errors');
                      }
                  });
              }
          });
      }
  },

  genRotate: function() {
      this.number = OHModel.randomIntFromInterval(0, 9);
      var rotateSub = OHModel.randomIntFromInterval((this.number * 36), ((this.number + 1) * 36));
      this.rotate = 720 + rotateSub;
  },

  onPressRotate: function(newProps){
      this.dividere = 0;
      this.genRotate();
      this.animatedValue.stopAnimation((value) => {
          this.animatedValue = new Animated.Value(0);
      });
      if (this.timerHandle) {                  // ***
          clearTimeout(this.timerHandle);      // ***
          this.timerHandle = 0;                // ***
      }
      this.setState({
          disableButton: true,
      }, () => {
          Animated.timing(
              this.state.spinValue,
              {
                  toValue: 1,
                  duration: 10000,
                  useNativeDriver: true
              }
          ).start((o) => {
              if (o.finished) {
                  this.onShowLuckySpin();
                  this.playSoundSuccess();
                  this.handleAnimation();
                  this.outputRangeStart = this.rotate % 360;
                  this.setState({
                      disableButton: false,
                      spinValue: new Animated.Value(0),
                  });
              }
          });
      });
  },

  onShowLuckySpin: function () {

    var result = "";

    for(var i in this.listColor) {
        if(this.listColor[i].id == this.number) {
            result = this.listColor[i].color;
        }
    }

    this.ohView.showModalLuckySpin(
      "Chúc mừng",
      "Bạn đã quay trúng ô " + result,
      ["ĐỒNG Ý", "QUAY LẠI"],
      require('../../image/luckyspin/ic_treasure.png'),
      () => {

      },
      selectedIndex => {
        if (selectedIndex == 0) {

        } else if (selectedIndex == 1) {

        }
      }
    );
  },

  spinValueRotate: function(e, outputRange) {

      var rotate = Math.floor(e.value * outputRange);

      var dividereTmp = Math.floor(rotate / 36);

      if(this.dividere != dividereTmp) {
          this.dividere = dividereTmp;
          this.playSoundToc();
      }

  },

  handleAnimation: function() {
      this.timerHandle = setTimeout(() => {
          this.handleAnimationSub();
      }, 3000);
  },

  handleAnimationSub: function() {
      Animated.timing(this.animatedValue, {toValue: 1.0, duration: 60, easing: Easing.linear, useNativeDriver: true}).start((o) => {
          if (o.finished) {
              Animated.timing(this.animatedValue, {toValue: -1.0, duration: 90, easing: Easing.linear, useNativeDriver: true}).start((o) => {
                  if (o.finished) {
                      Animated.timing(this.animatedValue, {toValue: 0.0, duration: 60, easing: Easing.linear, useNativeDriver: true}).start((o) => {
                          this.handleAnimation();
                      });
                  }
              })
          }
      })
  },

  renderRotateCircle: function () {

    var outputRange = this.rotate;

    this.finishRotate = 0;

    var spinRotate = this.state.spinValue.interpolate({
      inputRange: [0, 1],
      outputRange: [this.outputRangeStart + 'deg', outputRange + 'deg']
    });

    this.state.spinValue.removeListener(this.addListener);

    this.addListener = this.state.spinValue.addListener((e) => this.spinValueRotate(e, outputRange))

    return (
        <View style={{flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}} onPress={() => this.onPressRotate()}>
            <View>
                {
                    (spinRotate != null) ? <Animated.Image style={{transform: [{rotate: spinRotate}], width: 320, height: 320 }} source={require('../../image/luckyspin/bg_lucky_spin1.png')} /> : null
                }
                <View style={{ position: "absolute", width: 320, height: 320, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 80, height: 80 }} source={require('../../image/luckyspin/spin.png')} />
                </View>
            </View>
            <View style={{ marginTop: 20}}>
                <Animated.View style={{transform: [{
                  rotate: this.animatedValue.interpolate({
                    inputRange: [-1, 1],
                    outputRange: ['-0.2rad', '0.2rad']
                  })
                }], flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 15, paddingVertical: 5, borderRadius: 20, borderWidth: 2, borderColor: "white", backgroundColor: (this.state.disableButton) ? "gray" : OHConfig.OHColor}}>
                    {
                        (!this.state.disableButton) ? <TouchableOpacity onPress={() => this.onPressRotate()}>
                                                        <Text style={{ color: "white"}}>{"Quay Miễn Phí"}</Text>
                                                    </TouchableOpacity> : <View>
                                                                              <Text style={{ color: "white"}}>{"Quay Miễn Phí"}</Text>
                                                                          </View>
                    }
                </Animated.View>
                <TouchableOpacity style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginTop: 10 }}>
                    <Text style={{ color: "white", textDecorationLine: 'underline', fontSize: 11 }}>{"Thể lệ chương trình"}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
  },

  renderTreasure: function() {
      return (
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20, marginBottom: 30 }}>
              <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginRight: 20 }}>
                  <Image style={{ width: 60, height: 60 }} source={require('../../image/luckyspin/ic_treasure.png')} />
              </View>
              <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={{ color: "yellow", marginBottom: 5, fontSize: 24 }}>{"VINH ĐẶNG"}</Text>
                  <View style={{ height: 2, backgroundColor: "yellow", width: widthScreen / 2 }}/>
                  <Text style={{ color: "white", marginTop: 5 }}>{"Quay nhiều nhất"}</Text>
              </View>
              <TouchableOpacity style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: 60, height: 60, marginLeft: 20 }}>
                  <Image style={{ width: 25, height: 25 }} source={require('../../image/luckyspin/ic_reload.png')} />
              </TouchableOpacity>
          </View>
      )
  },

  renderBackgroundGradients: function() {
      return (
          <View style={{ height: heightScreen, width: widthScreen, position: "absolute" }}>
              <LinearGradient colorList={colorListLinear} angle={90}/>
          </View>
      )
  },

  renderMain: function () {
    return (
        <View style={{flex: 1, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center'}}>
            {this.renderTreasure()}
            {this.renderRotateCircle()}
        </View>
    );
  },

  render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }}>
              {this.renderBackgroundGradients()}
              {this.renderMain()}
          </OHView>
      );
  },

});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  }
});

module.exports = OHLuckinSpinMain;
AppRegistry.registerComponent('OHLuckinSpinMain', () => OHLuckinSpinMain);
