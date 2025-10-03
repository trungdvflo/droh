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
    Dimensions
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

// import PINCode from 'react-native-pincode';

var OHLockScreenPinCode = createReactClass({

    mixins: [TimerMixin],

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getInitialState: function () {
        return {
            pinCodeStatus: "initial"
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {

    },

    handleResultEnterPin: function (pass) {
        // if(pass == "1234") {
        //     var configLockscreen = {
        //         type: 'pincode',
        //         password: pass,
        //         finger: false
        //     }
        //     AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
        // } else {
        //     console.log("OHLockScreenPinCode pass:" + pass);
        //     this.setState({
        //         pinCodeStatus: "failure"
        //     });
        //     setTimeout(() => {
        //         this.setState({
        //             pinCodeStatus: "initial"
        //         });
        //     }, 500);
        // }






    },

    async storePin(pass) {
        console.log("OHLockScreenPinCode pass:" + pass);
        let result = await AsyncStorage.getItem('CONFIG_LOCKSCREEN');
        if (result != null && result != "") {
            var configLockscreenResult = JSON.parse(result);
            var configLockscreen = {
                type: 'pincode',
                password: pass,
                finger: configLockscreenResult.finger
            }
            AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
        } else {
            var configLockscreen = {
                type: 'pincode',
                password: pass,
                finger: false
            }
            AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
        }
        setTimeout(() => {
            this.props.parameters.onLockScreenTurnOn();
            this.props.navigator.pop();
        }, 500);
    },

    renderBody: function () {
        // return (
        //     <View style={{flex: 1, backgroundColor: OHConfig.OHColor}}>
        //         <PINCode
        //             ref='pinCode'
        //             status={'choose'}
        //             titleEnter={'Nhập mật khẩu để mở khoá'}
        //             titleAttemptFailed={'Bạn nhập sai mật khẩu'}
        //             subtitleError={'Vui lòng thử lại'}
        //             titleConfirmFailed={'Mật khẩu không trùng nhau'}
        //             titleChoose={'Nhập mã PIN của bạn'}
        //             titleConfirm={'Xác nhận mã PIN của bạn'}
        //             subtitleChoose={'Hãy nhớ mã PIN này để mở khoá ứng dụng'}
        //             colorPassword={'white'}
        //             numbersButtonOverlayColor={'white'}
        //             storePin={this.storePin}
        //             pinStatus={this.state.pinCodeStatus}
        //             handleResultEnterPin={this.handleResultEnterPin}/>
        //     </View>
        // )
        return (
            <View style={{ flex: 1, backgroundColor: OHConfig.OHColor }}>

            </View>
        )
    },

    // renderBody: function() {
    //     return (
    //         <View style={{flex: 1, backgroundColor: "white"}}>
    //             <PINCode ref='pinCode' status={'choose'} storePin={this.storePin} pinStatus={this.state.pinCodeStatus} handleResultEnterPin={this.handleResultEnterPin}/>
    //         </View>
    //     )
    // },

    render() {
        return (
            <View ref={ref => { this.ohView = ref; }} style={{ flex: 1, backgroundColor: OHConfig.backgroundColor }}>

            </View>
        );
    },

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "black",
    }
});

module.exports = OHLockScreenPinCode;
AppRegistry.registerComponent('OHLockScreenPinCode', () => OHLockScreenPinCode);
