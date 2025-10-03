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
    AsyncStorage,
    ListView,
    RefreshControl
} from 'react-native';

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

var OHPrescriptionHis = createReactClass({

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
        tracker.trackScreenView('Toa thuốc - Lịch sử kê toa');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.loadPrescription();
        }, 800);
    },

    loadPrescription: function () {
        if (this.props.parameters.type == 1) {
            this.sendMsgToBackendListPrescriptions();
        } else if (this.props.parameters.type == 2) {
            if (this.props.parameters.roomid) {
                this.sendMsgToBackendListPrescriptionsId(this.props.parameters.roomid, this.props.parameters.callorchat);
            }
        }
    },

    sendMsgToBackendListPrescriptions: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/prescriptions' + "?doctor=" + result + '&page=' + this.pageCount;
        //     var _body = {};
        //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListPrescriptions);
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/prescriptions' + "?doctor=" + result + '&page=' + this.pageCount;
                var _body = {};
                OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListPrescriptions);
          } catch(e) {
            // error reading value
          }
    },

    onDataReceivedListPrescriptions: function (responseData) {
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

    sendMsgToBackendListPrescriptionsId: function (roomid, callorchat) {
        var url = OHConfig.ohDomain + '/prescriptions/find/callOrChat?page=' + this.pageCount;
        var _body = {
            "data": {
                "id": roomid,
                "type": callorchat
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListPrescriptions);
    },

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Thông tin toa thuốc",
            name: 'OHPrescriptionDetails',
            component: require('../../Medical/Prescription/OHPrescriptionDetails'),
            passProps: {
                parameters: {
                    id: item._id,
                }
            },
        });
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.loadPrescription();
        }
    },

    renderItem: function (item, index) {

        var headerTime = (item.created_time) ? OHModel.getCountDateToNow((new Date(item.created_time)).getTime()) : "";
        var namePatient = ((item && item.patient) ? OHModel.getFullName(item.patient) : "");

        let diagnose = '';
        if(item.icd10 && item.icd10.length > 0){
            diagnose = item.icd10[0].description;
            if(item.icd10.length > 1){
                diagnose += " ...";
            }
        } else if (item.diagnose && item.diagnose != ''){
            diagnose = item.diagnose;
        }

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginBottom: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} numberOfLines={3} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16, fontWeight: '500' }}>{diagnose}</Text>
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
        this.loadPrescription();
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
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen}} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có toa thuốc'} />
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
        backgroundColor: "transparent"
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: OHConfig.backgroundColor
    },
});

module.exports = OHPrescriptionHis;
AppRegistry.registerComponent('OHPrescriptionHis', () => OHPrescriptionHis);
