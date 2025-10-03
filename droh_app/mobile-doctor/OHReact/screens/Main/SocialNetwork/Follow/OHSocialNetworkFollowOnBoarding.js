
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
    Animated,
    PanResponder,
    TouchableWithoutFeedback
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext')

var OHNullScreen = require('../../../../component/OHNullScreen');

import VideoPlayer from 'react-native-video-player';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

const SWIPE_THRESHOLD = 120;

var createReactClass = require('create-react-class');

import clamp from 'clamp';

var OHSocialNetworkFollowOnBoarding = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {
          pan: new Animated.ValueXY(0),
          enter: new Animated.Value(1),
      };
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {
      this.setTimeout(
          () => {
              this.leftRightSwipe();
          },
          1000
      );
  },

  leftRightSwipe: function() {
      Animated.timing(this.state.pan, {
          toValue: { x: -140, y: 0 },
          duration: 800
      }).start(status => {
          this.cardAnimation = Animated.timing(this.state.pan, {
                toValue: { x: 0, y: 0 },
                duration: 800
          }).start(status => {
              this.cardAnimation = Animated.timing(this.state.pan, {
                  toValue: { x: 140, y: 0 },
                  duration: 800
              }).start(status => {
                  this.cardAnimation = Animated.timing(this.state.pan, {
                      toValue: { x: 0, y: 0 },
                      duration: 800
                  }).start(() => this.leftRightSwipe())
              })
          })
      });
  },

  onPressButton: function() {
      if(this.props.hideOnBoarding) {
          this.props.hideOnBoarding();
      }
  },

  renderSkip: function() {
      let {pan} = this.state;

      let nopeOpacity = pan.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, -(SWIPE_THRESHOLD/2)], outputRange: [1, 0], extrapolate: 'clamp' });
      let nopeScale = pan.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0], extrapolate: 'clamp' });
      let animatedNopeStyles = { transform: [{ scale: nopeScale }], opacity: nopeOpacity };

      return <Animated.View style={[{}, animatedNopeStyles]}>
                  <Text style={{color: "white"}}>{"Bỏ qua"}</Text>
              </Animated.View>;
  },

  renderFollow: function() {
      let {pan} = this.state;

      let yupOpacity = pan.x.interpolate({ inputRange: [(SWIPE_THRESHOLD/2), SWIPE_THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });
      let yupScale = pan.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0.5, 1], extrapolate: 'clamp' });
      let animatedYupStyles = { transform: [{ scale: yupScale }], opacity: yupOpacity };

      return <Animated.View style={[{}, animatedYupStyles]}>
                <Text style={{color: "white"}}>{"Theo dõi"}</Text>
            </Animated.View>;

  },

  render() {

      let {pan, enter} = this.state;
      let [translateX, translateY] = [pan.x, pan.y];

      let rotate = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ["-30deg", "0deg", "30deg"] });
      let opacity = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: [1, 1, 1] });

      let scale = enter;

      let animatedCardStyles = { transform: [{ translateX }, { translateY }, { rotate }, { scale }], opacity };

      return (
          <TouchableWithoutFeedback style={{backgroundColor: "transparent"}} onPress={() => this.onPressButton()}>
              <View style={{position: "absolute", top: 0, left: 0, flexDirection:'column', justifyContent: 'center', alignItems: 'center', width: widthScreen, height: heightScreen - ((Platform.OS === "android") ? 84 : 56), backgroundColor: "rgba(0, 0, 0, 0.5)"}}>
                  <View style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
                      {this.renderSkip()}
                      <Animated.View key={"top"} style={[{width: 60, height: 80}, animatedCardStyles]}>
                          <Image style={{width: 60, height: 80, resizeMode: 'stretch'}} source={require('../../../../image/socialnetwork/hand.png')} />
                      </Animated.View>
                      {this.renderFollow()}
                  </View>
              </View>
          </TouchableWithoutFeedback>
      );
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    marginBottom: 10,
  },
  profile: {
      height: 80,
      width: 80,
      borderWidth: 2,
      borderColor: OHConfig.OHColor,
      borderRadius: 40,
  },
});

module.exports = OHSocialNetworkFollowOnBoarding;
AppRegistry.registerComponent('OHSocialNetworkFollowOnBoarding', () => OHSocialNetworkFollowOnBoarding);
