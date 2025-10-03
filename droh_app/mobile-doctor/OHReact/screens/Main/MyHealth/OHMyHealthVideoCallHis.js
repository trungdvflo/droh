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
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var OHDoctorDetails = require('../Home/OHDoctorDetails');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHMyHealthVideoCallHis = createReactClass({

  listMyHealth: [
      {
          id: 0,
          avatar: require('../../../image/avatar/ava4.jpg'),
          to: 'Phạm Hoàng Minh Phú',
          toId: '0986616151',
          io: 0,
          time: "15:30",
      },
      {
          id: 2,
          avatar: require('../../../image/avatar/ava1.jpg'),
          to: 'Trần Đăng Khoa',
          toId: '0986616151',
          io: 0,
          time: "17:36",
      },
      {
          id: 3,
          avatar: require('../../../image/avatar/ava4.jpg'),
          to: 'Nguyễn Tiểu Hùng',
          toId: '0986616151',
          io: 0,
          time: "10/03",
      },
      {
          id: 4,
          avatar: require('../../../image/avatar/ava3.jpg'),
          to: 'Đoàn Thái Sơn',
          toId: '0986616151',
          io: 1,
          time: "01/02",
      },
  ],

  getInitialState: function() {
      return {
          itemDoctor: {},
      };
  },

  componentWillMount: function(){

  },

  onPressItemSub: function(item) {
      this.setState({
          itemDoctor: {
              name: "Nguyễn Ngọc Ánh",
              specialist: "Da liễu",
              avatar: require('../../../image/avatar/ava2.png'),
              phone: "0986616151"
          }
      });
      this.ohDoctorDetails.setDefaultTypeRender();
      this.ohDoctorDetails.showPopup(true)
  },

  renderListItem: function() {
      var arrItem = [];
      var index = 0;
      for(var i in this.listMyHealth) {
          arrItem.push(this.renderItem(this.listMyHealth[i], index));
          index++;
      }
      return (
          <View style={{backgroundColor: 'white'}}>
              {arrItem}
          </View>
      );
  },

  renderItem: function(item, index) {

      var avatar = item.avatar;

      return (
          <View key = {"v3" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp), paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, marginLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <View key = {"to1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}} >
                  <View key = {"v4" + index} style={{width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                      <Image key = {"i1" + index} style={{width: 48, height: 48, borderRadius: 24, resizeMode: 'cover'}} source={{uri: avatar}}/>
                  </View>
                  <View key = {"v1" + index} style={{flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                      <View key = {"v2" + index} style={{marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                          <Text key = {"t1" + index} style={{color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16}}>{item.to}</Text>
                          <Text key = {"t2" + index} style={{color: (item.io == 0) ? OHConfig.OHColor : OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14}}>{(item.io == 0) ? "Gọi đi" : "Gọi đến"}</Text>
                          <Text key = {"t3" + index} style={{color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14}}>{item.time}</Text>
                      </View>
                      <TouchableOpacity key = {"v3" + index} style={{flex: 1, width: 50, marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end'}} onPress={() => this.onPressItemSub(item)}>
                          <Image key = {"i1" + index} style={{width: 30, height: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/payhis/ic_video_call_gray.png')}/>
                      </TouchableOpacity>
                  </View>
              </View>
          </View>
      );
  },

  render() {

    return (
        <ScrollView style={styles.containerRoot}>
            {this.renderListItem()}
            <OHDoctorDetails ref={ref => {this.ohDoctorDetails = ref;}} itemDoctor = {this.state.itemDoctor}/>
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

module.exports = OHMyHealthVideoCallHis;
AppRegistry.registerComponent('OHMyHealthVideoCallHis', () => OHMyHealthVideoCallHis);
