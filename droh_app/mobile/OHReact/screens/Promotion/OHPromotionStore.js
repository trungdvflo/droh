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
    RefreshControl
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

const WIDTH_CATA = 90;
const HEIGHT_CATA = 60;

var OHPromotionStore = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            listData: [],
            isLoading: true,
            noData: false,
            point: -1
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.KM_MH_CUA_HANG,{note:FacebookAppEventKeys.KM + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Khuyến mãi - Màn hình cửa hàng');

        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "refreshDataPromotion",
                "onReceivedBroadCast": this.refreshDataPromotion
            }
        ]);
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendPromotion();
            this.sendMsgToBackendGetPoint();
        }, 800);
    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {

    },

    refreshDataPromotion: function () {
        this.componentDidMount();
    },

    sendMsgToBackendGetPoint: function () {
        var url = OHConfig.ohDomain + '/api/pointAccount/balance';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedGetPoint)
    },

    onDataReceivedGetPoint: function (responseData) {
        if (responseData.result == "true") {
            this.setState({
                point: responseData.one_health_msg.balance,
            });
        }
    },

    async sendMsgToBackendPromotion() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            let url = OHConfig.ohDomain + '/api/voucher/mobile/summary';  // var url = OHConfig.ohDomain + '/api/voucher/mobile/lists';
            let _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPromotion);
        }
    },

    onDataReceivedPromotion: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                this.setState({
                    listData: responseData.one_health_msg,
                    isLoading: false
                });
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
    },

    onPressPoint: function () {
        this.props.navigator.push({
            title: "Lịch sử điểm",
            name: 'OHAccountPromotionHis',
            component: require('../Main/Account/OHAccountPromotionHis'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPressCataItem: function (item) {
        this.props.navigator.push({
            title: "Cửa hàng quà",
            name: 'OHPromotionCategory',
            component: require('./OHPromotionCategory'),
            passProps: {
                parameters: {
                    dataCate: this.state.listData,
                    itemCate: item
                }
            }
        });
    },

    onPressItem: function (item) {
        this.props.navigator.push({
            title: "Chi tiết quà",
            name: 'OHPromotionDetails',
            component: require('./OHPromotionDetails'),
            passProps: {
                parameters: {
                    item: item,
                    id: item._id,
                    type: 'voucher_store',
                    point: this.state.point
                }
            }
        });
    },

    renderMain: function () {
        let data = this.state.listData;
        let view = [];
        for (let i = 0; i < data.length; i++) {
            view.push(this.renderMainItem(data[i]));
        }
        return (
            <ScrollView style={{ flex: 1, flexDirection: 'column' }} refreshControl={this.renderRefreshControl()}>
                <View style={{ height: HEIGHT_CATA, marginBottom: 10, backgroundColor: 'white' }}>
                    {this.renderCata()}
                </View>
                {view}
                <View style={{ width: widthScreen, height: 20 }}></View>
            </ScrollView>
        );
    },

    renderMainItem: function (itemData) {
        let cateCount = itemData.total ? itemData.total : 0;
        let cateName = itemData.typeName ? itemData.typeName : '';
        let cateData = itemData.datas ? itemData.datas : [];
        let view = [];
        let ww = widthScreen / 2;
        let hh = ww / 2;
        for (let i = 0; i < cateData.length; i++) {
            let item = cateData[i];
            let paddLeft = 20;
            let paddRight = 0;
            if (i == 0) {
                paddLeft = 20;
            } else if (i == cateData.length - 1) {
                paddRight = 20;
            }
            view.push(
                <View style={{ paddingLeft: paddLeft, paddingRight: paddRight }}>
                    <TouchableOpacity style={{ flex: 1, flexDirection: 'column', width: ww, height: (hh + (hh * 2 / 3)) }} onPress={() => this.onPressItem(item)}>
                        <View style={{ flex: 1 }}>
                            <Image style={{ borderRadius: 10, width: ww, height: hh, resizeMode: 'cover' }} source={{ uri: (item && item.image) ? item.image.url : "" }} />
                        </View>
                        <View style={{ flexDirection: 'column', paddingBottom: 10 }}>
                            <Text numberOfLines={1} style={{ color: OHConfig.textColor, fontSize: 16 }}>{item.title}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Image style={{ width: 24, height: 24, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_crown.png')} />
                                <Text numberOfLines={1} style={{ color: OHConfig.secondTextColor, marginLeft: 5, marginTop: 2, fontSize: 14 }}>{item.rewards + " điểm"}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <View style={{ width: widthScreen, flexDirection: 'column', backgroundColor: 'white', marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 20, marginVertical: 10 }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.textColor }}>{cateName}</Text>
                    <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }} onPress={() => this.onPressCataItem(itemData)}>
                        <Text style={{ marginRight: 5, color: OHConfig.OHColor, fontSize: 14 }}>{'Xem tất cả (' + cateCount + ')'}</Text>
                    </TouchableOpacity>
                </View>
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    style={{ flex: 1 }}>
                    {view}
                </ScrollView>
            </View>
        );
    },

    refresh: function () {
        this.sendMsgToBackendPromotion();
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
                <OHNullScreen text={'Chưa có quà'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderHeader: function () {
        return (
            <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 45, marginVertical: 10, marginHorizontal: 10, backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressPoint()}>
                <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', height: 45 }}>
                    <Image style={{ width: 30, height: 30, marginLeft: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/promotion/ic_reward.png')} />
                    <Text style={{ marginLeft: 7, color: OHConfig.secondTextColor }}>Bạn đang có <Text style={{ fontWeight: 'bold', color: OHConfig.textColor }}>{(this.state.point != -1) ? this.state.point : ""}</Text> điểm</Text>
                </View>
                <Image style={{ width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/myhealthpage/ic_next_oh.png')} />
            </TouchableOpacity>
        )
    },

    renderCata: function () {
        var view = [];
        if (this.state.listData && this.state.listData.length > 0) {
            for (var i in this.state.listData) {
                view.push(this.renderCataItem(this.state.listData[i]));
            }
            return (
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}>
                    {view}
                </ScrollView>
            );
        }
    },

    renderCataItem: function (data) {
        return (
            <View style={{ flexDirection: 'column', width: WIDTH_CATA }}>
                <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 7 }} onPress={() => this.onPressCataItem(data)}>
                    <Image style={{ width: 25, height: 25, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon) ? data.icon : "") }} />
                    <Text numberOfLines={1} style={{ width: 90, marginTop: 2, color: OHConfig.secondTextColor, textAlign: 'center', fontSize: 14 }}>{data.typeName}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    render() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderMain();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ flex: 1, flexDirection: 'column', backgroundColor: OHConfig.backgroundColor }}>
                {this.renderHeader()}
                {view}
            </OHView>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});

module.exports = OHPromotionStore;
AppRegistry.registerComponent('OHPromotionStore', () => OHPromotionStore);
