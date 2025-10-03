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
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');

import CustomActions from './OHChatCustomActions';

import SocketIOClient from 'socket.io-client';
import { GiftedChat, Actions } from 'react-native-gifted-chat';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHChatMain = createReactClass({

    mixins: [TimerMixin],

    userFromInfo: {},
    userToInfo: {},
    room: "",
    roomClosed: false,
    keyClose: "",
    broadCastUpdateCloseChat: null,
    unsubscribe: null,

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getInitialState: function () {
        return {
            messages: [],
            loadEarlier: false,
            isLoadingEarlier: false,
            parameters: this.props.parameters
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TRO_CHUYEN)
        tracker.trackScreenView('Trò chuyện');
        //--------------------------------------------------------------------------

        this.onConnectSocket(true);
        this.overwriteNavBar();
        this.roomClosed = false;
    },

    onConnectSocket: function (isStart) {
        this.timeout = false;
        console.log("onConnectSocket:");
        this.socket = SocketIOClient.connect(OHConfig.ohDomainChat, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: Infinity,
            jsonp: false
        });
        this.joinRoom();
        this.receivedNewMess();
        clearInterval(this.tid);
    },

    componentDidMount: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
        }, 2000);

        // listen network
        this.unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {

            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng");
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            }
        });
    },

    componentWillUnmount: function () {
        this.onEndChat();
        
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    },

    componentWillReceiveProps: function (newProps) {
        if (this.state.parameters !== newProps.parameters) {
            this.setState({
                parameters: newProps.parameters
            })
        }
    },

    timeout: false,
    onPingSocketLoop: function () {
        console.log("this.timeout:" + this.timeout);
        if (!this.timeout) {
            this.timeout = true;
            var Me = this;
            var data = {};
            this.socket.emit("ping-connect", data, function (error, result) {
                console.log("ping ok:");
                Me.timeout = false;
            });
        } else {
            console.log("ping fail:");
            if (this.socket) this.socket.close(true);
            this.onConnectSocket(false);
        }
    },

    overwriteNavBar: function () {
        if (!this.props.chatheads) {
            try {
                var parameter = this.state.parameter;
                var dataReact = JSON.parse(parameter);
                var extra = JSON.parse(dataReact.extra);
                let { navigator } = this.props;
                let currentRoute = navigator.navigationContext.currentRoute;
                if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
                    var route = navigator.navigationContext.currentRoute;
                    route.title = (dataReact) ? extra.name : "Chat";
                }
            } catch (e) {

            }
        }
    },

    onCloseChat: function () {
        this.sendMsgToBackendClose();
    },

    async sendMsgToBackendClose() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/rooms/close';
            var _body = {
                user: {
                    id: result
                },
                room: this.room
            };
            console.log("[React] _body: " + JSON.stringify(_body));
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedClose);
        }
    },

    onDataReceivedClose: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            var userId = "";
            if (this.userToInfo && this.userToInfo._id) {
                userId = this.userToInfo._id
            }
            var data = {
                roomId: this.room,
                userId: userId,
                type: 2
            };
            OHReactToNative.replacePrevious("OHMedicalRoot", JSON.stringify(data));
        } else {
            this.ohView.showAlertBarMessage("Đã có lỗi xảy ra");
        }
    },

    joinRoom: function () {
        try {
            var dataReact = JSON.parse(this.state.parameters);
            var extra = JSON.parse(dataReact.extra);
            var data = {
                from: {
                    phone: ((extra) ? extra.from : ""),
                },
                to: {
                    phone: ((extra) ? extra.to : ""),
                },
                room: ((extra && extra.room) ? extra.room : ""),
                roomId: ((extra && extra.roomId) ? extra.roomId : ""),
            }
            var Me = this;
            console.log("data:" + JSON.stringify(data));
            this.socket.emit("join-room", data, function (err, result) {
                if (err) {
                    console.log("join room error");
                    if (result && result.userFrom) {
                        Me.userFromInfo = result.userFrom;
                    }
                    if (result && result.userTo) {
                        Me.userToInfo = result.userTo;
                    }
                    if (result && result.room) {
                        Me.room = parseInt(result.room);
                    }
                    if (result && result.room) {
                        Me.roomId = parseInt(result.roomid);
                    }
                    setTimeout(() => {
                        if (result && result.roomid) {
                            Me.sendMsgToBackendMessages(result.roomid);
                        }
                    }, 500);
                    Me.roomClosed = true;
                    return
                }
                if (result && result.userFrom) {
                    Me.userFromInfo = result.userFrom;
                }
                if (result && result.userTo) {
                    Me.userToInfo = result.userTo;
                }
                if (result && result.room) {
                    Me.room = parseInt(result.room);
                }
                if (result && result.room) {
                    Me.roomId = parseInt(result.roomid);
                }
                setTimeout(() => {
                    Me.sendMsgToBackendMessages(result.roomid);
                }, 500);
                OHReactToNative.broadcastData("updateBalance", "{}");
                console.log(result);
            });
        } catch (e) {

        }
    },

    receivedNewMess: function () {
        var Me = this;
        this.socket.on("new-message", function (data) {
            var urlAvatar = (data.from.avatar) ? data.from.avatar.url : "";
            console.log(data);
            var id = (new Date()).getTime();
            var message = {};
            if (data.type && data.type == 2) {
                message = {
                    _id: id,
                    image: data.message,
                    createdAt: data.created_time,
                    user: {
                        _id: data.from.username,
                        name: OHModel.getFullName(data.from),
                        avatar: urlAvatar,
                    },
                }
            } else {
                message = {
                    _id: id,
                    text: data.message,
                    createdAt: data.created_time,
                    user: {
                        _id: data.from.username,
                        name: OHModel.getFullName(data.from),
                        avatar: urlAvatar,
                    },
                }
            }
            Me.setState((previousState) => {
                return {
                    messages: GiftedChat.append(previousState.messages, message),
                };
            });
        });
    },

    onEndChat: function () {
        clearInterval(this.tid);
        this.socket.close(true);
        OHReactToNative.broadcastData("updateBadeMess", "");
        OHReactToNative.broadcastData("updateBadeMessMain", "");
    },

    sendMsgToBackendMessages: function (roomid) {
        if (roomid && roomid != "") {
            var url = OHConfig.ohDomain + '/messenger/room';
            var _body = {
                "data": {
                    "room": {
                        "id": roomid,
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessages)
        }
    },

    onDataReceivedMessages: function (responseData) {
        if (responseData.result == "true") {
            var arrayMessagesResultTmp = [];
            arrayMessagesResultTmp = responseData.one_health_msg;
            arrayMessagesResultTmp.sort(function (a, b) {
                if (a.created_time > b.created_time)
                    return -1;
                if (a.created_time < b.created_time)
                    return 1;
                return 0;
            });

            var _messages = [];

            for (var i in arrayMessagesResultTmp) {
                var item = arrayMessagesResultTmp[i];
                var type = (item.type) ? item.type : "";
                var usernameSender = (item && item.sender && item.sender.username) ? item.sender.username : "";
                var nameSender = "";
                if (item && item.sender) {
                    nameSender = OHModel.getFullName(item.sender);
                }
                var avatarSender = (item && item.sender && item.sender.avatar && item.sender.avatar.url) ? item.sender.avatar.url : "";

                _messages.push({
                    _id: item._id,
                    text: (type == "" || type != 2) ? item.message : "",
                    createdAt: (new Date(item.created_time)).getTime(),
                    user: {
                        _id: usernameSender,
                        name: nameSender,
                        avatar: avatarSender
                    },
                    image: ((type == 2) && item.message) ? item.message : null
                })
            }
            this.setState((previousState) => {
                return {
                    messages: GiftedChat.append(previousState.messages, _messages),
                };
            });
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            setTimeout(() => {
                OHReactToNative.broadcastData("updateBadeMess", "");
                OHReactToNative.broadcastData("updateBadeMessMain", "");
            }, 600);
        }
    },

    onSend: function (messages = []) {

        console.log("messages[0]:" + JSON.stringify(messages[0]));

        if (this.roomClosed) {
            this.showPopupClosed();
            return;
        }

        var data = {};

        if (messages[0].image && !messages[0].text) {
            data = {
                from: {
                    phone: this.userFromInfo.username
                },
                to: {
                    phone: this.userToInfo.username
                },
                room: parseInt(this.room),
                type: 2,
                message: messages[0].image
            }
        } else {
            data = {
                from: {
                    phone: this.userFromInfo.username
                },
                to: {
                    phone: this.userToInfo.username
                },
                room: parseInt(this.room),
                message: messages[0].text
            }
        }

        console.log("data messages:" + JSON.stringify(data));
        var Me = this;
        this.socket.emit("send-message", data, function (err, result) {
            if (err) {
                if (err.code == 'R004') {
                    Me.showPopupClosed();
                } else {
                    Me.showPopupClosedError(err.description);
                }
                console.log("send-message error");
                console.log(err);
                return;
            }
            console.log("send message success");
            console.log(result);
        })
    },

    showPopupClosed: function () {
        this.ohView.showAlertBarMessage("Phiên Chat đã đóng. Hãy mở phiên Chat mới để tiếp tục gặp bác sĩ.");
    },

    showPopupClosedError: function (error) {
        this.ohView.showAlertBarMessage(error);
    },

    onLoadEarlier: function () {
        this.setState((previousState) => {
            return {
                isLoadingEarlier: true,
            };
        });

        setTimeout(() => {
            this.setState({
                loadEarlier: false,
                isLoadingEarlier: false
            });
        }, 1000); // simulating network
    },

    renderCustomActions: function (props) {
        return (
            <CustomActions
                {...props}
            />
        );
    },

    renderFooter(props) {
        return (
            <View style={{ width: widthScreen, paddingBottom: 10, paddingRight: 8, justifyContent: 'center', alignItems: 'flex-end' }}>
                <View style={{ borderRadius: 8, backgroundColor: "#B3B3B3", paddingHorizontal: 6, paddingVertical: 3, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 13, height: 13, marginRight: 4, justifyContent: 'center', alignItems: 'center' }} source={require('../../image/chat/ic_seen.png')} />
                    <Text style={{ color: "white", fontSize: 12 }}>
                        {"Đã xem"}
                    </Text>
                </View>
            </View>
        );
    },

    render() {
        try {
            var dataReact = JSON.parse(this.state.parameters);
            var extra = JSON.parse(dataReact.extra);
            var user = { _id: (extra.from) || -1 };
        } catch (e) {

        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <GiftedChat
                    messages={this.state.messages}
                    onSend={this.onSend}
                    user={user}
                    loadEarlier={this.state.loadEarlier}
                    onLoadEarlier={this.onLoadEarlier}
                    isLoadingEarlier={this.state.isLoadingEarlier}
                    renderActions={this.renderCustomActions}
                    renderFooter={this.renderFooter}
                />
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "black",
    }
});

module.exports = OHChatMain;
AppRegistry.registerComponent('OHChatMain', () => OHChatMain);
