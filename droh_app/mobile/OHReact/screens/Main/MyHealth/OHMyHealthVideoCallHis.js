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
    RefreshControl
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
import Moment from 'moment';
import OHLoading from '../../../component/OHLoading';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var userID = "";

var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHVideoCallTabMain = createReactClass({

    mixins: [TimerMixin],
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    getInitialState: function () {
        return {
            itemDoctor: {},
            dataSource: [],
            isLoading: true
        };
    },

    componentWillMount: function () {
        userID = "";
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendVideoCallHis();
        }, 800);
    },

    async sendMsgToBackendVideoCallHis() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            userID = result;
            var url = OHConfig.ohDomain + '/call-history?user=' + result + '&page=' + this.pageCount;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedVideoCallHis)
        }
    },

    onDataReceivedVideoCallHis: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            let arrData = responseData.one_health_msg;
            let arrTemp = [];
            if (this.pageCount > 1) {
                arrTemp = this.state.dataSource.concat(arrData);
            } else {
                arrTemp = arrData;
            }
            this.setState({
                dataSource: arrTemp,
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressItem: function (item) {
        this.props.navigator.push({
            title: "Chi tiết giao dịch",
            name: 'OHAccountPayHisDetails',
            component: require('../Account/OHAccountPayHisDetails'),
            passProps: {
                parameters: {
                    type: "call_history",
                    id: item._id
                }
            },
        });
    },
    showSuggestCallBack: function (item) {
        var doctorName = OHModel.getDisplayName(item);
        var message = OHConfig.messageList.filter(x => x.type === 35)[0]
        if (this.ohView) {
                    this.ohView.showAlert(
            message.title,
            message.text,
            ["ĐỒNG Ý", "HỦY"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.props.navigator.push({
                        title: doctorName,
                        name: 'OHDoctorDetail',
                        component: require('../Home/OHDoctorDetail'),
                        passProps: {
                            parameters: {
                                id: item.to._id
                            }
                        },
                    });
                }
                else {

                }
            }
        );}
    },

    formatTime: function (time) {
        var hour = Math.floor(time / 3600);
        var minute = Math.floor((time - hour * 3600) / 60);
        var seconds = time - (hour * 3600 + minute * 60);
        if (hour != 0) {
            return this.renderTimerHour(hour, minute, seconds);
        } else {
            return this.renderTimer(minute, seconds);
        }
    },

    renderTimerHour(hour, minute, seconds) {
        var timeCall = ((hour < 10) ? ("0" + hour) : hour) + ":" + ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds);
        return timeCall;
    },

    renderTimer(minute, seconds) {
        var timeCall = ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds);
        return timeCall;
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

    renderItem: function (item, index) {

        var time = OHModel.getCountDateToNow((new Date(item.start_time)).getTime());

        var io = "";
        var avatar = "";
        var username = "";
        var timeCount = this.formatTime(item.duration);

        if (item && item.from) {
            if (item.from._id == userID) {
                io = "Gọi đi";
                avatar = (item.to && item.to.avatar) ? item.to.avatar.url : "";
                username = OHModel.getFullName(item.to);
            } else {
                io = "Gọi đến";
                avatar = (item.from && item.from.avatar) ? item.from.avatar.url : "";
                username = OHModel.getFullName(item.from);
            }
        }

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                    onPress={() => item.status === 2 ? this.onPressItem(item) : this.showSuggestCallBack(item)}
                >
                    <View>
                        <View key={"v5" + index} style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                            <Image key={"i1" + index} style={{ width: 50 - 2, height: 50 - 2, borderRadius: 25, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(avatar != "") ? { uri: avatar } : require('../../../image/avatar/ic_avatar2.jpg')} />
                        </View>
                    </View>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View key={"v2" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t1" + index} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{username}</Text>
                            <Text key={"t2" + index} style={{ color: (item.io == 0) ? OHConfig.OHColor : OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14 }}>{io}</Text>
                            <Text key={"t3" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14 }}>{timeCount}</Text>
                        </View>
                        <View key={"v4" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t4" + index} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{time}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendVideoCallHis();
        }
    },

    renderListItem: function () {
        let data = this.ds.cloneWithRows(this.state.dataSource);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={data}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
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
        this.sendMsgToBackendVideoCallHis();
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

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có cuộc gọi'} />
            </ScrollView>
        );
    },

    render() {
        let view = null;
        if (this.state.dataSource.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor
    },
    container: {
        flex: 1,
        width: widthScreen,
        height: heightScreen
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor
    },
});

module.exports = OHVideoCallTabMain;
AppRegistry.registerComponent('OHVideoCallTabMain', () => OHVideoCallTabMain);
