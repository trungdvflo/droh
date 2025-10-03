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
  TouchableHighlight,
  Platform,
  Image,
  Dimensions,
  ScrollView,
  Modal,
  StatusBar,
  TouchableWithoutFeedback,
  Animated
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

import { CubeNavigationHorizontal } from 'react-native-3dcube-navigation'

import CubeHorizontal from './CubeHorizontal';

var OHStoriesPopup = createReactClass({

  getInitialState: function() {
      return {
          modalVisible: false,
          move: new Animated.Value(600)
      };
  },

  componentWillReceiveProps: function(newProps){
      if(this.state.modalVisible !== newProps.showPopup){
          this.setState({
              modalVisible: newProps.showPopup
          })
      }
  },

  goToNext() {
    this.cube.scrollTo(2);
  },

  callBackAfterSwipe(pos) {
    if (Math.abs(pos) === width * 3) {
      //this.state.move.setValue(400)
      Animated.timing(this.state.move, {
        toValue: 230,
        duration: 4000,
        delay: 100
      }).start();
    }
  },

  showPopup: function(show) {
      this.setState({
          modalVisible: show
      })
  },

  onPressClose: function() {
      this.showPopup(false);
  },

  onModalClose(){
      this.showPopup(false);
  },

  renderBody(){
      return(
          <View style={styles.containerMain}>
              {this.render3dCube()}
          </View>
      );
  },

  render3dCube(){
      return(
        <View style={styles.father}>
          <StatusBar hidden={true} />
          <CubeNavigationHorizontal
            ref={view => {
              this.cube = view;
            }}
            scrollLockPage={0}
            callBackAfterSwipe={this.callBackAfterSwipe}
          >
            <View style={[styles.container, { backgroundColor: "#5CDB8B" }]}>
              <Image source={require("../../../image/stories/01.png")} style={styles.image} />
              <Text
                style={[
                  styles.text,
                  { fontSize: 50, textAlign: "center", paddingBottom: 5 }
                ]}
              >
                👋
              </Text>
              <Text style={[styles.text, { paddingBottom: 80 }]}>
                Hi Android & iOS
              </Text>
            </View>
            <View style={[styles.container, { backgroundColor: "#A3F989" }]}>
              <Image source={require("../../../image/stories/02.png")} style={styles.image} />
              <Text style={[styles.text, { color: "#fff", paddingBottom: 20 }]}>
                ScrollTo Example
              </Text>
              <TouchableWithoutFeedback onPress={this.goToNext}>
                <View
                  style={{
                    width: widthScreen - widthScreen / 2.5,
                    paddingTop: 15,
                    paddingBottom: 15,
                    marginBottom: 30,
                    borderWidth: 2,
                    borderColor: "#fff",
                    borderRadius: 100
                  }}
                >
                  <Text
                    style={[
                      styles.text,
                      { fontSize: 18, textAlign: "center", color: "#fff" }
                    ]}
                  >
                    Go to next page
                  </Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
            <View style={[styles.container, { backgroundColor: "#CBF941" }]}>
              <Image source={require("../../../image/stories/01.png")} style={styles.image} />
              <Text
                style={[
                  styles.text,
                  { fontSize: 50, textAlign: "center", paddingBottom: 5 }
                ]}
              >
                🎩
              </Text>
              <Text style={[styles.text, { paddingBottom: 80 }]}>
                Smooth gesture cube
              </Text>
            </View>
            <View style={[styles.container, { backgroundColor: "#CBF941" }]}>
              <Image source={require("../../../image/stories/02.png")} style={styles.image} />
              <Animated.Image
                source={require("../../../image/stories/trigger.png")}
                style={[
                  styles.trigger,
                  {
                    transform: [{ translateY: this.state.move }]
                  }
                ]}
              />
              <Text
                style={[
                  styles.text,
                  { fontSize: 50, textAlign: "center", paddingBottom: 5 }
                ]}
              >
                🌈
              </Text>
              <Text style={[styles.text, { color: "#fff", paddingBottom: 80 }]}>
                Callback after swipe
              </Text>
            </View>
          </CubeNavigationHorizontal>
        </View>
      );
  },

  render() {
    return (
        <Modal animationType={'fade'}
               transparent={true}
               visible={this.state.modalVisible}
               onRequestClose={() => this.onModalClose()} >
               <View>
                  <CubeHorizontal/>
               </View>
        </Modal>
    );
  },
});

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: "green",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  father: {
    flex: 1,
    position: "relative"
  },
  text: {
    color: "#3a405a",
    fontSize: 30,
    fontWeight: "bold",
    backgroundColor: "transparent"
  },
  image: {
    position: "absolute",
    top: 0,
    height: heightScreen,
    width: widthScreen
  },
  trigger: {
    position: "absolute",
    resizeMode: "contain",
    width: 110,
    backgroundColor: "transparent"
  }
});

module.exports = OHStoriesPopup;
AppRegistry.registerComponent('OHStoriesPopup', () => OHStoriesPopup);
