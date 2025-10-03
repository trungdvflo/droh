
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
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/EvilIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';

var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHButtonLike = require('../../../../component/OHButtonLike');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');
var OHContext = require('../../../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkLikeCommentDetails = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {
          isLike: this.props.isLike,
          likes: this.props.likes,
          comments: this.props.comments,
          hasMore: this.props.hasMore
      };
  },

  componentWillMount: function() {
  },

  componentDidMount: function() {
      OHModel.removeAllListenerBroadCast([
          {
              "broadCastName": "reloadLikeNewsFeed",
              "onReceivedBroadCast": this.reloadLikeNewsFeed
          }
      ]);
      OHModel.registerListenerBroadCast([
          {
              "broadCastName": "reloadLikeNewsFeed",
              "onReceivedBroadCast": this.reloadLikeNewsFeed
          }
      ]);
  },

  reloadLikeNewsFeed: function(data){
      var dataJson = JSON.parse(data);
      var type = dataJson.type;
      var dataItem = dataJson.data;
      var dataNewsFeedTmp = this.state.dataNewsFeed;
        if(type == "like") {
            var dataLike = dataJson.one_health_msg;
            if(dataLike && (dataLike.action != null) && dataLike.action == "like") {
                this.setState({
                    isLike: true,
                    likes: (dataLike && dataLike.count != null) ? dataLike.count : (this.state.likes + 1)
                })
            } else {
                this.setState({
                    isLike: false,
                    likes: (dataLike && dataLike.count != null) ? dataLike.count : (this.state.likes - 1)
                })
            }
        }
  },

  componentWillReceiveProps: function(newProps){
      if(this.props.likes !== newProps.likes){
          this.setState({
              likes: newProps.likes
          })
      }
      if(this.props.isLike !== newProps.isLike){
          this.setState({
              isLike: newProps.isLike
          })
      }
      if(this.props.comments !== newProps.comments){
          this.setState({
              comments: newProps.comments
          })
      }
      if(this.props.hasMore !== newProps.hasMore){
          this.setState({
              hasMore: newProps.hasMore
          })
      }
  },

  componentWillUnmount: function() {
      OHModel.removeAllListenerBroadCast([
          {
              "broadCastName": "reloadLikeNewsFeed",
              "onReceivedBroadCast": this.reloadLikeNewsFeed
          }
      ]);
  },

  onPressLike: function(){
      OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
        if(firstname && firstname != "" && lastname && lastname != "") {
            if (this.props.onShowHeart) {
                this.props.onShowHeart(this.state.isLike);
            }
            this.sendMsgToBackendLike();
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
              "Thông báo",
              "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
              ["ĐỒNG Ý", "HỦY"],
              (selectedIndex)=>{
                  if (selectedIndex == 0) {
                      OHContext.startActivity("OHAccountUserInfoRoot", {});
                  } else {

                  }
              }
           );}
        }
      });
  },

  sendMsgToBackendLike: function() {
      var idPost = (this.props.data && this.props.data._id) ? this.props.data._id : "";
      var url = OHConfig.ohDomainSocialNetwork + '/api/post/like_unlike/' + idPost;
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

  onPressListLike: function(){
      this.props.navigator.push({
          title: 'Lượt thích',
          name: 'OHNewsFeedListProfileMain',
          component: require('../ListProfile/OHNewsFeedListProfileMain'),
          passProps:{
            parameters:{
                postId: (this.props.data && this.props.data._id) ? this.props.data._id : null,
                creatorId: (this.props.data && this.props.data.creator._id) ? this.props.data.creator._id : "",
                onPressFlag: 'likes'
            }
          },
      });
  },

  onPressMoreCmt: function(){
      this.props.onPressMoreCmt();
  },

  renderLikeBar() {
      const {comments} = this.state;
      return(
          <View>
              <View style={styles.buttonLikeContainer}>
                  <OHButtonLike name={((this.state.likes != null) ? (this.state.likes + ' Thích') : (0 + ' Thích'))} onPress={this.onPressLike} icon={<SimpleLineIcons name='heart' size={20} color={this.state.isLike ? OHConfig.liked : OHConfig.like}/>} color={this.state.isLike ? OHConfig.liked : OHConfig.like} />
                  {
                    (this.state.likes) ?
                        <TouchableOpacity onPress={() => this.onPressListLike()}>
                            <Text style={{color: OHConfig.secondTextColor}}>
                                {'Xem lượt thích'}
                            </Text>
                        </TouchableOpacity>
                    : null
                  }
              </View>
              <View style={styles.buttonCommentContainer}>
                  <Text style={{color: OHConfig.secondTextColor, paddingBottom: 10}}>
                      {'Có ' + comments + " bình luận"}
                  </Text>
                  {
                      (this.state.hasMore && comments > 10) ? (
                          <TouchableOpacity onPress={() => this.onPressMoreCmt()}>
                              <Text style={{color: OHConfig.OHColor, marginBottom: 5}}>
                                  {'Xem thêm'}
                              </Text>
                          </TouchableOpacity>
                      ) : null
                  }
              </View>
          </View>
      );
  },

  render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }} useAlertBar = {false}>
              <View style={styles.container}>
                  {this.renderLikeBar()}
              </View>
          </OHView>
      );
  },
});

const styles = StyleSheet.create({

    container: {
        backgroundColor: 'white',
    },

    likeText: {
        fontSize: 12,
        color: OHConfig.textColor
    },

    buttonLikeContainer: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor,
        flexDirection: 'row',
        marginTop: 10,
        marginHorizontal: 20,
        height: 50,
        backgroundColor: 'white',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    buttonCommentContainer: {
        flexDirection: 'column',
        marginTop: 10,
        marginHorizontal: 20,
        backgroundColor: 'white'
    },

});

module.exports = OHSocialNetworkLikeCommentDetails;
AppRegistry.registerComponent('OHSocialNetworkLikeCommentDetails', () => OHSocialNetworkLikeCommentDetails);
