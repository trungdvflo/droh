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
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHMyHealthPushQuestionHis = createReactClass({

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
        AppEventsLogger.logEvent(FacebookAppEventKeys.SUC_KHOE_DS_CAU_HOI,{note:FacebookAppEventKeys.DS})
        tracker.trackScreenView('Sức khoẻ - Danh sách câu hỏi');
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendListQuestion();
        }, 800);
    },

    async sendMsgToBackendListQuestion() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/question-answer/find?page=' + this.pageCount;
            var _body = {
                "search_option": {
                    "patient": {
                        "id": result
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListQuestion)
        }
    },

    onDataReceivedListQuestion: function (responseData) {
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

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Câu hỏi",
            name: 'OHNewFeedDetails',
            component: require('../NewFeed/OHNewFeedDetails'),
            passProps: {
                parameters: {
                    item: item,
                    fromScreen: 'QuestionHistory'
                }
            },
        });
    },

    getStatusText: function (status) {
        switch (status) {
            case 1:
                return "Chờ xác nhận"
                break;
            case 2:
                return "Đã gửi đến bác sĩ"
                break;
            case 3:
                return "Đã được trả lời"
                break;
            default:

        }
    },

    getStatusColor: function (status) {
        switch (status) {
            case 1:
                return OHConfig.secondTextColor
                break;
            case 2:
                return OHConfig.secondTextColor
                break;
            case 3:
                return OHConfig.OHColor
                break;
            default:

        }
    },

    renderItem: function (item, index) {

        var headerTime = OHModel.getCountDateToNow((new Date(item.question_time)).getTime());

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginVertical: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} numberOfLines={3} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16, fontWeight: '500' }}>{item.question}</Text>
                        </View>
                        <View key={"v3" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t3" + index} style={{ color: this.getStatusColor(item.status), flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{this.getStatusText(item.status)}</Text>
                            <Text key={"t2" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', fontSize: 14 }}>{headerTime}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendListQuestion();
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
        this.sendMsgToBackendListQuestion();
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
                <OHNullScreen text={'Bạn chưa có câu hỏi'} />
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

module.exports = OHMyHealthPushQuestionHis;
AppRegistry.registerComponent('OHMyHealthPushQuestionHis', () => OHMyHealthPushQuestionHis);
