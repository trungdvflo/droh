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
    TextInput,
    Image,
    Dimensions,
    ScrollView,
    Platform
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
var TimerMixin = require('react-timer-mixin');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');
var OHAuthUtils = require('./OHAuthUtils');

var cryptojsmd5 = require('crypto-js/md5');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAuthPassword = createReactClass({

    mixins: [TimerMixin],

    token: "",
    idUser: "",

    getInitialState: function() {
        return {
            pass: "",
            showError: false,
            descError: "",
            numberPhone:0,
        };
    },

    componentWillMount: async function () {
        tracker.trackScreenView('Nhập mật khẩu');
        //--------------------------------------------------------------------------

        // AsyncStorage.getItem("USERNAME").then((result) => {
        //     this.setState({
        //         numberPhone:result
        //     });
        // }).done();
        try {
            const result = await AsyncStorage.getItem('USERNAME')
                this.setState({
                    numberPhone:result
                });
          } catch(e) {
            // error reading value
          }
    },

    componentDidMount: function() {

    },

    setTokenDeviceId: function() {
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
                            "id": this.idUser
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

    onChangeTextPass: function(text) {
        this.setState({
            pass: text,
            showError: false,
        })
    },

    validatePass: function() {
        if(this.state.pass.length == 0) {
            this.setState({
                showError: true,
                descError: "Vui lòng nhập mật khẩu"
            })
        } else if(this.state.pass.length < 6) {
            this.setState({
                showError: true,
                descError: "Mật khẩu phải ít nhất 6 kí tự"
            })
            return false;
        } else {
            return true;
        }
    },

    onPressPass: function() {
        if(this.validatePass()) {
            this.sendMsgToBackend();
        }
    },

    sendMsgToBackend: function() {
        var passMD5 = cryptojsmd5(this.state.pass).toString();
        var url = OHConfig.ohDomain + '/users/login/doctor';
        var _body = {
            "username" : this.state.numberPhone,
            "password" : passMD5
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived);
        // TimerMixin.setTimeout(
        //     () => {
        //         if(this.ohView){
        //             this.ohView.hideProgressBar();
        //         }
        //     },
        //     500
        // );
    },

    onDataReceived: function(responseData) {
        if (responseData.result == "true") {
            OHAuthUtils.setAuthResult(responseData, responseData.one_health_msg.status == -1 ? null : "LOGGED",(id,result)=>{
                this.idUser = id;
                this.setTokenDeviceId();
                AsyncStorage.setItem("ID", ((this.idUser) ? this.idUser : ""));
                AsyncStorage.setItem("USERNAME", ((this.props.parameters.phone) ? this.props.parameters.phone : ""));
                AsyncStorage.setItem("OH_TOKEN", responseData.one_health_msg.token);
                if (responseData.one_health_msg.status == -1 ) {
                    OHReactToNative.replaceActivity("OHRegisterDoctorStepOne", JSON.stringify({"idUser":id}));
                } else if (responseData.one_health_msg.status == 1 ) {
                    try{
                        OHAuthUtils.setAuthResult(responseData,"WAITING",(id, result)=>{
                            this.idUser = id;
                            OHReactToNative.replaceActivity("OHDoctorWaitComfirm", JSON.stringify({"idUser":id}));

                        });
                    } catch (ex){
                        OHModel.ShowFullLog("OHAuthPassword.js-OHAuthPassword--ex: "+ JSON.stringify(ex),true);
                    }
                } else {
                    let one_health_msg=responseData.one_health_msg;
                    OHModel.setDatabaseUserInfoObject(one_health_msg,(result)=>{
                        OHReactToNative.replaceActivity("OHMainRoot", "{}");
                    })
                }
            });
        }
        else {
            this.setState({
                showError: true,
                descError: responseData.error.description
            })
            console.log('[React] errorCode: '+ responseData.error.code);
            console.log('[React] errorDesc: '+ responseData.error.description);
        }
    },

    onReplaceActivity: function() {
        OHReactToNative.replaceActivity("OHMainRoot",  this.state.numberPhone);
    },

    onPressNewAccount(){
        OHModel.logOut();
        OHReactToNative.replaceActivity("OHAuthRoot", "{}");
    },

    onPressForgetPass: function() {
        this.ohView.showAlert(
            "Lấy lại mật khẩu",
            "Một mã OTP sẽ được gửi về số điện thoại mà bạn đã đăng ký.",
            ["ĐỒNG Ý", "HUỶ"],
            (selectedIndex)=>{
                if (selectedIndex == 0) {
                    this.sendMsgToBackendResetPass();
                } else if (selectedIndex == 1) {

                }
            }
        );
    },

    sendMsgToBackendResetPass: function() {
        var url = OHConfig.ohDomain + '/verify/reset-password';
        var _body = {
            "data": {
                "user": {
                    "phone": this.props.parameters.phone,
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResetPass);
    },

    onDataReceivedResetPass: function(responseData) {
        if (responseData.result == "true") {
            this.onPushNavOTP();
        }
        else {
            this.setState({
                showError: true,
                descError: responseData.error.description
            })
        }

    },

    onPushNavOTP: function() {
        this.props.navigator.push({
            title: "",
            name: 'OHAuthSignOtp',
            component: require('./OHAuthSignOtp'),
            passProps:{
                parameters:{
                    phone: this.props.parameters.phone,
                    type: "reset_pass"
                }
            },
        });
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always'>
                        <View style={styles.containerSub}>
                            <Image style={{height: 150, width: 150, marginTop: 10, marginBottom: 10, resizeMode: 'stretch'}} source={require('../../image/logo/logo.png')}/>
                            <View>
                                <Label style={{marginTop: 20, marginHorizontal: 20, color: 'white'}}>{'Tài khoản ' +  this.state.numberPhone + ' đã được khởi tạo. Vui lòng nhập mật khẩu để đăng nhập'}</Label>
                                <Form>
                                    <Item style={{width: widthScreen - 40, marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} floatingLabel>
                                        <Label style={{color: 'white'}}>{'Mật khẩu'}</Label>
                                        <Input style={{color: 'white'}} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextPass(t)}/>
                                    </Item>
                                </Form>
                                {
                                    (this.state.showError) ? <Text style={{color: OHConfig.errorColor, marginHorizontal: 20, marginTop: 5, fontSize: 11}}>{this.state.descError}</Text> : null
                                }
                                <TouchableOpacity style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: 20,}} onPress={() => this.onPressForgetPass()}>
                                    <Text style={{color: "white", textDecorationLine: 'underline'}}>{'Quên mật khẩu'}</Text>
                                </TouchableOpacity>
                                <Button block style={{marginHorizontal: 20, marginTop: 20, backgroundColor: 'white'}} onPress={() => this.onPressPass()}>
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

var OHNarBar = createReactClass({

    render: function() {
        let {parameters, navigator, REACT_DEFAULT}= this.props;

        if(!navigator){
            if(REACT_DEFAULT)
                parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
                //parameters = REACT_DEFAULT;
            var initialRoute = {
                title: '',
                name: 'OHAuthPassword',
                component: OHAuthPassword,
                leftButtonIcon:require('../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHContext.finishActivity("OHAuthPassword", {}),
                passProps:{
                    parameters:{
                        phone: parameters.phone
                    }
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor}/>
            );
        }else if(navigator){
            return <OHAuthPassword navigator={navigator} parameters={parameters}/>;
        }else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
