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
    Dimensions,
    StatusBar,
    Platform,
    AppState,
    NetInfo
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
import { ImageCache } from "react-native-img-cache";

import { Container, Header, Title, Content, Button, Footer, FooterTab, Text, Body, Left, Right, Icon, Drawer, StyleProvider } from 'native-base';

import TabBar from 'react-native-xtabbar';

var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var OHAppts = require('./Apts/OHApptsRoot');
var OHSocialNetworkRoot = require('./SocialNetwork/OHSocialNetworkRoot');
var OHAnswers = require('./Answers/OHAnswersRoot');
var OHHistory = require('./History/OHHistoryRoot');
var OHNoti = require('./Noti/OHNotiRoot');
var OHAccount = require('./Account/OHAccountRoot');
var OHChatTab = require('./OHChatTab/OHChatTabRoot');
var OHPatientRoot = require('./Patient/OHPatientRoot');

var createReactClass = require('create-react-class');

var OHMainRoot = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            badgeMess: 0,
            dataClickNotification: {},
            keyTabBar: 0,
        };
    },

    componentWillMount: function () {
        setTimeout(async () => {
            //Ping status online
            this.pingStatusOnline();
            this.sendMsgToBackendConfigs();
            this.sendMsgToBackendOnline();
            try {
                const result = await AsyncStorage.getItem('OH_TOKEN')
                if (result == null || !result || result == "") {
                    let error = {
                        code: "007",
                        description: "Token invalid or expire"
                    };
                    this.onLogout(error);
                } else {
                    OHConfig.tokenUser = result;
                }
            } catch (e) {
                // error reading value
            }
        }, 1000);
    },

    componentDidMount: function () {
        OHReactToNative.requestPermission();

        setTimeout(() => {
            this.sendMsgToBackendMessagesBadge();
            OHReactToNative.broadcastData("updateNotiPatient", "");
        }, 1000);

        var Me = this;
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateBadeMessMain",
                "onReceivedBroadCast": this.updateBadeMessMain
            },
            {
                "broadCastName": "onClickNotification",
                "onReceivedBroadCast": this.onClickNotification
            },
            {
                "broadCastName": "updateLogout",
                "onReceivedBroadCast": this.updateLogout
            },
            {
                "broadCastName": "statusOnline",
                "onReceivedBroadCast": this.statusOnline
            },
            {
                "broadCastName": "updateNoti",
                "onReceivedBroadCast": this.updateNoti
            },
            {
                "broadCastName": "reloadMain",
                "onReceivedBroadCast": this.reloadMain
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateBadeMessMain",
                "onReceivedBroadCast": this.updateBadeMessMain
            },
            {
                "broadCastName": "onClickNotification",
                "onReceivedBroadCast": this.onClickNotification
            },
            {
                "broadCastName": "updateLogout",
                "onReceivedBroadCast": this.updateLogout
            },
            {
                "broadCastName": "statusOnline",
                "onReceivedBroadCast": this.statusOnline
            },
            {
                "broadCastName": "updateNoti",
                "onReceivedBroadCast": this.updateNoti
            },
            {
                "broadCastName": "reloadMain",
                "onReceivedBroadCast": this.reloadMain
            }
        ]);
        NetInfo.addEventListener(
            'change',
            this._handleConnectionInfoChange
        );
        // NetInfo.fetch().done(
        //     (connectionInfo) => {
        //         this._handleConnectionInfoChange(connectionInfo);
        //     }
        // );
        NetInfo.fetch().then((connectionInfo) => {
            this._handleConnectionInfoChange(connectionInfo);
        });
    },

    updateBadeMessMain: function (result) {
        if (result == 'getdata' || !result) {
            this.sendMsgToBackendMessagesBadge();
        } else {
            this.setState({
                badgeMess: result,
            });
        }
    },

    onClickNotification: function (result) {
        console.log("onClickNotification:" + result);
        var resultNoti = JSON.parse(result);
        this.onClickNotification(result);
    },

    updateLogout: function (result) {
        this.updateLogout();
    },

    statusOnline: function (result) {
        this.pingStatusOnline();
    },

    updateNoti: function (result) {
        console.log("OHMainRoot-Notification : Received.");
        OHReactToNative.broadcastData("updateBalance", "{}");
        OHReactToNative.broadcastData("updateNotiPatient", result);
    },

    componentWillUnmount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateBadeMessMain",
                "onReceivedBroadCast": this.updateBadeMessMain
            },
            {
                "broadCastName": "onClickNotification",
                "onReceivedBroadCast": this.onClickNotification
            },
            {
                "broadCastName": "updateLogout",
                "onReceivedBroadCast": this.updateLogout
            },
            {
                "broadCastName": "statusOnline",
                "onReceivedBroadCast": this.statusOnline
            },
            {
                "broadCastName": "updateNoti",
                "onReceivedBroadCast": this.updateNoti
            },
            {
                "broadCastName": "reloadMain",
                "onReceivedBroadCast": this.reloadMain
            }
        ]);
        clearInterval(this.tid);
        NetInfo.removeEventListener(
            'change',
            this._handleConnectionInfoChange
        );
    },

    reloadMain: function (result) {
        let number = Math.random().toString(36).substr(2, 9);
        this.setState({
            keyTabBar: number,
        })
    },

    // ------------ get configs ---------------------------------
    sendMsgToBackendConfigs: async function () {
        try {
            const result = await AsyncStorage.getItem('ID')
            var url = OHConfig.ohDomain + '/users/' + result + '/config';
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedConfigs);
        } catch (e) {
            // error reading value
        }
    },

    onDataReceivedConfigs: function (responseData) {
        console.log("OHMainRoot - onDataReceivedConfigs");
        if (responseData.result == "true") {
            AsyncStorage.setItem("CONFIGS", JSON.stringify(responseData.one_health_msg));
            OHReactToNative.broadcastData("updateConfigs", "");
        } else {
            AsyncStorage.setItem("CONFIGS", "");
        }
    },
    // -------------------Push noti to Paitent when Online-------------------------------
    sendMsgToBackendOnline: async function () {
        try {
            const result = await AsyncStorage.getItem('ID')
            var url = OHConfig.ohDomain + '/config/version?user=' + result
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedNotiOnline);
        } catch (e) {
            // error reading value
        }
    },

    onDataReceivedNotiOnline: function (responseData) {
        console.log("OHMainRoot - onDataReceivedNotiOnline");
        if (responseData.result == "true") {
            console.log("OHMainRoot - onDataReceivedNotiOnline success")
        }
    },

    _handleConnectionInfoChange: function (connectionInfo) {
        if (connectionInfo.toUpperCase() == 'NONE') {
            if (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.", 0, 40);
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        } else {
            this.sendMsgToBackendOnline();
        }
    },

    onPingStatusOnlineLoop: async function () {
        try {
            const result = await AsyncStorage.getItem('STATUSONLINE')
            if (result != null && result == "TRUE") {
                this.sendMsgToBackendStatusOnline();
                console.log("onPingStatusOnlineLoop");
            } else {
                clearInterval(this.tid);
            }
        } catch (e) {
            // error reading value
        }
    },

    pingStatusOnline: function () {
        this.onPingStatusOnlineLoop();
        clearInterval(this.tid);
        this.tid = setInterval(this.onPingStatusOnlineLoop, 15000);
    },

    sendMsgToBackendStatusOnline: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/online/ping';
        //     var _body = {
        //         "data": {
        //             "id": result,
        //             "idel": 2,
        //         },
        //     }
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedStatusOnline)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
            var url = OHConfig.ohDomain + '/online/ping';
            var _body = {
                "data": {
                    "id": result,
                    "idel": 2,
                },
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedStatusOnline)
        } catch (e) {
            // error reading value
        }
    },

    onDataReceivedStatusOnline: function (responseData) {
        if (responseData.result == "false") {
            let { error } = responseData;
            if (error.code == '007') {
                clearInterval(this.tid);
            }
        }
    },

    sendMsgToBackendMessagesBadge: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/messenger/count-unread';
        //     var _body = {
        //         "data": {
        //             "user": {
        //                 "id" : result
        //             },
        //         }
        //     }
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessagesBadge)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
            var url = OHConfig.ohDomain + '/messenger/count-unread';
            var _body = {
                "data": {
                    "user": {
                        "id": result
                    },
                }
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessagesBadge)
        } catch (e) {
            // error reading value
        }
    },

    onDataReceivedMessagesBadge: function (responseData) {
        var countBadge = 0;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg[0] && responseData.one_health_msg[0].count_unread) {
                countBadge = responseData.one_health_msg[0].count_unread;
            }
        }
        this.setState({
            badgeMess: countBadge,
        });
    },

    componentDidUpdate: function () {
        if (this.props.drawerState === 'opened') {
            this.openDrawer();
        }

        if (this.props.drawerState === 'closed') {
            this._drawer._root.close();
        }
    },

    sendMsgToBackendLogout: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     OHReactToNative.getDeivceId((deviceId) => {
        //         var url = OHConfig.ohDomain + '/users/check-device-id';
        //         var _body = {
        //             "data": {
        //                 "user": {
        //                     "id" : result
        //                 },
        //                 "device_id": deviceId
        //             }
        //         }
        //         OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedLogout)
        //     });
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
            OHReactToNative.getDeivceId((deviceId) => {
                var url = OHConfig.ohDomain + '/users/check-device-id';
                var _body = {
                    "data": {
                        "user": {
                            "id": result
                        },
                        "device_id": deviceId
                    }
                }
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedLogout)
            });
        } catch (e) {
            // error reading value
        }
    },

    onDataReceivedLogout: function (responseData) {
        if (responseData.result == "true") {

        } else {
            this.onLogout(responseData.error);
        }
    },

    onLogout: function (error) {
        OHModel.logOut();
        ImageCache.get().clear();
        if (Platform.OS != "ios") {
            OHReactToNative.updateBadge(0);
        }
        OHReactToNative.replaceActivity("OHAuthRoot", JSON.stringify(error));
    },

    updateLogout: function () {
        let error = {
            code: "DV002",
            description: "Device ID invalid"
        };
        this.onLogout(error);
    },

    onClickNotification: function (data) {

        var _data = JSON.parse(data);
        console.log("onClickNotification__", _data);

        switch (_data.type) {
            case "1":
            case "10":
            case "16":
            case "18":  // Rating Detail
            case "23":
            case "24":
            case "25":
            case "26":
            case "27":
            case "28":
                {
                    this.selectedIndex(0);
                    TimerMixin.setTimeout(
                        () => {
                            OHReactToNative.broadcastData("onClickNotificationInfo", data);
                        },
                        ((Platform.OS === 'android') ? 1000 : 500)
                    );
                    break;
                }
            case "35": // Goi nho
                {
                    this.selectedIndex(0);
                    OHContext.startActivity("OHVideoCallTabRoot", {});
                    break;
                }
            case "2":
                OHContext.startActivity("OHIncomingCall", _data);
                break;
            case "4":
                var extraJson = JSON.parse(_data.extra);
                var userfromname = OHModel.getFullName(extraJson.userFrom);
                var _extra = {
                    name: userfromname,
                    to: extraJson.userFrom.username,
                    from: extraJson.userTo.username,
                    roomId: extraJson.roomId
                };
                var data = {
                    type: 3,
                    extra: JSON.stringify(_extra)
                };
                OHContext.startActivity("OHChatRoot", data);
                break;

            //Social Network
            case "100": //Post
            case "101": //Like
            case "102": //Comment
            case "104": //mention(tag) user
                {
                    var item = _data;
                    if (item.extra) {
                        var extraTmp = item.extra.replaceAll("'", "\"");
                        var extra = JSON.parse(extraTmp)
                        if (extra && extra.postId) {
                            var data = {
                                _id: extra.postId,
                            }
                            OHContext.startActivity("OHNewsFeedDetailsRoot", data);
                        }
                    }
                    break;
                }
            case "103": //Follow
            case "110": //Birthday
                {
                    var item = _data;
                    if (item.extra) {
                        var extraTmp = item.extra.replaceAll("'", "\"");
                        var extra = JSON.parse(extraTmp)
                        if (extra && extra.profileId) {
                            let profile = {
                                avatar: '',
                                name: '',
                                creatorId: extra.profileId
                            };
                            OHContext.startActivity("OHSocialNetworkProfileRoot", profile);
                        }
                    }
                    break;
                }
            case "300": // BMI PT
                {
                    var item = _data;
                    if (item.extra) {
                        var extraTmp = item.extra.replaceAll("'", "\"");
                        var extra = JSON.parse(extraTmp);
                        OHContext.startActivity("OHHealthTrackingUsersMainRoot", extra);
                    }
                    break;
                }
            default:
        }
    },

    selectedIndex: function (index) {
        if (this.refs.tabView && this.refs.tabView.update) {
            this.refs.tabView.update(index);
        }
    },

    pageReload: -1,
    onBackClickTabBar: function (name, page) {
        OHReactToNative.broadcastData("StopVideo", "{}");
        OHReactToNative.broadcastData("onBackToMain", name);
        if (this.pageReload == 2 && page == 2) {
            OHReactToNative.broadcastData("scrollToTopSN", "{}");
        }
        if (page == 3) {
            this.setState({
                badgeMess: 0
            })
        }
        this.pageReload = page;
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <TabBar key={this.state.keyTabBar} ref="tabView" style={styles.content}
                    navTextColorSelected={'white'}
                    navTextColor={'#88dbf7'}
                    navFontSize={11}>
                    <TabBar.Item
                        icon={require('../../image/home/tabbar/tab1.png')}
                        onPress={() => {
                            this.onBackClickTabBar("OHPatientMain", 0);
                        }}
                        title='BỆNH NHÂN'>
                        <OHPatientRoot />
                    </TabBar.Item>
                    <TabBar.Item
                        icon={require('../../image/home/tabbar/tab2.png')}
                        onPress={() => {
                            this.onBackClickTabBar("OHAnswersMain", 1);
                        }}
                        title='CÂU HỎI'>
                        <OHAnswers />
                    </TabBar.Item>
                    <TabBar.Item
                        icon={require('../../image/home/tabbar/tab3.png')}
                        onPress={() => {
                            this.onBackClickTabBar("OHSocialNetworkMain", 2);
                        }}
                        point={true}
                        title='KẾT NỐI'>
                        <OHSocialNetworkRoot />
                    </TabBar.Item>
                    <TabBar.Item
                        icon={require('../../image/home/tabbar/tab4.png')}
                        onPress={() => {
                            this.onBackClickTabBar("OHChatTabMain", 3);
                        }}
                        badge={this.state.badgeMess}
                        title='CHAT'>
                        <OHChatTab />
                    </TabBar.Item>
                    <TabBar.Item
                        icon={require('../../image/home/tabbar/tab5.png')}
                        onPress={() => {
                            this.onBackClickTabBar("OHAccountMain", 4);
                        }}
                        title='TÀI KHOẢN'>
                        <OHAccount />
                    </TabBar.Item>
                </TabBar>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
    },
    content: {
        flex: 1,
    },
});

module.exports = OHMainRoot;
AppRegistry.registerComponent('OHMainRoot', () => OHMainRoot);
