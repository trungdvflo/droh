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
  TextInput,
  Image,
  Dimensions,
  ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import TimerMixin from  'react-timer-mixin';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var SQLite = require('react-native-sqlite-storage');

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHAuthUtils = require('./OHAuthUtils');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAuthSignPhone = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function() {
      return {
          phone: "",
          showError: false,
          descError: ""
      };
    },

    componentWillMount: function(){
        tracker.trackScreenView('Nhập số điện thoại');
        //--------------------------------------------------------------------------

        this.overwriteNavBar();
    },

    componentDidMount: function() {
        this.setTimeout(() => {
            try {
                var dataReact = JSON.parse(this.props.parameters);
                if(dataReact && dataReact.code) {
                    let message = "Vì lí do bảo mật, bạn vui lòng đăng nhập lại!";
                    if(dataReact.code === "007"){           // Token invalid or expire
                        message = "Vì lí do bảo mật, bạn vui lòng đăng nhập lại!";
                    } else if(dataReact.code === "039"){    // Account is locked
                        message = "Tài khoản của bạn đã bị khoá!";
                    } else if(dataReact.code === "DV002"){  // Device ID invalid
                        message = "Tài khoản của bạn đã được đăng nhập trên thiết bị khác. Nếu không phải là bạn thì hãy đổi mật khẩu hoặc liên hệ với chúng tôi để được trợ giúp.";
                    }
                    this.ohView.showAlert(
                        "Đăng xuất",
                        message,
                        ["ĐỒNG Ý"],
                        (selectedIndex)=>{
                            if (selectedIndex == 0) {
                            }
                        }
                    );
                }
            } catch (ex) {

            }
        }, 500);
        if (Platform.OS === "ios") {
            OHReactToNative.updateBadge("0");
        }
    },

    overwriteNavBar: function(){
        let {navigator, parameters} = this.props;
        if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
          var route = navigator.navigationContext.currentRoute;
          route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
          route.leftButtonIcon = null;
          if(Platform.OS == "ios")
              navigator.replace(route);
        }
    },

    validatePhone: function() {
        var result = OHModel.dectectPhoneNumber(this.state.phone);
            if(!result) {
                this.setState({
                  showError: true,
                  descError: "Số điện thoại không đúng"
                })
            }
        return result;
    },

    onPressPhone: function() {
        if(this.validatePhone()) {
          this.sendMsgToBackend();
        }
    },

    sendMsgToBackend: function() {
        if(this.ohView){
            this.ohView.showProgressBar();
        }

        var url = OHConfig.ohDomain + '/verify/doctor';

        var _body = {
          "phone" : this.state.phone
        };

        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived)
    },

    onDataReceived: function(responseData) {
        if(this.ohView){
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true") {
            this.onPushNavOTP();
        }
        else {
            if(responseData.error.code == "U004") {
                this.onPushNavPassword();
            } else if (responseData.error.code == "U022") {
                try{
                    OHAuthUtils.setAuthResult(responseData,"WAITING",(id, result)=>{
                        this.idUser = id;
                        if(result == true){
                            this.onPushNavWaiting();
                        }else {
                        }
                    });
                } catch (ex){
                    OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-onDataReceived-ex: "+ JSON.stringify(ex),true);
                }
            } else if (responseData.error.code == "U009") {
                this.setTimeout(
                    () => {
                        this.onShowErrorApp();
                    },
                    500
                );
            } else {
              this.setState({
                  showError: true,
                  descError: responseData.error.description
              })
              console.log('[React] errorCode: '+ responseData.error.code);
              console.log('[React] errorDesc: '+ responseData.error.description);
            }
        }
    },

    onShowErrorApp: function() {
        this.ohView.showAlert(
            "Thông báo",
            "Tài khoản của bạn không thể đăng nhập trên ứng dụng của bác sĩ.",
            ["ĐỒNG Ý"],
            (selectedIndex)=>{
                if (selectedIndex == 0) {
                }
            }
        );
    },

    onPushNavPassword: function() {
        try{
            AsyncStorage.setItem("USERNAME", this.state.phone);
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "",
                    name: 'OHAuthPassword',
                    component: require('./OHAuthPassword'),
                    passProps:{
                        parameters:{
                            phone: this.state.phone,
                        }
                    },
                });
            } else {
                this.showAlertError("Navigator is null");
            }
        } catch (ex){
            OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-onPushNavPassword-ex: "+ JSON.stringify(ex),true);
        }
    },

    onPushNavWaiting: function() {
        try{
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "",
                    name: 'OHDoctorWaitComfirm',
                    component: require('./OHDoctorWaitComfirm'),
                    passProps:{
                        parameters:{
                            phone: this.state.phone,
                        }
                    },
                });
            }else {
                this.showAlertError("Navigator is null");
            }
        } catch (ex){
            OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-onPushNavWaiting-ex: "+ JSON.stringify(ex),true);
        }
    },

    onPushNavOTP: function() {
        try{
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "",
                    name: 'OHAuthSignOtp',
                    component: require('./OHAuthSignOtp'),
                    passProps:{
                        parameters:{
                            phone: this.state.phone,
                            type: "sign_phone"
                        }
                    },
                });
            }else {
                this.showAlertError("Navigator is null");
            }
        } catch (ex){
            OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-onPushNavOTP-ex: "+ JSON.stringify(ex),true);
        }
    },

    showAlertError(msg){
        if(this.ohView) {
            this.ohView.showAlert("",msg,["ĐỒNG Ý"],(indexSelected)=>{
                OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-showAlertError-indexSelected: "+ indexSelected);
            })
        }else {

        }
    },

    onChangeTextPhone: function(text) {
        this.setState({
            phone: text,
            showError: false,
        })
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                    <View style={styles.containerSub}>
                        <Image style={{height: 150, width: 150, marginTop: 10, marginBottom: 10, resizeMode: 'stretch'}} source={require('../../image/logo/logo.png')}/>
                        <View>
                            <Form>
                                <Item style={{width: widthScreen - OHConfig.marginHorizontalApp*2, marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} floatingLabel>
                                    <Label style={{color: 'white'}}>{'Số điện thoại'}</Label>
                                    <Input style={{color: 'white'}} keyboardType = {'phone-pad'} maxLength={13} onChangeText={(t) => this.onChangeTextPhone(t)}/>
                                </Item>
                            </Form>
                            {
                                (this.state.showError) ? <Text style={{color: OHConfig.errorColor, marginHorizontal: 20, marginTop: 5, fontSize: 18}}>{this.state.descError}</Text> : null
                            }
                            <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, backgroundColor: 'white'}} onPress={() => this.onPressPhone()}>
                                <Text style={{color: OHConfig.OHColor}}>{'TIẾP TỤC'}</Text>
                            </Button>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.OHColor,
  },
  containerSub: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: OHConfig.OHColor,
  },
});

module.exports = OHAuthSignPhone;
AppRegistry.registerComponent('OHAuthSignPhone', () => OHAuthSignPhone);
