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
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
var TimerMixin = require('react-timer-mixin');

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHAuthUtils = require('./OHAuthUtils');
var OHView = require('../../component/OHView');

var cryptojsmd5 = require('crypto-js/md5');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHAuthRoot = createReactClass({

    mixins: [TimerMixin],
    idUser: "",

    getInitialState: function() {
        return {
            newPass: "",
            confirmNewPass: "",
            showError: false,
            descError: ""
        };
    },

    componentWillMount: function(){
        this.idUser = this.props.parameters.idUser;
    },

    setTokenDeviceId: function(_idUser) {
        console.log("[React] setDeviceId: ");
        OHReactToNative.getTokenNotification((token) => {
            OHReactToNative.getDeivceId((deviceId) => {
                console.log("[React] deviceId: " + deviceId);
                console.log("[React] getTokenNotification: " + token);
                var _token = (Platform.OS === 'android') ? token : (token) ? token[0] : 0;
                var url = OHConfig.ohDomain + '/firebase-token/create-device-id';
                var _body = {
                    "firebase_token": {
                        "user": {
                            "id": _idUser
                        },
                        "os": Platform.OS,
                        "token": _token,
                        "device_id" : deviceId
                    }
                };
                console.log("[React] firebase_token: "+ JSON.stringify(_body));
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedTokenDeviceId)
            });
        });
    },

    onDataReceivedTokenDeviceId: function(responseData) {
        console.log("[React] Received result update token firebase: "+ JSON.stringify(responseData));
    },

    onChangeTextNewPass: function(text) {
        this.setState({
            newPass: text,
            showError: false,
        })
    },

    onChangeTextConfirmNewPass: function(text) {
        this.setState({
            confirmNewPass: text,
            showError: false,
        })
    },

    validateOTP: function() {
        if(this.state.newPass.length < 6) {
            this.setState({
                showError: true,
                descError: "Mật khẩu phải ít nhất 6 kí tự"
            })
            return false;
        } else if(this.state.newPass != this.state.confirmNewPass) {
            this.setState({
                showError: true,
                descError: "Mật khẩu không trùng khớp"
            })
            return false;
        } else {
            return true;
        }
    },

    onPressNewPass: function() {
        if(this.validateOTP()) {
            if(this.ohView){
                this.ohView.showProgressBar();
            }
            if(this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
                this.sendMsgToBackendResetPass();
            } else {
                this.sendMsgToBackend();
            }
        }
    },

    sendMsgToBackend: function() {
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        var passMD5 = cryptojsmd5(this.state.newPass).toString();
        var url = OHConfig.ohDomain + '/users/doctor';
        var _body = {
            pin:{
                id: this.idUser
            },
            user:{
                password: passMD5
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

    sendMsgToBackendResetPass: function() {
        var passMD5 = cryptojsmd5(this.state.newPass).toString();
        var url = OHConfig.ohDomain + '/users/doctor/reset-password';
        var _body = {
            "id": this.idUser,
            "phone": this.props.parameters.phone,
            "password" : passMD5
        };
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceived);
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

            var status = null;
            if(this.props.parameters.type == "reset_pass") {
                status = "LOGGED";
            } else {
                status = OHConfig.isOHDoctor == false ? "LOGGED" : null;
            }

            OHAuthUtils.setAuthResult(responseData, status, (id,result)=>{
                if(this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
                    this.onReplaceActivity(id, true);
                } else {
                    this.onReplaceActivity(id, false);
                }
            });
            this.setTokenDeviceId(responseData.one_health_msg._id);
            AsyncStorage.setItem("ID", responseData.one_health_msg._id);
            AsyncStorage.setItem("USERNAME", this.props.parameters.phone);
            AsyncStorage.setItem("OH_TOKEN", responseData.one_health_msg.token);
            if(this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
                OHModel.setDatabaseUserInfoObject(responseData.one_health_msg,(result)=>{

                })
            };
        }
        else {
            this.setState({
                showError: true,
                descError: "Đã có lỗi trong quá trình xử lý"
            })
            console.log('[React] errorCode: '+ responseData.error.code);
            console.log('[React] errorDesc: '+ responseData.error.description);
        }
    },

    onReplaceActivity: function(id, resetPass) {
        if(resetPass) {
            OHReactToNative.replaceActivity("OHMainRoot", JSON.stringify({idUser:id}));
        } else {
            OHReactToNative.replaceActivity(OHConfig.isOHDoctor == true ? "OHRegisterDoctorStepOne" : "OHMainRoot", JSON.stringify({idUser:id}));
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
                                <Form>
                                    <Item style={{width: widthScreen - 40, marginTop: 20, marginHorizontal: 20}} floatingLabel>
                                        <Label style={{color: 'white'}}>{'Mật khẩu mới'}</Label>
                                        <Input style={{color: 'white'}} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextNewPass(t)}/>
                                    </Item>
                                    <Item style={{width: widthScreen - 40, marginTop: 20, marginHorizontal: 20}} floatingLabel>
                                        <Label style={{color: 'white'}}>{'Xác nhận mậu khẩu mới'}</Label>
                                        <Input style={{color: 'white'}} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextConfirmNewPass(t)}/>
                                    </Item>
                                </Form>
                                {
                                    (this.state.showError) ? <Text style={{color: OHConfig.errorColor, marginHorizontal: 20, marginTop: 5, fontSize: 11}}>{this.state.descError}</Text> : null
                                }
                                <Button block style={{marginHorizontal: 20, marginTop: 20, backgroundColor: 'white'}} onPress={() => this.onPressNewPass()}>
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
