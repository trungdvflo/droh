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
    Keyboard
} from 'react-native';
import {Button, Item, Label, Input, Form, Text} from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import TimerMixin from  'react-timer-mixin';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHFloatingLabel = require('../../component/OHFloatingLabel');
var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHAuthUtils = require('./OHAuthUtils');
var OHView = require('../../component/OHView');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAuthRoot = createReactClass({
    mixins: [TimerMixin],
    idUser: "",
    getInitialState: function() {
        return {
            showError: false,
            descError: "",
            textOTP: "",
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Nhập OTP');
        //--------------------------------------------------------------------------
    },

    componentWillUnmount: function(){

    },

    onChangeTextOTP: function(text) {
        this.checkOTP(text);
    },

    checkOTP: function(text) {
        this.setState({
            textOTP: text,
        }, () => {
            if(text && text.length == 5){
                this.onPressOTP();
            }
        });
    },

    validateOTP: function(text) {
        let textOtp = text;
        if(!textOtp || textOtp.length == 0) {
            this.setState({
                showError: true,
                descError: "Vui lòng nhập mã OTP"
            })
            return false;
        } else {
            var result = OHModel.dectectOTP(textOtp);
            if(!result) {
                this.setState({
                    showError: true,
                    descError: "Mã OTP không đúng"
                })
            }
            return result;
        }
    },

    onPressOTP: function() {
        try{
            Keyboard.dismiss();
            if(this.validateOTP(this.state.textOTP)) {
                this.setState({
                    showError: false,
                    descError: ""
                });
                this.sendMsgToBackend(this.state.textOTP);
            }
        } catch (ex){
            OHModel.ShowFullLog("OHAuthSignOtp.js-OHAuthRoot-onPressOTP-ex: "+ JSON.stringify(ex),true);
        }
    },

    onPressResendOTP: function() {
        if(this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
            this.sendMsgToBackendResendOTPResetPass();
        } else {
            this.sendMsgToBackendResendOTP();
        }
    },

    sendMsgToBackendResendOTP: function() {
        var url = OHConfig.ohDomain + '/verify';
        var _body = {
            "phone" : this.props.parameters.phone
        };
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTP);
        TimerMixin.setTimeout(
            () => {
                if(this.ohView){
                    this.ohView.hideProgressBar();
                }
            },
            500
        );
    },

    sendMsgToBackendResendOTPResetPass: function() {
        var url = OHConfig.ohDomain + '/verify/reset-password';
        var _body = {
            "data": {
                "user": {
                    "phone": this.props.parameters.phone,
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTP);
    },

    onDataReceivedResendOTP: function(responseData) {
        if(this.ohView){
            this.ohView.hideProgressBar();
        }
    },

    sendMsgToBackend: function(text) {
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomain + '/verify/check';
        if(this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
            url = OHConfig.ohDomain + '/verify/check?type=reset';
        }
        var _body = {
            "verify_code" : {
                "phone" : this.props.parameters.phone,
                "pin_code" : text
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived);
        TimerMixin.setTimeout(
            () => {
                if(this.ohView){
                    this.ohView.hideProgressBar();
                }
            },
            500
        );
    },

    onDataReceived: function(responseData) {
        if (responseData.result == "true") {
            this.onPushNav(responseData.one_health_msg ? responseData.one_health_msg.id : 0);
        }
        else {
            this.setState({
                showError: true,
                descError: "Mã OTP không đúng"
            })
            console.log('[React] errorCode: '+ responseData.error.code);
            console.log('[React] errorDesc: '+ responseData.error.description);
        }
    },

    onPushNav: function(id) {
        if (this.props.navigator) {
            this.props.navigator.push({
                title: "",
                name: 'OHAuthNewPass',
                component: require('./OHAuthNewPass'),
                passProps:{
                    parameters:{
                        phone: this.props.parameters.phone,
                        idUser: id,
                        type: this.props.parameters.type,
                    }
                },
            });
        } else {
            this.showAlertError("Navigator is null");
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

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always'>
                        <View style={styles.containerSub}>
                            <Image style={{height: 150, width: 150, marginTop: 10, marginBottom: 10, resizeMode: 'stretch'}} source={require('../../image/logo/logo.png')}/>
                            <View>
                                <Label style={{marginTop: 20, marginHorizontal: OHConfig.marginHorizontalApp, color: 'white',fontSize:17}}>{'Vui lòng nhập mã xác thực được gửi về số điện thoại ' + this.props.parameters.phone}</Label>
                                <Form>
                                    <Item style={{width: widthScreen - OHConfig.marginHorizontalApp*2, marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} isFocused={(this.state.textOTP && this.state.textOTP.length > 0)} floatingLabel>
                                        <Label style={{color: 'white', fontSize: 16}}>{'Mã OTP'}</Label>
                                        <Input style={{color: 'white', fontSize: 14}} value = {this.state.textOTP} keyboardType = {'phone-pad'} maxLength={13} onChangeText={(t) => this.onChangeTextOTP(t)}/>
                                    </Item>
                                </Form>
                                {
                                    (this.state.showError) ? <Label style={{color: OHConfig.errorColor, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, fontSize: 18}}>{this.state.descError}</Label> : null
                                }
                                <TouchableOpacity style={{justifyContent: 'center', alignItems: 'center', margin: 20,}} onPress={() => this.onPressResendOTP()}>
                                    <Text style={{color: "white", justifyContent: 'center', alignItems: 'center', fontSize: 14, textDecorationLine: 'underline'}} >{"Gửi lại mã xác thực"}</Text>
                                </TouchableOpacity>
                                <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10, backgroundColor: 'white'}} onPress={() => this.onPressOTP()}>
                                    <Text style={{color: OHConfig.OHColor}}>{'TIẾP TỤC'}</Text>
                                </Button>
                            </View>
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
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

module.exports = OHAuthRoot;
AppRegistry.registerComponent('OHAuthRoot', () => OHAuthRoot);
