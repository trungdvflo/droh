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

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner, ListItem, CheckBox } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSteps = require('../../component/OHSteps');
var OHView = require('../../component/OHView');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import OHLoading from '../../component/OHLoading';

var TimerMixin = require('react-timer-mixin');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalStep3 = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
      return {
          listValueSelected: [],
          listSymptomsState: [],
      };
  },

  componentWillMount: function(){
      AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_TRIEU_CHUNG,{note:FacebookAppEventKeys.VDC})
      tracker.trackScreenView('Video call, Chat - Triệu chứng');
  },

  componentDidMount: function(){
      setTimeout(() => {
          this.sendMsgToBackendSymptoms();
      }, 500);
  },

  sendMsgToBackendSymptoms: function() {
      var url = OHConfig.ohDomain + '/symptoms';
      var _body = {};
      console.log("[React] _body: "+ JSON.stringify(_body));
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSymptoms);
  },

  onDataReceivedSymptoms: function(responseData) {
      console.log("[React] Received result: "+ JSON.stringify(responseData));
      var listSymptoms = [];
      if (responseData.result == "true") {
          if(responseData.one_health_msg) {
              var index = 0;
              for(var i in responseData.one_health_msg) {
                  listSymptoms.push({
                      id: index,
                      text: responseData.one_health_msg[i].name,
                      value: responseData.one_health_msg[i]._id,
                      checked: false
                  })
                  index++;
              }
          }
      }
      this.setState({
          listSymptomsState: listSymptoms,
      })
  },

  onPressNext: function(){
      this.props.navigator.push({
          title: "Thuốc đang dùng",
          name: 'OHIssueMedicalStep4',
          component: require('./OHIssueMedicalStep4'),
          passProps:{
              parameters:{
                  reason: this.props.parameters.reason,
                  time: this.props.parameters.time,
                  symptoms: this.state.listValueSelected,
                  special: this.props.parameters.special
              }
          },
      });
  },

  onSelecteChecked(listCheckBox, listChecked, listTextChecked){
        this.setState({
            listValueSelected: listChecked,
        });

    },

  render() {
    return (
        <OHView ref={ref => { this.ohView = ref; }}>
            <View style={{marginVertical: 10}}>
                <OHSteps length = {5} value = {2} />
            </View>
            <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                  <Label
                      style={{
                          marginTop: 10,
                          marginBottom:10,
                          marginHorizontal: OHConfig.marginHorizontalApp,
                          color: OHConfig.textColor
                      }}>{'Vui lòng chọn các triệu chứng mà bạn đang gặp:'}</Label>
                  <View style={{backgroundColor:'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                      {
                          (this.state.listSymptomsState.length > 0) ? (
                              <OHCheckBoxList listCheckBox={this.state.listSymptomsState} onSelecteChecked = {(listCheckBox, listChecked, listTextChecked) => this.onSelecteChecked(listCheckBox, listChecked, listTextChecked)} />
                          ) : <OHLoading />
                      }
                  </View>
            </ScrollView>
            <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                <Text style={{color: 'white'}}>{'Tiếp tục'}</Text>
            </Button>
        </OHView>
    );
  },
});

var OHCheckBoxList = createReactClass({

    mixins: [TimerMixin],

    getInitialState(){
        return{
            listCheckBox: [],
        };
    },

    componentWillMount: function() {

    },

    componentWillReceiveProps: function(newProps){
        if(this.state.listCheckBox !== newProps.listCheckBox){
            this.setState({
                listCheckBox: newProps.listCheckBox
            })
        }
    },

    getListValueChecked(){
        return this.getListChecked(false,true);
    },

    getListTextChecked(){
        return this.getListChecked(true,false);
    },

    getListChecked(isText = true, isValue = true){
        OHModel.ShowFullLog("OHCheckBoxList.js-OHCheckBoxList-getListChecked");
        let checked=[];
        let list = this.props.listCheckBox;
        for (let i in list){
            let item =this.refs["checkbox"+i];
            if(item && item.isChecked()){
                let checkeditem={};
                if(isText && isValue){
                    checkeditem={value:item.getValue(),text:item.getText()};
                }else if(isValue){
                    checkeditem=item.getValue()+"; ";
                }else if(isText){
                    checkeditem=item.getText()+"; ";
                }
                checked.push(checkeditem);
            }
        }
        OHModel.ShowFullLog("OHCheckBoxList.js-OHCheckBoxList-getListChecked-checked: "+ JSON.stringify(checked));
        return checked;
    },

    onChangeChecked(id,value,text,checked){
        this.props.listCheckBox[id].checked = checked;
        this.props.onSelecteChecked(this.props.listCheckBox, this.getListChecked(), this.getListTextChecked());
    },

    renderListCheckBox(){
        let view =[];
        let {listCheckBox} = this.props;
        for (let i in listCheckBox){
            let item =listCheckBox[i];
            view.push(<OHCheckBoxItem ref={"checkbox"+i} key={item.id} text={item.text} checked={item.checked? item.checked: false} value={item.value} id={item.id} onCheckedChange={this.onChangeChecked}/>);
        }

        return view;
    },

    render(){
        return (
            <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <View style={styles.containerSub}>
                    {
                        this.renderListCheckBox()
                    }
                </View>
            </ScrollView>
        );
    },
});

var OHCheckBoxItem = createReactClass({

    getInitialState(){
        return{
            checked:this.props.checked
        };
    },

    getDefaultProps: function() {
        return {
            checked:false,
            text:""
        }
    },

    isChecked(){
        return this.state.checked;
    },

    getValue(){
        return this.props.value;
    },

    getText(){
        return this.props.text;
    },

    getId(){
        return this.props.id;
    },

    onCheckedChange(){
        this.setState({
            checked:!this.state.checked
        },()=>{
            if(this.props.onCheckedChange){
                this.props.onCheckedChange(this.props.id,this.props.value,this.props.text,this.state.checked);
            }
        });
    },

    render(){
        return (
            <ListItem button style={styles.defaultStyle} onPress={this.onCheckedChange}>
                <CheckBox
                    style={{borderColor: OHConfig.borderColor}}
                    checked={this.state.checked}
                    onPress={this.onCheckedChange}
                />
                <Label style={{paddingLeft:10}}>{this.props.text}</Label>
            </ListItem>
        );
    },
});

const styles = StyleSheet.create({
    container: {
      width: widthScreen,
      flexDirection: 'column',
    },
    containerSub: {
        marginHorizontal: 5,
        width: (widthScreen - 25),
    },
    defaultStyle: {
        backgroundColor: 'transparent',
    },
});

module.exports = OHIssueMedicalStep3;
AppRegistry.registerComponent('OHIssueMedicalStep3', () => OHIssueMedicalStep3);
