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

var OHMyHealthMain = createReactClass({

  listMyHealth: [
      {
          id: 0,
          text: "Lịch sử hỏi đáp",
      },
      {
          id: 1,
          text: "Lịch sử cuộc gọi",
      },
      {
          id: 2,
          text: "Lịch sử Chat",
      },
      {
          id: 3,
          text: "Toa thuốc",
      },
      {
          id: 4,
          text: "Hồ sơ của tôi",
      }
  ],

  getInitialState: function() {
      return {
          badgeMess: 0,
      };
  },

  componentWillMount: function(){
      this.overwriteNavBar();
      this.getMessagesGroupBadge();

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
      if(result == 'getdata' || !result) {
          this.getMessagesGroupBadge();
      } else {
          this.setState({
              badgeMess: result,
          });
      }
  },

  getMessagesGroupBadge: function() {
      OHModel.getDatabaseMessagesGroupBadge((count) => {
          this.setState({
              badgeMess: count,
          });
      });
  },

  onPressItemSub: function(item) {
      switch (item.id) {
          case 0:
              this.onPushQuestionHis()
              break;
          case 1:
              this.onVideoCallHis()
              break;
          case 2:
              this.onChatHis()
              break;
          case 3:
              break;
          default:
            break;
      }
  },

  onVideoCallHis: function() {
      this.props.navigator.push({
          title: "Lịch sử Gọi Video",
          name: 'OHMyHealthVideoCallHis',
          component: require('./OHMyHealthVideoCallHis'),
          passProps:{
              parameters:{
              }
          },
      });
  },

  onChatHis: function() {
      this.props.navigator.push({
          title: "Lịch sử Chat",
          name: 'OHMyHealthChatHis',
          component: require('./OHMyHealthChatHis'),
          passProps:{
              parameters:{
              }
          },
      });
  },

  onPushQuestionHis: function() {
      this.props.navigator.push({
          title: "Lịch sử Hỏi đáp",
          name: 'OHMyHealthPushQuestionHis',
          component: require('./OHMyHealthPushQuestionHis'),
          passProps:{
              parameters:{
              }
          },
      });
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

  renderListItem: function() {
      var arrItem = [];
      var index = 0;
      for(var i in this.listMyHealth) {
          if(i == 2 && this.state.badgeMess != 0) {
              arrItem.push(this.renderItem(this.listMyHealth[i], this.state.badgeMess, index));
          } else {
              arrItem.push(this.renderItem(this.listMyHealth[i], false, index));
          }
          index++;
      }
      return (
          <ScrollView style={styles.container}>
              <View style={{marginVertical: 10}}>
                  {arrItem}
              </View>
          </ScrollView>
      );
  },

  renderItem: function(item, badge, index) {
      return (
          <View key = {"v3" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 15, marginTop: 8, borderWidth: 1, borderRadius: 5, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
              <TouchableOpacity key = {"to1" + index} onPress={() => this.onPressItemSub(item)}>
                  <View key = {"v1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                      <View key = {"v2" + index} style={{marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                          <Text key = {"t1" + index} style={{color: 'gray' ,flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{item.text}</Text>
                      </View>
                      <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                          {
                              (badge) ? (
                                <View key = {"v3" + index} style={styles.badgeWithNumber}>
                                    <Text key = {"t2" + index} style={{fontSize: 11, color: 'white'}}>{badge}</Text>
                                </View>
                              ) : null
                          }
                          <Image key = {"i1" + index} style={{width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_next_red.png')} />
                      </View>
                  </View>
              </TouchableOpacity>
          </View>
      );
  },

  rederBanner: function() {
      return(
          <View style={{width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
              <Image style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover'}} source={require('../../../image/myhealthpage/img_myhealth.png')} />
              <View style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end'}}>
                  <Text style={{color: 'white' , backgroundColor: "transparent", flexDirection: 'column', marginLeft: 15, marginBottom: 10, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 24}}>{'My Health'}</Text>
              </View>
          </View>
      );
  },

  render() {

    return (
        <View style={styles.containerSub}>
            {this.rederBanner()}
            {this.renderListItem()}
        </View>
    );
  },
});

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "white",
    },
    containerSub: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      backgroundColor: "white",
    },
    badgeWithNumber: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ffffff',
        backgroundColor: '#ff0000',
    }
});

module.exports = OHMyHealthMain;
AppRegistry.registerComponent('OHMyHealthMain', () => OHMyHealthMain);
