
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
    RefreshControl,
    ListView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/EvilIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';

var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHContext = require('../../../../controls/OHContext')

var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');
var OHSocialNetworkTitle = require('./OHSocialNetworkTitle');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

import {CachedImage} from "react-native-img-cache";

import BottomSheet from 'react-native-bottomsheet';

var OHSocialNetworkAvatar = createReactClass({

    mixins: [TimerMixin],
    idAvatar: Math.random(),

    getInitialState: function () {
        this.deleteID = "";

        return {
            following: this.props.following,
            myId: this.props.myId,
            listUserType: []
        };
    },

    componentWillMount: async function () {

        // AsyncStorage.getItem("CONFIGS").then((result) => {
        //     if (result) {
        //         let temp = JSON.parse(result);
        //         this.setState({
        //             listUserType: (temp.user_conf ? temp.user_conf : [])
        //         });
        //     }
        // }).done();
        try {
            const result = await AsyncStorage.getItem('CONFIGS')
                if (result) {
                    let temp = JSON.parse(result);
                    this.setState({
                        listUserType: (temp.user_conf ? temp.user_conf : [])
                    });
                }
          } catch(e) {
            // error reading value
          }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.following !== newProps.following) {
            this.setState({
                following: newProps.following,
            });
        }
        if (this.props.myId !== newProps.myId) {
            this.setState({
                myId: newProps.myId,
            });
        }
    },

    onPressAvatar: function () {
        const { creator, time, pId, data } = this.props;
        const { myId } = this.state;
        var routeName = this.props.navigator.navigationContext._currentRoute.name
        if (myId == creator._id && myId == pId) { // vo profile chính mình
            return console.log('OHSocialNetworkProfileMain - onPressAvatar')
        } else if (pId == creator._id) { // vo profile ng khac
            return console.log('OHSocialNetworkProfileMain - onPressAvatar')
        } else {
            var fullname = OHModel.getFullName(creator);
            var creatorTmp = {
                avatar: ((creator && creator.avatar) ? creator.avatar.url : ""),
                name: fullname,
                creatorId: creator._id
            };
            this.props.navigator.push({
                title: 'Trang cá nhân',
                name: 'OHSocialNetworkProfileMain',
                component: require('../Profile/OHSocialNetworkProfileMain'),
                passProps: {
                    parameters: {
                        profile: creatorTmp,
                        data: data
                    }
                },
            });
        }
    },

    onPressFollow: function () {
        var Me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                Me.sendMsgToBackendFollow();
            } else {
                Me.ohView.showAlert(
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

    sendMsgToBackendFollow: function () {
        var idUser = (this.props.data && this.props.data.creator && this.props.data.creator._id) ? this.props.data.creator._id : "";
        var url = OHConfig.ohDomainSocialNetwork + '/api/profile/' + idUser + '/follow_unfollow';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedFollow)
    },

    onDataReceivedFollow: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                following: !this.state.following
            })
            var dataReload = {
                data: this.props.data,
                type: 'follow',
                action: responseData.one_health_msg.action
            }
            OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
        } else {
            this.ohView.showAlert(
                "Thất bại",
                (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                ["HUỶ"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );
        }
    },

    onPressMore: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var Me = this;
        //     if (this.props.creator._id === result) {
        //         BottomSheet.showBottomSheetWithOptions({
        //             options: ['Báo xấu', 'Xoá bài đăng', 'Đóng'],
        //             title: 'Tuỳ chọn',
        //             dark: false,
        //             cancelButtonIndex: 2,
        //         }, (value) => {
        //             if (value == 0) {
        //                 Me.reportPost();
        //             } else if (value == 1) {
        //                 Me.deletePost();
        //             }
        //         });
        //     } else {
        //         BottomSheet.showBottomSheetWithOptions({
        //             options: ['Báo xấu', 'Đóng'],
        //             title: 'Tuỳ chọn',
        //             dark: false,
        //             cancelButtonIndex: 1,
        //         }, (value) => {
        //             if (value == 0) {
        //                 Me.reportPost();
        //             }
        //         });
        //     }
        // }).done()
        try {
            const result = await AsyncStorage.getItem('ID')
                var Me = this;
                if (this.props.creator._id === result) {
                    BottomSheet.showBottomSheetWithOptions({
                        options: ['Báo xấu', 'Xoá bài đăng', 'Đóng'],
                        title: 'Tuỳ chọn',
                        dark: false,
                        cancelButtonIndex: 2,
                    }, (value) => {
                        if (value == 0) {
                            Me.reportPost();
                        } else if (value == 1) {
                            Me.deletePost();
                        }
                    });
                } else {
                    BottomSheet.showBottomSheetWithOptions({
                        options: ['Báo xấu', 'Đóng'],
                        title: 'Tuỳ chọn',
                        dark: false,
                        cancelButtonIndex: 1,
                    }, (value) => {
                        if (value == 0) {
                            Me.reportPost();
                        }
                    });
                }
          } catch(e) {
            // error reading value
          }
    },

    deletePost: function () {
        this.deleteConfirm();
    },

    reportPost: function () {
        this.reportConfirm();
    },

    reportConfirm: function () {
        this.ohView.showAlert(
            "Xác nhận",
            "Bạn có muốn báo xấu hoạt động này!",
            ["ĐỒNG Ý", "HUỶ"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendMsgToBackendReport()
                } else {
                    console.log("dismiss popup")
                }
            }
        );
    },

    sendMsgToBackendReport: function () {
        var url = OHConfig.ohDomainSocialNetwork + '/api/report/create';
        var _body = {
            id: (this.props.data && this.props.data._id) ? this.props.data._id : "",
            reason: "spam",
            type: "post"
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedReport);
    },

    onDataReceivedReport: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {

        } else {
            this.ohView.showAlert(
                "Thất bại",
                (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                ["HUỶ"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );
        }
    },

    deleteConfirm: function () {
        this.ohView.showAlert(
            "Xác nhận",
            "Bạn có muốn xoá hoạt động này!",
            ["ĐỒNG Ý", "HUỶ"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendMsgToBackendDelete()
                } else {
                    console.log("dismiss popup")
                }
            }
        );
    },

    sendMsgToBackendDelete: function () {
        var _id = (this.props.data && this.props.data._id) ? this.props.data._id : "";
        var url = OHConfig.ohDomainSocialNetwork + '/api/post/' + _id;
        var _body = {};
        this.deleteID = _id;
        OHModel.sendMsgToBackend(url, _body, 'DELETE', this.onDataReceivedDelete);
    },

    onDataReceivedDelete: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (this.props.pwd == "details") {
                var dataReload = {
                    type: "reload",
                    deleteID: this.deleteID
                }
                OHReactToNative.broadcastData("reloadProfile", JSON.stringify(dataReload));
                OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
                OHContext.finishActivity("OHNewsFeedDetailsMainRoot");
            } else {
                var dataReload = {
                    type: "reload",
                    deleteID: this.deleteID
                }
                OHReactToNative.broadcastData("reloadProfile", JSON.stringify(dataReload));
                OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
            }
        } else {
            this.ohView.showAlert(
                "Thất bại",
                (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                ["HUỶ"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );
        }
        this.deleteID = "";
    },

    showFollowButton: function () {
        const { data, creator } = this.props;
        const { myId } = this.state;
        var buttonText = (this.state.following && this.state.following == 1) ? 'Bỏ theo dõi' : 'Theo dõi';
        let button = null;
        if (this.state.following === '' || this.state.following == null) {
            return null;
        } else if (creator && myId == creator._id) { // detail chinh minh
            return null;
        } else {
            if (!(this.state.following && this.state.following == 1)) {
                button = <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: '#80BAEA', padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressFollow()}>
                    <Text style={{ fontSize: 14, color: '#80BAEA' }}>{buttonText}</Text>
                </TouchableOpacity>
            }
            return button;
        }
    },

    renderAvatar() {
        const { creator, time } = this.props;
        let fullname = (creator) ? OHModel.getFullName(creator) : "";
        let uriAvatar = ((creator && creator.avatar && creator.avatar.url) ? OHModel.getSocialAvatar(creator.avatar.url) : "");

        //------------ ---------------------------- ---------
        let userType = "3";
        if (creator && creator.type) {
            userType = creator.type.toString();
        }
        let color = OHConfig.borderColor;
        let title = '';
        let icon = '';
        let textColor = 'white';
        let listUser = this.state.listUserType;
        listUser.forEach(element => {
            if (userType != "3" && element.type.toString() == userType) {
                color = element.color ? element.color : OHConfig.borderColor;
                title = element.text ? element.text : '';
                icon = element.icon ? element.icon : '';
                textColor = element.text_color ? element.text_color : 'white'
            }
        });

        let styleTitle = {
            flexDirection: (icon != "" ? 'row' : 'column'),
            alignItems: (icon != "" ? 'center' : 'flex-start')
        }

        return (
            <View style={styles.avatarContainer}>
                <View style={{ flex: 1, flexDirection: 'row' }}>
                    <TouchableOpacity style={styles.avatarSubContainer} onPress={() => this.onPressAvatar()}>
                        <View style={{height: 52, width: 52, borderColor: color, borderWidth: 1, borderRadius: 26, justifyContent: 'center', alignItems: 'center'}}>
                            <CachedImage style={{height: 48, width: 48, borderRadius: 24}} source={(uriAvatar && uriAvatar != '') ? { uri: (uriAvatar + "?$" + this.idAvatar) } : require('../../../../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                        </View>
                        <View style={styles.nameContainer}>
                            <Text numberOfLines={1} style={styles.name}>{fullname}</Text>
                            <View style={styleTitle}>
                                <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor}/>
                                <Text style={styles.time}>{OHModel.formatPastTimeVn(time)}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.whiteSpace}></Text>
                </View>
                <View style={{ flexDirection: 'row', backgroundColor: 'white' }}>
                    <View style={styles.followContainer}>
                        {(this.props.navigator.navigationContext._currentRoute != null) && this.props.navigator.navigationContext._currentRoute.name !== 'OHSocialNetworkProfileMain' &&
                            this.showFollowButton()
                        }
                    </View>
                    <View style={styles.moreContainer}>
                        <TouchableOpacity style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginTop: 5, paddingLeft: 10, paddingRight: 20 }} 
                            onPress={() => this.onPressMore()}
                        >
                            <Image style={{ width: 8, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'stretch' }} source={require('../../../../image/socialnetwork/ic_more_vertical.png')} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false}>
                <View style={styles.container}>
                    {this.renderAvatar()}
                </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "white",
    },

    avatarContainer: {
        paddingLeft: 20,
        paddingTop: 15,
        paddingBottom: 15,
        flexDirection: 'row',
        backgroundColor: "white"
    },

    avatarSubContainer: {
        flexDirection: 'row',
        backgroundColor: "white",
        justifyContent: 'flex-start',
        alignItems: 'center'
    },

    followContainer: {
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
        marginLeft: 10
    },

    moreContainer: {
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },

    whiteSpace: {
        flex: 1
    },

    followSubContainer: {
        borderWidth: 1,
        borderRadius: 5,
        borderColor: '#80BAEA',
        padding: 5,
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
    },

    nameContainer: {
        marginLeft: 10,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
    },

    name: {
        fontSize: 16,
        color: 'black',
        fontWeight: 'bold'
    },

    follow: {
        fontSize: 14,
        color: '#80BAEA',
    },

    time: {
        color: OHConfig.secondTextColor,
        fontSize: 14,
    },

});

module.exports = OHSocialNetworkAvatar;
AppRegistry.registerComponent('OHSocialNetworkAvatar', () => OHSocialNetworkAvatar);
