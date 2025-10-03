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
  ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHHomeMain = createReactClass({

  listSpecialties: [
      {
          id: 0,
          icon: require('../../../image/homepage/ic_spec_01.png'),
          text: "Khoa Tổng Quát",
          url: OHConfig.ohDomainData + "/video/benhvienhongduc.mp4",
          details: [
              {
                  type: "callDoctor",
                  icon: null,
                  text: "Gọi điện, chat với bác sĩ"
              },
              {
                  type: "scheduleAnApp",
                  icon: require("../../../image/icon/notepad.png"),
                  text: "Đặt lịch khám"
              },
              {
                  type: "pustQuestion",
                  icon: require("../../../image/icon/chat-1.png"),
                  text: "Đặt câu hỏi"
              },
              {
                  type: "introduction",
                  icon: require("../../../image/icon/loyalty.png"),
                  text: "Giới thiệu",
                  url: OHConfig.ohDomainData + "/web/index.html",
              },
              {
                  type: "price",
                  icon: require("../../../image/icon/time-2.png"),
                  text: "Đơn giá",
                  url: OHConfig.ohDomainData + "/web/index.html",
              }
          ]
      },
      {
          id: 1,
          icon: require('../../../image/homepage/ic_spec_06.png'),
          text: "Khoa Tim Mạch",
          url: OHConfig.ohDomainData + "/video/benhvienhongduc.mp4",
          details: [
              {
                  type: "callDoctor",
                  icon: null,
                  text: "Gọi điện, chat với bác sĩ"
              },
              {
                  type: "scheduleAnApp",
                  icon: require("../../../image/icon/notepad.png"),
                  text: "Đặt lịch khám"
              },
              {
                  type: "pustQuestion",
                  icon: require("../../../image/icon/chat-1.png"),
                  text: "Đặt câu hỏi"
              },
              {
                  type: "introduction",
                  icon: require("../../../image/icon/loyalty.png"),
                  text: "Giới thiệu",
                  url: OHConfig.ohDomainData + "/web/index.html",
              },
              {
                  type: "price",
                  icon: require("../../../image/icon/time-2.png"),
                  text: "Đơn giá",
                  url: OHConfig.ohDomainData + "/web/index.html",
              }
          ]
      },
      {
          id: 2,
          icon: require('../../../image/homepage/ic_spec_03.png'),
          text: "Khoa Nhi",
          url: OHConfig.ohDomainData + "/video/benhvienhongduc.mp4",
          details: [
              {
                  type: "callDoctor",
                  icon: null,
                  text: "Gọi điện, chat với bác sĩ"
              },
              {
                  type: "scheduleAnApp",
                  icon: require("../../../image/icon/notepad.png"),
                  text: "Đặt lịch khám"
              },
              {
                  type: "pustQuestion",
                  icon: require("../../../image/icon/chat-1.png"),
                  text: "Đặt câu hỏi"
              },
              {
                  type: "introduction",
                  icon: require("../../../image/icon/loyalty.png"),
                  text: "Giới thiệu",
                  url: OHConfig.ohDomainData + "/web/index.html",
              },
              {
                  type: "price",
                  icon: require("../../../image/icon/time-2.png"),
                  text: "Đơn giá",
                  url: OHConfig.ohDomainData + "/web/index.html",
              }
          ]
      },
      {
          id: 3,
          icon: require('../../../image/homepage/ic_spec_05.png'),
          text: "Sản phụ khoa",
          url: OHConfig.ohDomainData + "/video/benhvienhongduc.mp4",
          details: [
              {
                  type: "callDoctor",
                  icon: null,
                  text: "Gọi điện, chat với bác sĩ"
              },
              {
                  type: "scheduleAnApp",
                  icon: require("../../../image/icon/notepad.png"),
                  text: "Đặt lịch khám"
              },
              {
                  type: "pustQuestion",
                  icon: require("../../../image/icon/chat-1.png"),
                  text: "Đặt câu hỏi"
              },
              {
                  type: "introduction",
                  icon: require("../../../image/icon/loyalty.png"),
                  text: "Giới thiệu",
                  url: OHConfig.ohDomainData + "/web/index.html",
              },
              {
                  type: "price",
                  icon: require("../../../image/icon/time-2.png"),
                  text: "Đơn giá",
                  url: OHConfig.ohDomainData + "/web/index.html",
              }
          ]
      }
  ],

  getInitialState: function() {
      return {

      };
  },

  componentWillMount: function(){
      this.overwriteNavBar();
  },

  overwriteNavBar: function(){
      let {navigator, parameters} = this.props;
      if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
          var route = navigator.navigationContext.currentRoute;
          // route.overrideRightElement = this.renderRightElement();
          // iOS need replace current route
          route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
          route.leftButtonIcon = null;
          if(Platform.OS == "ios")
              navigator.replace(route);
      }
  },

  onPressVisitDoctor: function() {
      this.props.navigator.push({
          title: "Gọi điện thoại",
          name: 'OHHomeListDortor',
          component: require('./OHHomeListDortor'),
          passProps:{
              parameters:{

              }
          },
      });
  },

  onPressAskDoctor: function() {
      this.props.navigator.push({
          title: "Đặt câu hỏi",
          name: 'OHPushQuestion',
          component: require('../../PushQuestion/OHPushQuestion'),
          passProps:{
              parameters:{

              }
          },
      });
  },

  onPressSpecialties: function(item) {

      //if(item.id == 0) {
          this.props.navigator.push({
              title: item.text,
              name: 'OHSpecialtyDetails',
              component: require('./OHSpecialtyDetails'),
              passProps:{
                  parameters:{
                      data: item,
                  }
              },
          });
      //}

  },

  renderSpecialties: function(item1, item2, index) {

      var widthSize = ((widthScreen - (OHConfig.marginHorizontalApp * 2 + ((Platform.OS === 'android') ? 10 : 11))) / 2);
      var heightSize = ((widthScreen - (OHConfig.marginHorizontalApp * 2 + 10)) / 2);
      var marginSize = ((Platform.OS === 'android') ? 10 : 11)

      return (
          <View key={"v1" + index} style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
              <TouchableOpacity style={{width: widthSize, height: heightSize, marginLeft: OHConfig.marginHorizontalApp, marginRight: marginSize, marginTop: 10, borderRadius: 10, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}} key={"to1"+index} onPress={() => this.onPressSpecialties(item1)}>
                  <Image key={"i1" + index} style={{position: 'absolute', top: 0, left: 0, width: widthSize, height: heightSize, borderRadius: 10, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover'}} source={item1.icon} />
                  <View key={"v2" + index} style={{position: 'absolute', top: 0, left: 0, width: widthSize, height: heightSize, backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end'}}>
                      <Text key={"t1" + index} style={{color: 'white' , backgroundColor: "transparent", flexDirection: 'column', margin: 3, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 20}}>{item1.text}</Text>
                  </View>
              </TouchableOpacity>
              <TouchableOpacity style={{width: widthSize, height: heightSize, marginRight: OHConfig.marginHorizontalApp, marginTop: 10, borderRadius: 10, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}} key={"to2"+index} onPress={() => this.onPressSpecialties(item2)}>
                  <Image key={"i2"+index} style={{position: 'absolute', top: 0, left: 0, width: widthSize, height: heightSize, borderRadius: 10, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover'}} source={item2.icon} />
                  <View key={"v3" + index} style={{position: 'absolute', top: 0, left: 0, width: widthSize, height: heightSize, backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end'}}>
                      <Text key={"t2" + index} style={{color: 'white' , backgroundColor: "transparent", flexDirection: 'column', margin: 3, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 20}}>{item2.text}</Text>
                  </View>
              </TouchableOpacity>
          </View>
      );
  },

  renderListSpecialties: function() {
      var arrSpecialties = [];
      var index = 0;
      for(var i =0 ; i < this.listSpecialties.length ; i = i + 2) {
          arrSpecialties.push(this.renderSpecialties(this.listSpecialties[i], this.listSpecialties[i + 1], index));
          index++;
      }
      return (
          <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
              <View style={{width: widthScreen, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                  {arrSpecialties}
              </View>
          </ScrollView>
      );
  },

  renderVisitDoctor: function() {
      return (
          <TouchableOpacity onPress={() => this.onPressVisitDoctor()}>
              <View style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.OHColor, backgroundColor: OHConfig.OHColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 70}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <Image style={{width: 30, height: 30, marginHorizontal: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_video_call_white.png')} />
                      <Text style={{color: 'white' ,flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', fontSize: 20}}>{'Gọi điện, chat \nvới bác sĩ'}</Text>
                  </View>
                  <Image style={{width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_next_white.png')} />
              </View>
          </TouchableOpacity>
      );
  },

  renderAskDoctor: function() {
      return (
          <TouchableOpacity onPress={() => this.onPressAskDoctor()}>
              <View style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, borderWidth: 1, borderRadius: 5, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <Image style={{width: 20, height: 20, marginHorizontal: 15, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_question.png')} />
                      <Text style={{color: 'gray' ,flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Đặt câu hỏi cho bác sĩ'}</Text>
                  </View>
                  <Image style={{width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_next_red.png')} />
              </View>
          </TouchableOpacity>
      );
  },

  render() {
    return (
        <View style={styles.containerSub}>
            {this.renderVisitDoctor()}
            {this.renderAskDoctor()}
            {this.renderListSpecialties()}
        </View>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    width: widthScreen - 10,
    backgroundColor: "white",
    flexDirection: 'column',
    marginTop: 10,
  },
  containerSub: {
    flex: 1,
    paddingTop: 10,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    backgroundColor: "white",
  },
});

module.exports = OHHomeMain;
AppRegistry.registerComponent('OHHomeMain', () => OHHomeMain);
