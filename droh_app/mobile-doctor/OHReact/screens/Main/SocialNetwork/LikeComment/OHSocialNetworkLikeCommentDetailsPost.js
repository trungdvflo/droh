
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
    RefreshControl,
    ListView,
    AsyncStorage
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/EvilIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';

var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHButtonLikeComment = require('../../../../component/OHButtonLikeComment');
var OHContext = require('../../../../controls/OHContext');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkLikeDetailsComment = createReactClass({

  mixins: [TimerMixin],

  getDefaultProps: function () {
      return {
          isLike: false,
          likes: 0,
          data: {}
      }
  },

  getInitialState: function() {
      return {
          isLike: this.props.isLike,
          likes: this.props.likes,
          data: this.props.data
      };
  },

  componentWillMount: function() {
  },

  componentDidMount: function() {

  },

  componentWillReceiveProps: function(newProps){
      if(this.props.isLike !== newProps.isLike){
          this.setState({
              isLike: newProps.isLike
          })
      }
      if(this.props.likes !== newProps.likes){
          this.setState({
              likes: newProps.likes
          })
      }
      if(this.props.data !== newProps.data){
          this.setState({
              data: newProps.data
          })
      }
  },

  onPressLike: function() {
      var Me = this;
      OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
        if(firstname && firstname != "" && lastname && lastname != "") {
            Me.sendMsgToBackendLike();
        } else {
            Me.ohView.showAlert(
              "Thông báo",
              "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
              ["ĐỒNG Ý", "HỦY"],
              (selectedIndex)=>{
                  if (selectedIndex == 0) {
                      OHContext.startActivity("OHAccountUserInfoRoot", {});
                  } else {

                  }
              }
           );
        }
      });
  },

  onPressDetails: function() {
      var commentId = (this.state.data && this.state.data._id) ? this.state.data._id : "";
      this.props.navigator.push({
          title: 'Lượt thích',
          name: 'OHNewsFeedListProfileMain',
          component: require('../ListProfile/OHNewsFeedListProfileMain'),
          passProps:{
            parameters:{
                postId: commentId,
                creatorId: (this.props.data && this.props.data.creator._id) ? this.props.data.creator._id : "",
                onPressFlag: 'likes'
            }
          },
      });
  },

  sendMsgToBackendLike: function() {
      var commentId = (this.state.data && this.state.data._id) ? this.state.data._id : "";
      var url = OHConfig.ohDomainSocialNetwork + '/api/comment/like_unlike/' + commentId;
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedLike)
  },

  onDataReceivedLike: function(responseData) {
      console.log("[React] Received result: "+ JSON.stringify(responseData));
      if (responseData.result == "true") {
          if(responseData && responseData.one_health_msg && (responseData.one_health_msg.action != null) && responseData.one_health_msg.action == "like") {
              this.setState({
                  isLike: true,
                  likes: (responseData && responseData.one_health_msg && responseData.one_health_msg.count != null) ? responseData.one_health_msg.count : (this.state.likes + 1)
              })
          } else {
              this.setState({
                  isLike: false,
                  likes: (responseData && responseData.one_health_msg && responseData.one_health_msg.count != null) ? responseData.one_health_msg.count : (this.state.likes - 1)
              })
          }
          var dataReload = {
            data: this.props.data,
            one_health_msg : responseData.one_health_msg,
            type: "like"
        }
        OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
      } else {
      }
  },

  renderLikeBar() {
      return(
          <OHButtonLikeComment count = {(this.state.isLike != null) ? this.state.likes : 0} name={this.state.isLike ? 'Bỏ thích' : 'Thích'} onPressLike={this.onPressLike} onPressDetails={this.onPressDetails} icon={<SimpleLineIcons name='heart' size={16} color={this.state.isLike ? OHConfig.liked : OHConfig.like}/>} color={this.state.isLike ? OHConfig.liked : OHConfig.like} />
      );
  },

  render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} style = {{flex: null}} useAlertBar = {false}>
              <View style={styles.container}>
                  {this.renderLikeBar()}
                  <Text style={{marginHorizontal: 10, fontSize: 14, color: OHConfig.secondTextColor, justifyContent: 'center', alignItems: 'center'}}>{"|"}</Text>
                  <Text style={styles.time}>{OHModel.formatPastTimeVn(this.props.time)}</Text>
              </View>
          </OHView>
      );
  },
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: 'white'
    },

    buttonContainer: {
        flexDirection: 'row',
    },

    time: {
        color: OHConfig.secondTextColor,
        fontSize: 14,
    },
    
});

module.exports = OHSocialNetworkLikeDetailsComment;
AppRegistry.registerComponent('OHSocialNetworkLikeDetailsComment', () => OHSocialNetworkLikeDetailsComment);
