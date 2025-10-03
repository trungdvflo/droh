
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
    ListView,
    TouchableWithoutFeedback
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext');
var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');
import OHHelper from '../../../../utils/OHHelper';
import OHLoading from '../../../../component/OHLoading';
import OHFloatingHearts from '../../../../component/OHFloatingHearts';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

import PropTypes from 'prop-types';

import BottomSheet from 'react-native-bottomsheet';

import { SwipeListView } from 'react-native-swipe-list-view';

var OHSocialNetworkAvatar = require('../Avatar/OHSocialNetworkAvatar');
var OHSocialNetworkContent = require('../Content/OHSocialNetworkContent');
var OHSocialNetworkLikeCommentDetails = require('../LikeComment/OHSocialNetworkLikeCommentDetails');
var OHSocialNetworkLikeCommentDetailsPost = require('../LikeComment/OHSocialNetworkLikeCommentDetailsPost');
var OHSocialNetworkViewPhoto = require('../Photo/OHSocialNetworkViewPhoto');
var OHSocialNetworkTitle = require('../Avatar/OHSocialNetworkTitle');

var page = 1;
var skip = 0;
var hasMore = false;

var Me = null;

var OHNewsFeedDetailsComment = createReactClass({

    mixins: [TimerMixin],
    usernameTagSelected: "",
    commentsTmp: [],
    idAvatar: Math.random(),

    getInitialState: function () {
        var ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        //this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
        //ds.cloneWithRows([]),
        this.commentsTmp = [];
        return {
            comments: ds.cloneWithRows([]),
            isLoading: true,
            refreshing: false,
            data: this.props.data,
            comments_count: (this.props.data && this.props.data.comment_count != null) ? this.props.data.comment_count : 0,
            myId: this.props.myId,
            forceRenderView: false,
            startCount: 0,
            startLiked: 0,
            listUserType: []
        };
    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.data !== newProps.data) {
            this.setState({
                data: newProps.data,
                comments_count: (newProps.data && newProps.data.comment_count != null) ? newProps.data.comment_count : 0,
            }, () => {
                this.sendMsgToBackendComments();
            });
        }
        if (this.props.myId !== newProps.myId) {
            this.setState({
                myId: newProps.myId
            });
        }
    },

    async componentWillMount() {
        Me = this;

        this.loadComment();
        this.setTimeout(() => {
            this.setState({
                isLoading: false,
                refreshing: false
            });
        }, 5000);

        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            let temp = JSON.parse(result);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
    },

    loadComment: function () {
        page = 1;
        skip = 0;
        hasMore = false;
        this.sendMsgToBackendComments();
    },

    componentDidMount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "scrollToBottom",
                "broadCastFunc": this.scrollToBottom
            },
            {
                "broadCastName": "addComment",
                "broadCastFunc": this.addComment
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "scrollToBottom",
                "onReceivedBroadCast": this.scrollToBottom
            },
            {
                "broadCastName": "addComment",
                "onReceivedBroadCast": this.addComment
            }
        ]);
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "scrollToBottom",
                "broadCastFunc": this.scrollToBottom
            },
            {
                "broadCastName": "addComment",
                "broadCastFunc": this.addComment
            }
        ]);

        this.addReloadProfile();
    },

    scrollToBottom: function () {
        if (this.listView) {
            this.listView.scrollToEnd({ animated: true })
        }
    },

    indexCmt: 0,

    addComment: function (data) {
        var dataJson = JSON.parse(data);
        if (dataJson.creator._id == undefined && dataJson.creator == this.props.myId) {
            OHModel.getDatabaseUserInfo(async (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                let result = await AsyncStorage.getItem('ID');
                if (result) {
                    var item = {
                        creator: {
                            _id: result,
                            last_name: lastname,
                            first_name: firstname,
                            avatar: {
                                url: avatar
                            },
                            type: parseInt(type)
                        },
                        tagIds: dataJson.tagIds ? dataJson.tagIds : [],
                        content: dataJson.content,
                        created_time: dataJson.created_time,
                        _id: (dataJson._id) ? dataJson._id : "",
                        image: dataJson.image,
                    };
                    this.addCommentData(item);
                }
            });
        } else if (dataJson.creator != undefined && dataJson.creator._id != this.props.myId) {
            this.addCommentData(dataJson);
        }
    },

    addCommentData(data) {
        skip = skip + 1;
        var newData = this.commentsTmp;
        var item = data;
        newData.push(item);
        newData.sort(function (a, b) {
            if (a.created_time < b.created_time) // new, old, too old
                return -1;
            if (a.created_time > b.created_time)
                return 1;
            return 0;
        });
        var newDataTmp = [];
        for (var i in newData) {
            newDataTmp.push(newData[i]);
        }
        Me.setState({
            comments_count: (Me.state.comments_count ? Me.state.comments_count : 0) + 1,
            comments: Me.state.comments.cloneWithRows(newDataTmp)
        }, () => {
            Me.setTimeout(
                () => {
                    if (Me.listView) {
                        Me.listView.scrollToEnd({ animated: true })
                    }
                },
                500
            );
        });
        var dataReload = {
            data: Me.state.data,
            type: "commentAugment"
        }
        OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
    },

    deleteComment: function (item) {
        this.sendMsgToBackendDeleteComment(item)
    },

    sendMsgToBackendDeleteComment: function (item) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/comment/' + ((item && item._id) ? item._id : "");
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'DELETE', this.onDataReceivedDeleteComment)
    },

    onDataReceivedDeleteComment: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.loadComment();
            var dataReload = {
                data: this.state.data,
                type: "commentDecrease"
            }
            OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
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

    reportConfirm: function (_id) {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Xác nhận",
            "Bạn có muốn báo xấu hoạt động này!",
            ["ĐỒNG Ý", "HỦY"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendMsgToBackendReport(_id)
                } else {
                    console.log("dismiss popup")
                }
            }
        );}
    },

    sendMsgToBackendReport: function (_id) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/report/create';
        var _body = {
            id: _id,
            reason: "spam",
            type: "comment"
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedReport);
    },

    onDataReceivedReport: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {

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

    addReloadProfile: function () {
        var dataReload = {
            type: "reload"
        };
        OHReactToNative.broadcastData("reloadProfile", JSON.stringify(dataReload));
    },

    sendMsgToBackendComments: function (page = 1, skip = 0) {
        var url = OHConfig.ohDomainSocialNetwork + '/api';
        if (this.state.data && this.state.data._id) {
            var idUser = this.state.data._id;
            var _body = {
                query: "{ Comments( postId :\"" + idUser + "\" limit: " + 10 + " page: " + '1' + " skip :" + (skip + (page - 1) * 10) + " sorts :\"created_time_DES\" ) { _id creator { _id first_name last_name username avatar { url } active type} tagIds { start end text _id } content image created_time edited comment_count like_count liked} }"
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedComments)
        }
    },

    onDataReceivedComments: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.Comments && responseData.one_health_msg.Comments.length > 0) {
                let resComments = responseData.one_health_msg.Comments;
                let newData = [];
                if (hasMore) {
                    // ------ check dup comment
                    let filterData = resComments;
                    let oldData = this.commentsTmp;
                    if (oldData.length > 0) {
                        for (let i = filterData.length - 1; i >= 0; i--) {
                            for (let j = 0; j < oldData.length; j++) {
                                if (filterData[i]._id === oldData[j]._id) {
                                    filterData.splice(i, 1);
                                    break;
                                }
                            }
                        }
                    }
                    // ------ end check dup
                    newData = this.commentsTmp.concat(filterData);
                } else {
                    newData = resComments;
                }
                newData.sort(function (a, b) {
                    if (a.created_time < b.created_time) // new, old, too old
                        return -1;
                    if (a.created_time > b.created_time)
                        return 1;
                    return 0;
                });
                // let loadCmt = page == 1? resComments.length + skip : resComments.length;
                // if (loadCmt < 10) {
                //     hasMore = false;
                // } else {
                //     hasMore = true;
                // }
                var newDataTmp = [];
                // if (!hasMore) {
                //     newDataTmp.push({ index: this.indexCmt });
                // }
                for (var i in newData) {
                    newDataTmp.push(newData[i]);
                }
                this.commentsTmp = newDataTmp;
                this.setState({
                    comments: this.state.comments.cloneWithRows(newDataTmp),
                    comments_count: ((newData && newData.length > 0) ? newData[0].comment_count : 0),
                    isLoading: false,
                    refreshing: false
                }, () => {
                    // if(this.listView) {
                    //     //this.listView.scrollTo(0);
                    //     this.listView.scrollToEnd({animated: true})
                    // }
                })

                if (this.state.comments.getRowCount() < this.state.comments_count) {
                    hasMore = true;
                } else {
                    hasMore = false;
                }
                this.setState({
                    forceRenderView: !this.state.forceRenderView
                });
            } else {
                hasMore = false;
                if (responseData.one_health_msg.Comments.length == 0) {
                    let newData = [];
                    newData.push({});
                    this.commentsTmp = newData;
                    this.setState({
                        comments: this.state.comments.cloneWithRows(newData),
                        comments_count: ((newData && newData.length > 0) ? newData[0].comment_count : 0),
                        isLoading: false,
                        refreshing: false
                    });
                }
            }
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

    loadMoreData: function () {
        console.log("[React] loadMoreData hasMore OHNewsFeedDetailsComment:" + hasMore);
        if (hasMore) {
            page = page + 1;
            this.sendMsgToBackendComments(page, skip);
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressAvatar: function (profile) {
        if (profile && profile.creator && profile.creator.active === 0) {
            var fullname = OHModel.getFullName(profile.creator);
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thông báo",
                "Tài khoản '" + fullname + "' đã khoá. Bạn không thể xem thông tin người dùng này.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        } else {
            if (this.props.pId == profile.creator._id) {
                return OHContext.finishActivity("OHNewsFeedDetailsRoot", {});
            }
            var fullname = OHModel.getFullName(profile.creator);
            var profileTmp = {
                avatar: ((profile && profile.creator.avatar) ? profile.creator.avatar.url : ""),
                name: fullname,
                creatorId: profile.creator._id
            };
            this.props.navigator.push({
                title: 'Trang cá nhân',
                name: 'OHSocialNetworkProfileMain',
                component: require('../Profile/OHSocialNetworkProfileMain'),
                passProps: {
                    parameters: {
                        profile: profileTmp
                    }
                },
            });
        }
    },

    reportComment: function (item) {
        var _id = (item && item._id) ? item._id : "";
        this.reportConfirm(_id);
    },

    async onPressMore(item) {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var id = (item && item.creator && item.creator._id) ? item.creator._id : "";
            if (id == result) {
                BottomSheet.showBottomSheetWithOptions({
                    options: ['Báo xấu', 'Xoá bình luận', 'Đóng'],
                    title: 'Tuỳ chọn',
                    dark: false,
                    cancelButtonIndex: 2,
                }, (value) => {
                    if (value == 0) {
                        Me.reportComment(item);
                    } else if (value == 1) {
                        Me.deleteComment(item);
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
                        Me.reportComment(item);
                    }
                });
            }
        }
    },

    onPressTagUser: function (user) {
        console.log('onPress User Tagged ' + user._id);
        this.usernameTagSelected = user.text;
        this.getSocialProfile(user._id);
    },

    getSocialProfile: function (id) {
        this.ohView.showProgressBar();
        let url = OHConfig.ohDomainSocialNetwork + '/api'
        var _body = {
            "query": `{ Profile (_id : \"${id}\") { _id first_name last_name active } }`
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedSocialProfile);
    },

    onDataReceivedSocialProfile: function (responseData) {
        this.ohView.hideProgressBar();
        if (responseData && responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.Profile) {
            let profile = responseData.one_health_msg.Profile;
            if (profile.active === 1) {
                this.props.navigator.push({
                    title: 'Trang cá nhân',
                    name: 'OHSocialNetworkProfileMain',
                    component: require('../Profile/OHSocialNetworkProfileMain'),
                    passProps: {
                        parameters: {
                            profile: {
                                creatorId: profile._id
                            }
                        }
                    },
                });
            } else {
                this.setTimeout(() => {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Tài khoản '" + this.usernameTagSelected + "' đã khoá. Bạn không thể xem thông tin người dùng này.",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );}
                }, 500);
            }
        }
    },

    onShowHeart: function (liked) {
        let count = this.state.startCount;
        this.setState({
            startCount: count + 5,
            startLiked: liked
        });
    },

    renderItem: function (data, sectionID, rowID) {
        if (data == null || data.creator == null) {
            return null;
        }
        var comment = (data && data.content) ? data.content : "";
        var fullname = OHModel.getFullName((data && data.creator) ? data.creator : "");
        var urlAvatar = (data && data.creator && data.creator.avatar && data.creator.avatar.url) ? OHModel.getSocialAvatar(data.creator.avatar.url) : "";
        var image = (data && data.image) ? data.image : "";
        var isLike = (data && data.liked != null) ? data.liked : "";
        var likes = (data && data.like_count != null) ? data.like_count : 0;
        let tagIds = data.tagIds ? data.tagIds : [];
        let parts = OHHelper.parseStringToArrayIndex(comment);
        parts = parts.map((text, i) => {
            let styleItem = { fontSize: 16, color: OHConfig.textColor };
            if (text.text.includes("\n")) {
                styleItem = { width: widthScreen, height: 0 };
            }
            if (tagIds.length > 0) {
                for (var index in tagIds) {
                    if (tagIds[index].start <= text.indexFrom && tagIds[index].end - 1 >= text.indexTo) {
                        return (<Text style={{ color: OHConfig.usertagColor, fontWeight: 'bold', fontSize: 16 }} onPress={() => this.onPressTagUser(tagIds[index])}>{text.text}</Text>);
                    }
                }
                return <Text style={styleItem}>{text.text}</Text>;
            }
            return <Text style={styleItem}>{text.text}</Text>;
        });
        var time = (data && data.created_time) ? data.created_time : "";

        //------------ ---------------------------- ---------
        let userType = "3";
        if (data && data.creator && data.creator.type) {
            userType = data.creator.type.toString();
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

        return (
            <TouchableWithoutFeedback key={"tw1" + rowID} onLongPress={() => this.onPressMore(data)}>
                <View key={"v5" + rowID} style={[styles.container, { paddingTop: ((rowID == "0") ? 5 : 15) }]}>
                    <View style={{ flexDirection: 'row' }}>
                        <TouchableOpacity key={"to2" + rowID} style={styles.avatarSubContainer} onPress={() => this.onPressAvatar(data)}>
                            <View style={{ height: 32, width: 32, borderWidth: 1, borderRadius: 16, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
                                <Image key={"i1" + rowID} style={{ height: 28, width: 28, borderRadius: 14 }} source={(urlAvatar && urlAvatar != '') ? { uri: (urlAvatar + "?$" + this.idAvatar) } : require('../../../../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                            </View>
                            <View key={"v2" + rowID} style={styles.nameContainer}>
                                <Text key={"t1" + rowID} style={(data && data.creator && data.creator.active === 0) ? styles.nameBlocked : styles.name}>{fullname}</Text>
                                <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                            </View>
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}></View>
                    </View>
                    <View key={"v3" + rowID} style={[styles.commentSubContainer, { borderBottomWidth: 1 }]}>
                        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: 'white', marginTop: 5 }}>
                            {
                                (parts) ? parts : null
                            }
                        </View>
                        {
                            (image) ? (
                                <ImageComment key={"i3" + rowID + page} data={this.state.data} imageUri={image} />
                            ) : null
                        }
                        <View key={"v4" + rowID} style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', marginTop: 5 }}>
                            <OHSocialNetworkLikeCommentDetailsPost key={"ohcd1" + rowID} data={data} isLike={isLike} likes={likes} navigator={this.props.navigator} />
                            <Text key={"t4" + rowID} style={{ marginHorizontal: 10, fontSize: 14, color: OHConfig.secondTextColor, justifyContent: 'center', alignItems: 'center' }}>{"|"}</Text>
                            <Text key={"t3" + rowID} style={styles.time}>{OHModel.formatPastTimeVn(time)}</Text>
                        </View>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        );
    },

    renderHeader: function () {
        var creator = (this.state.data && this.state.data.creator) ? this.state.data.creator : {};
        var time = (this.state.data && this.state.data.created_time) ? this.state.data.created_time : "";
        var followed = (this.state.data && this.state.data.followed != null) ? this.state.data.followed : "";
        var created = (this.state.data && this.state.data.created != null) ? this.state.data.created : "";
        var liked = (this.state.data && this.state.data.liked != null) ? this.state.data.liked : "";
        var likes = (this.state.data && this.state.data.like_count != null) ? this.state.data.like_count : "";
        return (
            <View key={"vh1"} style={{ backgroundColor: "white" }}>
                <OHSocialNetworkAvatar key={"ohna1"} myId={this.state.myId} data={this.state.data} creator={this.state.data.creator} time={time} following={followed} created={created} navigator={this.props.navigator} pwd={"details"} />
                <OHSocialNetworkContent key={"ohnc1"} data={this.state.data} short={false} navigator={this.props.navigator} />
                <OHSocialNetworkLikeCommentDetails key={"ohlcd1"} hasMore={hasMore} data={this.state.data} isLike={liked} likes={likes} comments={((this.state.comments_count != null) ? this.state.comments_count : 0)} onPressMoreCmt={this.loadMoreData} navigator={this.props.navigator} onShowHeart={this.onShowHeart} />
                <OHFloatingHearts count={this.state.startCount} color={'#ff008b'} isLike={this.state.startLiked} />
            </View>);
    },

    renderFooter: function () {
        if (hasMore) {
            return (
                <OHLoading />
            );
        } else {
            return null
        }
    },

    _onRefresh: function () {
        this.setState({
            refreshing: true,
        }, () => {
            this.loadComment();
        });
        this.setTimeout(() => {
            this.setState({
                refreshing: false
            });
        }, 10000);
    },

    pullToRefresh: function () {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.refreshing}
                onRefresh={this._onRefresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderListItem: function () {
        return (
            <ListView
                ref={ref => this.listView = ref}
                enableEmptySections={true}
                style={{ flex: 1 }}
                dataSource={this.state.comments}
                renderHeader={this.renderHeader}
                renderRow={this.renderItem}
                refreshControl={this.pullToRefresh()}
            />
        );
    },

    render() {
        return (
            <OHView key={"oh1"} ref={ref => { this.ohView = ref; }} useAlertBar={false} style={{ flex: 1 }}>
                {this.renderListItem()}
            </OHView>
        )
    },
});

var ImageComment = createReactClass({

    mixins: [TimerMixin],

    propTypes: {

    },

    getInitialState: function () {
        return {
            widthPhoto: 0,
            heightPhoto: 0
        };
    },

    componentWillMount: function () {
        var imageUri = this.props.imageUri + `?oh_token=${OHConfig.tokenUser}`;
        Image.getSize(imageUri, (_width, _height) => {
            var _widthPhoto = widthScreen / 3;
            var _heightPhoto = (_height * _widthPhoto) / _width;

            this.setState({
                widthPhoto: _widthPhoto,
                heightPhoto: _heightPhoto,
            });
        });
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    openImages(index) {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    },

    render() {
        var imagesShow = [];
        imagesShow.push({
            url: this.props.imageUri + "?oh_token=" + OHConfig.tokenUser,
        });
        var data = {
            data: this.props.data,
            images: imagesShow
        }
        return (
            <View key={"v6" + this.props.imageUri} style={{ width: this.state.widthPhoto, height: this.state.heightPhoto, marginVertical: 5 }}>
                <TouchableWithoutFeedback key={"twf2" + this.props.imageUri} onPress={() => this.openImages(0)}>
                    <Image key={"i2" + this.props.imageUri} data={this.state.data}
                        style={{ width: this.state.widthPhoto, height: this.state.heightPhoto }}
                        source={{
                            uri: this.props.imageUri, headers: {
                                "oh_token": OHConfig.tokenUser
                            }
                        }}
                        resizeMode={'cover'} />
                </TouchableWithoutFeedback>
                <OHSocialNetworkViewPhoto ref="viewPhoto" data={data} token={this.props.token} />
            </View>
        )
    },
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingTop: 15,
    },

    avatarSubContainer: {
        flexDirection: 'row',
        backgroundColor: "white",
        justifyContent: 'flex-start',
        alignItems: 'center'
    },

    commentSubContainer: {
        flexDirection: 'column',
        marginLeft: 40,
        borderBottomWidth: 1,
        paddingBottom: 10,
        borderColor: OHConfig.borderColor,
        width: widthScreen - 80
    },

    nameContainer: {
        marginLeft: 10,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
    },

    name: {
        fontSize: 16,
        color: OHConfig.textColor,
        fontWeight: '600'
    },

    nameBlocked: {
        fontSize: 16,
        color: 'gray',
        fontWeight: '600'
    },

    time: {
        color: OHConfig.secondTextColor,
        fontSize: 14,
    },

    comment: {
        fontSize: 16,
        paddingBottom: 5,
        paddingTop: 3,
    }

});

module.exports = OHNewsFeedDetailsComment;
AppRegistry.registerComponent('OHNewsFeedDetailsComment', () => OHNewsFeedDetailsComment);
