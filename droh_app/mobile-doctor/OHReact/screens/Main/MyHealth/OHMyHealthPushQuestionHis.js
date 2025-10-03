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
  NativeModules,
  DatePickerAndroid
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import Moment from 'moment';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var OHNullScreen = require('../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHMyHealthPushQuestionHis = createReactClass({

  listMyHealth: [
      {
          id: 0,
          text: 'Bác sĩ cho tôi hỏi, con tôi...',
          status: 0,
          time: "23:30 13/04/2017",
      },
      {
          id: 1,
          text: 'Kết quả xét nghiệm của tôi...',
          status: 1,
          time: "09:45 11/04/2017",
      },
      {
          id: 2,
          text: 'Chào bác sĩ, tôi năm nay 25 tuổi...',
          status: 0,
          time: "15:36 09/04/2017",
      },
  ],

  getInitialState: function() {
      return {
          listMessages: [],
      };
  },

  componentWillMount: function(){

  },

  getDatabaseMessages: function() {
      OHModel.getDatabaseMessagesGroup((arrayMessages) => {
          console.log("getDatabaseMessengeGroup:" + JSON.stringify(arrayMessages));
          this.setState({
              listMessages: arrayMessages
          })
      });
  },

  onPressItemSub: function(item) {
      var data = {
          data: {
              type: 3,
              extra: {
                  name: item.userfromname,
                  to: item.userfromid,
                  from: "0904408425",
                  roomId: item.roomid
              }
          }
      };
      OHContext.startActivity("OHChatRoot", data);
  },

  getStatusText: function(status) {
      switch (status) {
        case 0:
          return "Đang đợi trả lời"
          break;
        case 1:
          return "Đã được trả lời"
          break;
        default:

      }
  },

  getStatusColor: function(status) {
      switch (status) {
        case 0:
          return OHConfig.textColor
          break;
        case 1:
          return OHConfig.OHColor
          break;
        default:

      }
  },

  renderListItem: function() {
      var arrItem = [];
      if(this.listMyHealth) {
          var index = 0;
          for(var i in this.listMyHealth) {
              arrItem.push(this.renderItem(this.listMyHealth[i], index));
              index++;
          }
      }
      return (
          <View style={{backgroundColor: 'white'}}>
              {arrItem}
          </View>
      );
  },

  renderItem: function(item, index) {
      return (
          <View key = {"v3" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp), paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, marginLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <TouchableOpacity key = {"to1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}} onPress={() => this.onPressItemSub(item)}>
                  <View key = {"v1" + index} style={{flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                      <View key = {"v2" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <Text key = {"t1" + index} style={{color: OHConfig.textColor, fontWeight: ((item.isreaded == "0") ? '500' : 'normal'),  flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16}}>{item.text}</Text>
                      </View>
                      <View key = {"v3" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <Text key = {"t3" + index} style={{color: this.getStatusColor(item.status), flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>{this.getStatusText(item.status)}</Text>
                          <Text key = {"t2" + index} style={{color: OHConfig.secondTextColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', fontSize: 14}}>{item.time}</Text>
                      </View>
                  </View>
              </TouchableOpacity>
          </View>
      );
  },

  render() {

    return (
        <ScrollView style={styles.containerRoot}>
            {(this.listMyHealth) ? this.renderListItem() : <OHNullScreen text={'Chưa có câu hỏi'}/>}
        </ScrollView>
    );
  },
});

const styles = StyleSheet.create({
  containerRoot: {
      backgroundColor: OHConfig.backgroundColor
  },
  container: {
      flex: 1,
      backgroundColor: "white",
  },
  containerSub: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-start'
  },
});

module.exports = OHMyHealthPushQuestionHis;
AppRegistry.registerComponent('OHMyHealthPushQuestionHis', () => OHMyHealthPushQuestionHis);
