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
  Keyboard
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSteps = require('../../component/OHSteps');
var OHView = require('../../component/OHView');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalStep5 = createReactClass({

  getInitialState: function() {
      return {
          allergyText: "",
          listAllergy: []
      };
  },

  componentWillMount: function(){
      AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_TIEN_SU_DI_UNG,{note:FacebookAppEventKeys.VDC})
      tracker.trackScreenView('Video call, Chat - Tiền sử dị ứng');
  },

  componentDidMount: function(){

  },

  onPressNext: function(){
      Keyboard.dismiss();

      this.props.navigator.push({
          title: "Xác nhận thông tin",
          name: 'OHIssueMedicalConfirm',
          component: require('./OHIssueMedicalConfirm'),
          passProps:{
              parameters:{
                  reason: this.props.parameters.reason,
                  time: this.props.parameters.time,
                  symptoms: this.props.parameters.symptoms,
                  medications: this.props.parameters.medications,
                  allergy: this.state.listAllergy,
                  special: this.props.parameters.special
              }
          },
      });
  },

  onPressDelete: function(item) {
      var listAllergyTmp = this.state.listAllergy;
      var index = listAllergyTmp.indexOf(item);
      if (index > -1) {
          listAllergyTmp.splice(index, 1);
      }
      this.setState({
          listAllergy: listAllergyTmp
      })
  },

  onPressSave: function() {
      if(!this.state.allergyText) {
          this.ohView.showAlertBarMessage("Tên tiền sử dị ứng không được bỏ trống");
      } else {
          var item = {
              text: this.state.allergyText,
          }
          var listAllergyTmp = this.state.listAllergy;
          listAllergyTmp.push(item);
          this.setState({
              listAllergy: listAllergyTmp,
              text: "",
              allergyText: "",
          })
      }
  },

  onChangeTextAllergy: function(text) {
      this.setState({
          allergyText: text,
      })
  },

  renderAllergy: function () {
      return (
          <View style={{width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 5, flexDirection: 'row', alignItems:'flex-start', justifyContent: 'flex-start'}}>
              <Item floatingLabel>
                  <Label style={{color: OHConfig.textColorPlaceHolder}}>{'Tiền sử dị ứng'}</Label>
                  <Input style={{color: 'black'}} maxLength={300} value = {this.state.allergyText} onChangeText={(t) => this.onChangeTextAllergy(t)}/>
              </Item>
          </View>
      )
  },

  renderListAllergyItem: function (item, index) {
      return (
          <View key={index + 'v1'} style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 5}}>
              <Text key={index + 't1'}  style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{item.text}</Text>
              <TouchableOpacity key={index + 'to1'}  onPress = {() => this.onPressDelete(item)}>
                  <Image key={index + 'i1'}  style={{width: 30, height: 30, marginLeft: 10}} source = {require('../../image/issuemedical/ic_delete.png')}/>
              </TouchableOpacity>
          </View>
      )
  },

  renderListAllergy: function () {
      var view = [];
      var index = 0;
      for(var i in this.state.listAllergy) {
          view.push(this.renderListAllergyItem(this.state.listAllergy[i], index));
          index++;
      }
      return (
          <View style={{backgroundColor:'white', paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: OHConfig.marginHorizontalApp / 2, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
              {(view && view.length > 0) ? view :
                  <Text style={{fontStyle: 'italic', color: OHConfig.secondTextColor, fontSize: 14}}>
                      {'Chưa có danh sách tiền sử dị ứng'}
                  </Text>
              }
          </View>
      )
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <View style={{marginVertical: 10}}>
                <OHSteps length = {5} value = {4} />
            </View>
            <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always'>
                    <Label
                        style={{
                            marginTop: 10,
                            marginBottom:10,
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            color: OHConfig.textColor
                        }}>{'Vui lòng nhập tiền sử dị ứng mà bạn gặp phải:'}</Label>
                    <View style={{backgroundColor:'white'}}>
                        {this.renderAllergy()}
                    </View>
                    <View style={{marginTop: 10, marginBottom: 10, marginRight: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end'}}>
                        <TouchableOpacity style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', width: 110, height: 40, borderColor: OHConfig.OHColor, borderRadius: 5, borderWidth: 1}} onPress = {() => this.onPressSave()}>
                            <Text style={{fontSize: 35, backgroundColor: 'transparent', color: OHConfig.OHColor, marginRight: 10}}>{'+'}</Text>
                            <Text style={{fontSize: 16, color: OHConfig.OHColor}}>{'Lưu'}</Text>
                        </TouchableOpacity>
                    </View>
                    <Label
                        style={{
                            marginTop: 10,
                            marginBottom:10,
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            color: OHConfig.textColor
                        }}>{'Danh sách tiền sử dị ứng:'}</Label>
                    <View style={{backgroundColor:'white'}}>
                        {this.renderListAllergy()}
                    </View>
                </KeyboardAwareScrollView>
            </ScrollView>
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

module.exports = OHIssueMedicalStep5;
AppRegistry.registerComponent('OHIssueMedicalStep5', () => OHIssueMedicalStep5);
