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
    Animated,
    Text,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { HealthTrackingAction } from '../../redux/action/index';
import AsyncStorage from '@react-native-community/async-storage';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

const widthFactor = Dimensions.get('window').width / 375;
const heightFactor = (Dimensions.get('window').height - 75) / 667;

import OHMyHealthChatHisNavigator from '../Main/MyHealth/OHMyHealthChatHisNavigator';

import Interactable from 'react-native-interactable';

var createReactClass = require('create-react-class');

var timeDrag = -1;

var OHChatHeads = createReactClass({

    mixins: [TimerMixin],

    keyFace: 0,
    listIndex: [],

    _deltaX: new Animated.Value(0),
    _deltaY: new Animated.Value(0),
    _face1Scale: new Animated.Value(1),
    _face2Scale: new Animated.Value(1),
    backgroundColorOpacity: new Animated.Value(0),
    deleteOpacity: new Animated.Value(0),

    getInitialState: function () {
        return {
            contentOpacity: new Animated.Value(0),
            contentWidth: new Animated.Value(0),
            contentHeight: new Animated.Value(0),
            contentScale: new Animated.Value(1),
            backgroundColorOpacity: new Animated.Value(0),
            showConentDelete: false,
            showBackground: false,
            showContent: false,
            initChatheads: null,
            showChatheads: false,
            topShowKeyboard: 0,
            showDetails: false,
            urlAvatar: ""
        };
    },

    async componentWillMount() {
        let result1 = await AsyncStorage.getItem('showChatheads');
        if (result1 == "true") {
            let result = await AsyncStorage.getItem('initChatheads');
            if (result) {
                this.index = result;
                var position = this.getPosition(result);
                this.setState({
                    initChatheads: position,
                    showChatheads: true
                });
            } else {
                this.index = 0;
                this.setState({
                    initChatheads: { x: -150 * widthFactor, y: -320 * heightFactor },
                    showChatheads: true
                });
            }
        } else {
            this.index = 0;
            this.setState({
                initChatheads: { x: -150 * widthFactor, y: -320 * heightFactor },
                showChatheads: false
            });
        }

        if (Platform.OS === "android") {
            this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);
            this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide);
        }
        this.getDatabaseMessages();
        timeDrag = -1;
    },

    componentDidMount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "showChatHeads",
                "broadCastFunc": this.showChatHeads
            },
            {
                "broadCastName": "hideContentChat",
                "broadCastFunc": this.hideContentChat
            },
            {
                "broadCastName": "resetChatHeads",
                "broadCastFunc": this.resetChatHeads
            }
        ]);
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "updateBadeMessChatHeads",
                "broadCastFunc": this.updateBadeMessChatHeads
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "showChatHeads",
                "onReceivedBroadCast": this.showChatHeads
            },
            {
                "broadCastName": "updateBadeMessChatHeads",
                "onReceivedBroadCast": this.updateBadeMessChatHeads
            },
            {
                "broadCastName": "hideContentChat",
                "onReceivedBroadCast": this.hideContentChat
            },
            {
                "broadCastName": "resetChatHeads",
                "onReceivedBroadCast": this.resetChatHeads
            }
        ]);
        this.sendMsgToBackendMessagesBadge();
    },

    componentWillUnmount: function () {
        if (Platform.OS === "android") {
            if(this.keyboardDidShowListener){
                this.keyboardDidShowListener.remove();
            }
            if(this.keyboardDidHideListener){
                this.keyboardDidHideListener.remove();
            }
        }
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "updateBadeMessChatHeads",
                "broadCastFunc": this.updateBadeMessChatHeads
            },
        ]);
    },

    _keyboardDidShow: function (e) {
        this.setState({
            topShowKeyboard: e.endCoordinates.height
        });
    },

    _keyboardDidHide: function () {
        this.setState({
            topShowKeyboard: 0
        });
    },

    updateBadeMessChatHeads: function (result) {
        if (result == 'getdata' || !result) {
            this.sendMsgToBackendMessagesBadge();
            this.sendMsgToBackendCheckUpdate(false);
        } else if (result == 'OHChatMainNew') {
            this.sendMsgToBackendMessagesBadge();
        } else {
            this.badgeMess = result;
            this.overwriteNavBar();
            this.sendMsgToBackendCheckUpdate(false);
        }
    },

    async sendMsgToBackendCheckUpdate(sender = false) {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            let resultTime = await AsyncStorage.getItem('LASTTIMECHAT');
            var url = OHConfig.ohDomain + '/rooms/check-update';
            var _body = {
                "data": {
                    "user": {
                        "id": result
                    },
                    "last_message_time": ((resultTime) ? resultTime : "")
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => this.onDataReceivedCheckUpdate(responseData, sender));
        }
    },

    onDataReceivedCheckUpdate: function (responseData, sender) {
        if (responseData.result == "true") {
            var lasttimechat = (responseData && responseData.one_health_msg && responseData.one_health_msg.last_message_time) ? responseData.one_health_msg.last_message_time : "";
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.new != null) {
                if (responseData.one_health_msg.new == 1) {
                    AsyncStorage.setItem("LASTTIMECHAT", lasttimechat);
                    this.sendMsgToBackendListChat(sender);
                } else {
                    this.getDatabaseMessages();
                }
            } else {
            }
        } else {
            this.sendMsgToBackendListChat(sender);
        }
    },

    async sendMsgToBackendListChat(sender) {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/messenger/history';
            var _body = {
                "data": {
                    "user": {
                        "id": result
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => this.onDataReceivedListChat(responseData, sender))
        }
    },

    onDataReceivedListChat: function (responseData, sender) {
        if (responseData.result == "true") {
            var listChatResultTmp = [];
            listChatResultTmp = responseData.one_health_msg;
            listChatResultTmp.sort(function (a, b) {
                if (a.created_time > b.created_time)
                    return -1;
                if (a.created_time < b.created_time)
                    return 1;
                return 0;
            });

            if (listChatResultTmp.length > 0) {
                var senderData = listChatResultTmp[0].sender;
                if (sender) {
                    senderData = listChatResultTmp[0].sender;
                } else {
                    senderData = listChatResultTmp[0].to;
                }
                var toAvatar = (senderData && senderData.avatar && senderData.avatar.url) ? senderData.avatar.url : "";
                this.setState({
                    urlAvatar: toAvatar
                })
            }

            this.insertDatabaseListMess(listChatResultTmp);
        }
    },

    insertDatabaseListMess: function (listChat) {
        OHModel.deleteDatabaseListMessagesNew();
        OHModel.setDatabaseListMessagesNew(listChat);
    },

    async sendMsgToBackendMessagesBadge() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.myId = result;
            var url = OHConfig.ohDomain + '/messenger/count-unread';
            var _body = {
                "data": {
                    "user": {
                        "id": result
                    },
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessagesBadge);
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
        })
    },

    getDatabaseMessages: function () {
        OHModel.getDatabaseListMessagesNew((listChatResult) => {
            if (listChatResult.length > 0) {
                var tomess = JSON.parse(listChatResult[0].tomess);
                var toAvatar = (tomess && tomess.avatar && tomess.avatar.url) ? tomess.avatar.url : "";
                this.setState({
                    urlAvatar: toAvatar
                })
            }
        });
    },

    getPosition: function (index) {
        var position = null;
        switch (index) {
            case "0":
                position = { x: -150 * widthFactor, y: 0 };
                break;
            case "1":
                position = { x: -150 * widthFactor, y: -150 * heightFactor };
                break;
            case "2":
                position = { x: -150 * widthFactor, y: 150 * heightFactor };
                break;
            case "3":
                position = { x: -150 * widthFactor, y: -320 * heightFactor };
                break;
            case "4":
                position = { x: -150 * widthFactor, y: 290 * heightFactor };
                break;
            case "5":
                position = { x: 150 * widthFactor, y: 0 };
                break;
            case "6":
                position = { x: 150 * widthFactor, y: 150 * heightFactor };
                break;
            case "7":
                position = { x: 150 * widthFactor, y: -150 * heightFactor };
                break;
            case "8":
                position = { x: 150 * widthFactor, y: -320 * heightFactor };
                break;
            case "9":
                position = { x: 150 * widthFactor, y: 290 * heightFactor };
                break;
            default:
                position = { x: -150 * widthFactor, y: -320 * heightFactor };
        }
        return position;
    },

    hideContentChat: function () {
        this.setState({
            showChatheads: true,
            showContent: false,
            showDetails: false,
            showConentDelete: false,
            showBackground: false,
            urlAvatar: ""
        });
    },

    resetChatHeads: function () {
        this.setState({
            showChatheads: false,
            showContent: true,
            showDetails: false,
            showConentDelete: false,
            urlAvatar: ""
        });
    },

    showChatHeads: function (result) {
        console.log("onClickNotification:" + result);
        var resultNoti = JSON.parse(result);
        AsyncStorage.setItem("showChatheads", "true");
        var dataNoti = "";
        if (resultNoti.data) {
            dataNoti = JSON.parse(resultNoti.data);
        }
        if (resultNoti && resultNoti.showContent) {
            Animated.timing(this._face1Scale, { toValue: 1, duration: 100 }).start(() => {
                this.setState({
                    showConentDelete: false,
                    showChatheads: true,
                    showContent: true,
                    showDetails: true,
                    dataNoti: dataNoti
                }, () => {
                    setTimeout(() => {
                        if (this.backgroundColorOpacity._value == 0) {
                            this.snapTo(8);
                            this.flag = true;
                            this.showContent();
                        }
                        // } else {
                        //     this.snapTo(this.index);
                        //     this.hideContent();
                        // }
                    }, 200);
                });
            });
        } else {
            Animated.timing(this._face1Scale, { toValue: 1, duration: 100 }).start(() => {
                this.setState({
                    showConentDelete: false,
                    showChatheads: true
                });
            });
        }
    },

    onPressbackground: function () {
        var index = 0;
        try {
            index = parseInt(this.index);
        } catch (e) { }
        this.snapTo(index);
        this.hideContent();
    },

    onPressChatHeads: function () {
        console.log("onPressChatHeads");
        if (this.backgroundColorOpacity._value == 0) {
            this.snapTo(8);
            this.flag = true;
            this.showContent();
        } else {
            this.onPressbackground();
        }
    },

    showContent: function () {
        this.setState({
            showBackground: true,
            showDetails: true
        });
        setTimeout(() => {
            this.setState({
                showContent: true
            });
        }, 500);
        Animated.timing(this.state.contentWidth, {
            toValue: widthScreen,
            duration: 200
        }).start();
        Animated.timing(this.state.contentHeight, {
            toValue: heightScreen - ((Platform.OS === "android") ? 94 : 85),
            duration: 200
        }).start();
        Animated.timing(this.state.contentOpacity, {
            toValue: 1,
            duration: 200
        }).start();
    },

    hideContent: function () {
        this.setState({
            showBackground: false,
            showContent: false
        });
        this.backgroundColorOpacity = new Animated.Value(0);
        Animated.timing(this.state.contentWidth, {
            toValue: 0,
            duration: 200
        }).start();
        Animated.timing(this.state.contentHeight, {
            toValue: 0,
            duration: 200
        }).start();
        Animated.timing(this.state.contentOpacity, {
            toValue: 0,
            duration: 200
        }).start();
        OHReactToNative.broadcastData("hideKeyboard", "{}");
    },

    snapTo: function (index = 3) {
        if (this.interactableCh) {
            console.log("snapTo index:" + index);
            this.interactableCh.snapTo({ index: index });
        }
    },

    onStopInteraction: function (event, scaleValue) {
        console.log("onStopInteraction" + event);
        const x = event.nativeEvent.x;
        const y = event.nativeEvent.y;
        if (x > -10 && x < 10 && y < 210 * heightFactor && y > 190 * heightFactor) {
            Animated.timing(scaleValue, { toValue: 0, duration: 300 }).start(() => {
                this.setState({
                    showConentDelete: false,
                    showChatheads: false
                })
            });
            this.setTimeout(() => {
                AsyncStorage.setItem("showChatheads", "false");
                var index = 3;
                if (this.listIndex.length > 1) {
                    index = this.listIndex[this.listIndex.length - 2];
                }
                let position = this.getPosition(index.toString());
                this.setState({
                    initChatheads: position,
                });
                AsyncStorage.setItem("initChatheads", index.toString());
            }, 300);
        } else {
            if (Platform.OS === "android") {
                var d = new Date();
                var n = d.getTime();
                console.log("n - timeDrag:" + (n - timeDrag));
                if (n - timeDrag < 600) {
                    this.onPressChatHeads()
                }
            }
        }
    },

    onDragInteraction: function (event, scaleValue) {
        console.log("onDragInteraction" + event);
        var d = new Date();
        var n = d.getTime();
        timeDrag = n;
        if (event.nativeEvent.state == "start") {
            Animated.timing(this.deleteOpacity, {
                toValue: 1,
                duration: 200
            }).start();
        } else {
            Animated.timing(this.deleteOpacity, {
                toValue: 0,
                duration: 200
            }).start();
        }
        this.hideContent(this.index);

        this.setState({
            showConentDelete: true
        });
    },

    onAnimatedEventInteraction: function (event, scaleValue) {
        console.log("onAnimatedEventInteraction" + event);
    },

    onAlertInteraction: function (event, scaleValue) {
        console.log("onAlertInteraction" + event);
    },

    onSnapInteraction: function (event, scaleValue) {
        console.log("onSnapInteraction this.flag: " + this.flag);
        if (!this.flag) {
            this.index = event.nativeEvent.index;
            let position = this.getPosition(this.index.toString());
            this.listIndex.push(this.index);
            this.setState({
                initChatheads: position,
            });
            AsyncStorage.setItem("initChatheads", this.index.toString());
        } else {
            this.flag = false;
        }
        console.log("onSnapInteraction: " + this.index);

        this.setState({
            showConentDelete: false
        });
    },

    changeAvatar: function (urlAvatar) {
        this.setState({
            urlAvatar: urlAvatar
        });
    },

    onPressBack: function () {
        // this.getDatabaseMessages();
        this.sendMsgToBackendCheckUpdate(false);
    },

    renderContent() {
        var width = (this.state.contentWidth && this.state.contentWidth._value) ? this.state.contentWidth._value : 0;
        var height = (this.state.contentHeight && this.state.contentHeight._value) ? this.state.contentHeight._value : 0;
        return (
            <Animated.View
                style={[styles.containerContentSub, {
                    width: this.state.contentWidth,
                    height: this.state.contentHeight,
                    opacity: this.state.contentOpacity,
                    transform: [{ scale: this.state.contentScale }]
                }
                ]}>
                <OHMyHealthChatHisNavigator width={width} height={height} navigator={this.props.navigator} showContent={this.state.showContent} changeAvatar={this.changeAvatar} onPressBack={this.onPressBack} dataNoti={this.state.dataNoti} />
            </Animated.View>
        );
    },

    renderBackground() {
        Animated.timing(this.backgroundColorOpacity, {
            toValue: 1,
            duration: 500
        }).start();
        return (
            <TouchableWithoutFeedback onPress={() => this.onPressbackground()}>
                <Animated.View
                    style={[styles.containerContent, {
                        opacity: this.backgroundColorOpacity
                    }
                    ]}>
                </Animated.View>
            </TouchableWithoutFeedback>
        );
    },

    rederDelete() {
        return (
            <View style={styles.frame} pointerEvents='box-none'>
                <Animated.Image
                    source={require('../../image/chat/chatheads-delete.png')}
                    style={[styles.marker, { top: 200 * heightFactor }, {
                        opacity: this.deleteOpacity,
                        transform: [{
                            translateX: this._deltaX.interpolate({
                                inputRange: [-150 * widthFactor, 150 * widthFactor],
                                outputRange: [-10, 10]
                            })
                        },
                        {
                            translateY: this._deltaY.interpolate({
                                inputRange: [-30 * heightFactor, 50 * heightFactor, 290 * heightFactor],
                                outputRange: [50 * heightFactor, -10, 10],
                                extrapolateLeft: 'clamp'
                            })
                        }]
                    }
                    ]} />
            </View>
        )
    },

    renderAvatar() {
        if (this.state.urlAvatar && this.state.urlAvatar) {
            return (
                <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                    <View style={{ justifyContent: 'center', alignItems: 'center', width: 60, height: 60, borderRadius: 30, borderWidth: 1, borderColor: OHConfig.borderColor }}>
                        <Image key={"i1" + this.keyFace} style={{ width: 58, height: 58, borderRadius: 29 }} source={{ uri: this.state.urlAvatar }} />
                    </View>
                    {this.renderBadge()}
                </View>
            );
        } else {
            return (
                <View>
                    <View style={{ justifyContent: 'center', alignItems: 'center', width: 60, height: 60, borderRadius: 30, borderWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                        <Image key={"i1" + this.keyFace} style={{ width: 40, height: 40 }} source={require('../../image/chat/ic_chat_textcolor.png')} />
                    </View>
                    {this.renderBadge()}
                </View>
            );
        }
    },

    renderBadge() {
        return (
            <View style={{ position: 'absolute', flexDirection: 'row', justifyContent: 'center', right: 2, top: 0, height: 18, width: 18, }}>
                {
                    (this.state.badgeMess != null && this.state.badgeMess > 0) ? (<View style={{ flexDirection: 'row', justifyContent: 'center', height: 18, width: 18, borderRadius: 9, backgroundColor: 'red' }}>
                        <Text style={{ backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', textAlign: 'center', alignSelf: 'center', fontSize: 11 }}>{this.state.badgeMess}</Text>
                    </View>) : null
                }
            </View>
        )

    },

    renderFace() {
        return (
            <View key={"v1" + this.keyFace} style={styles.frame} pointerEvents='box-none'>
                {
                    (this.state.showChatheads) ? (
                        <Interactable.View key={"v2" + this.keyFace}
                            style={{ marginTop: this.state.topShowKeyboard }}
                            ref={el => this.interactableCh = el}
                            snapPoints={[
                                { x: -150 * widthFactor, y: 0 }, { x: -150 * widthFactor, y: -150 * heightFactor }, { x: -150 * widthFactor, y: 150 * heightFactor }, { x: -150 * widthFactor, y: -320 * heightFactor }, { x: -150 * widthFactor, y: 290 * heightFactor },
                                { x: 150 * widthFactor, y: 0 }, { x: 150 * widthFactor, y: 150 * heightFactor }, { x: 150 * widthFactor, y: -150 * heightFactor }, { x: 150 * widthFactor, y: -320 * heightFactor }, { x: 150 * widthFactor, y: 290 * heightFactor }]}
                            dragWithSpring={{ tension: 2000, damping: 0.5 }}
                            gravityPoints={[{ x: 0, y: 200 * heightFactor, strength: 8000, falloff: 20, damping: 0.5, haptics: true }]}
                            onStop={(event) => this.onStopInteraction(event, this._face1Scale)}
                            onDrag={(event) => this.onDragInteraction(event, this._face1Scale)}
                            onAnimatedEvent={(event) => this.onAnimatedEventInteraction(event, this._face1Scale)}
                            onAlert={(event) => this.onAlertInteraction(event, this._face1Scale)}
                            onSnap={(event) => this.onSnapInteraction(event, this._face1Scale)}
                            animatedValueX={this._deltaX}
                            animatedValueY={this._deltaY}
                            initialPosition={this.state.initChatheads}>
                            <View key={"v4" + this.keyFace} style={styles.head} pointerEvents='box-none'>
                                <Animated.View key={"v3" + this.keyFace} style={[styles.headSub, {
                                    transform: [{
                                        scale: this._face1Scale
                                    }]
                                }]}>
                                    <TouchableWithoutFeedback key={"twf1" + this.keyFace} onPress={() => this.onPressChatHeads()}>
                                        {this.renderAvatar()}
                                    </TouchableWithoutFeedback>
                                </Animated.View>
                            </View>
                        </Interactable.View>
                    ) : null
                }
            </View>
        );
    },

    render() {
        const { HealthTrackingReducer } = this.props;
        if (!HealthTrackingReducer.logoutStatus) {
            return (
                <View style={styles.container} pointerEvents='box-none'>
                    {
                        (this.state.showBackground) ? (
                            this.renderBackground()
                        ) : null
                    }
                    {
                        (this.state.showDetails) ? (
                            this.renderContent()
                        ) : null
                    }
                    {
                        (this.state.showConentDelete) ? (
                            this.rederDelete()
                        ) : null
                    }
                    {
                        (this.state.showChatheads) ? (
                            this.renderFace()
                        ) : null
                    }
                </View>
            );
        } else {
            return null;
        }
    }
});

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
        //backgroundColor: "red"
    },
    containerContent: {
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
        left: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "rgba(0, 0, 0, 0.5)"
    },
    containerContentSub: {
        position: "absolute",
        right: 0,
        top: ((Platform.OS === "android") ? 70 : 85),
        width: 0,
        height: 0,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        borderRadius: 7,
        backgroundColor: "white"
    },
    head: {
        width: 64,
        height: 64,
    },
    headSub: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#dddddd',
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 0
        },
        shadowRadius: 3,
        shadowOpacity: 0.8,
        elevation: 4,
    },
    image: {
        width: 58,
        height: 58,
        borderRadius: 30,
    },
    frame: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        left: 0,
    },
    marker: {
        width: 60,
        height: 60,
        margin: 10,
        position: 'relative'
    }
});

// reducer
const mapStateToProps = state => ({
    HealthTrackingReducer: state.HealthTrackingReducer
});
// action
const mapDispatchToProps = dispatch => ({
    HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch)
});

const OHChatHeadsSaga = connect(mapStateToProps, mapDispatchToProps)(OHChatHeads);

module.exports = OHChatHeadsSaga;
AppRegistry.registerComponent('OHChatHeads', () => OHChatHeadsSaga);
