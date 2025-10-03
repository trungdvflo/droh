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
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHView = require('../../../component/OHView');
var OHDoctorDetails = require('./OHDoctorDetails');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHHomeListDortor = createReactClass({

  listDoctor: [
      {
          name: "Phạm Hoàng Minh Phú",
          specialist: "Thần kinh",
          avatar: require('../../../image/avatar/ava4.jpg'),
          phone: "0986616151"
      },
      {
          name: "Đặng Quang Vinh",
          specialist: "Hồi sức",
          avatar: require('../../../image/avatar/ava1.jpg'),
          phone: "0986616151"
      },
      {
          name: "Trần Đăng Khoa",
          specialist: "Khoa sản",
          avatar: require('../../../image/avatar/ava2.png'),
          phone: "0979890254"
      },
      {
          name: "Nguyễn Ngọc Ánh",
          specialist: "Da liễu",
          avatar: require('../../../image/avatar/ava2.png'),
          phone: "0986616151"
      }
  ],

  getInitialState: function() {
      return {
          textSearch: "",
          modalVisible: false,
          itemDoctor: {},
          listDoctor: [],
      };
  },

  componentWillMount: function(){
      this.sendMsgToBackendListDoctor();
  },

  sendMsgToBackendListDoctor: function() {
      var url = OHConfig.ohDomain + '/users/doctor';
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListDoctor)
  },

  onDataReceivedListDoctor: function(responseData) {
      console.log("[React] Received result: "+ JSON.stringify(responseData));
      if (responseData.result == "true") {
          this.setState({
            listDoctor: responseData.one_health_msg
          })

      }
  },

  onPressDoctor: function(item) {
      this.setState({
          itemDoctor: item
      });
      this.ohDoctorDetails.setDefaultTypeRender();
      this.ohDoctorDetails.showPopup(true)
  },

  onChangeTextSearch: function(text) {
      this.setState({
          textSearch: text,
      })
  },

  renderDoctor: function(item, index) {
      return (
          <TouchableOpacity key={"to"+index} onPress={() => this.onPressDoctor(item)}>
              <View key={"v1"+index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, borderWidth: 1, borderRadius: 5, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 70}}>
                  <Image key={"i1"+index} style={{width: 50, height: 50, borderRadius: 25, marginHorizontal: 10, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={item.avatar} />
                  <View key={"v2"+index} style={{flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                      <Text key={"t1"+index} style={{color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>Bác sĩ: {item.name}</Text>
                      <Text key={"t2"+index} style={{color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>Chuyên khoa: {item.specialist}</Text>
                  </View>
                  <View key={"v3"+index} style = {{width: 24, height: 24, borderRadius: 12, borderWidth: 1, marginHorizontal: 10, borderColor: OHConfig.OHColor, backgroundColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
                      <Image key={"i2"+index} style={{width: 16, height: 16, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/videocall/ic_video_call_white.png')} />
                  </View>
              </View>
          </TouchableOpacity>
      );
  },

  renderListDoctor: function() {
      var arrDoctor = [];
      var index = 0;
      for(var i in this.listDoctor) {
          if(this.state.textSearch == "" || (this.state.textSearch != "" && this.listDoctor[i].name.toLowerCase().indexOf(this.state.textSearch.toLowerCase()) !== -1)) {
              arrDoctor.push(this.renderDoctor(this.listDoctor[i], index));
              index++;
          }
      }
      return (
          <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
              {arrDoctor}
          </ScrollView>
      );
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
            <Item style = {{margin: OHConfig.marginHorizontalApp}}>
                <Icon active name="search" />
                <Input placeholder="Tìm kiếm bác sĩ" onChangeText={(t) => this.onChangeTextSearch(t)} />
            </Item>
            <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                <Text style = {{margin: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>DANH SÁCH BÁC SĨ</Text>
            </View>
            {this.renderListDoctor()}
            <OHDoctorDetails ref={ref => {this.ohDoctorDetails = ref;}} itemDoctor = {this.state.itemDoctor} navigator = {this.props.navigator}/>
        </OHView>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingTop: 10,
  },
  containerSub: {
    flex: 1,
    paddingTop: 10,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    backgroundColor: "white",
  },
});

module.exports = OHHomeListDortor;
AppRegistry.registerComponent('OHHomeListDortor', () => OHHomeListDortor);
