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
    Animated,
    NetInfo,
    BackHandler,
    Keyboard,
    KeyboardAvoidingView
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');

var OHPatientInfo = require('../VideoCall/OHPatientInfo');

import CustomActions from './OHChatCustomActions';

import SocketIOClient from 'socket.io-client';
import { GiftedChat } from 'react-native-gifted-chat';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHChatMain = createReactClass({

    mixins: [TimerMixin],

    userFromInfo: {},
    userToInfo: {},
    roomId: "",
    roomClosed: false,
    closeSocket: false,
    idLastMess: "",
    page: 1,
    _messagesFull: [],

    getInitialState: function () {
        return {
            messages: [],
            loadEarlier: false,
            isLoadingEarlier: true,
            connectionInfo: '',
            statusFooter: -1,
            loadedMessage: false,
            keyboardHeight: 0,
            brandDeviceId: ''
        };
    },

    componentWillMount: async function () {
        tracker.trackScreenView('Chat với bệnh nhân');
        //--------------------------------------------------------------------------

        this.onConnectSocket(true);
        this.overwriteNavBar();
        this.roomClosed = false;

        var Me = this;
        // AsyncStorage.getItem("USERNAME").then((result) => {
        //     Me.idUser = result;
        // }).done();
        try {
            const result = await AsyncStorage.getItem('USERNAME')
                Me.idUser = result;
        } catch(e) {
            // error reading value
        }

        this.keyboardDidShowListener = Keyboard.addListener(
            'keyboardDidShow',
            this._keyboardDidShow,
        );
        let brand = await DeviceInfo.getBrand();
        let DeviceId = await DeviceInfo.getDeviceId();
        console.log("Brand",brand +'_'+ DeviceId);
        this.setState({brandDeviceId: brand +'_'+ DeviceId})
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
    },

    componentDidMount: function () {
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
        BackHandler.addEventListener('hardwareBackPress', () => {
            console.log("hardwareBackPress");
            OHContext.finishActivity("OHChatRoot", {});
        });
    },

    _keyboardDidShow(e) {
        console.log("keyboard show",e);
        //this.setState({keyboardHeight: e.endCoordinates.height});
        this.setState({keyboardHeight: 300});
    },

    componentWillUnmount: function () {
        this.onEndChat();
        NetInfo.removeEventListener(
            'change',
            this._handleConnectionInfoChange
        );
        BackHandler.removeEventListener('hardwareBackPress', () => { });
        this.keyboardDidShowListener.remove();
    },

    _handleConnectionInfoChange: function (connectionInfo) {
        if (Platform.OS === 'ios') {
            if (connectionInfo.toUpperCase() != 'WIFI') {
                this.setState({
                    connectionInfo: connectionInfo,
                });
                this.onPingSocket();
            }
        }
        if (connectionInfo.toUpperCase() == 'NONE') {
            this.ohView.showAlertBarMessage("Bạn không có kết nối mạng");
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
        var dataReact = JSON.parse(this.props.parameters);
        var extra = JSON.parse(dataReact.extra);
        let { navigator, parameters } = this.props;
        let currentRoute = navigator.navigationContext.currentRoute;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.title = (dataReact) ? extra.name : "Chat";
            currentRoute.onRightButtonPress = this.onRightButtonPress;
            currentRoute.rightButtonIcon = require("../../image/videocall/ic_more3.png");
            //currentRoute.rightButtonTitle = (Platform.OS === 'android') ? '￮ ￮ ￮' : '⚬ ⚬ ⚬';
        }
    },

    onRightButtonPress: function () {
        try {
            var userId = "";
            if (this.userToInfo && this.userToInfo._id) {
                userId = this.userToInfo._id
            }
            this.ohView.showModalFloatingBottom(<OHPatientInfo userId={userId} closeIssue={() => this.onCloseChat()} onPressAdd={() => this.onPressAdd()} />, "Thông tin chi tiết");
        } catch (ex) {

        }
    },

    onCloseChat: function () {
        this.sendMsgToBackendClose();
    },

    onPressAdd: function () {
        var userId = "";
        if (this.userToInfo && this.userToInfo._id) {
            userId = this.userToInfo._id
        }
        var data = {
            roomId: this.room,
            userId: userId,
            type: 2
        };
        OHContext.startActivity("OHMedicalRoot", data);
        if (this.ohView.hideModalFloatingBottom) {
            this.ohView.hideModalFloatingBottom();
        }
    },

    sendMsgToBackendClose: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var dataReact = JSON.parse(this.props.parameters);
        //     var extra = JSON.parse(dataReact.extra);
        //     var url = OHConfig.ohDomain + '/rooms/close';
        //     var _body = {
        //         user: {
        //             id: result,
        //         },
        //         room: this.room,
        //         roomId: (extra && extra.roomId) ? extra.roomId : ""
        //     };
        //     console.log("[React] _body: " + JSON.stringify(_body));
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedClose)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
            if(result !== null) {
                var dataReact = JSON.parse(this.props.parameters);
                var extra = JSON.parse(dataReact.extra);
                var url = OHConfig.ohDomain + '/rooms/close';
                var _body = {
                    user: {
                        id: result,
                    },
                    room: this.room,
                    roomId: (extra && extra.roomId) ? extra.roomId : ""
                };
                console.log("[React] _body: " + JSON.stringify(_body));
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedClose)
            }
        } catch(e) {
            // error reading value
        }
    },

    onDataReceivedClose: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            //this.ohView.showAlertBarMessage("Bạn đã đóng phiên này. Số credit bạn nhận được là 25 credit");
            var userId = "";
            if (this.userToInfo && this.userToInfo._id) {
                userId = this.userToInfo._id
            }
            var data = {
                roomId: this.room,
                userId: userId,
                type: 2
            };
            OHReactToNative.broadcastData("updateBalance", "{}");
            OHContext.replaceActivity("OHChatRoot", "OHMedicalRoot", data);
        } else {
            this.ohView.showAlertBarMessage("Đã có lỗi xảy ra");
        }
    },

    joinRoom: function () {
        var dataReact = JSON.parse(this.props.parameters);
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
            if (result && result.room) {
                Me.roomId = result.roomid;
            }
            setTimeout(() => {
                Me.sendMsgToBackendMessages(result.roomid);
            }, 500);
            OHReactToNative.broadcastData("updateBalance", "{}");
            console.log(result);
        });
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
    },

    sendMsgToBackendMessages: async function (roomid) {
        if (roomid && roomid != "") {
            // AsyncStorage.getItem("ID").then((result) => {
            //     var url = OHConfig.ohDomain + '/messenger/room?page=' + this.page;
            //     var _body = {
            //         "data": {
            //             "room": {
            //                 "id": roomid,
            //             },
            //             "userID": result
            //         }
            //     };
            //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessages);
            // }).done();
            try {
                const result = await AsyncStorage.getItem('ID')
                if(result !== null) {
                    var url = OHConfig.ohDomain + '/messenger/room?page=' + this.page;
                    var _body = {
                        "data": {
                            "room": {
                                "id": roomid,
                            },
                            "userID": result
                        }
                    };
                    OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessages);
                }
            } catch(e) {
                // error reading value
            }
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
                count++;

                var item = arrayMessagesResultTmp[i];
                var type = (item.type) ? item.type : "";
                var idSender = (item && item.sender && item.sender._id) ? item.sender._id : "";
                var usernameSender = (item && item.sender && item.sender.username) ? item.sender.username : "";
                var nameSender = ((item && item.sender) ? OHModel.getFullName(item.sender) : "");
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
            this.setState({
                messages: GiftedChat.append([], _messages),
                statusFooter: status,
                isLoadingEarlier: (responseData.one_health_msg.length != 25),
                loadEarlier: (responseData.one_health_msg.length == 25),
                loadedMessage: true,
            });
            setTimeout(() => {
                OHReactToNative.broadcastData("updateBadeMess", "");
                OHReactToNative.broadcastData("updateBadeMessMain", "");
            }, 600);
        }
    },

    onSend: function (messages = []) {
        console.log("messages[0]:" + JSON.stringify(messages[0]));

        // -----------------------------------------------------------
        // let newMess = {
        //     _id: "0000",
        //     message: (messages[0].text ? messages[0].text : (messages[0].image ? messages[0].image : "")),
        //     sender: {
        //         _id: "1111",
        //         username: messages[0].user._id,
        //         last_name: "",
        //         first_name: ""
        //     },
        //     status: 1,
        //     type: messages[0].text ? 1 : 2,
        //     created_time: messages[0].createdAt,
        //     room: "",
        //     __v: 0,
        //     deleted: 0
        // };
        // this._messagesFull.push(newMess);
        // -----------------------------------------------------------

        if (this.roomClosed) {
            this.showPopupClosed();
            return;
        }

        this.statusFooter = this.state.statusFooter;
        this.setState({
            statusFooter: 0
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
                message: messages[0].text
            }
        }

        var url = OHConfig.ohDomainChat + '/new-message';
        var _body = data;
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedSendMessages);
    },

    onDataReceivedSendMessages: function (responseData) {
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg._id) {
                this.idLastMess = responseData.one_health_msg._id;
            }
            this.setState({
                statusFooter: 1,
            });
        } else {
            if (responseData.error.code == "R004") {
                this.showPopupClosed();
            }
            this.setState({
                statusFooter: this.statusFooter,
            });
        }
    },

    showPopupClosed: function () {
        this.ohView.showAlertBarMessage("Phiên Chat đã đóng. Bạn không thể gửi tin nhắn cho người này.");
    },

    showPopupClosedError: function (error) {
        this.ohView.showAlertBarMessage(error);
    },

    onLoadEarlier: function () {
        // this.setState((previousState) => {
        //     return {
        //         isLoadingEarlier: true,
        //     };
        // });

        // setTimeout(() => {
        //     this.setState({
        //         loadEarlier: false,
        //         isLoadingEarlier: false
        //     });
        // }, 1000); // simulating network

        this.page = this.page + 1;
        this.sendMsgToBackendMessages(this.roomId);
    },

    hideKeyboard: function () {
        if (this.giftedChat && this.giftedChat.onKeyboardHide) {
            this.giftedChat.onKeyboardHide();
        }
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
            <View style={{ width: widthScreen, paddingBottom: 10, paddingRight: 8, justifyContent: 'center', alignItems: 'flex-end' }}>
                <View style={{ borderRadius: 8, backgroundColor: "#B3B3B3", paddingHorizontal: 6, paddingVertical: 3, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 13, height: 13, marginRight: 4, justifyContent: 'center', alignItems: 'center' }} source={imageFooter} />
                    <Text style={{ color: "white", fontSize: 12 }}>
                        {textFooter}
                    </Text>
                </View>
            </View>
        );
    },

    render() {

        var dataReact = JSON.parse(this.props.parameters);
        var extra = JSON.parse(dataReact.extra);
        var user = { _id: (extra.from) || -1 };

        var showFooter = false;
        if (this.state.messages.length > 0) {
            if (this.state.messages[0].user._id == this.idUser) {
                showFooter = true;
            }
        }

        console.log("render_message",this.state.messages);

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <GiftedChat
                    ref={ref => { this.giftedChat = ref; }}
                    messages={this.state.messages}
                    onSend={this.onSend}
                    user={user}
                    loadEarlier={this.state.loadEarlier}
                    onLoadEarlier={this.onLoadEarlier}
                    isLoadingEarlier={this.state.isLoadingEarlier}
                    renderActions={this.renderCustomActions}
                    renderFooter={(showFooter) ? this.renderFooter : null}
                    loadedMessage={this.state.loadedMessage}
                    keyboardShouldPersistTaps={'handled'}
                    placeholder={"Nhập tin nhắn..."}
                    label={"Gửi"}
                    labelLoad={"Xem thêm tin nhắn"}
                />
                {/* <View style={this.state.brandDeviceId == "xiaomi_sdm660" ? {width:"100%",height:this.state.keyboardHeight == 0 ? 30 : 0,backgroundColor:'transparent'} : {}}>
                </View> */}
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        height:500,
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
