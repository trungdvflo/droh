/**
 * Created by HieuLe on 23/09/17.
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Text,
    TextInput,
    Image,
    ImageBackground,
    TouchableOpacity,
    KeyboardAvoidingView,
    StyleSheet,
    ScrollView,
    Dimensions,
    Keyboard,
    Platform,
    NativeModules,
    DeviceEventEmitter,
    ImageStore,
    ImageEditor,
    InteractionManager,
    BackHandler
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import OHView from '../../../../component/OHView';
import OHConfig from '../../../../controls/OHConfig';
import OHContext from '../../../../controls/OHContext';
import OHModel from '../../../../controls/OHModel';
import OHHelper from '../../../../utils/OHHelper';
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
import OHSNShareLinkCard from '../ShareLink/OHSNShareLinkCard';
import OHSNPhotoCard from '../Photo/OHSNPhotoCard';
import OHSNVideoCard from '../Video/OHSNVideoCard';
import LinkPreview from 'react-native-link-preview';
import Icon from 'react-native-vector-icons/FontAwesome';
import KeyboardSpacer from 'react-native-keyboard-spacer';
var OHReactToNative = require('../../../../native/OHReactToNative');
import RNFetchBlob from 'react-native-fetch-blob';
var TimerMixin = require('react-timer-mixin');
import RNThumbnail from 'react-native-thumbnail';
import ImageResizer from 'react-native-image-resizer';
import OHTagListProfile from '../../SocialNetwork/ListProfile/OHTagListProfile';

import ImagePicker from 'react-native-image-crop-picker';
// import CameraRollPicker from 'react-native-camera-roll-picker';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
var createReactClass = require('create-react-class');
var OHSocialNetworkPostMain = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function() {
        this.heightInput = 20,
        this.positionMention = 0;
        this.cursorFlagList = [];
        this.cursorFlag = {
            start: 0,
            end: 0
        };
        this.isFocusedStatus =  false;
        this.isLink = false;
        this.isVideo = false;
        this.isImages = JSON.parse(this.props.parameters).imageSelected? true: false;
        this.isPost = JSON.parse(this.props.parameters).imageSelected? false: true;
        return {
            statusText: '',
            hashtag: [],
            tagIds: [], //id users tagged
            imagesSelected: this.isPost? [] : [JSON.parse(this.props.parameters).imageSelected],
            linkUrl: null,
            videoSelected: null,
            imgBase64Video: null,
            visible: false,
            tagText: '',
            heightFadeComponent: 0,
        };
    },

    componentDidMount: function() {
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "ClosePicker",
                "onReceivedBroadCast": this.closePicker
            }
        ]);
    },

    componentWillMount: function() {
        this.overwriteNavBar();
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide);
        tracker.trackScreenView('Social Network - Màn hình đăng bài mới');

        // if (Platform.OS === 'android') {
        //     BackHandler.addEventListener('backPressPost', () => {
        //         OHContext.finishActivity("OHSocialNetworkPostRoot", {});
        //     });
        // }
        //---------------------------------------------------------------------------
        OHReactToNative.broadcastData("StopVideo", "{}");
    },

    componentWillUnmount: function() {
        ImagePicker.clean().then(() => {
            console.log('removed all tmp images from tmp directory');
        }).catch((e) => {
            console.log('Error - ImagePicker.clean()');
        });

        this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener.remove();
        // if (Platform.OS === 'android') {
        //     BackHandler.removeEventListener('backPressPost', () => {});
        // }
    },

    overwriteNavBar: function() {
        let {navigator, parameters} = this.props;
            if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
                let currentRoute = navigator.navigationContext.currentRoute;
                currentRoute.onRightButtonPress = this.onRightButtonPress;
                currentRoute.rightButtonIcon = require("../../../../image/socialnetwork/newsfeed/ic_send_post.png");
                currentRoute.isRightButtonDisable = this.isPost
                navigator.replace(currentRoute);
            }
    },

    shouldComponentUpdate: function(nextProps, nextState) {
        return this.state.statusText !== nextState.statusText
            || this.state.linkUrl !== nextState.linkUrl
            || this.state.imagesSelected !== nextState.imagesSelected
            || this.state.videoSelected !== nextState.videoSelected
            || this.state.heightFadeComponent !== nextState.heightFadeComponent
    },

    _keyboardDidShow: function(e) {
        this.setState({
            heightFadeComponent: e.endCoordinates.height
        });
    },

    _keyboardDidHide: function() {
        this.setState({
            heightFadeComponent: 0
        });
    },

    onRightButtonPress: function() {
        Keyboard.dismiss();

        const { statusText, linkUrl, imagesSelected, videoSelected } = this.state;
        if( statusText || linkUrl || imagesSelected.length > 0 || videoSelected ) {
            // if image(cameraroll & )/video/link
            let ivlhData = linkUrl ? linkUrl : (imagesSelected.length>0 ? imagesSelected : (videoSelected? videoSelected : null))
            this.onPressPost(statusText, ivlhData)
        }
    },

    onPressPost: function(statusText, ivlhData) {
        const { hashtag, imgBase64Video, tagIds } = this.state;
        this.ohView.showProgressBar('Đăng bài viết ...', false, false);
        this.isPost = true
        this.overwriteNavBar()
        var files = [];
        var type = 'image';
        var status = encodeURIComponent(statusText);
        var url = OHConfig.ohDomainSocialNetwork + '/api/post/post-social?content=' + status
        if(hashtag.length > 0) {
            let hashtagString = JSON.stringify(hashtag.slice());
            url = url + '&hashtag=' + encodeURIComponent(hashtagString)
        }
        if(tagIds.length > 0) {
            let tagIdsString = JSON.stringify(tagIds.slice());
            url = url + '&tagIds=' + encodeURIComponent(tagIdsString)
        }
        // var status = statusText.split(' ').join('%20');
        // status = status.split('#').join('');
        if (ivlhData && typeof ivlhData !== 'string'){
            if (ivlhData.length > 0) { // image
                //Resize
                var ivlhDataResize = [];
                for(var i in ivlhData) {
                    var filePath = ivlhData[i].path ? ivlhData[i].path : ivlhData[i].uri;
                    var widthResize = 750;
                    var widthImage = (ivlhData[i] != null && ivlhData[i].width != null) ? ivlhData[i].width : 750;
                    var heightImage = (ivlhData[i] != null && ivlhData[i].height != null) ? ivlhData[i].height : 1334;
                    var heightResize = (widthResize * heightImage) / widthImage;

                    ImageResizer.createResizedImage(filePath, widthResize, heightResize, 'PNG', 100).then((response) => {
                        // response.uri is the URI of the new image that can now be displayed, uploaded...
                        // response.path is the path of the new image
                        // response.name is the name of the new image with the extension
                        // response.size is the size of the new image
                        ivlhDataResize.push(response);
                        if(ivlhDataResize.length == ivlhData.length) {
                            type = 'image'
                            files = ivlhDataResize.map((file) => {
                                var _generateUUID = this._generateUUID();
                                //var data = file.path ? RNFetchBlob.wrap(file.path) : ((file.uri) ? RNFetchBlob.wrap(file.uri) : "");
                                var data = file.path ? RNFetchBlob.wrap(file.path) : ((file.uri) ? RNFetchBlob.wrap(file.uri) : "");
                                return {
                                    name: 'file',
                                    filename: _generateUUID + '.png',
                                    data: data,
                                    // filetype: 'image/png',
                                }
                            });
                            this.uploadImageVideo(files, type, url);
                        }
                    }).catch((err) => {
                        // Oops, something went wrong. Check that the filename is correct and
                        // inspect err to get more details.
                        ivlhDataResize.push([]);
                        if(ivlhDataResize.length == ivlhData.length) {
                            type = 'image'
                            files = ivlhDataResize.map((file) => {
                                var _generateUUID = this._generateUUID()
                                var data = file.path ? RNFetchBlob.wrap(file.path) : ((file.uri) ? RNFetchBlob.wrap(file.uri) : "");
                                return {
                                    name: 'file',
                                    filename: _generateUUID + '.png',
                                    data: data,
                                    // filetype: 'image/png',
                                }
                            });
                            this.uploadImageVideo(files, type, url);
                        }
                    });
                }
            } else {//video
                type = 'video'
                var _generateUUID = this._generateUUID()
                var videoPath = ivlhData.path.replace('file:///private/', '')
                // upload a file from asset is also possible in version >= 0.6.2
                let videoFileFormat = {
                    name : 'file',
                    filename: _generateUUID + '.mp4',
                    data : RNFetchBlob.wrap(videoPath),
                    // filetype: ivlhData.mime
                    // use custom MIME type
                    // type : 'application/mp4',
                }
                let imgThumbFormat = {
                    name: 'file',
                    filename: _generateUUID + '.png',
                    // data: "RNFetchBlob-file:///private/var/mobile/Containers/Data/Application/DE19ADAE-0ED4-430F-9BC5-770A3AA80CC4/tmp/react-native-image-crop-picker/BB51D2E4-E657-4F0A-848F-8925D54A834E.jpg"
                    data: RNFetchBlob.wrap(this.state.videoSelected.thumbnail)
                }
                files.push(videoFileFormat, imgThumbFormat)
                this.uploadImageVideo(files, type, url);
          }
        } else {
            if (ivlhData) { // link
                url = url + '&link=' + encodeURIComponent(ivlhData)
                OHModel.sendMsgToBackend(url, {}, 'POST', this.onDataReceived);
                if(this.ohView) this.ohView.showProgressTopBar();
            } else {
                OHModel.sendMsgToBackend(url, {}, 'POST', this.onDataReceived);
                if(this.ohView) this.ohView.showProgressTopBar();
            }
        }
    },

    uploadImageVideo: async function(files, type, url) {
        const { hashtag, imgBase64Video } = this.state;
        url = url + '&type=' + type;
        // AsyncStorage.getItem("OH_TOKEN").then((result) => {
        //   RNFetchBlob.fetch('POST', url, {
        //       //... some headers,
        //       'Content-Type' : 'multipart/form-data',
        //       "oh_token": result,
        //     //   "thumb": (imgBase64Video)
        //     }, files)
        //     // listen to upload progress event
        //     .uploadProgress((written, total) => {
        //         console.log('uploaded', written / total)
        //         if(this.ohView) this.ohView.showProgressTopBar();

        //     })
        //     // listen to download progress event
        //     .progress((received, total) => {
        //         console.log('progress', received / total)
        //     })
        //     .then((resp) => {
        //         // ...
        //         this.ohView.hideProgressBar();
        //         this.ohView.hideProgressTopBar();
        //         if(JSON.parse(resp.data).result == 'true') {
        //             if(this.ohView) {
        //                 var dataReload = {
        //                     type: "reload"
        //                 }
        //                 OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
        //                 this.setTimeout(
        //                     () => {
        //                         this.ohView.showAlert(
        //                             OHConfig.postSuccessMessage.title,
        //                             OHConfig.postSuccessMessage.message,
        //                             ["Đồng Ý"],
        //                                 (selectedIndex) => {
        //                                 if(selectedIndex == 0) {
        //                                 OHContext.finishActivity("OHSocialNetworkPostRoot", {})
        //                                 }
        //                             }
        //                         )
        //                     },
        //                     800
        //                 );
        //             }
        //         }
        //     })
        //     .catch((err) => {
        //       // ...
        //       this.ohView.hideProgressBar();
        //       this.ohView.hideProgressTopBar();
        //       this.isPost = false
        //       this.overwriteNavBar()
        //       this.setTimeout(
        //           () => {

        //               this.ohView.showAlert(
        //                   "Thất bại",
        //                   "Đã có lỗi xảy ra",
        //                   ["Huỷ"],
        //                       (selectedIndex) => {

        //                   }
        //               )
        //           },
        //           500
        //       );
        //       console.log(err)
        //     })
        //   }).done()
          try {
            const result = await AsyncStorage.getItem('OH_TOKEN')
                RNFetchBlob.fetch('POST', url, {
                    //... some headers,
                    'Content-Type' : 'multipart/form-data',
                    "oh_token": result,
                  //   "thumb": (imgBase64Video)
                  }, files)
                  // listen to upload progress event
                  .uploadProgress((written, total) => {
                      console.log('uploaded', written / total)
                      if(this.ohView) this.ohView.showProgressTopBar();
      
                  })
                  // listen to download progress event
                  .progress((received, total) => {
                      console.log('progress', received / total)
                  })
                  .then((resp) => {
                      // ...
                      this.ohView.hideProgressBar();
                      this.ohView.hideProgressTopBar();
                      if(JSON.parse(resp.data).result == 'true') {
                          if(this.ohView) {
                              var dataReload = {
                                  type: "reload"
                              }
                              OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
                              this.setTimeout(
                                  () => {
                                      this.ohView.showAlert(
                                          OHConfig.postSuccessMessage.title,
                                          OHConfig.postSuccessMessage.message,
                                          ["Đồng Ý"],
                                              (selectedIndex) => {
                                              if(selectedIndex == 0) {
                                              OHContext.finishActivity("OHSocialNetworkPostRoot", {})
                                              }
                                          }
                                      )
                                  },
                                  800
                              );
                          }
                      }
                  })
                  .catch((err) => {
                    // ...
                    this.ohView.hideProgressBar();
                    this.ohView.hideProgressTopBar();
                    this.isPost = false
                    this.overwriteNavBar()
                    this.setTimeout(
                        () => {
      
                            this.ohView.showAlert(
                                "Thất bại",
                                "Đã có lỗi xảy ra",
                                ["Huỷ"],
                                    (selectedIndex) => {
      
                                }
                            )
                        },
                        500
                    );
                    console.log(err)
                  })
          } catch(e) {
            // error reading value
          }
    },

    _generateUUID: function() {
        var d = new Date().getTime();
        var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = (d + Math.random()*16)%16 | 0;
            d = Math.floor(d/16);
            return (c=='x' ? r : (r&0x3|0x8)).toString(16);
        });
        return uuid;
    },

    onDataReceived: function(responseData) {
        console.log("OHSocialNetworkPostMain - onDataReceived");
        if(this.ohView){
            this.ohView.hideProgressBar();
            this.ohView.hideProgressTopBar();
        }

        if (responseData.result == "true") {
            this.setTimeout(() => {
                if(this.ohView){
                    this.ohView.showAlert(
                        OHConfig.postSuccessMessage.title,
                        OHConfig.postSuccessMessage.message,
                        ["Đồng Ý"],
                            (selectedIndex) => {
                            if(selectedIndex == 0) {
                              OHContext.finishActivity("OHSocialNetworkPostRoot", {})
                            }
                        }
                    );
                    this.setTimeout(() => {
                        var dataReload = {
                            type: "reload"
                        }
                        OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
                    }, 500);
                }
            }, 400)
        }else{
            this.setTimeout(() => {
                if(this.ohView){
                    this.ohView.showAlert(
                        'Thất bại',
                        'Đăng tin không thành công',
                        ["Đồng Ý"],
                            (selectedIndex) => {
                            console.log('OHSocialNetworkPostMain - dismiss')
                        }
                    );
                    this.setTimeout(() => {
                        this.isPost = false;
                        this.overwriteNavBar();
                    }, 500);
                }
            }, 400);
        }
    },

    onReplaceTextWithProfileTag: function(tagProfile){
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
            visible:  false,
            tagText: '',
        });
    },

    onSelectionChange: function(e) {
        //get cursor position
        this.cursorFlag = {
            start: e.nativeEvent.selection.start,
            end: e.nativeEvent.selection.end
        };
        this.cursorFlagList.push(this.cursorFlag);
    },

    onChangeTextInput: function(t) {
        const { linkUrl , imagesSelected, videoSelected, tagIds, statusText } = this.state;
        if (t !== '' && ((t && t.length > 0) || linkUrl || imagesSelected.length > 0 || videoSelected )) {
            this.isPost = false;
            var tagIdsTemp = this.onGetTag(t);
            var parts = OHHelper.parseStringToArrayIndex(t);
            var hashtagTemp = [];
            for (var i in parts) {
                var text = parts[i];
                if (/^#[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(text.text) && text.text.length > 1) {
                    hashtagTemp.push(text.text.replace('#', ''))
                }
                // tag user
                if (/^@[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(text.text)) {
                    this.positionMention = t.lastIndexOf(text.text);
                    var tag = text.text.replace('@', '')
                    this.setState({
                        visible:  (text.text.length > 1) ? true : false,
                        tagText:  (text.text.length > 1) ? tag : '',
                        heightInput: 20
                    });
                    break;
                } else {
                    this.setState({
                        visible:  false,
                        tagText:  '',
                    })
                }
            }
            if(imagesSelected.length == 0 && !videoSelected){
                if(!this.isLink) {
                    LinkPreview.getPreview(t)
                    .then(data => {
                        this.isLink = true
                        this.setState({
                        linkUrl: t
                        });
                    }).catch(err => {
                        this.isLink = false
                    });
                }
            } else {
                this.isLink = false;
            }
            this.setState({
                statusText: t,
                hashtag: hashtagTemp,
                tagIds: tagIdsTemp
            }, () => {
                this.overwriteNavBar();
                console.log("done:" + t);
            });
        } else {
            this.isPost = true;
            if(imagesSelected.length > 0 || videoSelected || linkUrl){
                this.isPost = false;
            }
            this.setState({
                statusText: t,
                visible: false,
                tagIds: new Array(),
                hashtag: []
            }, () => {
                this.overwriteNavBar();
                console.log("done:" + t);
            });
        }
        console.log(t)
    },

    indexOfAll: function(array, searchItem) {
      var i = array.indexOf(searchItem);
      // if(array[i - 1] && array[i - 1] != " " && array[i - 1] != null
      //     && array[i + searchItem.length - 1] && array[i + searchItem.length - 1] != " " && array[i + searchItem.length - 1] != null) {
      //     i = -1;
      // }
      indexes = [];
      while (i !== -1) {
        if((array[i - 1] && array[i - 1] != " " && array[i - 1] != null && array[i - 1] != "\n") || (array[i + searchItem.length] && array[i + searchItem.length] != " " && array[i + searchItem.length] != null && array[i + searchItem.length] != "\n")) {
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
        if(statusText !== t) {
            var indexTagOld = -1;
            for(var i in tagIds){
                var tagIdTemp = {};
                // var index = t.lastIndexOf(tagIds[i].text);
                //var indexLast = t.lastIndexOf(tagIds[i].text);
                var indexAll = this.indexOfAll(t, tagIds[i].text);
                if(indexAll.length == 0) {
                  indexAll.push(-1);
                }
                for(var l in indexAll) {
                    var index = indexAll[l];
                    if (index == -1) {
                        for(var j in tagIdsTemp) {
                            if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                tagIdsTemp.splice(j, 1);
                            }
                        }
                        // indexTag--;
                        continue;
                    }
                    if ((index != -1) && (((t[index - 1] != " ") && (t[index - 1] != "") && (t[index - 1] != null)  && (t[index - 1] != "\n")) || ((t[index + tagIds[i].text.length] != " ") && (t[index + tagIds[i].text.length] != "") && (t[index + tagIds[i].text.length] != null) && (t[index + tagIds[i].text.length] != "\n")))) {
                        // tagIdsTemp.splice(indexTag, 1);
                        for(var j in tagIdsTemp) {
                            if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                tagIdsTemp.splice(j, 1);
                            }
                        }
                        // indexTag--;
                        continue;
                    }
                    if(this.cursorFlagList.length > 1 && index != -1) {
                        var cursorStart = this.cursorFlagList[this.cursorFlagList.length - 1].start;
                        var cursorEnd = this.cursorFlagList[this.cursorFlagList.length - 1].end;
                        var tagStart = index;
                        var tagEnd = index + tagIds[i].text.length;
                        var tagStartOld = tagIds[i].start;
                        var tagEndOld = tagIds[i].end;
                        if(cursorStart != cursorEnd) {
                            if(cursorStart >= tagStart && cursorStart <= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for(var j in tagIdsTemp) {
                                    if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else if(cursorEnd >= tagStart && cursorEnd <= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for(var j in tagIdsTemp) {
                                    if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else if(cursorStart <= tagStart && cursorStart <= tagEnd && cursorEnd >= tagStart && cursorEnd >= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for(var j in tagIdsTemp) {
                                    if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1);
                                    }
                                }
                                // indexTag--;
                                continue;
                            } else if(cursorStart >= tagStart && cursorStart <= tagEnd && cursorEnd >= tagStart && cursorEnd <= tagEnd) {
                                // tagIdsTemp.splice(indexTag, 1);
                                for(var j in tagIdsTemp) {
                                    if(tagIdsTemp[j]._id == tagIds[i]._id) {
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
                                for(var j in tagIdsTemp) {
                                    if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                        tagIdsTemp.splice(j, 1, tagIdTemp);
                                    }
                                }
                                //indexTag++;
                                continue;
                            }
                        } else {
                            if(indexAll.length > 1) {
                                if(statusText < t) {
                                    if(tagStart == tagStartOld && tagEnd == tagEndOld) {
                                        var tagIdTemp = {
                                            start: tagStart,
                                            end: tagEnd,
                                            _id: tagIds[i]._id,
                                            text: tagIds[i].text
                                        }
                                        for(var j in tagIdsTemp) {
                                            if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                                tagIdsTemp.splice(j, 1, tagIdTemp);
                                            }
                                        }
                                        // indexTag++;
                                        continue;
                                    }
                                } else {
                                    if(tagStart == tagStartOld && tagEnd == tagEndOld) {
                                        if(tagStart < cursorStart && tagEnd > cursorStart) {
                                            // tagIdsTemp.splice(indexTag, 1);
                                            for(var j in tagIdsTemp) {
                                                if(tagIdsTemp[j]._id == tagIds[i]._id) {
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
                                            for(var j in tagIdsTemp) {
                                                if(tagIdsTemp[j]._id == tagIds[i]._id) {
                                                    tagIdsTemp.splice(j, 1, tagIdTemp);
                                                }
                                            }
                                            // indexTag++;
                                            continue;
                                        }
                                    }
                                }
                            } else {
                                if(tagStart < cursorStart && tagEnd > cursorStart) {
                                    // tagIdsTemp.splice(indexTag, 1);
                                    for(var j in tagIdsTemp) {
                                        if(tagIdsTemp[j]._id == tagIds[i]._id) {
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
                                    for(var j in tagIdsTemp) {
                                        if(tagIdsTemp[j]._id == tagIds[i]._id) {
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

    closePicker: function(){
        if(Platform.OS === "android") {
            ImagePicker.close();
        }
    },

    openPicker: function(selectedImage) {
        this.isPost = false;
        var imagesSelectedTmp = [];
        for(var i in selectedImage){
            imagesSelectedTmp.push(selectedImage[i]);
        }
        this.setState({
            imagesSelected: imagesSelectedTmp,
        }, () => {
            this.overwriteNavBar();
        });
    },

    onPressCamera: function() {
        OHReactToNative.checkPhotoEnabled((resultPhoto) => {
            if(resultPhoto) {
                ImagePicker.openPicker({
                    multiple: true,
                    maxFiles: 5,
                    // smartAlbums: ['PhotoStream'],
                    mediaType: "photo"
                }).then(images => {
                    this.isPost = false;
                    this.setState({
                        imagesSelected: images,
                        linkUrl: null,
                        videoSelected: null,
                    })
                    this.overwriteNavBar()
                });
            } else {
                if(this.ohView){
                    this.ohView.showAlert(
                      "Thông báo",
                      "Bạn chưa mở quyền truy cập Photo. Hãy vào cài đặt để bật tính năng này.",
                      ["CÀI ĐẶT", "HUỶ"],
                      (selectedIndex)=>{
                          if (selectedIndex == 0) {
                              OHReactToNative.gotoSettingPermission();
                          }
                      }
                    );
                }
            }
        });
    },

    onPressPlayCircle: function() {
        OHReactToNative.checkPhotoEnabled((resultPhoto) => {
            if(resultPhoto) {
                ImagePicker.openPicker({
                    multiple: false,
                    mediaType: "video"
                }).then(image => {
                    if(image.mime == "video/3gpp" || image.mime == "video/mp4") {
                        this.ohView.showProgressBar('Đang xử lý video ...');
                        RNThumbnail.get((Platform.OS === "ios") ? image.sourceURL : image.path).then((result) => {
                            this.isPost = false;
                            var newImg = image
                            newImg['thumbnail'] = result.path // thumbnail path
                            Image.getSize(newImg.thumbnail, (width, height) => {
                                var imageSize = {size: {width,height}, offset: {x:0, y: 0}};
                                ImageEditor.cropImage(newImg.thumbnail, imageSize, (imageURI) => {
                                    ImageStore.getBase64ForTag(imageURI, (base64Data) => {
                                        this.ohView.hideProgressBar();
                                        this.setState({
                                            videoSelected: null
                                        }, () => {
                                            this.setTimeout(() => {
                                                this.setState({
                                                    videoSelected: newImg,
                                                    imgBase64Video: base64Data,
                                                    linkUrl: null,
                                                    imagesSelected: [],
                                                });
                                            }, 500);
                                        });
                                        ImageStore.removeImageForTag(imageURI);
                                  }, (reason) => console.log(reason) )
                                }, (reason) => console.log(reason) )
                              }, (reason) => console.log(reason))
                            this.overwriteNavBar()
                        })
                    } else {
                        if(this.ohView) {
                            this.ohView.showAlertBarMessage("Định dạng video không hỗ trợ");
                        }
                    }
                });
            } else {
                if(this.ohView){
                    this.ohView.showAlert(
                      "Thông báo",
                      "Bạn chưa mở quyền truy cập Photo. Hãy vào cài đặt để bật tính năng này.",
                      ["CÀI ĐẶT", "HUỶ"],
                      (selectedIndex)=>{
                          if (selectedIndex == 0) {
                              OHReactToNative.gotoSettingPermission();
                          }
                      }
                    );
                }
            }
        });
    },

    onPressLink: function() {
        if(this.ohView){
            this.ohView.showAlertTextInput("Nhập link bạn muốn chia sẻ!", true, (text) => {
                this.isPost = (text != '') ? false : true;
                this.setState({
                    linkUrl: text,
                    imagesSelected: [],
                    videoSelected: null
                })
                this.overwriteNavBar()
            })
        }
    },

    onErrorPopup: function() {
        const { statusText } = this.state;
        this.ohView.showAlert(
            OHConfig.errorFormatLink.title,
            OHConfig.errorFormatLink.message,
            ["Đồng Ý"],
            (selectedIndex) => {
                this.isPost = (statusText.length > 0 && statusText != '') ? false : true;
                this.setState({
                    linkUrl: null,
                })
                this.overwriteNavBar()
            console.log("OHSocialNetworkPost - Press Ok")
        })
    },

    onRemoveImage: function(i) {
        const { statusText, imagesSelected } = this.state;
        let data = imagesSelected.slice()
        data.splice(i,1)
        if(data.length > 0){
            this.isPost = false;
            this.setState({
                imagesSelected: data,
            })
        } else {
            this.isPost = (statusText.length > 0 && statusText != '') ? false : true;
            this.setState({
                imagesSelected: data,
            })
        }
        this.overwriteNavBar()
    },

    onRemoveVideo: function() {
        const { statusText } = this.state;
        this.isPost = (statusText.length > 0 && statusText != '') ? false : true;
        this.setState({
            videoSelected: null,
        })
        this.overwriteNavBar()
    },

    onRemoveLink: function(){
        const { statusText } = this.state;
        this.isPost = (statusText.length > 0 && statusText != '') ? false : true;
        this.setState({
            linkUrl: null,
        })
        if(this.ohView){
            this.ohView.removeText()
        }
        this.isLink = false;
        this.overwriteNavBar()
    },

    setHeightInput: function(e){
        this.heightInput = (e.nativeEvent.contentSize.height > 160)? 160 : e.nativeEvent.contentSize.height
    },

    renderIcon: function(linkUrl, imagesSelected, videoSelected) {
        console.log("renderIcon");
        const { statusText, tagIds } = this.state
        let parts = OHHelper.parseStringToArrayIndex(statusText.slice());
        var partsTiew = [];
        var partsTmp = "";
        var flag = true;
        var partsTagTmp = "";
        var flagTag = true;
        var index = 0;
        for(var i in parts) {
            if (/^#[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(parts[i].text) && parts[i].text.length > 1) {
                if(partsTmp != "") {
                    partsTiew.push(<Text key={index + partsTmp} style={{}}>{partsTmp}</Text>);
                    partsTmp = "";
                }
                if(partsTagTmp != "") {
                    partsTiew.push(<Text key={index + partsTagTmp} style={{backgroundColor: OHConfig.usertagColor}}>{partsTagTmp}</Text>);
                    partsTagTmp = "";
                }
                partsTiew.push(<Text key={index + parts[i].text} style={{color: OHConfig.hashtagColor}}>{parts[i].text}</Text>);
            } else {
                if(tagIds.length > 0) {
                    var textView = null;
                    var flagTagIds = false;
                    for(var j in tagIds){
                        if(tagIds[j].start <= parts[i].indexFrom && tagIds[j].end - 1 >= parts[i].indexTo) {
                            partsTagTmp = partsTagTmp + parts[i].text;
                            flag = false;
                            flagTagIds = true;
                        }
                    }
                    if(!flagTagIds) {
                        partsTmp = partsTmp + parts[i].text;
                        flagTag = false;
                        flag = true;
                    }
                } else {
                    if(flag) {
                        partsTmp = partsTmp + parts[i].text;
                    }
                }
                if(!flag && partsTmp != "") {
                    partsTiew.push(<Text key={index + partsTmp} style={{}}>{partsTmp}</Text>);
                    partsTmp = "";
                }
                if(!flagTag && partsTagTmp != "") {
                    partsTiew.push(<Text key={index + partsTagTmp} style={{backgroundColor: OHConfig.usertagColor}}>{partsTagTmp}</Text>);
                    partsTagTmp = "";
                }
                if(i == parts.length - 1) {
                    if(!flagTag) {
                        partsTiew.push(<Text key={index + partsTmp} style={{}}>{partsTmp}</Text>);
                        partsTmp = "";
                    }
                    if(!flag) {
                        partsTiew.push(<Text key={index + partsTagTmp} style={{backgroundColor: OHConfig.usertagColor}}>{partsTagTmp}</Text>);
                        partsTagTmp = "";
                    }
                    if(tagIds.length == 0 && flag) {
                        partsTiew.push(<Text key={index + partsTmp} style={{}}>{partsTmp}</Text>);
                        partsTmp = "";
                    }
                }
            }
            index++;
        }
        var heightFC = heightScreen - (this.state.heightFadeComponent + this.heightInput + (Platform.OS === 'android' ? 158 : 105));
        console.log(this.state.tagIds)
        return (
          <View key={"v1"} style={{flex: 1, justifyContent:'space-between', backgroundColor: 'white', paddingBottom: OHModel.bottomIphoneX()}}>
              <View key={"v2"} style={{flex:1, paddingHorizontal: 10, paddingVertical: (Platform.OS === "android") ? 10 : 20}}>
                  <TextInput key={"ti1"}
                      style={{color:'black', fontSize: 16, paddingVertical: 5}}
                      placeholder={'Nhập nội dung đăng tin của bạn'}
                      multiline={true}
                      maxHeight={160}
                      maxLength={1000}
                      onSelectionChange={(e) => this.onSelectionChange(e)}
                      onContentSizeChange={(e) => this.setHeightInput(e)}
                      onChangeText={(t) => this.onChangeTextInput(t)}
                      underlineColorAndroid='transparent'>
                      <Text style={{color: 'black'}}>{partsTiew}</Text>
                  </TextInput>
                  {
                      (this.isVideo) &&
                      <View key={"v3"} style={{flex: 4}}>
                          <OHSNVideoCard key={"ohvc"} videoSelected={videoSelected} removeVideo={this.onRemoveVideo}/>
                      </View>
                  }
              </View>
              {
                  (this.isImages) &&
                  <View key={"v4"}>
                      <OHSNPhotoCard key={"ohpc"} imagesSelected={imagesSelected} removeImage={this.onRemoveImage}/>
                  </View>
              }
              {
                  (this.isLink) &&
                  <View key={"v5"}>
                      <OHSNShareLinkCard key={"ohslc"} url={linkUrl} removeLink={this.onRemoveLink} onErrorPopup={this.onErrorPopup}/>
                  </View>
              }
              <View key={"v6"} style={[styles.bottomSection, {height:50, backgroundColor:'white'}]}>
                  <TouchableOpacity key={"to1"} onPress={() => this.onPressCamera()} disabled={(this.isLink || this.isVideo)}>
                      <Icon key={"ic1"} name='image' color={(this.isLink || this.isVideo) ? '#E6E6E6' : OHConfig.OHColor} size={20} style={{paddingLeft: 10, backgroundColor: 'transparent'}}/>
                  </TouchableOpacity>
                  <TouchableOpacity key={"to2"} onPress={() => this.onPressPlayCircle()} disabled={(this.isLink || this.isImages)}>
                      <Icon key={"ic2"} name='play-circle' color={(this.isLink || this.isImages) ? '#E6E6E6' : OHConfig.OHColor} size={20} style={{paddingLeft: 20, backgroundColor: 'transparent'}}/>
                  </TouchableOpacity>
                  <TouchableOpacity key={"to3"} onPress={() => this.onPressLink()} disabled={(this.isImages || this.isVideo)}>
                      <Icon key={"ic3"} name='link' color={(this.isImages || this.isVideo) ? '#E6E6E6' : OHConfig.OHColor} size={20} style={{paddingLeft: 20, backgroundColor: 'transparent'}}/>
                  </TouchableOpacity>
              </View>
              <View key={"v7"} style={{flex:1, position:'absolute', top: this.heightInput+(Platform.OS==='android'?20:40), width: widthScreen, height: heightFC}} pointerEvents='box-none'>
                  {
                     (this.state.visible) ? <OHTagListProfile key={"ohlp"} style={{flex:1}} tagText={this.state.tagText} tagIds={this.state.tagIds} onReplaceTextWithProfileTag={this.onReplaceTextWithProfileTag}/> : null
                  }
              </View>
              {(Platform.OS === 'android') ? null : <KeyboardSpacer key={"kp"} /> }
          </View>
        )
    },

    render() {
        console.log("render");
        const { linkUrl, imagesSelected, videoSelected } = this.state
        this.isImages = (imagesSelected.length>0) ? true : false
        this.isVideo = (videoSelected) ? true : false
        this.isLink = (linkUrl) ? true : false
        return(
            <OHView key={"ohv"} ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {this.renderIcon(linkUrl, imagesSelected, videoSelected)}
            </OHView>
        )
    }

});

const styles = StyleSheet.create({
    containerSub: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    bottomSection: {
        width: widthScreen,
        borderTopWidth: 1,
        borderColor: OHConfig.borderColor,
        alignItems:'center',
        flexDirection:'row',
        backgroundColor: 'white'
    },
});

module.exports = OHSocialNetworkPostMain;
AppRegistry.registerComponent('OHSocialNetworkPostMain', () => OHSocialNetworkPostMain);
