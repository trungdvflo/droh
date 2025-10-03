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
} from 'react-native';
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

var OHPatientInfo = require('./OHPatientInfo');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

import InCallManager from 'react-native-incall-manager';

import * as io from 'socket.io-client';
const socket = io.connect(OHConfig.ohDomainVideoCall, { transports: ['websocket'] });
var socket_connected = true;

const pcPeers = {};
let localStream = null;
var clearId;
var clearIdTimeOut;
var roomID;

import {
    RTCPeerConnection,
    RTCMediaStream,
    RTCIceCandidate,
    RTCSessionDescription,
    RTCView,
    MediaStreamTrack,
    getUserMedia,
    mediaDevices
} from 'react-native-webrtc';

var STUN = {
    urls: 'stun:stun.l.google.com:19302'
};

var TURN = {
    urls: 'turn:numb.viagenie.ca',
    credential: '123456',
    username: 'dqvinh1503@gmail.com'
};

var configuration = {
    iceServers: [STUN, TURN]
};

function getLocalStream(isFront, callback) {
    // let videoSourceId;
    // if (Platform.OS === 'ios') {
    //     MediaStreamTrack.getSources(sourceInfos => {
    //         console.log("sourceInfos: ", sourceInfos);

    //         for (const i = 0; i < sourceInfos.length; i++) {
    //             const sourceInfo = sourceInfos[i];
    //             if (sourceInfo.kind == "video" && sourceInfo.facing == (isFront ? "front" : "back")) {
    //                 videoSourceId = sourceInfo.id;
    //             }
    //         }
    //     });
    // }
    // getUserMedia({
    //     audio: true,
    //     video: {
    //         mandatory: {
    //             minWidth: 640, // Provide your own width, height and frame rate here
    //             minHeight: 360,
    //             minFrameRate: 30,
    //         },
    //         facingMode: (isFront ? "user" : "environment"),
    //         optional: (videoSourceId ? [{ sourceId: videoSourceId }] : []),
    //     }
    // }, function (stream) {
    //     console.log('getUserMedia success', stream);
    //     callback(stream);
    // }, logError);
    mediaDevices.enumerateDevices().then(sourceInfos => {
        console.log(sourceInfos);
        let videoSourceId;
        for (let i = 0; i < sourceInfos.length; i++) {
          const sourceInfo = sourceInfos[i];
          if(sourceInfo.kind == "videoinput" && sourceInfo.facing == (isFront ? "front" : "back")) {
            videoSourceId = sourceInfo.deviceId;
          }
        }
        mediaDevices.getUserMedia({
          audio: true,
          video: {
            mandatory: {
              minWidth: 500, // Provide your own width, height and frame rate here
              minHeight: 300,
              minFrameRate: 30
            },
            facingMode: (isFront ? "user" : "environment"),
            optional: (videoSourceId ? [{sourceId: videoSourceId}] : [])
          }
        })
        .then(stream => {
          // Got stream!
          callback(stream)
        })
        .catch(error => {
          // Log error
        });
      });
}

function join(roomID, data) {

    if (container) container.setForceSpeakerphoneOnIos();

    socket.emit('join', data, function (isSuccess, socketsInRoom) {
        console.log('join', socketsInRoom);
        console.log("Current Socket: %s", socket.id);
        for (const i in socketsInRoom) {
            console.log("Current socketsInRoom full: %s", socketsInRoom[i]);
            console.log("Current socket_connected: %s", socket_connected);
            if (socketsInRoom[i] != socket.id || !socket_connected) {
                console.log("Current socketsInRoom: %s", socketsInRoom[i]);
                var socketId = socketsInRoom[i];
                createPC(socketId, true);
            }
        }
    });
}

function createPC(socketId, isOffer) {
    const pc = new RTCPeerConnection(configuration);
    pcPeers[socketId] = pc;

    pc.onicecandidate = function (event) {
        console.log('onicecandidate', event.candidate);
        if (event.candidate) {
            socket.emit('send-from-client', { 'to': socketId, 'candidate': event.candidate });
        }
    };

    pc.onicecandidateerror = function (event){
        console.log('onicecandidate error', event);
    }

    function createOffer() {
        pc.createOffer().then(desc => {
            console.log('createOffer', desc);
            pc.setLocalDescription(desc).then(() => {
                console.log('setLocalDescription', pc.localDescription);
                socket.emit('send-from-client', { 'to': socketId, 'sdp': pc.localDescription });
            }, logError);
        }, logError);
    }

    pc.onnegotiationneeded = function () {
        console.log('onnegotiationneeded');
        if (isOffer) {
            createOffer();
        }
    }

    pc.oniceconnectionstatechange = function (event) {
        console.log('oniceconnectionstatechange', event.target.iceConnectionState);
        if (event.target.iceConnectionState === 'completed') {
            setTimeout(() => {
                getStats();
            }, 1000);
        }
        if (event.target.iceConnectionState === 'connected') {
            createDataChannel();
        }
    };
    pc.onsignalingstatechange = function (event) {
        console.log('onsignalingstatechange', event.target.signalingState);
    };

    pc.onaddstream = function (event) {
        console.log('onaddstream', event.stream);
        container.setState({ info: 'One peer join!' });
        const remoteList = container.state.remoteList;
        remoteList[socketId] = event.stream.toURL();
        container.setState({ remoteList: remoteList });
        container.onTimeHideButton();
    };
    pc.onremovestream = function (event) {
        console.log('onremovestream', event.stream);
    };

    if (localStream) {
        console.log('addStream_local',localStream);
        pc.addStream(localStream);
    };

    function createDataChannel() {
        if (pc.textDataChannel) {
            return;
        }
        const dataChannel = pc.createDataChannel("text");

        dataChannel.onerror = function (error) {
            console.log("dataChannel.onerror", error);
        };

        dataChannel.onmessage = function (event) {
            console.log("dataChannel.onmessage:", event.data);
            container.receiveTextData({ user: socketId, message: event.data });
        };

        dataChannel.onopen = function () {
            console.log('dataChannel.onopen');
            container.setState({ textRoomConnected: true });
        };

        dataChannel.onclose = function () {
            console.log("dataChannel.onclose");
        };

        pc.textDataChannel = dataChannel;
    }
    return pc;
}

function exchange(data) {
    const fromId = data.from;
    let pc;
    if (fromId in pcPeers) {
        pc = pcPeers[fromId];
    } else {
        pc = createPC(fromId, false);
    }

    if (data.sdp) {
        console.log('exchange sdp', data);
        pc.setRemoteDescription(new RTCSessionDescription(data.sdp), function () {
            if (pc.remoteDescription.type == "offer")
                pc.createAnswer(function (desc) {
                    console.log('createAnswer', desc);
                    pc.setLocalDescription(desc, function () {
                        console.log('setLocalDescription', pc.localDescription);
                        //socket.emit('exchange', {'to': fromId, 'sdp': pc.localDescription });
                        socket.emit('send-from-client', { 'to': fromId, 'sdp': pc.localDescription });
                    }, logError);
                }, logError);
        }, logError);
    } else {
        console.log('exchange candidate', data);
        pc.addIceCandidate(new RTCIceCandidate(data.candidate));
    }
}

function leave(socketId) {
    console.log('leave', socketId);
    const pc = pcPeers[socketId];
    const viewIndex = (pc && pc != null) ? pc.viewIndex : null;
    if (pc && pc != null) {
        pc.close();
    }
    delete pcPeers[socketId];
    const remoteList = container.state.remoteList;
    delete remoteList[socketId]
    container.setState({ remoteList: remoteList });
    container.setState({ info: 'One peer leave!' });
    container.onPeerLeave();
}

socket.on('send-to-client', function (data) {
    console.log('DQV send-to-client' + socket.id);
    exchange(data);
});
socket.on('leave', function (socketId) {
    leave(socketId);
});

socket.on('connect', function (data) {
    getLocalStream(true, function (stream) {
        localStream = stream;
        //container.joinRoom();
        container.setState({ selfViewSrc: stream.toURL() });
        container.setState({ status: 'ready', info: 'Please enter or create room ID' });
    });
});

function logError(error) {
    console.log("logError", error);
}

function getStats() {
    const pc = pcPeers[Object.keys(pcPeers)[0]];
    if ((pc != null) && (pc.getRemoteStreams != null) && (pc.getRemoteStreams() != null) && (pc.getRemoteStreams()[0] != null) && (pc.getRemoteStreams()[0].getAudioTracks()[0] != null)) {
        const track = pc.getRemoteStreams()[0].getAudioTracks()[0];
        console.log('track', track);
        pc.getStats(track, function (report) {
            console.log('getStats report', report);
        }, logError);
    }
}

function callRequest(form, to, _userId) {
    var data = {
        socketid: socket.id,
        from: form,
        to: to,
        user: {
            id: _userId
        }
    }

    socket.emit("call-request", data, function (error, result) {
        if (error) {
            return;
        }
    });

}

socket.on("accept-call", function (data) {
    roomID = data.room;
    data.socketid = socket.id
    join(roomID, data);
    container.onAcceptCall();
    //container.onTimeHideButton();
    container.pingServer();
})

socket.on("decline-to-client", function (data) {
    container.onPeerLeave();
})

let container;

var OHVideoCall = createReactClass({

    keySmallScreen: Math.random(),
    totalSeconds: 0,
    tid: null,
    mixins: [TimerMixin],

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => true });
        return {
            info: 'Initializing',
            status: 'init',
            roomID: '',
            isFront: true,
            selfViewSrc: null,
            remoteList: {},
            textRoomConnected: false,
            textRoomData: [],
            textRoomValue: '',
            isVoice: true,
            isCamera: true,
            isCameraRecv: true,
            showButton: true,
            marginBottomButton: new Animated.Value(40),
            topBackButton: new Animated.Value(0),
            timeCall: "00:00",
            issueMedical: {},
            showPatientInfo: false,
            avatarUrl: "",
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Cuộc gọi Video call');
        //--------------------------------------------------------------------------

        container = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities) => {
            this.setState({
                avatarUrl: (avatar != null) ? avatar : ""
            });
        })
    },

    componentDidMount: function () {

        OHReactToNative.checkRecordPermission((resultRecord) => {
            if (resultRecord) {
                OHReactToNative.checkCameraPermission((resultCamera) => {
                    if (resultCamera) {
                        this.startCall();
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

    startCall: function () {

        if (Platform.OS == "android") {
            InCallManager.setKeepScreenOn(true);
        } else {
            this.setForceSpeakerphoneOnIos();
        }

        TimerMixin.setTimeout(() => {
            this.keySmallScreen = Math.random();
        }, 5000);

        console.log('componentDidMount');
        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        console.log('dataReact:' + dataReact);

        if (dataReact.type == 2 || dataReact.type == "2") {
            if (!socket_connected) {
                socket.connect();
            }
            TimerMixin.setTimeout(() => {
                this.joinRoom();
            }, 1000);
        } else if (dataReact.type == 3 || dataReact.type == "3") {
            TimerMixin.setTimeout(() => {
                if (!socket_connected) {
                    socket.connect();
                }
            }, 500);
            TimerMixin.setTimeout(async () => {
                // AsyncStorage.getItem("ID").then((result) => {
                //     var extra = JSON.parse(dataReact.extra);
                //     callRequest(extra.from, extra.to, result);
                //     this.endCallIfBusy();
                // }).done();
                try {
                    const result = await AsyncStorage.getItem('ID')
                        var extra = JSON.parse(dataReact.extra);
                        callRequest(extra.from, extra.to, result);
                        this.endCallIfBusy();
                  } catch(e) {
                    // error reading value
                  }
            }, 1000);
        }
    },

    setForceSpeakerphoneOnIos: function () {
        if (Platform.OS == "ios") {
            InCallManager.start({
                media: 'video',
                auto: true,
            });
            InCallManager.setKeepScreenOn(true);
        }
    },

    componentWillUnmount: function () {
        this.onEndCall();
        if (clearId) this.clearTimeout(clearId);
        if (clearIdTimeOut) this.clearTimeout(clearIdTimeOut);
    },

    onRightButtonPress: function () {
        try {
            // var userId = "";
            // var dataReact = JSON.parse(this.props.REACT_DEFAULT);
            // var extra = JSON.parse(dataReact.extra);
            // if(extra && extra.from_user && extra.from_user.id) {
            //     userId = extra.from_user.id;
            // }
            // this.ohView.showModalFloatingBottom(<OHPatientInfo userId = {userId}/>, "Thông tin chi tiết");

            this.setState({
                showPatientInfo: true,
            });

        } catch (ex) {

        }
    },

    endCallIfBusy: function () {
        // TimerMixin.setTimeout(
        //     () => {
        //         var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        //         if((dataReact.type != 2 || dataReact.type != "2") && (JSON.stringify(this.state.remoteList) == "{}")) {
        //             this.onEndCall();
        //         }
        //     },
        //     40000
        // );
        clearIdTimeOut = this.setTimeout(
            () => {
                var dataReact = JSON.parse(this.props.REACT_DEFAULT);
                if ((dataReact.type != 2 || dataReact.type != "2") && (JSON.stringify(this.state.remoteList) == "{}")) {
                    this.onEndCall();
                }
            },
            40000
        );
    },

    timeout: false,

    pingServerLoop: function () {
        console.log("this.timeout:" + this.timeout);
        if (!this.timeout) {
            this.timeout = true;
            var data = {
                room: roomID,
            };
            var Me = this;
            console.log("data duration:" + JSON.stringify(data));
            socket.emit("duration", data, function (error, result) {
                if (error && error != null) {
                    console.log("error timeout:" + JSON.stringify(error));
                    Me.timeout = true;
                    return;
                }
                console.log("result :" + JSON.stringify(result));
                Me.timeout = false;
            });
        } else {
            console.log("onEndCall:" + this.timeout);
            this.onEndCall();
        }
    },

    pingServer: function () {

        this.tid = setInterval(this.pingServerLoop, 6000);

    },

    joinRoom() {
        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        console.log('dataReact' + JSON.stringify(dataReact));
        var extra = JSON.parse(dataReact.extra);
        roomID = extra.roomID;
        if (dataReact != null && dataReact != "") {
            var data = {
                from: extra.to,
                to: extra.from,
                socketid: socket.id,
                room: extra.roomID
            }
            console.log('joinRoom' + JSON.stringify(data));
            join(extra.roomID, data);
            this.onAcceptCall();
            //this.onTimeHideButton();
        }
    },

    onPeerLeave() {
        this.onEndCall();
    },

    onAcceptCall() {
        clearId = this.setTimeout(
            () => {
                ++this.totalSeconds;
                var hour = Math.floor(this.totalSeconds / 3600);
                var minute = Math.floor((this.totalSeconds - hour * 3600) / 60);
                var seconds = this.totalSeconds - (hour * 3600 + minute * 60);
                if (hour != 0) {
                    this.renderTimerHour(hour, minute, seconds);
                } else {
                    this.renderTimer(minute, seconds);
                }
                this.onAcceptCall();
            },
            1000
        );
    },

    renderTimerHour(hour, minute, seconds) {
        this.setState({
            timeCall: ((hour < 10) ? ("0" + hour) : hour) + ":" + ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds),
        });
    },

    renderTimer(minute, seconds) {
        this.setState({
            timeCall: ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds),
        });
    },

    _press(event) {
        this.refs.roomID.blur();
        this.setState({ status: 'connect', info: 'Connecting' });
        join(this.state.roomID);
    },

    receiveTextData(_data) {
        var data = JSON.parse(_data.message);
        if (data && (data.type == 4 || data.type == "4")) {
            var value = (data && data.value != null) ? data.value : 1;
            this.setState({
                isCameraRecv: (value == 1)
            })
        }
    },

    onTextData(data) {
        const textRoomData = this.state.textRoomData.slice();
        textRoomData.push(data);
        this.setState({ textRoomData, textRoomValue: '' });
    },

    _textRoomPress() {
        if (!this.state.textRoomValue) {
            return
        }
        const textRoomData = this.state.textRoomData.slice();
        textRoomData.push({ user: 'Me', message: this.state.textRoomValue });
        for (const key in pcPeers) {
            const pc = pcPeers[key];
            pc.textDataChannel.send(this.state.textRoomValue);
        }
        this.setState({ textRoomData, textRoomValue: '' });
    },

    _renderTextRoom() {
        return (
            <View style={styles.listViewContainer}>
                <ListView
                    dataSource={this.ds.cloneWithRows(this.state.textRoomData)}
                    renderRow={rowData => <Text>{`${rowData.user}: ${rowData.message}`}</Text>}
                />
                <TextInput
                    style={{ width: 200, height: 30, borderColor: 'gray', borderWidth: 1 }}
                    onChangeText={value => this.setState({ textRoomValue: value })}
                    value={this.state.textRoomValue}
                />
                <TouchableOpacity
                    onPress={this._textRoomPress}>
                    <Text>Send</Text>
                </TouchableOpacity>
            </View>
        );
    },

    onSwitchCam() {
        if (localStream && localStream.getVideoTracks()) {
            localStream.getVideoTracks().forEach(track => { track._switchCamera(); });
        }
    },

    onMute() {
        const isVoice = !this.state.isVoice;
        this.setState({ isVoice });
        if (localStream && localStream.getAudioTracks() && localStream.getAudioTracks()[0] && localStream.getAudioTracks()[0].enabled != null) {
            localStream.getAudioTracks()[0].enabled = !this.state.isVoice;
        }
    },

    onCameraOff() {
        this.keySmallScreen = Math.random();
        const isCamera = !this.state.isCamera;
        this.setState({ isCamera });
        if (localStream && localStream.getVideoTracks() && localStream.getVideoTracks()[0] && localStream.getVideoTracks()[0].enabled != null) {
            localStream.getVideoTracks()[0].enabled = !this.state.isCamera;
        }
        for (const key in pcPeers) {
            const pc = pcPeers[key];
            if (pc && pc.textDataChannel) {
                var text = {
                    type: 4,
                    value: (this.state.isCamera) ? 0 : 1
                }
                pc.textDataChannel.send(JSON.stringify(text));
            }
        }
    },

    onEndCall() {
        if (this._timer) {
            clearTimeout(this._timer);
            return;
        }
        this._timer = setTimeout(() => {
            clearInterval(this.tid);
            this.clearTimeout(clearIdTimeOut);

            console.log('onEndCall');
            socket_connected = false;

            for (const id in pcPeers) {
                const pc = pcPeers[id];
                if (localStream) {
                    pc && pc.removeStream(localStream);
                }
                pc.close();
            }

            if (localStream && localStream.getTracks()) {
                localStream.getTracks().forEach(track => track.stop());
            }
            if (localStream) {
                localStream.release();
                localStream = null;
            }

            if (socket) socket.close(true);

            var userId = "";

            var dataReact = JSON.parse(this.props.REACT_DEFAULT);
            var extra = JSON.parse(dataReact.extra);
            if (extra && extra.from_user && extra.from_user.id) {
                userId = extra.from_user.id;
            }
            var lockScreen = false;
            if (dataReact && dataReact.lockScreen != null) {
                lockScreen = dataReact.lockScreen;
            }

            if (InCallManager) InCallManager.stop();

            var data = {
                roomId: roomID,
                userId: userId,
                type: 1,
                lockScreen: lockScreen,
            };

            OHReactToNative.broadcastData("updateBalance", "{}");

            // OHContext.replaceActivity("OHVideoCall", "OHMedicalRoot", data);
            OHContext.finishActivity("OHVideoCall", {});
            setTimeout(() => {
                OHContext.startActivity("OHMedicalRoot", data);
            }, 1000);

            if (this.totalSeconds > 0) {
                tracker.trackEvent('Cuộc gọi Video call', 'Bác sĩ đã nhận cuộc gọi - SĐT bệnh nhân: ' + extra.from + ' - SĐT Bác sĩ: ' + extra.to);
            } else {
                tracker.trackEvent('Cuộc gọi Video call', 'Cuộc gọi nhỡ - Bác sĩ không nhận cuộc gọi - SĐT bệnh nhân: ' + extra.from + ' - SĐT Bác sĩ: ' + extra.to);
            }
        }, 100);
    },

    renderSwitchCam() {
        if (!this.state.isCamera) {
            return (<View>
                <View style={{ width: 50, height: 50, marginHorizontal: 10, borderRadius: 25, borderWidth: 1, borderColor: '#FFFFFF50', backgroundColor: '#000000', opacity: 0.2, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', opacity: 0.5, justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={require('../../image/videocall/ic_switch_cam_white.png')} />
                </View>
            </View>);
        } else {
            return (<TouchableOpacity onPress={() => this.onSwitchCam()}>
                <View style={{ width: 50, height: 50, marginHorizontal: 10, borderRadius: 25, borderWidth: 1, borderColor: '#FFF', backgroundColor: '#000000', opacity: 0.3, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={require('../../image/videocall/ic_switch_cam_white.png')} />
                </View>
            </TouchableOpacity>);
        }
    },

    renderMute() {
        return (
            <TouchableOpacity onPress={() => this.onMute()}>
                <View style={{ width: 50, height: 50, marginHorizontal: 10, borderRadius: 25, borderWidth: 1, borderColor: '#FFF', backgroundColor: '#000000', opacity: 0.3, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={(!this.state.isVoice) ? require('../../image/videocall/ic_mic_off_white.png') : require('../../image/videocall/ic_mic_on_white.png')} />
                </View>
            </TouchableOpacity>
        );
    },

    renderCameraOff() {
        return (
            <TouchableOpacity onPress={() => this.onCameraOff()}>
                <View style={{ width: 50, height: 50, marginHorizontal: 10, borderRadius: 25, borderWidth: 1, borderColor: '#FFF', backgroundColor: '#000000', opacity: 0.3, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={(!this.state.isCamera) ? require('../../image/videocall/ic_video_call_off_white.png') : require('../../image/videocall/ic_video_call_white.png')} />
                </View>
            </TouchableOpacity>
        );
    },

    renderEndCall() {
        return (
            <TouchableOpacity onPress={() => this.onEndCall()}>
                <View style={{ width: 70, height: 70, marginHorizontal: 10, borderRadius: 35, borderWidth: 1, borderColor: '#FFF', backgroundColor: 'red', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'contain' }} source={require('../../image/videocall/ic_end_call_white.png')} />
                </View>
            </TouchableOpacity>
        );
    },

    onTimeHideButton() {
        TimerMixin.setTimeout(
            () => {
                if (this.state.marginBottomButton._value == 40) {
                    Animated.parallel([
                        Animated.timing(this.state.marginBottomButton, {
                            toValue: -100,
                            duration: 200
                        }),
                        Animated.timing(this.state.topBackButton, {
                            toValue: - ((Platform.OS === 'android') ? 56 : 76),
                            duration: 200
                        })
                    ]).start();
                }
            },
            3000
        );
    },

    onHideButton() {
        if (this.state.marginBottomButton._value == 40) {
            Animated.parallel([
                Animated.timing(this.state.marginBottomButton, {
                    toValue: -100,
                    duration: 200
                }),
                Animated.timing(this.state.topBackButton, {
                    toValue: -((Platform.OS === 'android') ? 56 : 76),
                    duration: 200
                })
            ]).start();
        } else {
            this.onTimeHideButton()
            Animated.parallel([
                Animated.timing(this.state.marginBottomButton, {
                    toValue: 40,
                    duration: 200
                }),
                Animated.timing(this.state.topBackButton, {
                    toValue: 0,
                    duration: 200
                })
            ]).start();
        }

    },

    renderButton() {
        return (
            <Animated.View style={{ zIndex: 3, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', marginBottom: this.state.marginBottomButton }}>
                {this.renderSwitchCam()}
                {this.renderMute()}
                {this.renderCameraOff()}
                {this.renderEndCall()}
            </Animated.View>
        );

    },

    renderNameTime() {

        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        var name = "";
        var extra = JSON.parse(dataReact.extra);
        if (dataReact.type == 2 || dataReact.type == "2") {
            name = (extra && extra.from_user) ? OHModel.getFullName(extra.from_user) : extra.from;
        } else if (dataReact.type == 3 || dataReact.type == "3") {
            name = extra.name;
        }

        return (
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: ((Platform.OS === 'android') ? 3 : 5), marginLeft: 70 }}>
                <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginTop: (Platform.OS === 'android') ? 3 : 5 }}>
                    <Text style={{ color: 'white' }} numberOfLines={1} >{name}</Text>
                    <Text style={{ color: 'white' }} >{this.state.timeCall}</Text>
                </View>
                <TouchableOpacity style={{ flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', width: 70 }} onPress={() => this.onRightButtonPress()}>
                    <View>
                        <Image style={{ width: 30, height: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'stretch' }} source={require('../../image/videocall/ic_more3.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderNavigation() {
        return (
            <Animated.View style={{ zIndex: 4, position: 'absolute', top: this.state.topBackButton, left: 0, width: widthScreen, height: (Platform.OS === 'android') ? 56 : 76, paddingTop: (Platform.OS === 'android') ? 3 : 20, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', backgroundColor: 'transparent' }}>
                <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (Platform.OS === 'android') ? 56 : 76, paddingTop: (Platform.OS === 'android') ? 3 : 20, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', backgroundColor: '#000000', opacity: 0.3 }} />
                {this.renderNameTime()}
            </Animated.View>
        );

    },

    renderBackground() {
        return (
            <TouchableOpacity underlayColor="transparent" style={{ zIndex: 2, flex: 1, width: widthScreen, height: heightScreen }} onPress={() => this.onHideButton()}>

            </TouchableOpacity>
        );

    },

    renderIncomingCall() {
        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        var extra = (dataReact && dataReact.extra) ? JSON.parse(dataReact.extra) : null;
        var avatar = (extra && extra.avatar) ? extra.avatar : "";
        return (
            <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                {
                    (dataReact && (dataReact.type != 2 || dataReact.type != "2")) ? (
                        <View>
                            <Image style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 1, borderColor: 'white', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(avatar) ? { uri: avatar } : require('../../image/avatar/ic_doctor3.png')} />
                            <Text style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', marginTop: 20, backgroundColor: 'transparent' }} >
                                {'Đang gọi...'}
                            </Text>
                        </View>
                    ) : (<View>
                        <Text style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', marginTop: 20, backgroundColor: 'transparent' }} >
                            {'Đang kết nối...'}
                        </Text>
                    </View>)
                }
            </View>
        );
    },

    _setModalVisible(value) {
        this.setState({
            showPatientInfo: value,
        });
    },

    renderPatientInfo(title) {

        var userId = "";
        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        var extra = JSON.parse(dataReact.extra);
        if (extra && extra.from_user && extra.from_user.id) {
            userId = extra.from_user.id;
        }

        var modalBackgroundStyle = {
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
        };
        return (
            <View style={[styles.containerPatientInfo, modalBackgroundStyle]}>
                <View style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', width: widthScreen, height: heightScreen / 2, backgroundColor: 'white', borderTopWidth: 1, marginBottom: 10, borderColor: OHConfig.borderColor }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', width: widthScreen, height: 40, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <View style={{ height: 40, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
                            <Text style={{ fontSize: 18, marginLeft: 10, color: OHConfig.textColor, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>{title}</Text>
                        </View>
                        <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: 10 }} onPress={() => { this._setModalVisible(false) }}>
                            <Image style={{ width: 20, height: 20, flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', resizeMode: 'stretch' }} source={require('../../image/system/ic_close_alertbar.png')} />
                        </TouchableOpacity>
                    </View>
                    <View style={{ flex: 1 }}>
                        <OHPatientInfo userId={userId} />
                    </View>
                </View>
            </View>
        );
    },

    renderCameraRecvOff() {
        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        var extra = JSON.parse(dataReact.extra);
        var avatar = (extra && extra.from_user && extra.from_user.avatar && extra.from_user.avatar.url) ? extra.from_user.avatar.url : "";
        return (
            <View style={{ position: 'absolute', top: (heightScreen / 2 - 80), left: 0, zIndex: 6, width: widthScreen, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Image style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 1, borderColor: 'white', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(avatar) ? { uri: avatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                <Text style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', backgroundColor: "transparent", fontSize: 24, marginTop: 20 }} >
                    {'Người gọi đã tắt video'}
                </Text>
            </View>
        );
    },

    renderAvatar() {
        return (
            <View style={{ position: 'absolute', top: 76, right: 20, zIndex: 5, width: (widthScreen / 5), height: (heightScreen / 5) }}>
                <View>
                    <Image style={{ width: (widthScreen / 5), height: (widthScreen / 5), borderRadius: (widthScreen / 5) / 2, borderWidth: 1, borderColor: 'white', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: this.state.avatarUrl } : require('../../image/avatar/ic_doctor6.png')} />
                </View>
            </View>
        );
    },

    render() {
        console.log("this.state.remoteList" + JSON.stringify(this.state.remoteList));
        var dataReact = JSON.parse(this.props.REACT_DEFAULT);
        console.log("dataReact:" + JSON.stringify(dataReact));

        let value = '';
        if (JSON.stringify(this.state.remoteList) != "{}") {
            for (key in this.state.remoteList) {
                value = this.state.remoteList[key];
            }
        }

        let valueSmall = '';
        if(this.state.selfViewSrc){
            valueSmall = this.state.selfViewSrc;
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container} backgroundColor={'black'}>
                {
                    (value != '') ? (
                        <RTCView streamURL={value} style={styles.remoteView} />
                    ) : null
                }
                {
                    (Platform.Version > 25) ? ( // ANDROID 8.0
                        (value != '') ? (
                            <RTCView key={this.keySmallScreen} streamURL={valueSmall} style={(this.state.isCamera == true) ? (styles.selfViewSmall) : (styles.selfViewSmallHide) } />
                        ) : null
                    ) : (
                        (this.state.isCamera == true) ? (
                            <RTCView streamURL={valueSmall} style={styles.selfViewSmall} />
                        ) : (
                            <RTCView streamURL={valueSmall} style={styles.selfViewSmallHide} />
                        )
                    )
                }
                {(!this.state.isCamera) ? this.renderAvatar() : null}
                {(!this.state.isCameraRecv) ? this.renderCameraRecvOff() : null}
                {(JSON.stringify(this.state.remoteList) != "{}") ? this.renderBackground() : null}
                {(JSON.stringify(this.state.remoteList) != "{}") ? null : this.renderIncomingCall()}

                {this.renderNavigation()}
                {this.renderButton()}
                {
                    (this.state.showPatientInfo) ?
                        (this.renderPatientInfo("Thông tin chi tiết")) : null

                }
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "black",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "black",
    },
    containerPatientInfo: {
        zIndex: 8,
        position: 'absolute',
        left: 0,
        top: 0,
        height: heightScreen,
        width: widthScreen,
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'flex-end'
    },
    selfView: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: widthScreen,
        height: heightScreen,
    },
    selfViewSmall: {
        position: 'absolute',
        top: 76,
        right: 20,
        width: widthScreen / 5,
        height: heightScreen / 5,
    },
    selfViewSmallHide: {
        position: 'absolute',
        top: heightScreen,
        left: widthScreen,
        width: 0,
        height: 0,
    },
    remoteView: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: widthScreen,
        height: heightScreen,
    },
    listViewContainer: {
        height: 150,
    },
});

module.exports = OHVideoCall;
AppRegistry.registerComponent('OHVideoCall', () => OHVideoCall);
