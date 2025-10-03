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
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import Moment from 'moment';
import OHLoading from '../../../component/OHLoading';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var userID = "";

var OHNullScreen = require('../../../component/OHNullScreen');

var createReactClass = require('create-react-class');

var OHVideoCallTabMain = createReactClass({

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

    sendMsgToBackendVideoCallHis: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     userID = result;
        //     var url = OHConfig.ohDomain + '/call-history?user=' + result + '&page=' + this.pageCount;
        //     var _body = {};
        //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedVideoCallHis)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                userID = result;
                var url = OHConfig.ohDomain + '/call-history?user=' + result + '&page=' + this.pageCount;
                var _body = {};
                OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedVideoCallHis)
          } catch(e) {
            // error reading value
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

    requestCallBack: function (item) {
        var message = OHConfig.messageList.filter(x => x.type === 35)[0]
        this.ohView.showAlert(
            message.title,
            message.text,
            ["ĐỒNG Ý", "HUỶ"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.onPressSendNoti(item)
                }
            }
        );
    },

    onPressSendNoti(item) {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomain + '/firebase-token/requestCallback';
        var _body = {
            "doctor": userID,
            "patient": item.from._id
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedCallBack)
    },

    onDataReceivedCallBack: function (responseData) {

        if (responseData.result == "true") {
            this.ohView.hideProgressBar();
            setTimeout(() => {
                this.ohView.showAlert(
                    "Thành công",
                    "Đã gửi thông báo cho bệnh nhân thành công!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            console.log("dismiss popup")
                        }
                    });
            }, 1000);
        }
        else {
            this.ohView.hideProgressBar();
            setTimeout(() => {
                this.ohView.showAlert(
                    "Thành công",
                    "Đã gửi thông báo cho bệnh nhân thành công!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            console.log("dismiss popup")
                        }
                    });
            }, 1000);
        }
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

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendVideoCallHis();
        }
    },

    renderItem: function (item, index) {
        var time;
        if (item.status === 3) {
            time = OHModel.getCountDateToNow((new Date(item.created_time)).getTime());
        } else {
            time = OHModel.getCountDateToNow((new Date(item.start_time)).getTime());
        }
        // var io = "";
        var avatar = "";
        var username = "";
        var timeCount = this.formatTime(item.duration)
        if (item && item.from) {
            if (item.from._id == userID) {
                // io = "Gọi đi";
                avatar = (item.to && item.to.avatar) ? item.to.avatar.url : "";
                username = (item.to) ? OHModel.getFullName(item.to) : "";
            } else {
                // io = "Gọi đến";
                avatar = (item.from && item.from.avatar) ? item.from.avatar.url : "";
                username = (item.from) ? OHModel.getFullName(item.from) : "";
            }
        }

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                    onPress={() => item.status === 2 ? this.onPressItem(item) : this.requestCallBack(item)}
                >
                    <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                        <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(avatar != "") ? { uri: avatar } : require('../../../image/avatar/ic_avatar2.jpg')} />
                    </View>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View key={"v2" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t1" + index} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{username}</Text>
                            {typeof item.status !== 'undefined' &&
                                <Text key={"t2" + index} style={{ color: (item.io == 0) ? OHConfig.OHColor : ((item.status === 2) ? '#1abc9c' : '#F96268'), flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14 }}>{(item.status === 2) ? 'Gọi đến' : 'Gọi nhỡ'}</Text>
                            }
                            {(typeof item.status !== 'undefined' && item.status === 2) &&
                                <Text key={"t3" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14 }}>{timeCount}</Text>
                            }
                        </View>
                        <View key={"v4" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t4" + index} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{time}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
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

    renderEmpty: function () {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có cuộc gọi'} />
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
        if (this.state.dataSource.length > 0) {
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
    },

});

const styles = StyleSheet.create({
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
});

module.exports = OHVideoCallTabMain;
AppRegistry.registerComponent('OHVideoCallTabMain', () => OHVideoCallTabMain);