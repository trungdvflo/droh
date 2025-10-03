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
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import Moment from 'moment';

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
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHSubclinicalHis = createReactClass({

    mixins: [TimerMixin],
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getInitialState: function () {
        return {
            dataSource: [],
            isLoading: true,
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Lịch sử chỉ định cận lâm sàng');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.loadSubclinical();
        }, 800);
    },

    loadSubclinical: function () {
        if (this.props.parameters.type == 1) {
            this.sendMsgToBackendListSubclinical();
        } else if (this.props.parameters.type == 2) {
            if (this.props.parameters.roomid) {
                this.sendMsgToBackendListSubclinicalId(this.props.parameters.roomid, this.props.parameters.callorchat);
            }
        }
    },

    sendMsgToBackendListSubclinical: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/paraclinical/find?page=' + this.pageCount;
        //     var _body = {
        //         "search": {
        //             "doctor": {
        //                 "id": result,
        //             }
        //         }
        //     };
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListSubclinical)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/paraclinical/find?page=' + this.pageCount;
                var _body = {
                    "search": {
                        "doctor": {
                            "id": result,
                        }
                    }
                };
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListSubclinical)
          } catch(e) {
            // error reading value
          }
    },

    onDataReceivedListSubclinical: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg) {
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

    sendMsgToBackendListSubclinicalId: function (roomid, callorchat) {
        var url = OHConfig.ohDomain + '/paraclinical/find/callOrChat?page=' + this.pageCount;
        var _body = {
            "data": {
                "id": roomid,
                "type": callorchat
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListSubclinicalId)
    },

    onDataReceivedListSubclinicalId: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg) {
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
            title: "Chỉ định cận lâm sàng",
            name: 'OHSubclinicalDetails',
            component: require('./OHSubclinicalDetails'),
            passProps: {
                parameters: {
                    id: (item && item._id) ? item._id : "",
                    userId: (item && item.patient && item.patient._id) ? item.patient._id : ""
                }
            },
        });
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.loadSubclinical();
        }
    },

    renderItem: function (item, index) {

        var headerTime = (item.created_time) ? OHModel.getCountDateToNow((new Date(item.created_time)).getTime()) : "";
        var namePatient = ((item && item.patient) ? OHModel.getFullName(item.patient) : "");

        var nameSubclinical = "";
        if (item.services && item.services[0]) {
            if (item.services[0].vi_name) {
                nameSubclinical = item.services[0].vi_name.trim();
            } else if (item.services[0].en_name) {
                nameSubclinical = item.services[0].en_name.trim();
            } else if (item.services[0].insurance_name) {
                nameSubclinical = item.services[0].insurance_name.trim();
            }
        }

        var status = "";
        var colorStatus = OHConfig.textColor;
        if (item && item.status) {
            if (item.status == 1) {
                status = "Chờ xác nhận";
                colorStatus = OHConfig.textColor;
            } else if (item.status == 2) {
                status = "Thanh toán trả trước";
                colorStatus = "#008040";
            } else if (item.status == 3) {
                status = "Thanh toán tại bệnh viện";
                colorStatus = "#0080FF";
            } else if (item.status == 4) {
                status = "Đã đăng ký tại bệnh viện";
                colorStatus = "#00CCFF";
            } else if (item.status == 5) {
                status = "Đã có kết quả";
                colorStatus = "#00FF00";
            } else if (item.status == 6) {
                status = "Huỷ";
                colorStatus = "red";
            } else if (item.status == 7) {
                status = "Đã hoàn tiền";
                colorStatus = "red";
            }
        }

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginBottom: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} numberOfLines={3} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16, fontWeight: '500' }}>{nameSubclinical}</Text>
                        </View>
                        <View key={"v4" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginBottom: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                            <Text key={"t4" + index} numberOfLines={3} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 14 }}>
                                {"Trạng thái: "}
                            </Text>
                            <Text key={"t5" + index} numberOfLines={3} style={{ color: colorStatus, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 14 }}>
                                {status}
                            </Text>
                        </View>
                        <View key={"v3" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t3" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>Bệnh nhân: {namePatient}</Text>
                            <Text key={"t2" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', fontSize: 14 }}>{headerTime}</Text>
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
        this.loadSubclinical();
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
                <OHNullScreen text={'Chưa có chỉ định cận lâm sàng'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    render() {
        let view = [];
        if (this.state.dataSource.length > 0) {
            view.push(this.renderListItem());
        } else if (this.state.isLoading) {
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
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor
    },
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: 'white'
    },
});

module.exports = OHSubclinicalHis;
AppRegistry.registerComponent('OHSubclinicalHis', () => OHSubclinicalHis);
