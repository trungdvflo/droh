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
  Keyboard,
  ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSteps = require('../../component/OHSteps');
var OHView = require('../../component/OHView');
import OHInputText from  '../../component/OHInputText';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalStep1 = createReactClass({

  getInitialState: function() {
      return {
          reasonText: "",
      };
  },

  componentWillMount: function(){
      AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_LY_DO_GAP_BAC_SI,{note:FacebookAppEventKeys.VDC})
      tracker.trackScreenView('Video call, Chat - Lý do gặp bác sĩ');
  },

  componentDidMount: function(){

  },

  onPressNext: function(){
      Keyboard.dismiss();

      this.props.navigator.push({
          title: "Thời gian",
          name: 'OHIssueMedicalStep2',
          component: require('./OHIssueMedicalStep2'),
          passProps:{
              parameters:{
                  reason: this.state.reasonText,
                  special: this.props.parameters.special
              }
          },
      });
  },

  onChangeTextReason: function(text) {
      this.setState({
          reasonText: text,
      })
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <View style={{marginVertical: 10}}>
                <OHSteps length = {5} value = {0} />
            </View>
            <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <Label
                    style={{
                        marginTop: 10,
                        marginBottom:10,
                        marginHorizontal: OHConfig.marginHorizontalApp,
                        color: OHConfig.textColor
                    }}>{'Vui lòng nhập lý do bạn gặp bác sĩ:'}</Label>
                <View style={{backgroundColor:'white',borderColor:OHConfig.borderColor,borderTopWidth:1,borderBottomWidth:1}}>
                    <OHInputText
                        ref={ref => { this.inputTextReport = ref; }}
                        style={{
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            marginVertical:10,
                            paddingHorizontal:5,
                            backgroundColor:'white',
                            color:OHConfig.textColor,
                            textAlign:'justify',
                            height:150,
                            borderWidth:1,
                            borderColor:OHConfig.borderColor,
                            borderRadius:5,
                            textAlignVertical:'top',
                        }}
                        styleLable={{
                            position:'absolute',
                            right:25,
                            bottom:15,
                            textAlign: 'right',
                            color: OHConfig.secondTextColor,
                            fontSize: 12
                        }}
                        maxLength={1000}
                        multiline={true}
                        onChangeText={(t) => this.onChangeTextReason(t)}
                    />
                </View>
            </KeyboardAwareScrollView>
            <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                <Text style={{color: 'white'}}>{'Tiếp tục'}</Text>
            </Button>
        </OHView>
    );
  },
});

const styles = StyleSheet.create({
    container: {
      width: widthScreen,
      flexDirection: 'column',
    }
});

module.exports = OHIssueMedicalStep1;
AppRegistry.registerComponent('OHIssueMedicalStep1', () => OHIssueMedicalStep1);
