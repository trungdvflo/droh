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

import SplashScreen from 'react-native-splash-screen';
import AsyncStorage from '@react-native-community/async-storage';
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
import AppIntro from 'react-native-app-intro';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { HealthTrackingAction } from '../../redux/action/index';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHConfig = require('../../controls/OHConfig');
var OHReactToNative = require('../../native/OHReactToNative');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

const windowsWidth = Dimensions.get('window').width;
const windowsHeight = Dimensions.get('window').height;

var OHAppIntro = createReactClass({

  componentWillMount: function () {
    tracker.trackScreenView('Intro');
    AppEventsLogger.logEvent(FacebookAppEventKeys.INTRO);
    //-------------------------------------------------------------------------
    AsyncStorage.setItem("APPINTRO", "TRUE");
    OHReactToNative.broadcastData("resetChatHeads", "{}");
  },

  componentDidMount: function () {
    setTimeout(() => {
      SplashScreen.hide();
    }, 1000);

    const { HealthTrackingAction, HealthTrackingReducer } = this.props;
    if (!HealthTrackingReducer.logoutStatus) {
      HealthTrackingAction.setStateSaga({ logoutStatus: true });
    }
  },

  onSkipBtnHandle: function (index) {
    // Alert.alert('Skip');
    // console.log(index);
    OHReactToNative.replaceActivity("OHAuthRoot", "{}");
  },

  doneBtnHandle: function () {
    // Alert.alert('Done');
    OHReactToNative.replaceActivity("OHAuthRoot", "{}");
  },

  nextBtnHandle: function (index) {
    // Alert.alert('Next');
    // console.log(index);
  },

  onSlideChangeHandle: function (index, total) {
    console.log(index, total);
  },

  render: function () {
    return (
      <AppIntro
        onNextBtnClick={this.nextBtnHandle}
        onDoneBtnClick={this.doneBtnHandle}
        onSkipBtnClick={this.onSkipBtnHandle}
        onSlideChange={this.onSlideChangeHandle}
        doneBtnLabel={'Xong'}
        skipBtnLabel={'Bỏ qua'}
      >
        <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
          <View style={styles.header}>
            <Image style={{ flex: 1, resizeMode: 'contain' }} source={require('../../image/appintro/app_intro1.png')} />
          </View>
        </View>
        <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
          <View style={styles.header}>
            <Image style={{ flex: 1, resizeMode: 'contain' }} source={require('../../image/appintro/app_intro2.png')} />
          </View>
        </View>
        <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
          <View style={styles.header}>
            <Image style={{ flex: 1, resizeMode: 'contain' }} source={require('../../image/appintro/app_intro3.png')} />
          </View>
        </View>
        <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
          <View style={styles.header}>
            <Image style={{ flex: 1, resizeMode: 'contain' }} source={require('../../image/appintro/app_intro4.png')} />
          </View>
        </View>
        <View style={[styles.slide, { backgroundColor: OHConfig.OHColor }]}>
          <View style={styles.header}>
            <Image style={{ flex: 1, resizeMode: 'contain' }} source={require('../../image/appintro/app_intro5.png')} />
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
    // padding: 15,
  },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: windowsWidth,
    height: windowsHeight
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

// reducer
const mapStateToProps = state => ({
  HealthTrackingReducer: state.HealthTrackingReducer
});
// action
const mapDispatchToProps = dispatch => ({
  HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch)
});

const OHAppIntroSaga = connect(mapStateToProps, mapDispatchToProps)(OHAppIntro);

module.exports = OHAppIntroSaga;
AppRegistry.registerComponent('OHAppIntro', () => OHAppIntroSaga);
