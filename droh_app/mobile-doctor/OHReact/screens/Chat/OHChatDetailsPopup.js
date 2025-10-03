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

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHChatDetailsPopup = createReactClass({

  getInitialState: function() {
      return {
          modalVisible: false,
          itemDoctor: {},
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

  onModalClose(){
      this.showPopup(false);
  },

  renderSubclinical: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <TouchableOpacity onPress={() => this.onPressChat()} style={{height: 70, width: widthScreen - OHConfig.marginHorizontalApp * 4, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/chat/ic_visit_doctor_gray.png')} />
                    <Text style={{color: OHConfig.textColor}}>{"Kê toa thuốc"}</Text>
                </TouchableOpacity>
            </View>);
  },

  renderPrescription: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <TouchableOpacity onPress={() => this.onPressChat()} style={{height: 70, width: widthScreen - OHConfig.marginHorizontalApp * 4, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/chat/ic_meste.png')} />
                    <Text style={{color: OHConfig.textColor}}>{"Chỉ định cận lâm sàng"}</Text>
                </TouchableOpacity>
            </View>);
  },

  renderButton: function(){
      return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <TouchableOpacity onPress={() => this.onPressChat()} style={{height: 50, width: 120, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/chat/ic_chat_textcolor.png')} />
                    <Text style={{color: OHConfig.textColor}}>{"Đóng"}</Text>
                </TouchableOpacity>
            </View>);
  },

  renderContent(){
      return(
          <TouchableOpacity activeOpacity = {1} onPress={() => this.showPopup(false)} style={styles.container}>
              <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                  <View style={{marginHorizontal: 10, marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <Text style={{color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 18}}>{"Bạn có muốn chỉ định điều trị cho bênh nhân này?"}</Text>
                  </View>
                  {this.renderSubclinical()}
                  {this.renderPrescription()}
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
               {this.renderContent()}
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
