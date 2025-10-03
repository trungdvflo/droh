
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

var OHNullScreen = require('../../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkStatus = require('../Status/OHSocialNetworkStatus');
var OHSocialNetworkPhoto = require('../Photo/OHSocialNetworkPhoto');
var OHSocialNetworkShareLink = require('../ShareLink/OHSocialNetworkShareLink');
var OHSocialNetworkVideo = require('../Video/OHSocialNetworkVideo');

var OHSocialNetworkContent = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {
          data: this.props.data,
      };
  },

  componentWillMount: function() {

  },

  componentDidMount: function() {

  },

  componentWillReceiveProps: function(newProps){
      if(this.props.data !== newProps.data){
          this.setState({
              data: newProps.data
          })
      }
  },

  renderContent(data) {

      var collapse = this.props.short;

      var view = [];

      switch(data.type) {
          case 'post':
              if(data.content) {
                view.push(<OHSocialNetworkStatus key={"ohns1"} navigator={this.props.navigator} sectionID={this.props.sectionID} rowID={this.props.rowID} hashtagRoot={this.props.hashtagRoot} postData={this.props.data} style={styles.content} collapse={collapse} onPressReadMore={this.onPressReadMore}/>);
              }
              break;
          case 'image':
              if(data.content) {
                view.push(<OHSocialNetworkStatus key={"ohns2"} navigator={this.props.navigator} sectionID={this.props.sectionID} rowID={this.props.rowID} hashtagRoot={this.props.hashtagRoot} postData={this.props.data} style={styles.content} collapse={collapse} onPressReadMore={this.onPressReadMore}/>);
              }
              if(data.images && data.images.length > 0) {
                view.push(<OHSocialNetworkPhoto key={"ohnp1"} imageCount={data.images.length} sectionID={this.props.sectionID} rowID={this.props.rowID} data = {this.props.data} images={data.images} openImages={this.onPressPhoto} token={OHConfig.tokenUser}/>);
              }
              break;
          case 'sharelink':
              if(data.content) {
                view.push(<OHSocialNetworkStatus key={"ohns3"} navigator={this.props.navigator} sectionID={this.props.sectionID} rowID={this.props.rowID} hashtagRoot={this.props.hashtagRoot} postData={this.props.data} style={styles.content} collapse={collapse} onPressReadMore={this.onPressReadMore}/>);
              }
              console.log("DQV Sharelink OHSocialNetworkContent data.url:" + data.link);
              if(data.link && data.link != null && data.link != "" && data.link != "null") {
                view.push(
                    <OHSocialNetworkShareLink key={"ohsl1"} url={data.link} sectionID={this.props.sectionID} rowID={this.props.rowID} onPressLink={this.onPressLink} navigator={this.props.navigator}/>
                );
              }
              break;
          case 'video':
              if(data.content) {
                view.push(<OHSocialNetworkStatus key={"ohns4"} navigator={this.props.navigator} sectionID={this.props.sectionID} rowID={this.props.rowID} hashtagRoot={this.props.hashtagRoot} postData={this.props.data} style={styles.content} collapse={collapse} onPressReadMore={this.onPressReadMore}/>);
              }
              if(data && data.video) {
                  var urlVideo = (data && data.video) ? data.video : {};
                  view.push(<OHSocialNetworkVideo key={"ohv1"} data={data.video} sectionID={this.props.sectionID} rowID={this.props.rowID} navigator={this.props.navigator} token={OHConfig.tokenUser}/>);
              }
              break;
          default:
      }
      return view;
  },

  onPressReadMore: function(){

  },

  onPressPhoto: function(){
      if(this.props.navigator) {
        this.props.navigator.push({
            title: 'Post',
            name: 'OHSocialNetworkPhoto',
            component: require('../Photo/OHSocialNetworkPhoto'),
            passProps:{
              parameters:{
                data: this.props.data
              }
            },
        });
      }
  },

  onPressLink: function(){

  },

  render() {
    return (<View key={"v1"}>
                {this.renderContent(this.state.data)}
            </View>)
  },

});

const styles = StyleSheet.create({

    container: {
        backgroundColor: 'white',
    },

});

module.exports = OHSocialNetworkContent;
AppRegistry.registerComponent('OHSocialNetworkContent', () => OHSocialNetworkContent);
