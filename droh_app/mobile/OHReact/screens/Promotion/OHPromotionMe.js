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
    TextInput,
    ListView,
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

var OHPromotionMe = createReactClass({

    mixins: [TimerMixin],
    lengthListPromotion: 0,
    arrayListPromotion: [],
    pageCount: 1,

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getInitialState: function () {
        return {
            listPromotion: this.ds.cloneWithRows([]),
            isLoading: true,
            noData: false,
            point: -1
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.KM_MH_QUA_CUA_TOI,{note:FacebookAppEventKeys.KM + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Khuyến mãi - Màn hình quà của tôi');

        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "refreshDataPromotion",
                "onReceivedBroadCast": this.refreshDataPromotion
            }
        ]);
    },

    componentWillUnmount: function () {

    },

    componentDidMount: function () {
        setTimeout(() => {
            this.pageCount = 1;
            this.sendMsgToBackendPromotion();
        }, 500);
        this.sendMsgToBackendGetPoint();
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
            var url = OHConfig.ohDomain + '/api/exchange/owner_gifts?limit=10&page=' + this.pageCount;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPromotion);
        }
    },

    onDataReceivedPromotion: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                var arrayTemp = [];
                var index = 0;
                var dataTmp = [];
                for (var i in responseData.one_health_msg) {
                    if (index % 2 == 0) {
                        dataTmp = [];
                        dataTmp.push(responseData.one_health_msg[i]);
                        if (index + 1 == responseData.one_health_msg.length) {
                            arrayTemp.push(dataTmp);
                        }
                    } else {
                        dataTmp.push(responseData.one_health_msg[i]);
                        if (index != 0) {
                            arrayTemp.push(dataTmp);
                        }
                    }
                    index++;
                }
                this.lengthListPromotion = responseData.one_health_msg.length;
                if (this.pageCount > 1) {
                    this.arrayListPromotion = this.arrayListPromotion.concat(arrayTemp);
                    this.lengthListPromotion = this.lengthListPromotion + responseData.one_health_msg.length;
                } else {
                    this.arrayListPromotion = arrayTemp;
                    this.lengthListPromotion = responseData.one_health_msg.length;
                }
                this.setState({
                    listPromotion: this.ds.cloneWithRows(this.arrayListPromotion),
                    isLoading: false,
                    noData: (responseData.one_health_msg.length < 10),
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

    onPressItem: function (item) {
        var id = "";
        var voucher_promotion = "";
        if (JSON.stringify(item.voucher) != "{}") {
            id = item.voucher._id;
            voucher_promotion = 'voucher';
        } else if (JSON.stringify(item.promotion) != "{}") {
            id = item.promotion._id;
            voucher_promotion = 'promotion';
        }
        this.props.navigator.push({
            title: "Chi tiết quà",
            name: 'OHPromotionDetails',
            component: require('./OHPromotionDetails'),
            passProps: {
                parameters: {
                    item: item,
                    id: id,
                    type: 'voucher_me',
                    voucher_promotion: voucher_promotion,
                    idVoucher: item._id,
                    point: this.state.point
                }
            },
        });
    },

    loadMoreData: function () {
        console.log("OHPromotionMain - loadMoreData");
        if (this.lengthListPromotion >= 10) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendPromotion();
        } else {
            this.setState({
                noData: true,
            });
        }
    },

    renderItemSub: function (item, index) {
        if (JSON.stringify(item.voucher) != "{}") {
            var expire = "chưa xác định";
            if (item.expire) {
                expire = OHModel.formatDate(item.expire);
            }
            return (
                <TouchableOpacity key={"v3" + index} style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', width: ((widthScreen - 30) / 2), height: ((widthScreen - 30) / 2) * 4 / 3, backgroundColor: 'white', borderRadius: 3, borderWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressItem(item)}>
                    <Image key={"i1" + index} style={{ borderRadius: 3, width: ((widthScreen - 30) / 2) - 2, height: ((((widthScreen - 30) / 2) - 2) * 2 / 3) - 2, resizeMode: 'cover' }} source={{ uri: (item && item.voucher && item.voucher.image) ? item.voucher.image.url : null }} />
                    <View key={"v4" + index} style={{ flex: 1, marginTop: 10, marginBottom: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
                        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                            <Text key={"t1" + index} numberOfLines={2} style={{ color: OHConfig.textColor, marginHorizontal: 3, fontSize: 16, fontWeight: "bold", textAlign: "center" }}>{item.voucher.title}</Text>
                            <Text key={"t2" + index} numberOfLines={1} style={{ color: OHConfig.secondTextColor, marginTop: 2, fontSize: 12, textAlign: "center" }}>{'Thời hạn: ' + expire}</Text>
                        </View>
                        <Text key={"t3" + index} style={{ color: OHConfig.OHColor, marginTop: 2, fontSize: 14, textAlign: "center" }}>{"SỬ DỤNG"}</Text>
                    </View>
                </TouchableOpacity>
            );
        } else if (JSON.stringify(item.promotion) != "{}") {
            var expire = "chưa xác định";
            if (item.expire) {
                expire = OHModel.formatDate(item.expire);
            }
            let paymentType = "";
            if (item.promotion.payment == "all") {
                paymentType = "Áp dụng trả trước và trả sau";
            } else if (item.promotion.payment == "prepay") {
                paymentType = "Chỉ áp dụng trả trước";
            } else if (item.promotion.payment == "postpaid") {
                paymentType = "Chỉ áp dụng trả sau";
            }
            console.log("key_item1","v3"+index,item);
            return (
                <TouchableOpacity key={item._id} style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', width: ((widthScreen - 30) / 2), height: ((widthScreen - 30) / 2) * 4 / 3, backgroundColor: 'white', borderRadius: 3, borderWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressItem(item)}>
                    <Image key={"i1" + index} style={{ borderRadius: 3, width: ((widthScreen - 30) / 2) - 2, height: ((((widthScreen - 30) / 2) - 2) * 2 / 3) - 2, resizeMode: 'cover' }} source={{ uri: (item && item.promotion && item.promotion.image) ? item.promotion.image.url : null }} />
                    <View key={"v4" + index} style={{ flex: 1, marginTop: 5, marginBottom: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
                        <View style={{ flex: 1, justifyContent: "center" }}>
                            <Text key={"t1" + index} numberOfLines={2} style={{ color: OHConfig.textColor, marginHorizontal: 3, fontSize: 16, fontWeight: "bold", textAlign: "center" }}>{item.promotion.title}</Text>
                            <Text key={"t2" + index} numberOfLines={1} style={{ color: OHConfig.secondTextColor, marginTop: 2, fontSize: 12, textAlign: "center" }}>{'Thời hạn: ' + expire}</Text>
                            <Text key={"t21" + index} numberOfLines={1} style={{ color: 'red', marginTop: 2, fontSize: 12, textAlign: "center" }}>{paymentType}</Text>
                        </View>
                        <Text key={"t3" + index} style={{ color: OHConfig.OHColor, marginTop: 2, fontSize: 14, textAlign: "center" }}>{"SỬ DỤNG"}</Text>
                    </View>
                </TouchableOpacity>
            );
        }
    },

    renderItem: function (item, index) {

        var item1 = (item.length > 0) ? item[0] : null;
        var item2 = (item.length > 1) ? item[1] : null;

        return (
            <View key={"v1" + index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, marginBottom: 10, width: widthScreen }}>
                {
                    (item1) ? (this.renderItemSub(item1, index)) : null
                }
                {
                    (item2) ? (this.renderItemSub(item2, index)) : null
                }
            </View>
        );
    },

    renderFooter: function () {
        if (this.state.noData) {
            return null;
        }
        return (
            <OHLoading />
        );
    },

    renderListItem: function () {
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={this.state.listPromotion}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
                removeClippedSubviews={false}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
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

    render() {
        let view = null;
        if (this.state.listPromotion.getRowCount() != 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ flex: 1, backgroundColor: OHConfig.backgroundColor }}>
                {this.renderHeader()}
                {view}
            </OHView>
        );
    },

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

module.exports = OHPromotionMe;
AppRegistry.registerComponent('OHPromotionMe', () => OHPromotionMe);
