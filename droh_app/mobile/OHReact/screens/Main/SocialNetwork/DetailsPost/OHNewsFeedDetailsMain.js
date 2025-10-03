import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Platform,
    KeyboardAvoidingView,
    Dimensions,
    Keyboard,
    BackHandler,
    ImageBackground
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
var OHConfig = require('../../../../controls/OHConfig');
var OHModel = require('../../../../controls/OHModel');
var OHContext = require('../../../../controls/OHContext');
var OHView = require('../../../../component/OHView');
var OHReactToNative = require('../../../../native/OHReactToNative');
import Icon from 'react-native-vector-icons/FontAwesome';
import OHHelper from '../../../../utils/OHHelper';
import OHTagListProfile from '../../SocialNetwork/ListProfile/OHTagListProfile';
var createReactClass = require('create-react-class');
var OHNewsFeedDetailsComment = require('./OHNewsFeedDetailsComment');
var OHNullScreen = require('../../../../component/OHNullScreen');

import KeyboardSpacer from 'react-native-keyboard-spacer';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../../component/OHLoading';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import ImagePicker from 'react-native-image-crop-picker';
import RNFetchBlob from 'react-native-fetch-blob';
import ImageResizer from 'react-native-image-resizer';
import SocketIOClient from 'socket.io-client';

var TimerMixin = require('react-timer-mixin');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

var meee = null;

var OHNewsFeedDetailsMain = createReactClass({

    mixins: [TimerMixin],

    keyOH: 0,

    newestComment: null,
    closeSocket: false,

    propTypes: {

    },

    getInitialState: function () {
        this.heightInput = Platform.OS === 'android' ? 46 : 22,
            this.positionMention = 0;
        this.cursorFlag = 0;
        var data = JSON.parse(this.props.parameters);
        var postId = data._id;
        this.pId = data.pId;
        this.textInputCmt = 0;
        this.cursorFlagList = [];
        return ({
            isLoading: true,
            postId: postId,
            comments: this.comments,
            statusText: "",
            data: null,
            enableSend: false,
            myId: "",
            imagesSelected: [],
            visible: false,
            heightFadeComponent: heightScreen - 64,
            tagText: '',
            tagIds: []
        });
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.SN_MH_XEM_CHI_TIET_BAI_DANG,{note:FacebookAppEventKeys.SN + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Social Network - Màn hình xem chi tiết bài đăng');
        //---------------------------------------------------------------------------
        meee = this;
        OHReactToNative.broadcastData("StopVideo", "{}");
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.setState({
                myId: result
            });
        }
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide);
        this.sendMsgToBackendNewestComments();
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.sendMsgToBackendDetails();
        }, 500);
    },

    componentWillUnmount: function () {
        this.onEndComment();
        if(this.keyboardDidShowListener){
            this.keyboardDidShowListener.remove();
        }
        if(this.keyboardDidHideListener){
            this.keyboardDidHideListener.remove();
        }
        OHContext.removeActivity("OHNewsFeedDetailsMainRoot");
    },

    onConnectSocket: function () {
        this.timeout = false;
        console.log("onConnectSocket: url = " + OHConfig.ohSocialComment);
        this.socket = SocketIOClient.connect(OHConfig.ohSocialComment, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: Infinity,
            jsonp: false
        });
    },

    disconnectSocket: function () {
        this.socket.on('disconnect', function (reason) {
            // Do stuff (probably some jQuery)
            console.log("CommentSocket-disconnect");
            if (!meee.closeSocket) {
                meee.onConnectSocket();
            }
        });
    },

    onEndComment: function () {
        this.closeSocket = true;
        if (this.socket) {
            this.socket.close(true);
            this.socket.disconnect();
        }
    },

    sendNewCommentToBEBySocket: function () {
        if (!this.newestComment) {
            this.newestComment = {
                post: this.state.postId,
                created_time: new Date(),
                userId: this.state.myId
            }
        } else {
            this.newestComment.post = this.state.postId;
            this.newestComment.created_time = new Date();
            this.newestComment.userId = this.state.myId;
        }
        if (this.socket) {
            this.socket.emit("detail-post", this.newestComment, function (result, data) {
                console.log("detail-post-socket1:" + data);
            });
        }
    },

    waitForComment: function () {
        this.socket.on("comment", function (result) {
            console.log("comment-socket:" + result);
            if (result && result.post._id == meee.state.postId) {
                OHReactToNative.broadcastData("addComment", JSON.stringify(result));
            }
        });
    },

    sendMsgToBackendNewestComments: function () {
        var url = OHConfig.ohDomainSocialNetwork + '/api';
        if (this.state.postId) {
            var idUser = this.state.postId;
            var _body = {
                query: "{ Comments( postId :\"" + idUser + "\" limit: " + 1 + " page: 1" + " skip : 0" + " sorts :\"created_time_DES\" ) { _id creator { _id first_name last_name username avatar { url } active type} tagIds { start end text _id } content image created_time edited comment_count like_count liked} }"
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedNewestComments)
        }
    },

    onDataReceivedNewestComments: function (responseData) {
        console.log("[React] Received NewestComments: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.newestComment = (responseData && responseData.one_health_msg && responseData.one_health_msg.Comments
                && responseData.one_health_msg.Comments.length > 0) ?
                responseData.one_health_msg.Comments[responseData.one_health_msg.Comments.length - 1] : null;
        }
        this.onConnectSocket();
        this.sendNewCommentToBEBySocket();
        this.waitForComment();
        this.disconnectSocket();
    },

    _keyboardDidShow: function (e) {
        this.setState({
            heightFadeComponent: e.endCoordinates.height
        });
    },

    _keyboardDidHide: function () {
        this.setState({
            heightFadeComponent: 0
        });
    },

    sendMsgToBackendDetails: function () {
        this.setTimeout(() => { // FIX BackEnd not response
            this.setState({
                isLoading: false
            });
        }, 10000);

        var url = OHConfig.ohDomainSocialNetwork + '/api';
        var _body = {
            query: "{Post(_id :\"" + this.state.postId + "\" ){ _id content creator {first_name last_name avatar { url } _id type} hashtag tagIds { start end text _id } images { _id url width height } video { url thumbnail } created_time liked followed like_count comment_count	type	link}}",
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDetails);
    },

    onDataReceivedDetails: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                data: responseData.one_health_msg.Post,
                isLoading: false
            })
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onTextInputFocus: function (e) {
        this.setTimeout(
            () => {
                OHReactToNative.broadcastData("scrollToBottom", "{}");
            },
            500
        );
    },

    onReplaceTextWithProfileTag: function (tagProfile) {
        //replace

        var mentionText = OHModel.getFullName(tagProfile);

        var statusTextTemp = this.state.statusText.slice()
        var n = statusTextTemp.lastIndexOf(`@${this.state.tagText}`)
        statusTextTemp = statusTextTemp.slice(0, n) + statusTextTemp.slice(n).replace(`@${this.state.tagText}`, mentionText);

        var userTagTemp = this.onGetTag(statusTextTemp);
        //var userTagTemp = this.state.tagIds.slice()

        var mentionTemp = {
            start: this.positionMention,
            end: this.positionMention + mentionText.length,
            text: mentionText,
            _id: tagProfile._id
        }
        userTagTemp.push(mentionTemp)

        this.setState({
            statusText: statusTextTemp + ' ',
            tagIds: userTagTemp,
            visible: false,
            tagText: '',
        });
    },

    onChangeText: function (t) {
        this.onChangeTextFunc(t);
    },

    onChangeTextFunc: function (t) {
        const { tagIds, statusText } = this.state;
        if (t !== '' && t && t.length > 0) {
            var tagIdsTemp = this.onGetTag(t);

            var parts = OHHelper.parseStringToArrayIndex(t);
            var flagVisible = false;
            for (var i in parts) {
                var text = parts[i];
                if (/^@[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(text.text)) {
                    this.positionMention = t.lastIndexOf(text.text);
                    var tag = text.text.replace('@', '');
                    flagVisible = true;
                    break;
                } else {

                }
            }
            if (flagVisible) {
                this.setState({
                    visible: (text.text.length > 1) ? true : false,
                    tagText: (text.text.length > 1) ? tag : '',
                    heightInput: 20,
                    statusText: t,
                    tagIds: tagIdsTemp,
                    enableSend: true
                });
            } else {
                this.setState({
                    visible: false,
                    tagText: '',
                    statusText: t,
                    tagIds: tagIdsTemp,
                    enableSend: true
                });
            }
        } else {
            let canSend = false;
            if (this.state.imagesSelected.length > 0) {
                canSend = true;
            }
            this.setState({
                statusText: t,
                visible: false,
                tagIds: new Array(),
                enableSend: canSend,
            });
        }
    },

    indexOfAll: function (array, searchItem) {
        var i = array.indexOf(searchItem);
        indexes = [];
        while (i !== -1) {
            if ((array[i - 1] && array[i - 1] != " " && array[i - 1] != null && array[i - 1] != "\n") || (array[i + searchItem.length] && array[i + searchItem.length] != " " && array[i + searchItem.length] != null && array[i + searchItem.length] != "\n")) {
            } else {
                indexes.push(i);
            }
            i = array.indexOf(searchItem, ++i);
        }
        return indexes;
    },

    onGetTag: function (t) {
        const { tagIds, statusText } = this.state;
        var tagIdsTemp = tagIds.slice();
        if (statusText !== t) {
            var indexTagOld = -1;
            for (var i in tagIds) {
                var tagIdTemp = {};
                var indexAll = this.indexOfAll(t, tagIds[i].text);
                if (indexAll.length == 0) {
                    indexAll.push(-1);
                }
                for (var l in indexAll) {
                    var index = indexAll[l];
                    if (index == -1) {
                        for (var j in tagIdsTemp) {
                            if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                tagIdsTemp.splice(j, 1);
                            }
                        }
                        // indexTag--;
                        continue;
                    }
                    if ((index != -1) && (((t[index - 1] != " ") && (t[index - 1] != "") && (t[index - 1] != null) && (t[index - 1] != "\n")) || ((t[index + tagIds[i].text.length] != " ") && (t[index + tagIds[i].text.length] != "") && (t[index + tagIds[i].text.length] != null) && (t[index + tagIds[i].text.length] != "\n")))) {
                        // tagIdsTemp.splice(indexTag, 1);
                        for (var j in tagIdsTemp) {
                            if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                tagIdsTemp.splice(j, 1);
                            }
                        }
                        // indexTag--;
                        continue;
                    }
                    if (this.cursorFlagList.length > 1 && index != -1) {
                        var cursorStart = this.cursorFlagList[this.cursorFlagList.length - 1].start;
                        var cursorEnd = this.cursorFlagList[this.cursorFlagList.length - 1].end;
                        var tagStart = index;
                        var tagEnd = index + tagIds[i].text.length;
                        var tagStartOld = tagIds[i].start;
                        var tagEndOld = tagIds[i].end;
                        if (cursorStart != cursorEnd) {
                            if (cursorStart >= tagStart && cursorStart <= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for (var j in tagIdsTemp) {
                                    if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else if (cursorEnd >= tagStart && cursorEnd <= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for (var j in tagIdsTemp) {
                                    if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else if (cursorStart <= tagStart && cursorStart <= tagEnd && cursorEnd >= tagStart && cursorEnd >= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for (var j in tagIdsTemp) {
                                    if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else if (cursorStart >= tagStart && cursorStart <= tagEnd && cursorEnd >= tagStart && cursorEnd <= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for (var j in tagIdsTemp) {
                                    if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else {
                                var tagIdTemp = {
                                    start: tagStart,
                                    end: tagEnd,
                                    _id: tagIds[i]._id,
                                    text: tagIds[i].text
                                }
                                // tagIdsTemp.splice(indexTag, 1, tagIdTemp);
                                for (var j in tagIdsTemp) {
                                    if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1, tagIdTemp);
                                    }
                                }
                                //indexTag++;
                                continue;
                            }
                        } else {
                            if (indexAll.length > 1) {
                                if (statusText < t) {
                                    if (tagStart == tagStartOld && tagEnd == tagEndOld) {
                                        var tagIdTemp = {
                                            start: tagStart,
                                            end: tagEnd,
                                            _id: tagIds[i]._id,
                                            text: tagIds[i].text
                                        }
                                        for (var j in tagIdsTemp) {
                                            if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                                tagIdsTemp.splice(j, 1, tagIdTemp);
                                            }
                                        }
                                        // indexTag++;
                                        continue;
                                    }
                                } else {
                                    if (tagStart == tagStartOld && tagEnd == tagEndOld) {
                                        if (tagStart < cursorStart && tagEnd > cursorStart) {
                                            // tagIdsTemp.splice(indexTag, 1);
                                            for (var j in tagIdsTemp) {
                                                if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                                    tagIdsTemp.splice(j, 1);
                                                }
                                            }
                                            // indexTag--;
                                            continue;
                                        } else {
                                            var tagIdTemp = {
                                                start: tagStart,
                                                end: tagEnd,
                                                _id: tagIds[i]._id,
                                                text: tagIds[i].text
                                            }
                                            for (var j in tagIdsTemp) {
                                                if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                                    tagIdsTemp.splice(j, 1, tagIdTemp);
                                                }
                                            }
                                            // indexTag++;
                                            continue;
                                        }
                                    }
                                }
                            } else {
                                if (tagStart < cursorStart && tagEnd > cursorStart) {
                                    // tagIdsTemp.splice(indexTag, 1);
                                    for (var j in tagIdsTemp) {
                                        if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                            tagIdsTemp.splice(j, 1);
                                        }
                                    }
                                    // indexTag--;
                                    continue;
                                } else {
                                    var tagIdTemp = {
                                        start: tagStart,
                                        end: tagEnd,
                                        _id: tagIds[i]._id,
                                        text: tagIds[i].text
                                    }
                                    for (var j in tagIdsTemp) {
                                        if (tagIdsTemp[j]._id == tagIds[i]._id) {
                                            tagIdsTemp.splice(j, 1, tagIdTemp);
                                        }
                                    }
                                    // indexTag++;
                                    continue;
                                }
                            }
                        }
                    }
                }
            }
        }
        return tagIdsTemp;
    },

    onSelectionChange: function (e) {
        //get cursor position
        this.cursorFlag = {
            start: e.nativeEvent.selection.start,
            end: e.nativeEvent.selection.end
        };
        this.cursorFlagList.push(this.cursorFlag);
    },

    addComment: function (data) {
        OHReactToNative.broadcastData("addComment", JSON.stringify(data));
    },

    onPressSend: function () {
        Keyboard.dismiss();
        this.setTimeout(() => {
            if (this.state.statusText != "") {
                this.setState({
                    enableSend: true
                });
            }
        }, 10000);
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                this.textInputCmt++;
                this.setState({
                    enableSend: false
                }, () => {
                    this.sendMsgToBackendComment(this.state.statusText);
                });
            } else {
                meee.ohView.showAlert(
                    "Thông báo",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
                    ["ĐỒNG Ý", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHContext.startActivity("OHAccountUserInfoRoot", {});
                        } else {

                        }
                    }
                );
            }
        });
    },

    sendMsgToBackendComment: function (cmt) {
        if (this.state.imagesSelected && this.state.imagesSelected.length > 0) {
            var filePath = this.state.imagesSelected[0].path ? this.state.imagesSelected[0].path : this.state.imagesSelected[0].uri;
            var widthResize = 750;
            var widthImage = (this.state.imagesSelected[0] != null && this.state.imagesSelected[0].width != null) ? this.state.imagesSelected[0].width : 750;
            var heightImage = (this.state.imagesSelected[0] != null && this.state.imagesSelected[0].height != null) ? this.state.imagesSelected[0].height : 1334;
            var heightResize = (widthResize * heightImage) / widthImage;
            var ivlhDataResize = [];
            ImageResizer.createResizedImage(filePath, widthResize, heightResize, 'PNG', 100).then((response) => {
                // response.uri is the URI of the new image that can now be displayed, uploaded...
                // response.path is the path of the new image
                // response.name is the name of the new image with the extension
                // response.size is the size of the new image
                ivlhDataResize.push(response);
                if (ivlhDataResize.length == 1) {
                    type = 'image'
                    var generateUUID = OHModel.generateUUID();
                    //var data = this.state.imagesSelected[0].path ? RNFetchBlob.wrap(this.state.imagesSelected[0].path) : ((this.state.imagesSelected[0].uri) ? RNFetchBlob.wrap(this.state.imagesSelected[0].uri) : "");
                    var data = ivlhDataResize[0].path ? RNFetchBlob.wrap(ivlhDataResize[0].path) : ((ivlhDataResize[0].uri) ? RNFetchBlob.wrap(ivlhDataResize[0].uri) : "");
                    var files = [{
                        name: 'file',
                        filename: generateUUID + '.png',
                        data: data,
                    }];
                    this.uploadImageVideo(files, type, cmt);
                }
            }).catch((err) => {
                // Oops, something went wrong. Check that the filename is correct and
                // inspect err to get more details.
                if (this.ohView) {
                    this.ohView.showAlertBarMessage("Đã có lỗi xảy ra");
                }
            });
        } else {
            var cmtEncode = encodeURIComponent(cmt);
            var url = OHConfig.ohDomainSocialNetwork + '/api/comment/new_create/' + this.state.postId + '?content=' + cmtEncode;
            if (this.state.tagIds.length > 0) {
                let tagIdsString = JSON.stringify(this.state.tagIds.slice());
                url = url + '&tagIds=' + encodeURIComponent(tagIdsString)
            }
            OHModel.sendMsgToBackend(url, {}, 'POST', this.onDataReceivedComment);
            if (this.ohView) this.ohView.showProgressTopBar();
        }
    },

    async uploadImageVideo(files, type, cmt) {
        var cmtEncode = encodeURIComponent(cmt);
        var url = OHConfig.ohDomainSocialNetwork + '/api/comment/new_create/' + this.state.postId + '?content=' + cmtEncode;
        if (this.state.tagIds.length > 0) {
            let tagIdsString = JSON.stringify(this.state.tagIds.slice());
            url = url + '&tagIds=' + encodeURIComponent(tagIdsString)
        }
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            RNFetchBlob.fetch('POST', url, {
                'Content-Type': 'multipart/form-data',
                "oh_token": result,
            }, files)
                .uploadProgress((written, total) => {
                    console.log('uploaded', written / total)
                    if (this.ohView) this.ohView.showProgressTopBar();
                })
                .progress((received, total) => {
                    console.log('progress', received / total)
                })
                .then((responseData) => {
                    // ...
                    this.setTimeout(
                        () => {
                            this.ohView.hideProgressTopBar();
                        },
                        300
                    );
                    if (JSON.parse(responseData.data).result == 'true') {
                        if (this.ohView) {
                            this.setState({
                                statusText: "",
                                tagIds: [],
                                imagesSelected: []
                            }, () => {
                                try {
                                    this.addComment(JSON.parse(responseData.data).one_health_msg);
                                    ImagePicker.clean().then(() => {
                                        console.log('removed all tmp images from tmp directory');
                                    }).catch((e) => {
                                        console.log('Error - ImagePicker.clean()');
                                    });
                                } catch (ex) {

                                }
                            });
                        } else {
                            this.setTimeout(
                                () => {
                                    if (this.ohView) {
                    this.ohView.showAlert(
                                        "Thất bại",
                                        "Đã có lỗi xảy ra",
                                        ["HỦY"],
                                        (selectedIndex) => {

                                        }
                                    )}
                                },
                                500
                            );
                        }
                    }
                })
                .catch((err) => {
                    this.setTimeout(
                        () => {
                            this.ohView.hideProgressTopBar();
                        },
                        300
                    );
                    this.setTimeout(
                        () => {

                            if (this.ohView) {
                    this.ohView.showAlert(
                                "Thất bại",
                                "Đã có lỗi xảy ra",
                                ["HỦY"],
                                (selectedIndex) => {

                                }
                            )}
                        },
                        500
                    );
                });
        }
    },

    onDataReceivedComment: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        this.setTimeout(() => {
            this.ohView.hideProgressTopBar();
        }, 300);
        if (responseData.result == "true") {
            this.setState({
                statusText: "",
                tagIds: []
            }, () => {
                this.addComment(responseData.one_health_msg);
            })
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thất bại",
                (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    },

    openPicker: function (selectedImage) {
        var imagesSelectedTmp = [];
        for (var i in selectedImage) {
            imagesSelectedTmp.push(selectedImage[i]);
        }
        var enableSend = false;
        if ((this.state.statusText && this.state.statusText != "") || (imagesSelectedTmp && imagesSelectedTmp.length > 0)) {
            enableSend = true;
        } else {
            enableSend = false;
        }

        this.setState({
            imagesSelected: imagesSelectedTmp,
            enableSend: enableSend
        });
    },

    onPressRemove: function (i) {
        const { imagesSelected } = this.state;
        let data = imagesSelected.slice()
        data.splice(i, 1);
        var enableSend = false;
        if ((this.state.statusText && this.state.statusText != "") || (data && data.length > 0)) {
            enableSend = true;
        } else {
            enableSend = false;
        }
        this.setState({
            imagesSelected: data,
            enableSend: enableSend
        })
    },

    onPressImage: function () {
        ImagePicker.openPicker({
            multiple: true,
            maxFiles: 1,
            mediaType: "photo"
        }).then(images => {
            this.setState({
                imagesSelected: images,
                enableSend: true
            });
        });
    },

    setHeightInput: function (e) {
        this.heightInput = (e.nativeEvent.contentSize.height > 100) ? 100 : e.nativeEvent.contentSize.height
    },

    renderBody: function () {
        if (this.state.imagesSelected && this.state.imagesSelected.length > 0) {
            var pathImage = this.state.imagesSelected[0].path ? this.state.imagesSelected[0].path : this.state.imagesSelected[0].uri
        }
        let tagIds = this.state.tagIds;
        let parts = OHHelper.parseStringToArrayIndex(this.state.statusText.slice());
        // highlight hashtags & users tagged
        var partsTiew = [];
        var partsTmp = "";
        var flag = true;
        var partsTagTmp = "";
        var flagTag = true;
        var index = 0;
        for (var i in parts) {
            if (tagIds.length > 0) {
                var textView = null;
                var flagTagIds = false;
                for (var j in tagIds) {
                    if (tagIds[j].start <= parts[i].indexFrom && tagIds[j].end - 1 >= parts[i].indexTo) {
                        partsTagTmp = partsTagTmp + parts[i].text;
                        flag = false;
                        flagTagIds = true;
                    }
                }
                if (!flagTagIds) {
                    partsTmp = partsTmp + parts[i].text;
                    flagTag = false;
                    flag = true;
                }
            } else {
                if (flag) {
                    partsTmp = partsTmp + parts[i].text;
                }
            }
            if (!flag && partsTmp != "") {
                partsTiew.push(<Text key={index + partsTmp} style={{ fontSize: 16 }}>{partsTmp}</Text>);
                partsTmp = "";
            }
            if (!flagTag && partsTagTmp != "") {
                partsTiew.push(<Text key={index + partsTagTmp} style={{ backgroundColor: OHConfig.usertagColor, fontSize: 16 }}>{partsTagTmp}</Text>);
                partsTagTmp = "";
            }
            if (i == parts.length - 1) {
                if (!flagTag) {
                    partsTiew.push(<Text key={index + partsTmp} style={{ fontSize: 16 }}>{partsTmp}</Text>);
                    partsTmp = "";
                }
                if (!flag) {
                    partsTiew.push(<Text key={index + partsTagTmp} style={{ backgroundColor: OHConfig.usertagColor, fontSize: 16 }}>{partsTagTmp}</Text>);
                    partsTagTmp = "";
                }
                if (tagIds.length == 0 && flag) {
                    partsTiew.push(<Text key={index + partsTmp} style={{ fontSize: 16 }}>{partsTmp}</Text>);
                    partsTmp = "";
                }
            }
            index++;
        }
        var heightFC = heightScreen - (this.state.heightFadeComponent + this.heightInput + (Platform.OS === 'android' ? 103 : 88));
        return (
            <View key={"v1"} style={{ flex: 1, backgroundColor: 'white' }}>
                <View key={"v2"} style={{ flex: 1, backgroundColor: 'white' }}>
                    <OHNewsFeedDetailsComment key={"ohcm1" + this.keyOH} myId={this.state.myId} pId={this.pId} data={this.state.data} navigator={this.props.navigator} />
                </View>
                <View key={"v3"} style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: 'white' }}>
                    {
                        (this.state.imagesSelected && this.state.imagesSelected.length > 0) ? (
                            <View key={"v4"} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: widthScreen, borderTopWidth: 1, padding: 7, margin: 0, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                                <ImageBackground key={"i1"} style={styles.imageAttachment} source={{ uri: pathImage }}>
                                    <TouchableOpacity key={"to1"}
                                        onPress={() => this.onPressRemove(this.state.imagesSelected[0])}
                                        style={{ alignSelf: 'flex-end', padding: 6 }}
                                    >
                                        <Icon key={"ic1"} name='times-circle' color={'#F96268'} size={20} style={{ paddingLeft: 10, backgroundColor: 'transparent' }} />
                                    </TouchableOpacity>
                                </ImageBackground>
                            </View>
                        ) : null
                    }
                    <View key={"v5"} style={{ flexDirection: 'row', alignSelf: 'flex-end', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: OHModel.bottomIphoneX(), width: widthScreen, borderTopWidth: 1, paddingLeft: 10, padding: 0, margin: 0, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                        <TouchableOpacity key={"to2"} style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', marginRight: 6, marginTop: 10 }} onPress={() => this.onPressImage()} >
                            <Image key={"i2"} style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: 25, height: 25, marginRight: 5 }} source={require('../../../../image/socialnetwork/ic_picture_circle.png')} />
                        </TouchableOpacity>
                        <View key={"v6"} style={{ flex: 1, borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, margin: 0, padding: 0, marginVertical: 5 }}>
                            <TextInput
                                key={this.textInputCmt}
                                style={{ color: OHConfig.textColor, fontSize: 16, margin: 0, padding: 0, paddingHorizontal: 5, paddingVertical: 5 }}
                                maxLength={500}
                                maxHeight={100}
                                onFocus={(e) => this.onTextInputFocus(e)}
                                multiline={true}
                                placeholder={"Nhập bình luận"}
                                underlineColorAndroid={"transparent"}
                                onSelectionChange={(e) => this.onSelectionChange(e)}
                                onContentSizeChange={(e) => this.setHeightInput(e)}
                                onChangeText={(text) => this.onChangeText(text)}>
                                <Text style={{ color: OHConfig.textColor, fontSize: 16 }}>{partsTiew}</Text>
                            </TextInput>
                        </View>
                        {
                            (this.state.enableSend) ? (
                                <TouchableOpacity key={"to3"} onPress={() => this.onPressSend()} >
                                    <Text key={"t1"} style={{ marginHorizontal: 20, fontSize: 18, fontWeight: 'bold', color: "#0080FF", marginTop: 10 }}>
                                        {"Gửi"}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                    <View key={"v7"}>
                                        <Text key={"t2"} style={{ marginHorizontal: 20, fontSize: 18, fontWeight: 'bold', color: OHConfig.secondTextColor, marginTop: 10 }}>
                                            {"Gửi"}
                                        </Text>
                                    </View>
                                )
                        }
                    </View>
                </View>
                <View key={"v8"} style={{ flex: 1, position: 'absolute', top: 0, width: widthScreen, height: heightFC }} pointerEvents='box-none'>
                    {
                        (this.state.visible) ? <OHTagListProfile key={"ohlp1"} style={{ flex: 1 }} tagText={this.state.tagText} tagIds={this.state.tagIds} onReplaceTextWithProfileTag={this.onReplaceTextWithProfileTag} /> : null
                    }
                </View>
                {(Platform.OS === 'android') ? null : <KeyboardSpacer />}
            </View>
        );
    },

    renderLoading() {
        return (
            <OHLoading type={4} number={1} />
        );
    },

    renderEmpty() {
        return (
            <OHNullScreen text={"Không tìm thấy dữ liệu"} />
        );
    },

    render() {
        let view = null;
        if (this.state.data) {
            view = this.renderBody();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }

        return (
            <OHView key={"ohv1"} ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    imageAttachment: {
        height: 80,
        width: 80,
        borderWidth: 1,
        borderColor: '#ccc'
    }
})
module.exports = OHNewsFeedDetailsMain;
AppRegistry.registerComponent('OHNewsFeedDetailsMain', () => OHNewsFeedDetailsMain);
