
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

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var OHNullScreen = require('../../../component/OHNullScreen');

var OHServicesBanner = require('./OHServicesBanner');

var OHView = require('../../../component/OHView');

import OHLoading from '../../../component/OHLoading';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHServicesBag = createReactClass({

    mixins: [TimerMixin],
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    getInitialState: function () {
        return {
            dataSource: [],
            isLoading: true
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {
        this.loadData();
    },

    async sendMsgToBackendListServiceOrder() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/order?user=' + result + '&page=' + this.pageCount;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListServiceOrder)
        }
    },

    onDataReceivedListServiceOrder: function (responseData) {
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

    loadData: function () {
        setTimeout(() => {
            this.sendMsgToBackendListServiceOrder();
        }, 500);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    onPressItem: function (item) {
        this.props.navigator.push({
            title: "Chi tiết đặt dịch vụ",
            name: 'OHServicesBagDetails',
            component: require('./OHServicesBagDetails'),
            passProps: {
                parameters: {
                    item: item,
                    loadData: this.loadData
                }
            },
        });
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendListServiceOrder();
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
            />
        );
    },

    renderItem: function (data, sectionID, rowID) {
        var status = "";
        switch (data.status) {
            case 1:
                status = "Chờ xác nhận";
                color = OHConfig.colorCreate;
                break;
            case 2:
                status = "Xác nhận";
                color = OHConfig.colorConfirm;
                break;
            case 3:
                status = "Hủy từ người dùng";
                color = OHConfig.colorCancel;
                break;
            case 4:
                status = "Hủy từ hệ thống";
                color = OHConfig.colorCancel;
                break;
            case 5:
                status = "Hoàn thành";
                color = OHConfig.colorFinish;
                break;
            default:
        }

        var imgService = (data.service && data.service.service_img && data.service.service_img.url) ? data.service.service_img.url : "";
        var title = (data.service && data.service.title) ? data.service.title : "";
        var price = (data.total_money) ? data.total_money : "";
        let boxWidth = (widthScreen / 2) - 20;
        let boxHeight = boxWidth / 2;

        let paddBottom = 10;
        if (rowID == this.state.dataSource.length - 1) {
            paddBottom = 50;
        }
        return (
            <View key={"v1" + rowID} style={{ flex: 1, flexDirection: 'row', width: widthScreen, paddingTop: 10, paddingBottom: paddBottom, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                <TouchableOpacity key={"to1" + rowID} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center' }} onPress={() => this.onPressItem(data)}>
                    <Image key={"i1" + rowID} style={{ width: boxWidth, height: boxHeight, resizeMode: 'cover', borderRadius: 8 }} source={{ uri: imgService }} />
                    <View key={"v2" + rowID} style={{ flex: 1, minHeight: boxHeight, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text key={"t1" + rowID} numberOfLines={2} style={{ color: OHConfig.textColor, fontWeight: 'bold', fontSize: 14 }}>{title}</Text>
                        <Text key={"t3" + rowID} style={{ color: OHConfig.OHColor, fontSize: 14 }}>{OHModel.formatNumberToMoney(price) + "đ"}</Text>
                        <View key={"v3" + rowID} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                            <Text key={"t4" + rowID} style={{ color: OHConfig.secondTextColor, alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                                {"Trạng thái: "}
                            </Text>
                            <Text key={"t5" + rowID} style={{ color: color, alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                                {status}
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.setState({
            isLoading: true
        });
        this.sendMsgToBackendListServiceOrder();
        this.setTimeout(() => {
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

    renderEmpty: function (text) {
        return (
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={text} />
            </ScrollView>
        );
    },

    render() {
        var view = null;
        if (this.state.dataSource.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty("Chưa có dịch vụ");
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
        flex: 1
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHServicesBag;
AppRegistry.registerComponent('OHServicesBag', () => OHServicesBag);
