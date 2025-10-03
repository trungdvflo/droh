/**
 * Created by Hieu Le
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Text,
    ScrollView,
    ListView,
} from 'react-native';

import LinkPreview from 'react-native-link-preview';
import Icon from 'react-native-vector-icons/FontAwesome';

var OHConfig = require('../../../../controls/OHConfig');
var OHHelper = require('../../../../utils/OHHelper');
var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSNShareLinkCard = createReactClass({
  mixins: [TimerMixin],

  getInitialState: function() {
      return {
        data: null,
        hostName: '',
      };
  },

  componentWillMount: function() {
  },

  componentDidMount: function() {
    this.getDataFromLink(this.props.url);
  },

  shouldComponentUpdate: function(nextProps, nextState) {
    return this.state.data !== nextState.data
  },

  componentWillReceiveProps: function(nextProps) {
    this.getDataFromLink(nextProps.url);
  },

  getDataFromLink: function(url){
    //Check url have protocol https/http

    url = url.replace(/https/gi, "https");
    url = url.replace(/http/gi, "http");

    if (!url.match(/^(http:\/\/|https:\/\/)/)) {
      url = 'http://' + url
    }
    LinkPreview.getPreview(url)
    .then(data => {
      var hostName = OHHelper.getHostname(data.url);
      this.setState({
          data: data,
          hostName: hostName
      });
    }).catch(err => {
      console.warn(err)
      this.props.onErrorPopup()
    })
  },

  onRemoveLink: function() {
    this.props.removeLink()
  },

  render() {
      console.log("render OHSNShareLinkCard");
      const { data, hostName } = this.state;
      return !data ? null : (
        <View style={styles.cardLinkSection}>
          <Image style={{width:80, height:80}} source={{uri: data.images[0]}}/>
          <View style={{flex:1, paddingLeft: 5}}>
            <Text>{data.title}</Text>
            <Text style={{fontSize: 14, color: '#a6a6a6'}}>{hostName}</Text>
          </View>
          <TouchableOpacity onPress={() => this.onRemoveLink()}
            style={{alignSelf: 'flex-start', padding: 4}}>
            <Icon name='times-circle' color={'#F96268'} size={20} style={{paddingLeft: 10, backgroundColor: 'transparent'}}/>
          </TouchableOpacity>
        </View>
      );
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: OHConfig.backgroundColor,
  },
  cardLinkSection: {
    backgroundColor:'#E6E6E6',
    borderWidth:1,
    borderColor:OHConfig.borderColor,
    justifyContent:'center',
    alignItems:'center',
    height: 80,
    margin: 10,
    flexDirection:'row'
  },
});

module.exports = OHSNShareLinkCard;
AppRegistry.registerComponent('OHSNShareLinkCard', () => OHSNShareLinkCard);
