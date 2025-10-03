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
var OHMedications = require('../../component/OHMedications');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalStep4 = createReactClass({

  getInitialState: function() {
      return {
          textMedications: "",
          valueMedications: -1,
          listMedications: []
      };
  },

  componentWillMount: function(){
      AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_THUOC_DANG_DUNG,{note:FacebookAppEventKeys.VDC})
      tracker.trackScreenView('Video call, Chat - Thuốc đang dùng');
  },

  componentDidMount: function(){

  },

  onPressNext: function(){
      Keyboard.dismiss();

      this.props.navigator.push({
          title: "Tiền sử dị ứng",
          name: 'OHIssueMedicalStep5',
          component: require('./OHIssueMedicalStep5'),
          passProps:{
              parameters:{
                  reason: this.props.parameters.reason,
                  time: this.props.parameters.time,
                  symptoms: this.props.parameters.symptoms,
                  medications: this.state.listMedications,
                  special: this.props.parameters.special
              }
          },
      });
  },

  onPressDelete: function(item) {
      var listMedicationsTmp = this.state.listMedications;
      var index = listMedicationsTmp.indexOf(item);
      if (index > -1) {
          listMedicationsTmp.splice(index, 1);
      }
      this.setState({
          listMedications: listMedicationsTmp
      })
  },

  onPressSave: function() {
      if(!this.state.textMedications) {
          this.ohView.showAlertBarMessage("Tên thuốc không được bỏ trống");
      } else if (!this.state.valueMedications || (this.state.valueMedications == -1)) {
          this.ohView.showAlertBarMessage("Liều dùng không được bỏ trống");
      } else {
          var item = {
              text: this.state.textMedications,
              value: this.state.valueMedications
          }
          var listMedicationsTmp = this.state.listMedications;
          listMedicationsTmp.push(item);
          this.setState({
              listMedications: listMedicationsTmp,
              text: "",
              value: -1
          })
          this.ohMedications.clearData();
      }
  },

  onSelectedMedications: function(value) {
      this.setState({
          valueMedications: value,
      })
  },

  onChangeTextMedications: function(text) {
      this.setState({
          textMedications: text,
      })
  },

  getValueText: function (value) {
      switch (value) {
        case 1:
          return 'Tuần qua';
          break;
        case 2:
          return 'Tháng qua';
          break;
        case 3:
          return 'Năm qua';
          break;
        case 4:
          return 'Nhiều năm qua';
          break;
        default:
          return "";
          break;
      }
  },

  renderMedications: function () {
      return (
          <OHMedications ref={ref => { this.ohMedications = ref; }} navigator = {this.props.navigator} onChangeTextMedications={(t) => this.onChangeTextMedications(t)} onSelectedMedications={(v) => this.onSelectedMedications(v)} />
      )
  },

  renderListMedicationsItem: function (item, index) {
      return (
          <View key={index + 'v1'} style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 5}}>
              <Text key={index + 't1'} style={{flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{item.text}</Text>
              <Text key={index + 't2'} style={{color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 16}}>{this.getValueText(item.value)}</Text>
              <TouchableOpacity key={index + 'to1'} onPress = {() => this.onPressDelete(item)}>
                  <Image key={index + 'i1'} style={{width: 30, height: 30, marginLeft: 10}} source = {require('../../image/issuemedical/ic_delete.png')}/>
              </TouchableOpacity>
          </View>
      )
  },

  renderListMedications: function () {
      var view = [];
      var index = 0;
      for(var i in this.state.listMedications) {
          view.push(this.renderListMedicationsItem(this.state.listMedications[i], index));
          index++;
      }
      return (
          <View style={{backgroundColor:'white', paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: OHConfig.marginHorizontalApp / 2, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
              {(view && view.length > 0) ? view :
                  <Text style={{fontStyle: 'italic', color: OHConfig.secondTextColor, fontSize: 14}}>
                      {'Chưa có danh sách thuốc'}
                  </Text>
              }
          </View>
      )
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <View style={{marginVertical: 10}}>
                <OHSteps length = {5} value = {3} />
            </View>
            <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always'>
                    <Label
                        style={{
                            marginTop: 10,
                            marginBottom:10,
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            color: OHConfig.textColor
                        }}>{'Vui lòng nhập các loại thuốc bạn đang dùng:'}</Label>
                    <View style={{backgroundColor:'white'}}>
                        {this.renderMedications()}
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
                        }}>{'Danh sách thuốc đang dùng:'}</Label>
                    <View style={{backgroundColor:'white'}}>
                        {this.renderListMedications()}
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

module.exports = OHIssueMedicalStep4;
AppRegistry.registerComponent('OHIssueMedicalStep4', () => OHIssueMedicalStep4);
