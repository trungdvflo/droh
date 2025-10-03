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
  DatePickerAndroid,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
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

var OHMyHealthChatHis = createReactClass({

  listMyHealth: [
      {
          id: 0,
          avatar: require('../../../image/avatar/ava4.jpg'),
          to: 'Phạm Hoàng Minh Phú',
          toId: '0986616151',
          message: 'Xin chào bạn',
          time: "15:30",
      },
      {
          id: 2,
          avatar: require('../../../image/avatar/ava1.jpg'),
          to: 'Trần Đăng Khoa',
          toId: '0986616151',
          message: 'Hãy uống thuốc đầy đủ',
          time: "17:36",
      },
      {
          id: 3,
          avatar: require('../../../image/avatar/ava4.jpg'),
          to: 'Nguyễn Tiểu Hùng',
          toId: '0986616151',
          message: 'Cảm ơn bác sĩ',
          time: "10/03",
      },
      {
          id: 4,
          avatar: require('../../../image/avatar/ava3.jpg'),
          to: 'Đoàn Thái Sơn',
          toId: '0986616151',
          message: 'ok anh',
          time: "01/02",
      },
  ],

  getInitialState: function() {
      return {
          listMessages: [],
      };
  },

  componentWillMount: function(){
      this.getDatabaseMessages();

      var Me = this;
      OHModel.removeListenerBroadCast([
          {
              "broadCastName" : "updateBadeMess",
              "onReceivedBroadCast": this.updateBadeMess
          }
      ]);
      OHModel.registerListenerBroadCast([
          {
              "broadCastName" : "updateBadeMess",
              "onReceivedBroadCast": this.updateBadeMess
          }
      ]);
  },

  updateBadeMess: function() {
      this.getDatabaseMessages();
  },

  getDatabaseMessages: function() {
      OHModel.getDatabaseMessagesGroup((arrayMessages) => {
          console.log("getDatabaseMessengeGroup:" + JSON.stringify(arrayMessages));
          this.setState({
              listMessages: arrayMessages
          })
      });
  },

  onPressItemSub: async function(item) {
    //   AsyncStorage.getItem("USERNAME").then((result) => {
    //       var data = {
    //           data: {
    //               type: 3,
    //               extra: {
    //                   name: item.userfromname,
    //                   // to: item.userfromid,
    //                   // from: "0904408425",
    //                   to: item.userfromid,
    //                   from: result,
    //                   roomId: parseInt(item.roomid)
    //               }
    //           }
    //       };
    //       OHContext.startActivity("OHChatRoot", data);
    //   }).done();
      try {
        const result = await AsyncStorage.getItem('USERNAME')
            var data = {
                data: {
                    type: 3,
                    extra: {
                        name: item.userfromname,
                        // to: item.userfromid,
                        // from: "0904408425",
                        to: item.userfromid,
                        from: result,
                        roomId: parseInt(item.roomid)
                    }
                }
            };
            OHContext.startActivity("OHChatRoot", data);
      } catch(e) {
        // error reading value
      }
  },

  renderListItem: function() {
      var arrItem = [];
      if(this.state.listMessages) {
          var index = 0;
          for(var i in this.state.listMessages) {
              arrItem.push(this.renderItem(this.state.listMessages[i], index));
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
                  <View key = {"v4" + index} style={{width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                      <Image key = {"i1" + index} style={{width: 48, height: 48, borderRadius: 24, resizeMode: 'cover'}} source={{uri: item.userfromavatar}}/>
                  </View>
                  <View key = {"v1" + index} style={{flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                      <View key = {"v2" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <Text key = {"t1" + index} style={{color: ((item.isreaded == "0") ? 'black' : OHConfig.textColor), fontWeight: ((item.isreaded == "0") ? '500' : 'normal'),  flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16}}>{item.userfromname}</Text>
                          <Text key = {"t2" + index} style={{color: ((item.isreaded == "0") ? 'black' : OHConfig.secondTextColor), fontWeight: ((item.isreaded == "0") ? '500' : 'normal'), flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14}}>{OHModel.getCountDateToNow(parseInt(item.createat))}</Text>
                      </View>
                      <View key = {"v3" + index} style={{marginLeft: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start'}}>
                          <Text key = {"t3" + index} style={{color: ((item.isreaded == "0") ? 'black' : OHConfig.secondTextColor), fontWeight: ((item.isreaded == "0") ? '500' : 'normal'), flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>{item.text}</Text>
                      </View>
                  </View>
              </TouchableOpacity>
          </View>
      );
  },

  render() {

    return (
        <ScrollView style={styles.containerRoot}>
            {(this.state.listMessages) ? this.renderListItem() : <OHNullScreen text={'Chưa có tin nhắn'}/>}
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

module.exports = OHMyHealthChatHis;
AppRegistry.registerComponent('OHMyHealthChatHis', () => OHMyHealthChatHis);
