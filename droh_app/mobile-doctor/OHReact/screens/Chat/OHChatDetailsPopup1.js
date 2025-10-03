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
  Modal
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHChatDetailsPopup = createReactClass({

  getInitialState: function() {
      return {
          modalVisible: false,
          itemDoctor: {},
          typeRender: 0,
      };
  },

  componentWillReceiveProps: function(newProps){
      if(this.state.itemDoctor !== newProps.itemDoctor){
          this.setState({
              itemDoctor: newProps.itemDoctor
          })
      }
  },

  showPopup: function(show) {
      this.setState({
          modalVisible: show
      })
  },

  onPressClose: function() {

  },

  onModalClose(){
      this.showPopup(false);
  },

  renderButton: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <TouchableOpacity onPress={() => this.onPressCall()} style={{height: 50, width: 120, borderWidth: 1, marginRight: 5, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/chat/ic_video_call_textcolor.png')} />
                    <Text style={{color: OHConfig.textColor}}>{"Gọi Video"}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.onPressClose()} style={{height: 50, width: 120, borderWidth: 1, marginLeft: 5, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/chat/ic_chat_textcolor.png')} />
                    <Text style={{color: OHConfig.textColor}}>{"Chat"}</Text>
                </TouchableOpacity>
            </View>);
  },

  renderContent(){
      return(
          <TouchableOpacity activeOpacity = {1} onPress={() => this.showPopup(false)} style={styles.container}>
              <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                  {this.renderButton()}
              </TouchableOpacity>
          </TouchableOpacity>
      );
  },

  render() {
    return (
        <Modal animationType={'fade'}
               transparent={true}
               visible={this.state.modalVisible}
               onRequestClose={() => this.onModalClose()} >
               {(this.state.typeRender == 0) ? this.renderContent() : (this.state.typeRender == 1) ? this.renderPriceVideoCall() : (this.state.typeRender == 2) ? this.renderPriceChat() : this.renderCashIn()}
        </Modal>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  containerSub: {
    width: widthScreen - OHConfig.marginHorizontalApp * 2,
    paddingVertical: 10,
    borderRadius: 7,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHChatDetailsPopup;
AppRegistry.registerComponent('OHChatDetailsPopup', () => OHChatDetailsPopup);
