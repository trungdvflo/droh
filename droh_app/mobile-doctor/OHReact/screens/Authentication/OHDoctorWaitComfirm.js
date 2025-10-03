/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/10/17
 * Time: 4:07 PM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    Image,
    ScrollView,
    Text,
    Platform,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {  Label} from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHDoctorWaitComfirm = createReactClass({
    UserID:0,

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {};
    },

    componentWillMount: async function () {
        tracker.trackScreenView('Đăng ký tài khoản - Chờ hệ thống xác nhận');
        //--------------------------------------------------------------------------

        this.overwriteNavBar();
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.UserID = result;
        //     this.checkStatus();
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.UserID = result;
                this.checkStatus();
        } catch(e) {
            // error reading value
        }
        var Me = this;
        OHModel.removeListenerBroadCast([
            {
                "broadCastName" : "updateActiveUser",
                "onReceivedBroadCast": this.updateActiveUser
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName" : "updateActiveUser",
                "onReceivedBroadCast": this.updateActiveUser
            }
        ]);
    },

    updateActiveUser: function(result){
        OHModel.ShowFullLog("OHDoctorWaitComfirm.js-OHDoctorWaitComfirm-onReceivedBroadCast-: "+ result);
        this.checkStatus();
    },

    overwriteNavBar: function(){
        let {navigator, parameters} = this.props;
        if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
            var route = navigator.navigationContext.currentRoute;
            // route.overrideRightElement = this.renderRightElement();
            // iOS need replace current route
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            if(Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName" : "updateActiveUser",
                "onReceivedBroadCast": this.updateActiveUser
            }
        ]);
    },

    checkStatus(){
        try{
            OHModel.sendMsgToBackend(OHConfig.ohDomain+'/users/'+this.UserID,null,"GET",this.onReceiveResponse);
        } catch (ex){
            OHModel.ShowFullLog("OHDoctorWaitComfirm.js-OHDoctorWaitComfirm-checkStatus-ex: "+ JSON.stringify(ex),true);
        }
    },

    onReceiveResponse(response){
        try{
            OHModel.ShowFullLog("OHDoctorWaitComfirm.js-OHDoctorWaitComfirm-onReceiveResponse: "+typeof response.one_health_msg);
            let one_health_msg = (response.one_health_msg && response.one_health_msg.length>0)? response.one_health_msg[0]:response.one_health_msg;
            OHModel.ShowFullLog("OHDoctorWaitComfirm.js-OHDoctorWaitComfirm-onReceiveResponse-one_health_msg: "+JSON.stringify(one_health_msg));
            if(one_health_msg && one_health_msg.status != 1){
                this.onPushNavPassword(one_health_msg.username);
            }
        } catch (ex){
            OHModel.ShowFullLog("OHDoctorWaitComfirm.js-OHDoctorWaitComfirm-onReceiveResponse-ex: "+ JSON.stringify(ex),true);
        }
    },

    onPushNavPassword: function(phoneNumber) {
        AsyncStorage.setItem("USERNAME", phoneNumber);
        OHReactToNative.replaceActivity("OHAuthPassword",JSON.stringify({phone:phoneNumber}));
        // OHModel.setPreferencesWithKey("USERNAME",phoneNumber,(result)=>{
        //     OHReactToNative.replaceActivity("OHAuthPassword",JSON.stringify({phone:phoneNumber}));
        // })
    },

    onPressNewAccount(){
        OHModel.logOut();
        OHReactToNative.replaceActivity("OHAuthRoot", "{}");
    },

    render() {

        return (
            <View style={styles.container}>
                <View style={{justifyContent: 'center', alignItems: 'center'}}>
                    <Image
                        style={{
                            height: 130, width: 150, marginTop: 10, marginBottom: 10, resizeMode: 'stretch'
                        }}
                        source={require('../../image/logo/logo.png')}/>
                </View>
                <Label style={{flex:1, marginHorizontal:OHConfig.marginHorizontalApp, marginTop: 40, color:'white', textAlign: 'center'}}>
                    {'Hệ thống đã nhận được thông tin đăng ký của bạn. Nhân viên sẽ liên hệ đến bạn trong vòng 24h.'}
                </Label>
                <TouchableOpacity style={{justifyContent: 'center', alignItems: 'center', margin: 20,}} onPress={this.onPressNewAccount}>
                    <Text style={{color: "white", justifyContent: 'center', alignItems: 'center', fontSize: 14, textDecorationLine: 'underline'}} >{"Đăng nhập tài khoản khác"}</Text>
                </TouchableOpacity>
            </View>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.OHColor,
        flexDirection:'column',
        justifyContent: 'space-between',
    },
});

var OHNarBar = createReactClass({

    render: function() {
        let {parameters,navigator,REACT_DEFAULT}=this.props;

        if(!navigator){
            if(REACT_DEFAULT)
                parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: '',
                name: 'OHDoctorWaitComfirm',
                component: OHDoctorWaitComfirm,
                leftButtonIcon:require('../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps:{
                    parameters:parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor}/>
            );
        }else if(navigator){
            return <OHDoctorWaitComfirm navigator={navigator} parameters={parameters}/>;
        }else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
