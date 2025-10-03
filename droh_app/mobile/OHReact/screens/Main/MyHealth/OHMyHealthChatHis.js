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
    NativeModules,
    ListView,
    RefreshControl,
    ViewPropTypes,
    Keyboard,
    Text
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
import Moment from 'moment';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHView = require('../../../component/OHView');

import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import { SwipeListView } from 'react-native-swipe-list-view';

var TimerMixin = require('react-timer-mixin');

var OHNullScreen = require('../../../component/OHNullScreen');
var OHSocialNetworkTitle = require('../SocialNetwork/Avatar/OHSocialNetworkTitle');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import Search from 'react-native-search-box';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

import {
    BallIndicator,
    BarIndicator,
    DotIndicator,
    MaterialIndicator,
    PacmanIndicator,
    PulseIndicator,
    SkypeIndicator,
    UIActivityIndicator,
    WaveIndicator
} from 'react-native-indicators';

const WIDTH_HIDDEN_RIGHT = 95;
const WIDTH_HIDDEN_RIGHT_CLOSE = 0;

var OHMyHealthChatHis = createReactClass({

    mixins: [TimerMixin],

    disableChat: false,

    getInitialState: function () {
        this.textSearch = ""
        var ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            listMessages: [],
            isLoading: false,
            isLoadingChatHeads: true,
            isShowHint: false,
            dataUsers: [],
            listUserType: []
        };
    },

    getDefaultProps: function () {
        return {
            chatheads: false,
            showContent: false
        }
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.SUC_KHOE_TRO_CHUYEN) 
        tracker.trackScreenView('Sức khoẻ - Trò chuyện');
        //--------------------------------------------------------------------------------

        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "broadCastFunc": this.updateBadeMess
            },
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "onReceivedBroadCast": this.updateBadeMess
            }
        ]);

        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            let temp = JSON.parse(result);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "broadCastFunc": this.updateBadeMess
            },
        ]);
    },

    updateBadeMess: function (result) {
        this.getNewMessage();
    },

    componentDidMount: function () {
        this.setState({
            isLoading: true,
        });
        setTimeout(() => {
            this.getDatabaseMessages();
            this.getNewMessage();
        }, 500);
        setTimeout(() => {
            this.setState({
                isLoadingChatHeads: false
            })
        }, 2000);
    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.showContent !== newProps.showContent) {
            if (!newProps.showContent) {
                this.hideContent();
            }
        }
    },

    hideContent: function () {
        if (this.refTextSearch) {
            this.refTextSearch.onCancel();
        }
    },

    getDatabaseMessages: function () {
        OHModel.getDatabaseListMessagesNew((listChatResult) => {
            console.log("getDatabaseMessages:" + JSON.stringify(listChatResult));
            var listChatResultTmp = [];
            for (var i in listChatResult) {
                var item = listChatResult[i];
                var listChatResultItemTmp = {};
                listChatResultItemTmp.id = (item && item.id) ? item.id : "";
                listChatResultItemTmp.status = (item && item.status) ? item.status : "";
                listChatResultItemTmp.count_unread = (item && item.countunread) ? item.countunread : "";
                listChatResultItemTmp.message = (item && item.message) ? item.message : "";
                listChatResultItemTmp.sender = (item && item.sender) ? JSON.parse(item.sender) : null;
                listChatResultItemTmp.receiver = (item && item.receiver) ? JSON.parse(item.receiver) : null;
                listChatResultItemTmp.to = (item && item.tomess) ? JSON.parse(item.tomess) : null;
                try {
                    listChatResultItemTmp.room = (item && item.room) ? JSON.parse(item.room) : "";
                } catch (ex) {
                    listChatResultItemTmp.room = "";
                }
                listChatResultItemTmp.type = (item && item.type) ? item.type : "";
                listChatResultItemTmp.created_time = (item && item.createdtime) ? item.createdtime : "";
                listChatResultTmp.push(listChatResultItemTmp);
            }
            listChatResultTmp.sort(function (a, b) {
                if (a.created_time > b.created_time)
                    return -1;
                if (a.created_time < b.created_time)
                    return 1;
                return 0;
            });
            this.setState({
                listMessages: listChatResultTmp
            });
        });
    },

    getNewMessage: function () {
        this.sendMsgToBackendCheckUpdate();
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    async sendMsgToBackendCheckUpdate() {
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
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedCheckUpdate)
        }
    },

    onDataReceivedCheckUpdate: function (responseData) {
        if (responseData.result == "true") {
            var lasttimechat = (responseData && responseData.one_health_msg && responseData.one_health_msg.last_message_time) ? responseData.one_health_msg.last_message_time : "";
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.new != null) {
                if (responseData.one_health_msg.new == 1) {
                    AsyncStorage.setItem("LASTTIMECHAT", lasttimechat);
                    this.sendMsgToBackendListChat();
                } else {
                    this.setState({
                        isLoading: false
                    });
                }
            } else {
                this.setState({
                    isLoading: false
                });
            }
        } else {
            this.sendMsgToBackendListChat();
        }
    },

    async sendMsgToBackendListChat() {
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
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListChat)
        }
    },

    onDataReceivedListChat: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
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
            this.setState({
                listMessages: listChatResultTmp,
                isLoading: false
            });
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            this.insertDatabaseListMess(listChatResultTmp);
        }
        setTimeout(() => {
            this.setState({
                isLoading: false
            })
        }, 2000);
    },

    insertDatabaseListMess: function (listChat) {
        OHModel.deleteDatabaseListMessagesNew();
        OHModel.setDatabaseListMessagesNew(listChat);
    },

    onPressItemSub: function (item) {
        if (this.props.chatheads) {
            if (!this.disableChat) {
                this.startChatRootChatHeads(item);
                this.disableChat = true;
                setTimeout(() => {
                    this.disableChat = false;
                }, 3000);
            }
        } else {
            if (!this.disableChat) {
                this.startChatRoot(item);
                this.disableChat = true;
                setTimeout(() => {
                    this.disableChat = false;
                }, 3000);
            }
        }
    },

    async onPressSearchItemSub(item) {
        let result = await AsyncStorage.getItem('USERNAME');
        var senderName = OHModel.getFullName(item);
        var _extra = {
            name: senderName,
            to: (item && item.username) ? item.username : "",
            from: (result) ? result : "",
            roomId: (item && item.room && item.room._id) ? item.room._id : "",
            room: (item && item.room && item.room.room) ? item.room.room : "",
        };
        var data = {
            type: 3,
            extra: JSON.stringify(_extra)
        };
        item.to = {
            avatar: item.avatar
        };
        if (this.props.startActivityChatHeads) {
            this.props.startActivityChatHeads(data, item);
        }
    },

    async startChatRootChatHeads(item) {
        let result = await AsyncStorage.getItem('USERNAME');
        var senderName = OHModel.getFullName(item.to);
        var _extra = {
            name: senderName,
            to: (item && item.to && item.to.username) ? item.to.username : "",
            from: (result) ? result : "",
            roomId: (item && item.room && item.room._id) ? item.room._id : "",
            room: (item && item.room && item.room.room) ? item.room.room : "",
            avatar: (item && item.to && item.to.avatar && item.to.avatar.url) ? item.to.avatar.url : "",
        };
        var data = {
            type: 3,
            extra: JSON.stringify(_extra)
        };
        if (this.props.startActivityChatHeads) {
            this.props.startActivityChatHeads(data, item);
        }
    },

    async startChatRoot(item) {
        let result = await AsyncStorage.getItem('USERNAME');
        var senderName = OHModel.getFullName(item.to);
        var _extra = {
            name: senderName,
            to: (item && item.to && item.to.username) ? item.to.username : "",
            from: (result) ? result : "",
            roomId: (item && item.room && item.room._id) ? item.room._id : "",
            room: (item && item.room && item.room.room) ? item.room.room : "",
        };
        var data = {
            type: 3,
            extra: JSON.stringify(_extra)
        };
        OHContext.startActivity("OHChatRoot", data);
    },

    onPressDoctor: function (item) {
        var doctorName = OHModel.getDisplayName(item);
        this.props.navigator.push({
            title: doctorName,
            name: 'OHDoctorDetail',
            component: require('../Home/OHDoctorDetail'),
            passProps: {
                parameters: {
                    doctor: item
                }
            },
        });
    },

    onFocusTab: function () {
        this.setTimeout(() => {
            this.setState({
                isShowHint: true,
            });
        }, 200);
    },

    onSearchTab: function () {

    },

    onChangeTextTab: function (text) {
        this.textSearch = text;
        if (this.textSearch !== '') {
            if (this._timer) clearTimeout(this._timer)
            this._timer = setTimeout(() => {
                // call search API
                this.sendMsgToBackendSearchUsers();
            }, 600);
        } else {

        }
    },

    afterDeleteTab: function () {
        this.textSearch = "";
        this.setState({
            dataUsers: []
        });
        if (this.textSearch !== '') this.sendMsgToBackendSearchUsers();
    },

    onCancelTab: function () {
        this.textSearch = "";
        this.setState({
            dataUsers: [],
            isShowHint: false,
        });
    },

    sendMsgToBackendSearchUsers: function (page = 1) {
        let url = OHConfig.ohDomainSocialNetwork + '/api/profile/tag_name?keyword=' + encodeURIComponent(this.textSearch) + '&limit=50&page=1&userType=3';
        OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedSearchUsers)
    },

    onDataReceivedSearchUsers: function (responseData) {
        if (responseData && responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = responseData.one_health_msg;
                this.setState({
                    dataUsers: newData,
                    isLoading: false
                });
            } else {
                this.setState({
                    dataUsers: [],
                    isLoading: false
                });
            }
        } else {
            this.setState({
                dataUsers: [],
                isLoading: false
            });
        }
    },

    onShowPopupDelete: function (data, secId, rowId, rowMap) {
        try {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Xoá tin nhắn",
                "Bạn có chắc chắn muốn xoá tin nhắn này.",
                ["ĐỒNG Ý", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.onDeleteMessage(data, secId, rowId, rowMap);
                    }
                    else {

                    }
                }
            );}
        } catch (ex) {

        }
    },

    onDeleteMessage: function (data, secId, rowId, rowMap) {
        if (data && data.room && data.room._id) {
            this.sendMsgToBackendDeleteMessage(data.room._id, secId, rowId, rowMap);
        }
    },

    sendMsgToBackendDeleteMessage: function (room, secId, rowId, rowMap) {
        var url = OHConfig.ohDomain + '/messenger/room';
        var _body = {
            "data": {
                "room": {
                    "id": room,
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'DELETE', (responseData) => this.onDataReceivedDeleteMessage(responseData, secId, rowId, rowMap))
    },

    onDataReceivedDeleteMessage: function (responseData, secId, rowId, rowMap) {
        if (responseData.result == "true") {
            rowMap[`${secId}${rowId}`].closeRow();
            this.getNewMessage();
        } else {
            rowMap[`${secId}${rowId}`].closeRow();
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Đã có lỗi xảy ra");
            }
        }
    },

    doDeleteRow(data, secId, rowId, rowMap) {
        this.onShowPopupDelete(data, secId, rowId, rowMap);
    },

    doMakeRead(isMakeRead, data, secId, rowId, rowMap) {
    },

    renderItemSearch: function (item, index) {
        var toAvatar = (item && item.avatar && item.avatar.url) ? item.avatar.url : "";
        var toName = OHModel.getFullName(item);

        let userType = "3";
        if (item && item.type) {
            userType = item.type.toString();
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
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressSearchItemSub(item)}>
                    <View key={"v4" + index} style={{ width: 52, height: 52, borderRadius: 26, borderColor: color, borderWidth: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: toAvatar } : require('../../../image/avatar/ic_avatar2.jpg')} />
                    </View>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + index} style={{ width: widthScreen - 110, marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{toName}</Text>
                        </View>
                        <View key={"v7" + index} style={{ flexDirection: 'column', marginLeft: 10 }}>
                            <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderItem: function (item, sectionID, rowID) {

        var message = "";
        if (item && item.type && (item.type == "4" || item.type == 4)) {
            message = "tin nhắn hình ảnh";
        } else {
            message = item.message;
        }

        var time = "";
        if (item && item.created_time) {
            time = OHModel.getCountDateToNow((new Date(item.created_time)).getTime());
        }

        var toAvatarTmp = (item && item.to && item.to.avatar && item.to.avatar.url) ? item.to.avatar.url : "";
        var toAvatar = (toAvatarTmp && toAvatarTmp != '') ? { uri: toAvatarTmp } : require('../../../image/avatar/ic_avatar2.jpg');
        var toName = OHModel.getFullName(item.to);
        var isreaded = (item && item.count_unread != null && item.count_unread > 0);
        var status = (item && item.room && item.room.status) ? item.room.status : "";

        let userType = "3";
        if (item && item.to && item.to.type) {
            userType = item.to.type.toString();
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
            <View key={"v3" + rowID} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View key={"v4" + rowID} style={{ width: 52, height: 52, borderRadius: 26, borderColor: color, borderWidth: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Image key={"i1" + rowID} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={toAvatar} />
                    </View>
                    <View key={"v1" + rowID} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + rowID} style={{ width: widthScreen - 110, marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + rowID} style={{ flex: 1, color: ((isreaded) ? 'black' : OHConfig.textColor), fontWeight: ((isreaded) ? '500' : 'normal'), fontSize: 16 }} numberOfLines={1}>{toName}</Text>
                            <Text key={"t2" + rowID} style={{ color: ((isreaded) ? 'black' : OHConfig.secondTextColor), fontWeight: ((isreaded) ? '500' : 'normal'), fontSize: 14 }}>{time}</Text>
                        </View>
                        <View key={"v7" + rowID} style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginLeft: 10 }}>
                            <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                        </View>
                        <View key={"v5" + rowID} style={{ width: widthScreen - 110, marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t3" + rowID} numberOfLines={1} style={{ color: ((isreaded) ? 'black' : OHConfig.secondTextColor), fontWeight: ((isreaded) ? '500' : 'normal'), fontSize: 14 }}>{message}</Text>
                            {
                                (status == 2) ? (
                                    <View key={"v6" + rowID} style={{ borderWidth: 1, borderRadius: 3, padding: 3, borderColor: 'red', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                                        <Text key={"t4" + rowID} style={{ color: 'red', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 10 }}>{'Đã kết thúc'}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );

    },

    renderSearch: function () {
        return (
            <View style={{ width: widthScreen, borderRadius: 7, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: 'white' }}>
                <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Search
                        ref={ref => this.refTextSearch = ref}
                        placeholder="Tìm kiếm"
                        cancelTitle="Hủy"
                        marginLeftNon={true}
                        onSearch={this.onSearchTab}
                        onChangeText={this.onChangeTextTab}
                        afterDelete={this.afterDeleteTab}
                        onCancel={this.onCancelTab}
                        onFocus={this.onFocusTab}
                        backgroundColorInput={OHConfig.backgroundColor}
                        backgroundColor={"transparent"}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.textColor}
                        tintColorDelete={OHConfig.textColor}
                        titleCancelColor={OHConfig.textColor}
                    />
                </View>
            </View>
        );
    },

    renderHiddenRow(data, secId, rowId, rowMap) {
        return (
            <NotificationHiddenRowComponent
                data={data}
                secId={secId}
                rowId={rowId}
                rowMap={rowMap}
                doDeleteRow={this.doDeleteRow}
                doMakeRead={this.doMakeRead}
            />
        );
    },

    renderListSearchItem: function () {
        var dataSource = this.ds.cloneWithRows(this.state.dataUsers);
        return (
            <ListView
                key={this.indexNewfeed}
                ref={ref => this.listViewSearch = ref}
                style={{ flex: 1, width: widthScreen }}
                dataSource={dataSource}
                renderRow={this.renderItemSearch} />
        );
    },

    renderListItem: function () {
        let listData = this.state.listMessages;
        // -------- hide chatbot --------
        for (let i = listData.length - 1; i >= 0; i--) {
            let user = (listData[i].to && listData[i].to.username) ? listData[i].to.username : '';
            if (user == 'chatbot') {
                listData.splice(i, 1);
            }
        } // ---------- ------ --------
        let dataSource = this.ds.cloneWithRows(listData);
        return (
            <SwipeListView style={{ flex: 1, width: widthScreen, borderColor: '#DADADA', backgroundColor: OHConfig.backgroundColor }}
                ref="swipeListView"
                refreshControl={this.renderRefreshControl()}
                // onEndReached={this.props.onEndReached}
                // onEndReachedThreshold={this.props.onEndReachedThreshold}
                recalculateHiddenLayout={true}
                disableRightSwipe={true}
                dataSource={dataSource}
                //onPressRow={this.onPressRow}
                renderRow={this.renderItem}
                renderHiddenRow={this.renderHiddenRow}
                rightOpenValue={-WIDTH_HIDDEN_RIGHT}
                renderLineRow={_ => <View style={{ borderWidth: 1, height: 1, borderColor: '#E4E4E6', marginLeft: 52, marginTop: -1 }}></View>}
            />
        );
    },

    refresh: function () {
        this.getNewMessage();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    renderRefreshControl() {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderHint: function () {
        return (
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: OHConfig.backgroundColor }}>
                <View style={{ width: widthScreen - 40, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, backgroundColor: "white", padding: 20, marginVertical: 20, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.textColor, fontSize: 16, marginBottom: 10 }}>
                        {"Hướng dẫn:"}
                    </Text>
                    <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 14, marginLeft: 30 }}>
                        {"Nhập username ở thanh tìm kiếm"}
                    </Text>
                </View>
            </View>
        );
    },

    renderTextSearch: function (text) {
        return (
            <View style={{ width: widthScreen, backgroundColor: OHConfig.backgroundColor, paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 16 }}>
                    {'Kết quả tìm kiếm cho "' + text + '"'}
                </Text>
            </View>
        );
    },

    renderEmpty: function (text) {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen, backgroundColor: OHConfig.backgroundColor }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={text} />
            </ScrollView>
        );
    },

    // renderEmpty: function() {
    //     if(this.props.chatheads && this.state.isLoadingChatHeads) {
    //         return (
    //             <View style={{flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: widthScreen, backgroundColor: OHConfig.backgroundColor}}>
    //                 <WaveIndicator size={50} color="white" />
    //             </View>
    //         );
    //     } else {
    //         return (
    //             <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
    //                 <OHNullScreen text={'Chưa có tin nhắn'}/>
    //             </ScrollView>
    //         );
    //     }
    // },

    render() {
        var view = [];
        if (this.state.isShowHint) {
            if (this.textSearch == null || this.textSearch.length == 0) {
                view.push(this.renderSearch());
                view.push(this.renderHint());
            } else {
                if (this.state.dataUsers.length == 0) {
                    view.push(this.renderSearch());
                    view.push(this.renderEmpty('Không có kết quả tìm kiếm cho "' + this.textSearch + '"'));
                } else {
                    view.push(this.renderSearch());
                    view.push(this.renderTextSearch(this.textSearch));
                    view.push(this.renderListSearchItem());
                }
            }
        } else {
            view.push(this.renderSearch());
            view.push(this.renderListItem());
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
            </OHView>
        );
    }
});

var NotificationHiddenRowComponent = createReactClass({
    mixins: [TimerMixin],

    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {}
    },

    getInitialState: function () {
        let { data } = this.props;
        return {
            isreaded: (data && (data.isreaded == "1")) ? data.isreaded : false,
            enable: true,
            heightHackView: 0
        };
    },

    componentWillReceiveProps(nextProps) {
        if (nextProps.data.isreaded !== this.state.isreaded) {
            console.log("componentWillReceiveProps isRead " + nextProps.data.isreaded);
            this.setState({
                isreaded: (nextProps.data.isreaded == "1"),
            });
        }

    },

    doMakeRead() {
        let { data, secId, rowId, rowMap, doDeleteRow, doMakeRead } = this.props;
        this.setState({
            isreaded: !this.state.isreaded,
        });
        doMakeRead(!this.state.isreaded, data, secId, rowId, rowMap);
    },

    render: function () {
        var deleteRow = "Xoá";
        let { data, secId, rowId, rowMap, doDeleteRow, doMakeRead } = this.props;
        return (
            <View style={[styles.rowBack, { marginBottom: this.state.heightHackView }]}>
                <TouchableOpacity style={[styles.backRightBtn, styles.backRightBtnRight]} onPress={_ => doDeleteRow(data, secId, rowId, rowMap)}>
                    <View style={{ flex: 0.5, justifyContent: 'center', borderWidth: 0, marginTop: 3 }} >
                        <Image source={require('../../../image/chat/ic_trash.png')} resizeMode="contain" style={styles.hiddenButtonIcon} />
                    </View>
                    <View style={{ flex: 0.5, borderWidth: 0, justifyContent: 'center' }}>
                        <Text style={{ color: 'white', textAlign: 'center', fontSize: 11, marginHorizontal: 10, marginBottom: 4 }}>{deleteRow}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },
});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor
    },
    container: {
        flex: 1,
        backgroundColor: 'transparent'
    },
    containerSub: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: "transparent"
    },
    containerEmpty: {
        width: widthScreen,
        backgroundColor: OHConfig.backgroundColor
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 0
    },
    alignRow: {
        justifyContent: 'space-between'
    },
    backTextWhite: {
        color: 'white',
        textAlign: 'center',
        fontSize: 10,
        marginHorizontal: 10
    },
    rowBack: {
        alignItems: 'center',
        backgroundColor: '#DDD',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    backRightBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        width: WIDTH_HIDDEN_RIGHT
    },
    backRightBtnLeft: {
        backgroundColor: '#C7C7CD',
        width: WIDTH_HIDDEN_RIGHT
    },
    backRightBtnRight: {
        backgroundColor: '#F96268',
        width: WIDTH_HIDDEN_RIGHT
    },
    hiddenButtonIcon: {
        height: 30,
        width: 30
    }

});

module.exports = OHMyHealthChatHis;
AppRegistry.registerComponent('OHMyHealthChatHis', () => OHMyHealthChatHis);
