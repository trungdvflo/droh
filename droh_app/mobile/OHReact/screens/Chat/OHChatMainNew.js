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
    KeyboardAvoidingView,
    Modal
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
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

// type : 1 text, 2 image, 3 choice, 5 send text

var OHChatMainNew = createReactClass({

    mixins: [TimerMixin],


    bkRoomID: '',
    userFromInfo: {},
    userToInfo: {},
    room: "",
    roomClosed: false,
    keyClose: "",
    broadCastUpdateCloseChat: null,
    closeSocket: false,
    idLastMess: "",
    page: 1,
    _messagesFull: [],
    statusNetwork: true,
    unsubscribe: null,
    bkTime: 0, // for chat-bot
    lastTime: 0,

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getInitialState: function () {
        return {
            messages: [],
            loadEarlier: false,
            isLoadingEarlier: true,
            connectionInfo: '',
            parameters: this.props.parameters,
            statusFooter: -1,
            loadedMessage: false,
            urlAvatarTo: "",
            urlAvatarMe: "",
            showWait: false,
            showPDF: false
        };
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TRO_CHUYEN)
        tracker.trackScreenView('Trò chuyện');
        //--------------------------------------------------------------------------
        this.onConnectSocket(true);
        this.overwriteNavBar();
        this.roomClosed = false;
        var Me = this;

        let result = await AsyncStorage.getItem('USERNAME');
        if (result) {
            Me.idUser = result;
        }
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
        this.receivedSeenMess();
        this.disconnectSocket();
        clearInterval(this.tid);
        // if((Platform.OS === 'ios') && !isStart && (this.state.connectionInfo.toUpperCase() != 'WIFI')) {
        //     this.onPingSocket();
        // }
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
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "hideKeyboard",
                "hideKeyboard": this.hideKeyboard
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "hideKeyboard",
                "onReceivedBroadCast": this.hideKeyboard
            }
        ]);

        // listen network
        this.unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                if (this.statusNetwork == false) {
                    this.onConnectSocket(false);
                }
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng");
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            }
            this.statusNetwork = state.isConnected;
        });
    },

    componentWillUnmount: function () {
        this.onEndChat();

        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "hideKeyboard",
                "hideKeyboard": this.hideKeyboard
            }
        ]);

        // remove listen network
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    },

    componentWillReceiveProps: function (newProps) {
        if (this.state.parameters !== newProps.parameters) {
            this.setState({
                parameters: newProps.parameters
            }, () => {
                this.onEndChat();
                this.componentWillMount();
            });
        }
    },

    disconnectSocket: function () {
        var Me = this;
        this.socket.on('disconnect', function (reason) {
            // Do stuff (probably some jQuery)
            console.log("OHChatMain disconnectSocket:" + reason);
            if (!Me.closeSocket) {
                Me.onConnectSocket(false);
            }
        });
    },

    onPingSocket: function () {
        clearInterval(this.tid);
        this.tid = setInterval(this.onPingSocketLoop, 2000);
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

    hideKeyboard: function () {
        if (this.giftedChat && this.giftedChat.onKeyboardHide) {
            this.giftedChat.onKeyboardHide();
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
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedClose)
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

            this.bkRoomID = data.roomId;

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
                    if (result && result.roomid) {
                        Me.roomId = result.roomid;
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
                if (result && result.roomid) {
                    Me.roomId = result.roomid;
                }
                setTimeout(() => {
                    Me.sendMsgToBackendMessages(result.roomid);
                }, 500);
                OHReactToNative.broadcastData("updateBalance", "{}");
                OHReactToNative.broadcastData("refreshDataPromotion", "{}");
                console.log(result);
            });
        } catch (e) {

        }
    },

    receivedNewMess: function () {
        var Me = this;
        this.socket.on("new-message", function (data) {
            var seenData = {
                messageId: data.messageId
            }
            Me.socket.emit("seen", seenData, function (error, result) {
                console.log("seen ok");
            });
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
                let dataExpl = '';
                if (data.messages && data.messages.explaination && data.messages.explaination.length > 0) {
                    dataExpl = data.messages.explaination.toString(); // array to string
                }
                message = {
                    _id: id,
                    text: data.message,
                    createdAt: data.created_time,
                    user: {
                        _id: data.from.username,
                        name: OHModel.getFullName(data.from),
                        avatar: urlAvatar,
                    },
                    type: data.type,
                    suggestion: data.suggestion ? data.suggestion : [],
                    specialty_suggestion: data.specialty_suggestion ? data.specialty_suggestion : [],
                    url_pdf: (data.url && data.url.length > 0) ? data.url[0] : '',
                    explain: dataExpl
                }
            }

            let delay = 0;
            let nowTime = new Date().getTime();
            if (Me.bkTime != 0 && (nowTime - Me.bkTime < 1000)) {
                delay = 1000;
            }
            Me.bkTime = nowTime;

            Me.setTimeout(() => {
                Me.setState((previousState) => {
                    return {
                        showWait: false,
                        messages: GiftedChat.append(previousState.messages, message),
                    };
                });
            }, delay);

            // -----------------------------------------------------------
            let newMess = {
                _id: data.messageId,
                message: data.message,
                sender: {
                    _id: data.from.username,
                    username: data.from.username,
                    last_name: data.from.last_name,
                    first_name: data.from.first_name,
                    avatar: {
                        _id: "0000",
                        url: urlAvatar
                    }
                },
                status: 1,
                type: data.type,
                created_time: data.created_time,
                room: "",
                __v: 0,
                deleted: 0
            };
            Me._messagesFull.push(newMess);
            // -----------------------------------------------------------
        });
    },

    receivedSeenMess: function () {
        var Me = this;
        this.socket.on("update-seen", function (data) {
            if (Me.idLastMess == data) {
                Me.setState({
                    statusFooter: 2,
                })
            }
        });
    },

    onEndChat: function () {
        clearInterval(this.tid);
        this.closeSocket = true;
        this.socket.close(true);
        this.socket.disconnect();
        OHReactToNative.broadcastData("updateBadeMess", "");
        OHReactToNative.broadcastData("updateBadeMessMain", "");
        OHReactToNative.broadcastData("updateBadeMessChatHeads", "");
    },

    sendMsgToBackendMessages: function (roomid) {
        if (roomid && roomid != "") {
            var url = OHConfig.ohDomain + '/messenger/room?page=' + this.page;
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
            if (this.page > 1) {
                arrayMessagesResultTmp = this._messagesFull.concat(responseData.one_health_msg);
            } else {
                arrayMessagesResultTmp = responseData.one_health_msg;
            }

            // ------ check dup
            for (let i = arrayMessagesResultTmp.length - 1; i >= 0; i--) {
                for (let j = 0; j < i; j++) {
                    if (arrayMessagesResultTmp[i]._id === arrayMessagesResultTmp[j]._id) {
                        arrayMessagesResultTmp.splice(i, 1);
                    }
                }
            }
            // ------ end check dup

            this._messagesFull = arrayMessagesResultTmp;

            arrayMessagesResultTmp.sort(function (a, b) {
                if (a.created_time > b.created_time)
                    return -1;
                if (a.created_time < b.created_time)
                    return 1;
                return 0;
            });
            var _messages = [];
            var count = 0;
            var status = -1;

            for (var i in arrayMessagesResultTmp) {
                if (count == 0) {
                    if (arrayMessagesResultTmp[i] && arrayMessagesResultTmp[i].status == 1) {
                        status = 1;
                    } else {
                        status = 2;
                    }
                    var id = (arrayMessagesResultTmp[i] && arrayMessagesResultTmp[i].sender && arrayMessagesResultTmp[i].sender.username) ? arrayMessagesResultTmp[i].sender.username : "";
                    if (id != this.idUser) {
                        var seenData = {
                            messageId: arrayMessagesResultTmp[i]._id
                        }
                        if (this.socket) {
                            this.socket.emit("seen", seenData, function (error, result) {
                                console.log("seen ok");
                            });
                        }
                    }
                }
                var item = arrayMessagesResultTmp[i];
                var type = (item.type) ? item.type : "";
                var idSender = (item && item.sender && item.sender._id) ? item.sender._id : "";
                var usernameSender = (item && item.sender && item.sender.username) ? item.sender.username : "";
                var nameSender = "";
                if (item && item.sender) {
                    nameSender = OHModel.getFullName(item.sender);
                }
                var avatarSender = (item && item.sender && item.sender.avatar && item.sender.avatar.url) ? item.sender.avatar.url : "";
                let dataExpl = '';
                if (item.explaination && item.explaination.length > 0) {
                    dataExpl = item.explaination.toString(); // array to string
                }
                _messages.push({
                    _id: item._id,
                    type: item.type,
                    suggestion: item.suggestion ? item.suggestion : [],
                    specialty_suggestion: item.specialty_suggestion ? item.specialty_suggestion : [],
                    url_pdf: (item.url && item.url.length > 0) ? item.url[0] : '',
                    explain: dataExpl,
                    text: (type == "" || type != 2) ? item.message : "",
                    createdAt: (new Date(item.created_time)).getTime(),
                    user: {
                        _id: usernameSender,
                        name: nameSender,
                        avatar: avatarSender,
                        profileId: idSender
                    },
                    image: ((type == 2) && item.message) ? item.message : null
                });
                count++;
            }
            // this.setState((previousState) => {
            //     if(_messages.length == 0) {
            //         this.getAvatarEmpty();
            //     }
            //     return {
            //       loadedMessage: true,
            //       statusFooter: status,
            //       messages: GiftedChat.append(previousState.messages, _messages),
            //       isLoadingEarlier: (arrayMessagesResultTmp.length != 25),
            //       loadEarlier: (arrayMessagesResultTmp.length == 25),
            //     };
            // });
            if (_messages.length == 0) {
                this.getAvatarEmpty();
            }
            this.setState({
                loadedMessage: true,
                statusFooter: status,
                messages: GiftedChat.append([], _messages),
                isLoadingEarlier: (responseData.one_health_msg.length != 25),
                loadEarlier: (responseData.one_health_msg.length == 25),
            });
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            setTimeout(() => {
                OHReactToNative.broadcastData("updateBadeMess", "");
                OHReactToNative.broadcastData("updateBadeMessMain", "");
                OHReactToNative.broadcastData("updateBadeMessChatHeads", "OHChatMainNew");
            }, 600);
        }
    },

    getAvatarEmpty: function () {
        var dataReact = JSON.parse(this.state.parameters);
        var extra = JSON.parse(dataReact.extra);
        if (extra.from) {
            this.sendMsgToBackendFindUser(extra.to);
        }
        this.getAvatar();
    },

    sendMsgToBackendFindUser: function (userId) {
        var url = OHConfig.ohDomain + '/users/username/' + userId;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedFindUser)
    },

    onDataReceivedFindUser: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg.length > 0) {
                this.setState({
                    urlAvatarTo: (responseData.one_health_msg[0] && responseData.one_health_msg[0].avatar && responseData.one_health_msg[0].avatar.url) ? responseData.one_health_msg[0].avatar.url : "",
                });
            }
        }
    },

    getAvatar: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            this.setState({
                urlAvatarMe: (avatar) ? avatar : "",
            });
        });
    },

    handlePressAvatar: function (user) {
        if (this.userToInfo.username == 'chatbot') {
            return;
        }

        let profile = {
            avatar: '',
            name: '',
            creatorId: user.profileId
        };
        OHContext.startActivity("OHSocialNetworkProfileRoot", { profile });
        // hide content chat, show chat head
        setTimeout(() => {
            OHReactToNative.broadcastData("hideContentChat", "{}");
        }, 1000);
    },

    onSend: function (messages = []) {
        console.log("messages[0]:" + JSON.stringify(messages[0]));

        // -----------------------------------------------------------
        let newMess = {
            _id: "0000",
            message: (messages[0].text ? messages[0].text : (messages[0].image ? messages[0].image : "")),
            sender: {
                _id: "1111",
                username: messages[0].user._id,
                last_name: "",
                first_name: ""
            },
            status: 1,
            type: messages[0].text ? 1 : 2,
            created_time: messages[0].createdAt,
            room: "",
            __v: 0,
            deleted: 0
        };
        this._messagesFull.push(newMess);
        // -----------------------------------------------------------

        if (this.roomClosed) {
            this.showPopupClosed();
            return;
        }

        this.statusFooter = this.state.statusFooter;
        this.setState({
            statusFooter: 0,
        });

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
                socketId: this.socket.id,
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
                socketId: this.socket.id,
                message: messages[0].text,
                type: (this.userToInfo.username == 'chatbot' ? 5 : 1)
            }
        }

        var url = OHConfig.ohDomainChat + '/new-message';
        var _body = data;
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedSendMessages)
    },

    onDataReceivedSendMessages: function (responseData) {
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg._id) {
                this.idLastMess = responseData.one_health_msg._id;
            }
            this.setState({
                statusFooter: 1
            });
        } else {
            if (responseData.error.code == "R004") {
                this.showPopupClosed();
            }
            this.setState({
                statusFooter: this.statusFooter,
                showWait: false
            });
        }
    },

    showPopupClosed: function () {
        this.ohView.showAlertBarMessage("Phiên Chat đã đóng. Hãy mở phiên Chat mới để tiếp tục gặp bác sĩ.");
    },

    showPopupClosedError: function (error) {
        this.ohView.showAlertBarMessage(error);
    },

    onLoadEarlier: function () {
        this.page = this.page + 1;
        this.sendMsgToBackendMessages(this.roomId);
    },

    renderCustomActions: function (props) {
        return (
            <CustomActions
                {...props}
            />
        );
    },

    renderFooter() {
        var textFooter = "";
        var imageFooter = null;
        switch (this.state.statusFooter) {
            case 0:
                textFooter = "Đang gửi";
                imageFooter = require('../../image/chat/ic_sending.png');
                break;
            case 1:
                textFooter = "Đã gửi";
                imageFooter = require('../../image/chat/ic_sent.png');
                break;
            case 2:
                textFooter = "Đã xem";
                imageFooter = require('../../image/chat/ic_seen.png');
                break;
            case 3:
                textFooter = "Đã nhận";
                imageFooter = require('../../image/chat/ic_recv.png');
                break;
            default:
                textFooter = "";
                imageFooter = null;
        }

        return (
            <View style={{ flexDirection: 'column', justifyContent: 'center', width: widthScreen, paddingBottom: 10, paddingRight: 8 }}>
                <View style={{ justifyContent: 'flex-end', alignItems: 'flex-end' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 8, backgroundColor: "#B3B3B3", paddingHorizontal: 6, paddingVertical: 3 }}>
                        <Image style={{ width: 13, height: 13, marginRight: 4 }} source={imageFooter} />
                        <Text style={{ color: "white", fontSize: 12 }}>
                            {textFooter}
                        </Text>
                    </View>
                </View>
            </View>
        );
    },

    renderAvatarEmpty() {
        var urlAvatarMe = (this.state.urlAvatarMe && this.state.urlAvatarMe != '') ? { uri: this.state.urlAvatarMe } : require('../../image/avatar/ic_avatar2.jpg');
        var urlAvatarTo = (this.state.urlAvatarTo && this.state.urlAvatarTo != '') ? { uri: this.state.urlAvatarTo } : require('../../image/avatar/ic_avatar2.jpg');
        return (
            <View style={{ paddingTop: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                <Image style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: OHConfig.borderColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={urlAvatarMe} />
                <Image style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 2, marginLeft: -10, borderColor: OHConfig.borderColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={urlAvatarTo} />
            </View>
        );
    },

    renderEmpty() {
        return (
            <View style={{ width: widthScreen, justifyContent: 'flex-start', alignItems: 'center' }}>
                {this.renderAvatarEmpty()}
                <Text style={{ marginTop: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>
                    {"Các bạn có thể trò chuyện với nhau trên DR.OH"}
                </Text>
            </View>
        );
    },

    render() {
        try {
            var dataReact = JSON.parse(this.state.parameters);
            var extra = JSON.parse(dataReact.extra);
            var user = { _id: (extra.from) || -1 };
        } catch (e) { }

        let showFooter = false; // text is seen
        let messData = this.state.messages;
        if (messData.length > 0) {
            if (messData[0].user._id == this.idUser) {
                showFooter = true;
            }
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <GiftedChat
                    ref={ref => { this.giftedChat = ref; }}
                    messages={messData}
                    onSend={this.onSend}
                    user={user}
                    loadEarlier={this.state.loadEarlier}
                    onLoadEarlier={this.onLoadEarlier}
                    isLoadingEarlier={this.state.isLoadingEarlier}
                    renderActions={this.renderCustomActions}
                    renderFooter={(showFooter ? this.renderFooter : null)}
                    renderEmpty={this.renderEmpty}
                    loadedMessage={this.state.loadedMessage}
                    placeholder={'Nhập tin nhắn'}
                    optionTitles={['Sao chép', 'Hủy']}
                    label={"Gửi"}
                    labelLoad={"Xem thêm tin nhắn"}
                    onPressAvatar={(user) => this.handlePressAvatar(user)}
                    extraData={this.state.statusFooter}
                />
                {
                    (Platform.OS == 'android') ? (
                        <KeyboardAvoidingView behavior={'padding'} keyboardVerticalOffset={145} />
                    ) : null
                }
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

module.exports = OHChatMainNew;
AppRegistry.registerComponent('OHChatMainNew', () => OHChatMainNew);
