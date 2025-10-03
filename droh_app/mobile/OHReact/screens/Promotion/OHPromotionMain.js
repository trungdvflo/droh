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

var ScrollableTabView = require('react-native-scrollable-tab-view');

var OHPromotionMe = require('./OHPromotionMe');
var OHPromotionStore = require('./OHPromotionStore');

var backgroundTab = OHConfig.OHColor;
var TabLineStyle = { backgroundColor: 'white', height: 5 };
var ColorTextTabSelected = 'white';
var ColorTextTabUnSelected = 'white';

var OHPromotionMain = createReactClass({

    mixins: [TimerMixin],
    lengthListPromotion: 0,
    arrayListPromotion: [],
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    textSearch: "",

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getInitialState: function () {
        return {
            listPromotion: this.ds.cloneWithRows([]),
            isLoading: true,
            noData: false,
            point: -1,
            text: ""
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.KM_MH_CHINH,{note:FacebookAppEventKeys.KM + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Khuyến mãi - Màn hình chính');
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {

    },

    onPressUse: function () {
        this.onSearchPromotion();
    },

    onSearchPromotion: function () {
        this.pageCount = 1;
        this.sendMsgToBackendPromotion();
    },

    onTextChange: function (text) {
        this.textSearch = text;
        this.setState({
            text: text
        });
        if (this.textSearch !== '') {
            if (this._timer) clearTimeout(this._timer)
            this._timer = setTimeout(() => {
                // call search API
                this.onSearchPromotion();
            }, 600);
        }
    },

    async sendMsgToBackendPromotion() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/api/promotion/search/' + this.textSearch;
            var _body = {};
            console.log("[React] _body: " + JSON.stringify(_body));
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
        setTimeout(() => {
            this.textSearch = "";
            this.setState({
                text: "",
                listPromotion: this.ds.cloneWithRows([]),
                isLoading: false,
                noData: false,
            });
        }, 1000);
        this.props.navigator.push({
            title: "Chi tiết quà",
            name: 'OHPromotionDetails',
            component: require('./OHPromotionDetails'),
            passProps: {
                parameters: {
                    item: item,
                    id: item._id,
                    type: 'promotion'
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

        var end = "chưa xác định";
        if (item.end) {
            end = OHModel.formatDate(item.end);
        }

        let paymentType = "";
        if (item.payment == "all") {
            paymentType = "Áp dụng trả trước và trả sau";
        } else if (item.payment == "prepay") {
            paymentType = "Chỉ áp dụng trả trước";
        } else if (item.payment == "postpaid") {
            paymentType = "Chỉ áp dụng trả sau";
        }

        return (
            <TouchableOpacity key={"v3" + index} style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', width: ((widthScreen - 30) / 2), height: ((widthScreen - 30) / 2) * 4 / 3, backgroundColor: 'white', borderRadius: 3, borderWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressItem(item)}>
                <Image key={"i1" + index} style={{ borderRadius: 3, width: ((widthScreen - 30) / 2) - 2, height: ((((widthScreen - 30) / 2) - 2) * 2 / 3) - 2, resizeMode: 'cover' }} source={{ uri: (item && item.image) ? item.image.url : "" }} />
                <View key={"v4" + index} style={{ flex: 1, marginTop: 5, marginBottom: 5, flexDirection: 'column', alignItems: 'center', justifyContent: "flex-start" }}>
                    <View style={{ flex: 1, justifyContent: "center" }}>
                        <Text key={"t1" + index} numberOfLines={2} style={{ color: OHConfig.textColor, marginHorizontal: 3, fontSize: 16, fontWeight: "bold", textAlign: "center" }}>{item.title}</Text>
                        <Text key={"t2" + index} style={{ color: OHConfig.secondTextColor, marginTop: 2, fontSize: 12, textAlign: "center" }}>{'Thời hạn: ' + end}</Text>
                        <Text key={"t11" + index} numberOfLines={1} style={{ color: 'red', marginTop: 2, fontSize: 12, textAlign: "center" }}>{paymentType}</Text>
                    </View>
                    <Text key={"t3" + index} style={{ color: OHConfig.OHColor, marginTop: 2, fontSize: 14, textAlign: "center" }}>{"SỬ DỤNG"}</Text>
                </View>
            </TouchableOpacity>
        );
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
                style={{ flex: 1, marginTop: 10, marginBottom: 10 }}
                dataSource={this.state.listPromotion}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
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
                <OHNullScreen text={'Mã không tồn tại'} />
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
            <View style={{ paddingHorizontal: 15, paddingBottom: 10, backgroundColor: OHConfig.OHColor }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: (Platform.OS === "android") ? 40 : 35, backgroundColor: 'white', borderRadius: 5 }}>
                    <TextInput
                        style={{ height: (Platform.OS === "android") ? 40 : 35, flex: 1, marginHorizontal: 10 }}
                        placeholder={"Nhập mã khuyến mãi của bạn"}
                        onChangeText={(text) => this.onTextChange(text)}
                        underlineColorAndroid='transparent'
                        autoCapitalize={"characters"}
                        value={this.state.text}
                    />
                    {
                        (this.state.text != "") ? (
                            <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginRight: 10, height: (Platform.OS === "android") ? 40 : 35 }} onPress={() => this.onPressUse()}>
                                <Text style={{ color: OHConfig.OHColor, fontSize: 15, textAlign: "center" }}>{'SỬ DỤNG'}</Text>
                            </TouchableOpacity>
                        ) : (
                                <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginRight: 10, height: (Platform.OS === "android") ? 40 : 35 }}>
                                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 15, textAlign: "center" }}>{'SỬ DỤNG'}</Text>
                                </View>
                            )
                    }
                </View>
            </View>
        )
    },

    renderBody: function () {
        return (
            <View style={{ flex: 1 }}>
                <ScrollableTabView
                    style={styles.container}
                    tabBarUnderlineStyle={TabLineStyle}
                    tabBarBackgroundColor={backgroundTab}
                    tabBarActiveTextColor={ColorTextTabSelected}
                    tabBarInactiveTextColor={ColorTextTabUnSelected}>
                    <View style={{ flex: 1 }} tabLabel="QUÀ CỦA TÔI">
                        <OHPromotionMe navigator={this.props.navigator} />
                    </View>
                    <View style={{ flex: 1 }} tabLabel="CỬA HÀNG QUÀ">
                        <OHPromotionStore navigator={this.props.navigator} />
                    </View>
                </ScrollableTabView>
            </View>
        )
    },

    render() {
        let view = null;
        if (this.textSearch == "") {
            view = this.renderBody();
        } else {
            if (this.state.listPromotion.getRowCount() != 0) {
                view = this.renderListItem();
            } else {
                view = this.renderEmpty();
            }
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
        backgroundColor: "black",
    }
});

module.exports = OHPromotionMain;
AppRegistry.registerComponent('OHPromotionMain', () => OHPromotionMain);
