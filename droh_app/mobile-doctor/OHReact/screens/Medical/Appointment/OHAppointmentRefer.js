/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/10/17
 * Time: 1:20 PM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    FlatList,
    NetInfo
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import {InputGroup,ListItem,CheckBox, Picker,Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHSelectCheckBox = require('../../../component/OHSelectCheckBox');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHCheckBoxItem = require('../../../component/OHCheckBoxItem');

import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAppointmentRefer = createReactClass({

  appointmentId: null,

  getInitialState: function () {
      return {
          listSpec:[],
          selectedIndex:-1,
          selectedValue: ''
      };
  },

  componentWillMount: function(){
      tracker.trackScreenView('Đăng ký khám tại nhà - Chuyển qua chuyên khoa hoặc bác sĩ khác');
      //--------------------------------------------------------------------------
  },

  componentDidMount:function(){
    if(this.ohView){
        this.ohView.showProgressBar();
    }
    if(this.props.parameters.appointmentId){
        this.appointmentId = this.props.parameters.appointmentId;
    }
    setTimeout(() => {
      if(this.state.listSpec && this.state.listSpec.length ==0){
          OHModel.sendMsgToBackend(OHConfig.ohDomain+"/specialities?showAll=1",null,'GET',(data)=>{
              if(data.result && data.one_health_msg && data.one_health_msg.length > 0){
                  let list = data.one_health_msg;
                  let listSpec=[];
                  let i=0;
                  for (const item of list){
                      listSpec.push({text:item.name,value:item._id,id:i});
                      i++;
                  }
                  this.setState({
                      listSpec:listSpec
                  },()=>{
                      if(this.selectCheckSpecial){
                          this.selectCheckSpecial.setList(listSpec);
                      }
                  });
              }
              if(this.ohView){
                  this.ohView.hideProgressBar();
              }
          });
        }

    }, 500);

    },
    onChangeChecked(id,value,text,checked){
        this.setState({
          selectedIndex: id,
          selectedValue: value
        });
    },

    renderItem:function(item){
      let value=item.item;
      return (<OHCheckBoxItem
                    ref={"checkbox"+item.index}
                    key={value.id}
                    text={value.text}
                    checked={item.index==this.state.selectedIndex}
                    value={value.value}
                    id={item.index}
                    onCheckedChange={this.onChangeChecked}/>);

    },

    onPressNext: function(){
        if(this.state.selectedIndex>=0){
            NetInfo.isConnected.fetch().then(isConnected => {
                if(isConnected){
                    this.sendMsgToBackendRefer();
                }else{
                    this.ohView.showAlertBarMessage(OHConfig.networkError);
                }
            });
        }else{
            this.ohView.showAlertBarMessage('Chọn chuyên khoa để chuyển');
        }
    },

    sendMsgToBackendRefer: async function() {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + "/appointments/doctors/" + result + "/updateStatus";
        //     var _body = {
        //          "status" : 6,
        //          "appointment" : this.appointmentId,
        //          "speciality" : this.state.selectedValue
        //     };
        //     OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedRefer);
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + "/appointments/doctors/" + result + "/updateStatus";
                var _body = {
                     "status" : 6,
                     "appointment" : this.appointmentId,
                     "speciality" : this.state.selectedValue
                };
                OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedRefer);
          } catch(e) {
            // error reading value
          }
    },

    onDataReceivedRefer: function(responseData) {
        console.log("OHAppointmentRefer - onDataReceivedRefer: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            tracker.trackEvent('Đăng ký khám tại nhà', 'Bác sĩ đã chuyển qua chuyên khoa hoặc bác sĩ khác');
            //------------------------------------------------------------------------------------------------------------

            var msg = "Bạn đã chuyển lịch khám của bệnh nhân đến chuyên khoa khác thành công!";
            this.ohView.showAlertView("Thành công", msg, ["ĐỒNG Ý"], (indexSelected) => {
                if (indexSelected == 0) {
                    this.props.navigator.popToTop();
                }
            },
            false,
            null,
            true
          );
        } else {
            var msg = (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "";
            this.ohView.showAlert("Thất bại", msg, ["Đóng"], (indexSelected) => {

            });
        }
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
              <View style={{flex:1, flexDirection:'column', backgroundColor:'white'}}>
                <FlatList
                  data={this.state.listSpec}
                  renderItem={this.renderItem}
                  extraData={this.state.selectedIndex}
                />
                <Button block
                    style={{
                        marginHorizontal:OHConfig.marginHorizontalApp,
                        borderRadius:5,
                        marginTop: 20,
                        marginBottom: 20,
                        backgroundColor: OHConfig.OHColor
                    }}
                    onPress={() => this.onPressNext()}>
                <Text style={{color:OHConfig.textColorButton }}>{'CHUYỂN'}</Text>
            </Button>
              </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
});

module.exports = OHAppointmentRefer;
AppRegistry.registerComponent('OHAppointmentRefer', () => OHAppointmentRefer);
