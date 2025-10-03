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
    DatePickerAndroid,
    ListView,
    RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import Moment from 'moment';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHView = require('../../../component/OHView');

import { SwipeListView } from 'react-native-swipe-list-view';
import OHLoading from '../../../component/OHLoading';

var TimerMixin = require('react-timer-mixin');

var OHNullScreen = require('../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

const WIDTH_HIDDEN_RIGHT = 95;
const WIDTH_HIDDEN_RIGHT_CLOSE = 0;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHChatTabMain = createReactClass({

    mixins: [TimerMixin],
    disableChat: false,
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getInitialState: function () {
        return {
            listMessages: [],
            isLoading: true
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Tab Chat');
        //--------------------------------------------------------------------------

        this.overwriteNavBar();
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "onReceivedBroadCast": this.updateBadeMess
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "onReceivedBroadCast": this.updateBadeMess
            }
        ]);
    },

    updateBadeMess: function (result) {
        this.pageCount = 1;
        this.sendMsgToBackendListChat();
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendListChat();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            // route.overrideRightElement = this.renderRightElement();
            // iOS need replace current route
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            if (Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    sendMsgToBackendListChat: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/messenger/history?page=' + this.pageCount;
        //     var _body = {
        //         "data": {
        //             "user": {
        //                 "id": result,
        //             }
        //         }
        //     };
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListChat);
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/messenger/history?page=' + this.pageCount;
                var _body = {
                    "data": {
                        "user": {
                            "id": result,
                        }
                    }
                };
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListChat);
        } catch(e) {
            // error reading value
        }
    },

    onDataReceivedListChat: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            let arrData = responseData.one_health_msg;
            let arrTemp = [];
            if (this.pageCount > 1) {
                arrTemp = this.state.listMessages.concat(arrData);
            } else {
                arrTemp = arrData;
            }
            this.setState({
                listMessages: arrTemp,
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressItemSub: function (item) {
        if (!this.disableChat) {
            this.startChatRoot(item);
            this.disableChat = true;
            setTimeout(() => {
                this.disableChat = false;
            }, 3000);
        }
    },

    startChatRoot: async function (item) {
        // AsyncStorage.getItem("USERNAME").then((result) => {
        //     var senderName = ((item && item.to) ? OHModel.getFullName(item.to) : "");
        //     var _extra = {
        //         name: senderName,
        //         to: (item && item.to && item.to.username) ? item.to.username : "",
        //         from: (result) ? result : "",
        //         roomId: (item && item.room && item.room._id) ? item.room._id : "",
        //         room: (item && item.room && item.room.room) ? item.room.room : "",
        //     };
        //     var data = {
        //         type: 3,
        //         extra: JSON.stringify(_extra)
        //     };
        //     OHContext.startActivity("OHChatRoot", data);
        // }).done();
        try {
            const result = await AsyncStorage.getItem('USERNAME')
                var senderName = ((item && item.to) ? OHModel.getFullName(item.to) : "");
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
        } catch(e) {
            // error reading value
        }
    },

    renderItem: function (item, index) {

        var message = "";

        if (item.type && (item.type == "4" || item.type == 4)) {
            message = "tin nhắn hình ảnh";
        } else {
            message = item.message;
        }

        var time = OHModel.getCountDateToNow((new Date(item.created_time)).getTime());

        var toAvatar = (item && item.to && item.to.avatar && item.to.avatar.url) ? item.to.avatar.url : "";

        var toName = ((item && item.to) ? OHModel.getFullName(item.to) : "");

        var isreaded = (item.count_unread && item.count_unread > 0);

        var status = (item && item.room && item.room.status) ? item.room.status : "";

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                        <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }}
                            source={(toAvatar && toAvatar != "") ? { uri: toAvatar } : require('../../../image/avatar/ic_avatar2.jpg')} />
                    </View>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 70, marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} style={{ width: widthScreen - 180, color: ((isreaded) ? 'black' : OHConfig.textColor), fontWeight: ((isreaded) ? '500' : 'normal'), fontSize: 16 }} numberOfLines={1}>{toName}</Text>
                            <Text key={"t2" + index} style={{ color: ((isreaded) ? 'black' : OHConfig.secondTextColor), fontWeight: ((isreaded) ? '500' : 'normal'), fontSize: 14 }}>{time}</Text>
                        </View>
                        <View key={"v5" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 70, marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t3" + index} style={{ width: widthScreen - 180, color: ((isreaded) ? 'black' : OHConfig.secondTextColor), fontWeight: ((isreaded) ? '500' : 'normal'), fontSize: 14 }} numberOfLines={2} >{message}</Text>
                            {
                                (status == 2) ? (
                                    <View key={"v6" + index} style={{ marginTop: 3, borderWidth: 1, borderRadius: 3, padding: 3, borderColor: 'red', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                                        <Text key={"t4" + index} style={{ color: 'red', fontSize: 10 }}>{'Đã kết thúc'}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    onShowPopupDelete: function (data, secId, rowId, rowMap) {
        try {
            this.ohView.showAlert(
                "Xoá tin nhắn",
                "Bạn có chắc chắn muốn xoá tin nhắn này.",
                ["ĐỒNG Ý", "HUỶ"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.onDeleteMessage(data, secId, rowId, rowMap);
                    }
                    else {

                    }
                }
            );
        } catch (ex) {

        }
    },

    onDeleteMessage: function (data, secId, rowId, rowMap) {
        if (data && data.room._id) {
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
            this.pageCount = 1;
            this.sendMsgToBackendListChat();
        } else {
            rowMap[`${secId}${rowId}`].closeRow();
            this.ohView.showAlertBarMessage("Đã có lỗi xảy ra");
        }
    },

    doDeleteRow(data, secId, rowId, rowMap) {
        this.onShowPopupDelete(data, secId, rowId, rowMap);
    },

    loadMoreData: function () {
        if (this.state.listMessages.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendListChat();
        }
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

    renderListItem: function () {
        let dataSource = this.ds.cloneWithRows(this.state.listMessages);
        return (
            <SwipeListView style={{ flex: 1, borderBottomWidth: 1, borderColor: '#DADADA' }}
                ref="swipeListView"
                refreshControl={this.renderRefreshControl()}
                recalculateHiddenLayout={true}
                disableRightSwipe={true}
                dataSource={dataSource}
                renderRow={this.renderItem}
                renderHiddenRow={this.renderHiddenRow}
                rightOpenValue={-WIDTH_HIDDEN_RIGHT}
                renderLineRow={_ => <View style={{ borderWidth: 1, height: 0.5, borderColor: '#E4E4E6', marginLeft: 52, marginTop: -1 }}></View>}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
                removeClippedSubviews={false}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.setState({
            isLoading: true
        });
        this.sendMsgToBackendListChat();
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

    renderEmpty: function () {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có tin nhắn'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={7} number={10} />
        );
    },

    render() {
        let view = [];
        if (this.state.listMessages.length > 0) {
            view.push(this.renderListItem());
        } else if (this.state.isLoading == true) {
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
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
            //console.log("componentWillReceiveProps isRead " + nextProps.data.isreaded);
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
                        <Image source={require('../../../image/chat/ic_trash.png')}
                            resizeMode="contain"
                            style={styles.hiddenButtonIcon} />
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

module.exports = OHChatTabMain;
AppRegistry.registerComponent('OHChatTabMain', () => OHChatTabMain);
