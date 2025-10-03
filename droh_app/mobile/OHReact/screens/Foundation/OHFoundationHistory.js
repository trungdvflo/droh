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
    Animated,
    ImageBackground
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../component/OHLoading';
import OHCheckBox from '../../component/OHCheckBox';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');

var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHFoundationHistory = createReactClass({

    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    getInitialState: function () {
        return {
            tabView: new Animated.Value(0),
            tabSelected: 0,
            listData: [],
            isLoading: true,
            cbMoney: true,
            cbPoint: false
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.NTOHF_LICH_SU_QUYEN_GOP,{note:FacebookAppEventKeys.NTOHF})
        tracker.trackScreenView('Nạp tền vào quỹ OHF - Lịch sử quyên góp');
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.getListData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    reloadData: function () {
        this.pageCount = 1;
        this.getListData();
    },

    async getListData() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            let url = "";
            if (this.state.tabSelected == 0) {    // me
                url = OHConfig.ohDomain + '/oh_foundation/histories?show_schedule=true&droh_user=' + result;
                if (this.state.cbMoney == true) {
                    url += '&currency=droh_credit';
                } else {
                    url += '&currency=droh_point';
                }
                url += '&page=' + this.pageCount;
            } else {    // top 10
                url = OHConfig.ohDomain + '/oh_foundation/histories/report?top_donate=10';
                if (this.state.cbMoney == true) {
                    url += '&currency=droh_credit';
                } else {
                    url += '&currency=droh_point';
                }
            }
            let _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceived);
        }
    },

    onDataReceived: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
                let listResult = responseData.one_health_msg.list;
                let arrTemp = [];
                if (this.pageCount > 1) {
                    arrTemp = this.state.listData.concat(listResult);
                } else {
                    arrTemp = listResult;
                }
                this.setState({
                    listData: arrTemp,
                    isLoading: false
                });
            } else {
                if (this.pageCount == 1) {
                    this.setState({
                        listData: [],
                        isLoading: false
                    });
                } else {
                    this.setState({
                        isLoading: false
                    });
                }
            }
        } else {
            if (this.pageCount == 1) {
                this.setState({
                    listData: [],
                    isLoading: false
                });
            } else {
                this.setState({
                    isLoading: false
                });
            }
        }
    },

    loadMoreData: function () {
        if (this.state.listData.length >= 25) {
            this.pageCount = this.pageCount + 1;
            this.getListData();
        }
    },

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Chi tiết quyên góp",
            name: 'OHFoundationHistoryDetail',
            component: require('./OHFoundationHistoryDetail'),
            passProps: {
                parameters: {
                    itemData: item,
                    callbackHistory: this.reloadData
                }
            },
        });
    },

    onPressTabView1() {
        this.pageCount = 1;
        this.setState({
            tabSelected: 0,
            listData: [],
            isLoading: true
        }, () => {
            this.getListData();
        });
        Animated.timing(this.state.tabView, {
            toValue: 0,
            duration: 100
        }).start();
    },

    onPressTabView2() {
        this.pageCount = 1;
        this.setState({
            tabSelected: 1,
            listData: [],
            isLoading: true
        }, () => {
            this.getListData();
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 2,
            duration: 100
        }).start();
    },

    onPressCheckBox: function (type) {
        this.pageCount = 1;
        switch (type) {
            case 'money':
                this.setState({
                    cbMoney: true,
                    cbPoint: false
                }, () => {
                    this.getListData();
                });
                break;
            case 'point':
                this.setState({
                    cbPoint: true,
                    cbMoney: false
                }, () => {
                    this.getListData();
                });
                break;
            default:
                break;
        }
    },

    renderCheckbox: function () {
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 20, backgroundColor: 'white' }}>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 0 }} onPress={() => { this.onPressCheckBox('money') }}>
                        <OHCheckBox isRadio={true} checked={this.state.cbMoney} color={OHConfig.OHColor} size={20} />
                        <Text style={{ color: OHConfig.textColor, fontSize: 14, marginLeft: 5 }}>{'Tài khoản DR.OH'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }} onPress={() => { this.onPressCheckBox('point') }}>
                        <OHCheckBox isRadio={true} checked={this.state.cbPoint} color={OHConfig.OHColor} size={20} />
                        <Text style={{ color: OHConfig.textColor, fontSize: 14, marginLeft: 5 }}>{'Điểm tích luỹ'}</Text>
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 1, backgroundColor: OHConfig.borderColor }}></View>
            </View>
        );
    },

    renderTabView: function () {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 50, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <TouchableOpacity style={{ flex: 1, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                        <Icon name="md-heart" style={{ fontSize: 22, color: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.secondTextColor }} />
                        <Text numberOfLines={1} style={{ marginLeft: 5, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'QUYÊN GÓP CỦA TÔI'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                        <Icon name="md-star" style={{ fontSize: 24, color: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.secondTextColor }} />
                        <Text numberOfLines={1} style={{ marginLeft: 5, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'TOP 10 QUYÊN GÓP'}</Text>
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 3, backgroundColor: OHConfig.backgroundColor, alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Animated.View style={{ width: widthScreen / 2, height: 3, marginLeft: this.state.tabView, backgroundColor: OHConfig.OHColor }} />
                </View>
            </View>
        );
    },

    renderItemTop: function (item, index) {
        let name = (item.info && item.info.name && (item.info.name.trim() != "")) ? item.info.name : "";
        let amount = (item.amount) ? OHModel.formatNumberToMoney(item.amount) : "0";
        if (item.currency == "droh_credit") {
            amount += "đ";
        } else {
            amount += " điểm";
        }
        let topIndex = parseInt(index) + 1;
        let topColor = "#66ccff";
        let topImg = require('../../image/foundation/ic_star.png');
        if (topIndex == 1) {
            topColor = "#ff704d";
        } else if (topIndex == 2) {
            topColor = "#ffcc01";
        } else if (topIndex == 3) {
            topColor = "#96c63f";
        }
        return (
            <View style={{ width: widthScreen, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ width: 35, height: 35, alignItems: 'center', justifyContent: 'center' }}>
                        <Image style={{ flexDirection: 'column', position: 'absolute', left: 0, top: 0, width: 35, height: 35, tintColor: topColor }} source={topImg} />
                        <Text style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: 'white' }}>{topIndex}</Text>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 20 }}>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{name}</Text>
                        <Text style={{ color: 'red', fontSize: 14 }}>{amount}</Text>
                    </View>
                </View>
            </View>
        );
    },

    renderItemMe: function (item, index) {
        let name = (item.info && item.info.name) ? item.info.name : "";
        let time = (item.created_time) ? OHModel.convertTime(new Date(item.created_time).getTime()) : "";
        let event = (item.event && item.event.name) ? item.event.name : "";
        let amount = (item.amount) ? OHModel.formatNumberToMoney(item.amount) : "0";
        if (item.currency == "droh_credit") {
            amount += "đ";
        } else {
            amount += " điểm";
        }
        return (
            <View style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }} >
                        <Text style={{ width: widthScreen - 150, color: OHConfig.textColor, fontSize: 14, marginRight: 10 }}>{name}</Text>
                        <Text style={{ width: 100, color: OHConfig.secondTextColor, fontSize: 12, textAlign: 'right' }}>{time}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }} >
                        <Text style={{ width: widthScreen - 150, color: OHConfig.OHColor, fontSize: 12, marginRight: 10 }}>{event}</Text>
                        <Text style={{ width: 100, color: 'red', fontSize: 14, textAlign: 'right' }}>{amount}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderItem: function (rowData, sectionID, rowID) {
        if (this.state.tabSelected == 0) {
            return this.renderItemMe(rowData, rowID);
        } else {
            return this.renderItemTop(rowData, rowID);
        }
    },

    renderListItem: function () {
        let dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.getListData();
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

    renderEmpty: function () {
        return (
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có lịch sử quyên góp'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    render() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {this.renderCheckbox()}
                {this.renderTabView()}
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

module.exports = OHFoundationHistory;
AppRegistry.registerComponent('OHFoundationHistory', () => OHFoundationHistory);
