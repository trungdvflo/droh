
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

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/EvilIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';

var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHButton = require('../../../../component/OHButton');
var OHContext = require('../../../../controls/OHContext');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkLikeComment = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            isLike: this.props.isLike,
            likes: this.props.likes,
            comments: this.props.comments,
            data: this.props.data
        };
    },

    componentWillMount: function () {
    },

    componentDidMount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.isLike !== newProps.isLike) {
            this.setState({
                isLike: newProps.isLike
            })
        }
        if (this.props.likes !== newProps.likes) {
            this.setState({
                likes: newProps.likes
            })
        }
        if (this.props.comments !== newProps.comments) {
            this.setState({
                comments: newProps.comments
            })
        }
        if (this.props.data !== newProps.data) {
            this.setState({
                data: newProps.data
            })
        }
    },

    onPressLike: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                if (this.props.onShowHeart) {
                    this.props.onShowHeart(this.state.isLike);
                }
                this.sendMsgToBackendLike();
            } else {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
                    ["ĐỒNG Ý", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHContext.startActivity("OHAccountUserInfoRoot", {});
                        } else {

                        }
                    }
                );}
            }
        });
    },

    sendMsgToBackendLike: function () {
        var postId = (this.state.data && this.state.data._id) ? this.state.data._id : "";
        var url = OHConfig.ohDomainSocialNetwork + '/api/post/like_unlike/' + postId;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedLike)
    },

    onDataReceivedLike: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && (responseData.one_health_msg.action != null) && responseData.one_health_msg.action == "like") {
                this.setState({
                    isLike: true,
                    likes: (responseData && responseData.one_health_msg && responseData.one_health_msg.count != null) ? responseData.one_health_msg.count : (this.state.likes + 1)
                });
            } else {
                this.setState({
                    isLike: false,
                    likes: (responseData && responseData.one_health_msg && responseData.one_health_msg.count != null) ? responseData.one_health_msg.count : (this.state.likes - 1)
                });
            }
            var dataReload = {
                data: this.props.data,
                one_health_msg: responseData.one_health_msg,
                type: "like"
            }
            OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
        } else {
        }
    },

    onPressComment: function () {
        var idUser = (this.state.data && this.state.data._id) ? this.state.data._id : "";
        var data = {
            _id: idUser,
            myId: this.props.myId,
            pId: this.props.pId
        }
        OHContext.startActivity("OHNewsFeedDetailsRoot", data);
    },

    renderLikeBar() {
        return (
            <View style={styles.buttonContainer}>
                <OHButton name={this.state.isLike ? (this.state.likes + ' Thích') : (this.state.likes + ' Thích')} 
                    onPress={this.onPressLike} 
                    icon={<SimpleLineIcons name='heart' size={20} color={this.state.isLike ? OHConfig.liked : OHConfig.like} />} color={this.state.isLike ? OHConfig.liked : OHConfig.like} />
                <OHButton name={this.state.comments + ' Bình luận'} onPress={this.onPressComment} icon={<SimpleLineIcons name='bubble' size={20} color={OHConfig.like} />} color={OHConfig.like} />
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false}>
                <View style={styles.container}>
                    {this.renderLikeBar()}
                </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({

    container: {
        backgroundColor: 'white',
    },

    likeText: {
        fontSize: 12,
        color: OHConfig.textColor
    },

    buttonContainer: {
        borderTopWidth: 1,
        borderColor: OHConfig.borderColor,
        flexDirection: 'row',
        marginTop: 10,
        marginHorizontal: 10,
        height: 50,
        backgroundColor: 'white'
    },

});

module.exports = OHSocialNetworkLikeComment;
AppRegistry.registerComponent('OHSocialNetworkLikeComment', () => OHSocialNetworkLikeComment);
