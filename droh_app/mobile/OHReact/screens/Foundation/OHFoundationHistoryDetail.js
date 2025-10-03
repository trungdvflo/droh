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
    Dimensions
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHFoundationHistoryDetail = createReactClass({

    getInitialState: function () {
        return {
            itemData: this.props.parameters.itemData,
            showButton: false
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.NTOHF_CHI_TIET_LICH_SU_QUYEN_GOP,{note:FacebookAppEventKeys.NTOHF + ', ' + FacebookAppEventKeys.CT})
        tracker.trackScreenView('Nạp tền vào quỹ OHF - Chi tiết lịch sử quyên góp');
    },

    async componentDidMount() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            let item = this.state.itemData;
            if (item.droh_user == result) {
                this.setState({
                    showButton: true
                });
            }
        }
    },

    onPressCancel: function () {
        if(this.ohView !== null){
            this.ohView.showAlertView(
            "Thông báo",
            "Bạn có chắc muốn hủy quyên góp định kỳ?",
            ["ĐỒNG Ý", "ĐÓNG"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendCancel();
                }
            }, false, null, true
        );}
    },

    sendCancel: function () {
        let url = OHConfig.ohDomain + '/oh_foundation/histories/' + this.state.itemData._id + '?cancel_schedule=true';
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceived);
    },

    onDataReceived: function (responseData) {
        if (responseData.result == "true") {
            let item = this.state.itemData;
            item.exist_schedule = false;
            this.setState({
                itemData: item
            });
            if (this.props.parameters.callbackHistory) {
                this.props.parameters.callbackHistory();
            }
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Bạn đã hủy quyên góp định kỳ thành công.",
                    ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }, false, null, true
                );
                }
            }, 200);
        } else {
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Không thể kết nối đến hệ thống.",
                    ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }, false, null, true
                );}
            }, 200);
        }
    },

    render() {
        let item = this.state.itemData;
        let exist_schedule = (item.exist_schedule && item.exist_schedule == true) ? true : false;
        let name = (item.info && item.info.name) ? item.info.name : "";
        let address = (item.info && item.info.address) ? item.info.address : "";
        let time = (item.created_time) ? OHModel.convertTime(new Date(item.created_time).getTime()) : "";
        let event = (item.event && item.event.name) ? item.event.name : "";
        let amount = (item.amount) ? OHModel.formatNumberToMoney(item.amount) : "0";
        if (item.currency == "droh_credit") {
            amount += "đ";
        } else {
            amount += " điểm";
        }
        let schType = (item.schedule && item.schedule.type) ? item.schedule.type : "";
        let schText = "";
        if (schType == "day") {
            schText = "Quyên góp hàng ngày";
        } else if (schType == "week") {
            schText = "Quyên góp hàng tuần";
        } else if (schType == "month") {
            schText = "Quyên góp hàng tháng";
        } else if (schType == "quater") {
            schText = "Quyên góp hàng quý";
        } else if (schType == "year") {
            schText = "Quyên góp hàng năm";
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ flexDirection: 'column', width: widthScreen, paddingVertical: 20, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Icon name={"md-person"} style={styles.icon} />
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{name}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                        <Icon name={"md-pin"} style={styles.icon} />
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{address}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                        <Icon name={"md-time"} style={styles.icon} />
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{time}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                        <Icon name={"md-heart"} style={styles.icon} />
                        <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 14 }}>{event}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                        <Icon name={"md-pricetags"} style={styles.icon} />
                        <Text style={{ flex: 1, color: 'red', fontSize: 14 }}>{amount}</Text>
                    </View>
                    {
                        (schText != "") ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                <Icon name={"md-calendar"} style={styles.icon} />
                                <Text style={{ flex: 1, color: '#F7941D', fontSize: 14 }}>{schText}</Text>
                            </View>
                        ) : null
                    }
                    {
                        (exist_schedule && this.state.showButton) ? (
                            <View style={{ marginTop: 40 }}>
                                <Button block style={{ backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressCancel()}>
                                    <Text style={{ color: 'white' }}>{'HỦY QUYÊN GÓP ĐỊNH KỲ'}</Text>
                                </Button>
                            </View>
                        ) : null
                    }
                </View>
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: widthScreen,
        height: heightScreen,
        backgroundColor: OHConfig.backgroundColor
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    }
});

module.exports = OHFoundationHistoryDetail;
AppRegistry.registerComponent('OHFoundationHistoryDetail', () => OHFoundationHistoryDetail);
