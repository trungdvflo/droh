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

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSteps = require('../../component/OHSteps');
var OHView = require('../../component/OHView');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import PropTypes from 'prop-types';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalStep2 = createReactClass({

  getInitialState: function() {
      return {
          valueSelected: -1,
      };
  },

  componentWillMount: function(){
      AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_THOI_GIAN_BENH,{note:FacebookAppEventKeys.VDC})
      tracker.trackScreenView('Video call, Chat - Thời gian bệnh');
  },

  componentDidMount: function(){

  },

  onPressNext: function(){
      this.props.navigator.push({
          title: "Triệu chứng",
          name: 'OHIssueMedicalStep3',
          component: require('./OHIssueMedicalStep3'),
          passProps:{
              parameters:{
                  reason: this.props.parameters.reason,
                  time: this.state.valueSelected,
                  special: this.props.parameters.special
              }
          },
      });
  },

  onSelected: function(value) {
      this.setState({
          valueSelected: value,
      })
  },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <View style={{marginVertical: 10}}>
                <OHSteps length = {5} value = {1} />
            </View>
            <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <Label
                    style={{
                        marginTop: 10,
                        marginBottom:10,
                        marginHorizontal: OHConfig.marginHorizontalApp,
                        color: OHConfig.textColor
                    }}>{'Thời gian xuất hiện triệu chứng của bạn:'}</Label>
                <View>
                    <OHListSelect list = {OHConfig.listTimePeriod} valueSelected = {this.state.valueSelected} onSelected = {(v) => this.onSelected(v)}/>
                </View>
            </KeyboardAwareScrollView>
            <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                <Text style={{color: 'white'}}>{'Tiếp tục'}</Text>
            </Button>
        </OHView>
    );
  },
});

var OHListSelect = createReactClass({

    propTypes: {
        value: PropTypes.number,
        text: PropTypes.string,
        list: PropTypes.array,
    },

    getDefaultProps: function() {
        return {
            height: 35,
            width: widthScreen,
            onChangeText: () => {},
        }
    },
    getInitialState : function(){
        return {
          modalVisible: false,
          valueSelected: this.props.valueSelected
        };
    },

    componentWillReceiveProps: function(newProps){

    },

    componentWillMount: function() {



    },

    componentDidMount() {

    },

    setModalVisible(visible) {
      this.setState({modalVisible: visible});
    },

    onSelected: function(value, text) {
      this.props.onSelected(value);
      this.setState({
        valueSelected: value,
        valueText: text,
      });
    },

    renderListItem: function(text, value, last) {
        return(
          <View key={"v1" + value} style={{height: 50, width: (widthScreen - OHConfig.marginHorizontalApp * 2), paddingHorizontal: OHConfig.marginHorizontalApp, borderBottomWidth: (last) ? 0 : 1, borderColor: '#ccc', flexDirection: 'row', justifyContent: 'space-between', alignItems:'center'}}>
            <TouchableOpacity key={"to1" + value} style={{height: 50, width: widthScreen - OHConfig.marginHorizontalApp * 4, flexDirection: 'row', justifyContent: 'space-between', alignItems:'center'}} onPress={() => this.onSelected(value, text)}>
              <Text key={"t1" + value}>{text}</Text>
              <View key={"v" + value}>
                {(this.state.valueSelected == value) ?
                  <Image key={"i1" + value} source={require('../../image/system/tick.png')} style={[styles.next, {height: this.props.height * 0.4, width: this.props.height * 0.4}]} />
                  : null
                }
              </View>
            </TouchableOpacity>
          </View>
        )
    },

    renderList: function() {
        var listItem = [];
        var count = 0;
        for(var i in this.props.list) {
          count++;
          if(count == this.props.length){
            var item = this.renderListItem(this.props.list[i].text, this.props.list[i].value, true);
            listItem.push(item);
          } else {
            var item = (this.renderListItem(this.props.list[i].text, this.props.list[i].value, false));
            listItem.push(item);
          }
        }
        return(
          <View>
              {listItem}
          </View>
        )
    },

    render:function() {
        return (
          <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, borderRadius: 5, borderWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', justifyContent: 'space-between', alignItems:'center'}}>
              {this.renderList()}
          </View>
        );
    },

});

const styles = StyleSheet.create({
    container: {
      width: widthScreen,
      flexDirection: 'column',
    }
});

module.exports = OHIssueMedicalStep2;
AppRegistry.registerComponent('OHIssueMedicalStep2', () => OHIssueMedicalStep2);
