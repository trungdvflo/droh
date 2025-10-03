/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
import AppIntro from 'react-native-app-intro';
var OHConfig = require('../../controls/OHConfig');
var OHReactToNative = require('../../native/OHReactToNative');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAppIntro = createReactClass({

    componentWillMount: function(){
        tracker.trackScreenView('Intro');
        // tracker.trackEvent('Hỏi bác sĩ', 'Bác sĩ có khoẻ không?');
        //--------------------------------------------------------------------------

        AsyncStorage.setItem("APPINTRO", "TRUE");
    },

    onSkipBtnHandle: function(index) {
      // Alert.alert('Skip');
      // console.log(index);
      OHReactToNative.replaceActivity("OHAuthRoot", "{}");
    },

    doneBtnHandle: function() {
      // Alert.alert('Done');
      OHReactToNative.replaceActivity("OHAuthRoot", "{}");
    },

    nextBtnHandle: function(index) {
      // Alert.alert('Next');
      // console.log(index);
    },

    onSlideChangeHandle: function(index, total) {
      console.log(index, total);
    },

    render: function() {
        return (
          <AppIntro
            onNextBtnClick={this.nextBtnHandle}
            onDoneBtnClick={this.doneBtnHandle}
            onSkipBtnClick={this.onSkipBtnHandle}
            onSlideChange={this.onSlideChangeHandle}
            doneBtnLabel={'Xong'}
            skipBtnLabel={'Bỏ qua'}
          >
              <View style={[styles.slide,{ backgroundColor: OHConfig.OHColor }]}>
                <View style={styles.header}>
                    <Image style={{flex: 1, resizeMode: 'contain'}} source={require('../../image/appintro/app_intro_doctor1.png')} />
                </View>
              </View>
              <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
                <View style={styles.header}>
                    <Image style={{flex: 1, resizeMode: 'contain'}} source={require('../../image/appintro/app_intro_doctor3.png')} />
                </View>
              </View>
              <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
                <View style={styles.header}>
                    <Image style={{flex: 1, resizeMode: 'contain'}} source={require('../../image/appintro/app_intro_doctor2.png')} />
                </View>
              </View>
          </AppIntro>
        );
    },

});

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#9DD6EB',
    padding: 15,
    width: widthScreen,
    height: heightScreen,
  },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: widthScreen,
    height: heightScreen,
  },
  pic: {
    width: 75 * 2,
    height: 63 * 2,
  },
  text: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
  info: {
    flex: 0.25,
    alignItems: 'center',
    padding: 20
  },
  title: {
    color: '#fff',
    fontSize: 30,
    paddingBottom: 20,
    alignItems: 'center',
    textAlign: 'center',
  },
  description: {
    alignItems: 'center',
    textAlign: 'center',
    color: '#fff',
    fontSize: 20,
  },
});

module.exports = OHAppIntro;
AppRegistry.registerComponent('OHAppIntro', () => OHAppIntro);
