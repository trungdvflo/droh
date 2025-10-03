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
    TextInput,
    ListView,
    Animated
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');

var TimerMixin = require('react-timer-mixin');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import * as io from 'socket.io-client';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHIncomingCall = createReactClass({

    onClosed: false,

    getInitialState: function () {
        return {

        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Cuộc gọi Video call - Có cuộc gọi đến');
        //--------------------------------------------------------------------------

        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateNotiCancel",
                "onReceivedBroadCast": this.updateNotiCancel
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateNotiCancel",
                "onReceivedBroadCast": this.updateNotiCancel
            }
        ]);
        this.onClosed = false;

        // Stop Video
        OHReactToNative.broadcastData("StopVideo", "{}");
        //Hide view Photo
        OHReactToNative.broadcastData("ClosePicker", "{}");

    },

    updateNotiCancel: function (result) {
        this.onEndCall();
    },

    componentDidMount: function () {
        this.startVibrate();
        this.startRing();

    },

    componentWillUnmount: function () {
        this.onClosed = true;
    },

    startRing() {
        OHReactToNative.startRing();
    },

    startVibrate() {
        OHReactToNative.startVibrate();
    },

    onEndCall() {
        if (!this.onClosed) {
            try {
                const socket = io.connect(OHConfig.ohDomainVideoCall, { transports: ['websocket'] });
                var dataReact = JSON.parse(this.props.REACT_DEFAULT);
                var extra = JSON.parse(dataReact.extra);
                var data = {
                    toSocket: extra.from_socket,
                };
                socket.emit('decline-from-client', data, function (isSuccess, socketsInRoom) {

                });
                OHReactToNative.stopVibrate();
                OHReactToNative.stopRing();
                OHContext.finishActivity("OHIncomingCall", {});
            } catch (e) {

            }
        }
    },

    onStartCall() {
        OHReactToNative.checkRecordPermission((resultRecord) => {
            if (resultRecord) {
                OHReactToNative.checkCameraPermission((resultCamera) => {
                    if (resultCamera) {
                        setTimeout(() => {
                            OHReactToNative.stopVibrate();
                            OHReactToNative.stopRing();
                            //var REACT_DEFAULT = (Platform.OS === 'android') ? JSON.parse(this.props.REACT_DEFAULT) : JSON.stringify(JSON.parse(this.props.REACT_DEFAULT));
                            var REACT_DEFAULT = JSON.parse(this.props.REACT_DEFAULT);
                            OHContext.replaceActivity("OHIncomingCall", "OHVideoCall", REACT_DEFAULT);
                        }, 200);
                    } else {
                        if (this.ohView) {
                            this.ohView.showAlert(
                                "Thông báo",
                                "Bạn chưa mở quyền truy cập camera. Hãy vào cài đặt để bật tính năng này.",
                                ["CÀI ĐẶT", "HUỶ"],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) {
                                        OHReactToNative.gotoSettingPermission();
                                        this.onEndCall();
                                    }
                                    else {
                                        this.onEndCall();
                                    }
                                }
                            );
                        }
                    }
                });
            } else {
                if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Bạn chưa mở quyền truy cập microphone. Hãy vào cài đặt để bật tính năng này.",
                        ["CÀI ĐẶT", "HUỶ"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                OHReactToNative.gotoSettingPermission();
                                this.onEndCall();
                            }
                            else {
                                this.onEndCall();
                            }
                        }
                    );
                }
            }
        });
    },

    renderEndCall() {
        return (
            <TouchableOpacity onPress={() => this.onEndCall()}>
                <View style={{ width: 60, height: 60, marginHorizontal: 10, borderRadius: 30, borderWidth: 1, borderColor: '#FFF', backgroundColor: 'red', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={require('../../image/videocall/ic_end_call_white.png')} />
                </View>
            </TouchableOpacity>
        );
    },

    renderStartCall() {
        return (
            <TouchableOpacity onPress={() => this.onStartCall()}>
                <View style={{ width: 60, height: 60, marginHorizontal: 10, borderRadius: 30, borderWidth: 1, borderColor: '#FFF', backgroundColor: '#00ff00', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={require('../../image/videocall/ic_video_call_white.png')} />
                </View>
            </TouchableOpacity>
        );
    },

    renderIncomingCall() {

        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        var extra = JSON.parse(dataReact.extra);
        var avatar = (extra && extra.from_user && extra.from_user.avatar && extra.from_user.avatar.url) ? extra.from_user.avatar.url : "";

        return (
            <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Image style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 1, borderColor: 'white', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(avatar) ? { uri: avatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                <Text style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', marginTop: 20, backgroundColor: 'transparent' }} >
                    {'Đang gọi...'}
                </Text>
            </View>
        );
    },

    renderButton() {
        return (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40, marginHorizontal: 50 }}>
                {this.renderEndCall()}
                {this.renderStartCall()}
            </View>
        );

    },

    onBackButton() {
        OHContext.finishActivity("OHVideoCall", {});
    },

    renderBackButton() {
        return (
            <View style={{ height: (Platform.OS === 'android') ? 56 : 76, width: 45, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => this.onBackButton()}>
                    <Image style={{ width: 30, height: 30, resizeMode: 'stretch' }} source={require('../../image/navigation/ic_back.png')} />
                </TouchableOpacity>
            </View>
        );
    },

    renderNameTime() {

        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        var extra = JSON.parse(dataReact.extra);
        var name = "";
        if (dataReact.type === "2" || dataReact.type === 2) {
            name = (extra && extra.from_user) ? OHModel.getFullName(extra.from_user) : extra.from;
        } else if (dataReact.type == 3) {
            name = extra.name;
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginTop: (Platform.OS === 'android') ? 15 : 30 }}>
                <Text style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white' }} >
                    {name}
                </Text>
            </View>
        );
    },

    renderNavigation() {
        return (
            <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (Platform.OS === 'android') ? 56 : 76, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', backgroundColor: 'transparent' }}>
                <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (Platform.OS === 'android') ? 56 : 76, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', backgroundColor: '#000000', opacity: 0.3 }} />
                {this.renderNameTime()}
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={styles.container}>
                    {this.renderNavigation()}
                    {this.renderIncomingCall()}
                    {this.renderButton()}
                </View>
            </OHView>
        );
    }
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

module.exports = OHIncomingCall;
AppRegistry.registerComponent('OHIncomingCall', () => OHIncomingCall);
