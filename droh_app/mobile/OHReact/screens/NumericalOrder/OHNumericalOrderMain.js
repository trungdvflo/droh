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

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');
var OHNullScreen = require('../../component/OHNullScreen');
import OHLoading from '../../component/OHLoading';
var OHContext = require("../../controls/OHContext");

var TimerMixin = require('react-timer-mixin');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

const DATE_FORMAT = 'DD/MM/YYYY, hh:mm A';

import moment from 'moment';

var OHNumericalOrderMain = createReactClass({

    mixins: [TimerMixin],
    bkData: [],

    getInitialState: function () {
        return {
            arrayListNumericalOrder: [],
            isLoading: true,
            tabSelected: 0
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.HDTH_CAN_LAM_SANG, { note: FacebookAppEventKeys.HDTH })
        tracker.trackScreenView('Sô thứ tự');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.sendMsgToBackendListNumericalOrder();
            this.loopMsg();
        }, 800);
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    loopMsg: function () {
        this.setTimeout(() => {
            this.sendMsgToBackendListNumericalOrder();
            this.loopMsg();
        }, 60000);
    },

    sendMsgToBackendListNumericalOrder: function (page = 1) {
        var url = OHConfig.ohDomain + '/his_api/collect_pay/get_order_num';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListNumericalOrder)
    },

    onDataReceivedListNumericalOrder: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        this.isLoadingFooter = false;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = responseData.one_health_msg;
                this.bkData = newData;
                this.filterData();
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

    renderListItem: function () {
        var arrItem = [];
        var index = 0;
        for (var i in this.state.arrayListNumericalOrder) {
            arrItem.push(this.renderItem(this.state.arrayListNumericalOrder[i], index));
            index++;
        }
        return (
            <ScrollView style={styles.container}>
                <View style={{ marginTop: 10, marginBottom: 50, backgroundColor: OHConfig.backgroundColor }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    },

    renderTitle: function (type) {
        var title = "";
        switch (type) {
            case "hong_duc":
                title = "Bệnh Viện Hồng Đức";
                break;
            case "nhi_dong":
                title = "Bệnh Viện Nhi Đồng 2";
                break;
            case "ung_buou":
                title = "Bệnh Viện Ung Bướu";
                break;
            case "drkhoa":
                title = "Phòng Khám Dr.Khoa";
                break;
            default:
                title = "Bệnh Viện Hồng Đức";
        }
        return title;
    },

    onPressItemSub: function (item) {

        var invoiceType = "";
        var invoiceId = "";

        if (item.invoice && item.invoice.invoiceType && item.invoice._id) {
            invoiceType = item.invoice.invoiceType;
            invoiceId = item.invoice._id;
        }

        switch (invoiceType) {
            case "his_thuho_ngoaitru":
                var data2 = {
                    id: invoiceId
                };
                OHContext.startActivity("OHAccountPayHisDetailsRoot", data2);
                break;
            case "his_tamung_noitru":
                var data2 = {
                    id: invoiceId
                };
                OHContext.startActivity("OHAccountPayHisDetailsRoot", data2);
                break;
            case "his_thuho_toathuoc":

                break;
            case "schedule_appointment":
                let data1 = {
                    _id: invoiceId
                };
                OHContext.startActivity("OHApptHospitalHistoryDetailRoot", data1);
                break;

            default:
        }
    },

    filterData: function () {
        let newData = [];
        for (let i = 0; i < this.bkData.length; i++) {
            let item = this.bkData[i];
            if (this.state.tabSelected == 0) {
                if (item.current_num <= item.order_num) {
                    newData.push(item);
                }
            } else {
                if (item.current_num > item.order_num) {
                    newData.push(item);
                }
            }
        }
        this.setState({
            arrayListNumericalOrder: newData,
            isLoading: false
        });
    },

    onPressTabView1: function () {
        this.setState({
            tabSelected: 0
        }, () => {
            this.filterData();
        });
    },

    onPressTabView2: function () {
        this.setState({
            tabSelected: 1
        }, () => {
            this.filterData();
        });
    },

    renderTabView: function () {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 55, flexDirection: 'row' }}>
                    <TouchableOpacity style={{ flex: 1, height: 55, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.borderColor, borderBottomWidth: 3 }}
                        onPress={() => this.onPressTabView1()}>
                        <Icon name="md-timer" style={{ fontSize: 22, color: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.secondTextColor }} />
                        <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 0) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'ĐANG CHỜ'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 55, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.borderColor, borderBottomWidth: 3 }}
                        onPress={() => this.onPressTabView2()}>
                        <Icon name="md-time" style={{ fontSize: 22, color: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.secondTextColor }} />
                        <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: (this.state.tabSelected == 1) ? OHConfig.OHColor : OHConfig.secondTextColor }}>{'ĐÃ QUA LƯỢT'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    renderItem: function (item, index) {

        let date = new Date(item.start_time);

        var dateOrder = moment(date).format("DD-MM-YYYY");
        var dateTimeOrder = moment(date).format("H:MM");

        var title = "";

        if (item.invoice && item.invoice.source) {
            title = this.renderTitle(item.invoice.source)
        }

        var currentNum = "--"

        if (item.current_num) {
            currentNum = item.current_num;
        }

        var dateEstimationText = "--:--";

        if (item.suggest_time) {

            dateEstimationText = item.suggest_time;

        }

        // if(item.current_num && item.order_num && item.estimation_time) {
        //     let dateEstimation = item.estimation_time * (item.order_num - item.current_num);
        //     var dateEtm = new Date();
        //     if(dateEstimation > 0) {
        //         dateEtm.setSeconds(dateEstimation);
        //         dateEstimationText = moment(dateEstimation).format("H:MM");
        //     }
        // }

        return (
            <TouchableOpacity onPress={() => this.onPressItemSub(item)}>
                <View style={{ width: widthScreen - 20, marginHorizontal: 10, paddingVertical: 12, borderWidth: 1, borderRadius: 10, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                        <Text style={{ color: 'black', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: "bold", fontSize: 16 }}>{title}</Text>
                    </View>
                    <View style={{ width: widthScreen - (40), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: OHConfig.OHColor, borderRadius: 10, paddingHorizontal: 30, paddingVertical: 8 }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{"Đang phục vụ"}</Text>
                            <Text style={{ color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontFamily: "quartz-regular" }}>{currentNum}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{"Số của bạn"}</Text>
                            <Text style={{ color: '#ffff66', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontFamily: "quartz-regular" }}>{item.order_num}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 10, marginBottom: 5 }}>
                        <Text style={{ color: 'black', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{"Phòng khám: "} <Text style={{ color: 'black', fontSize: 18, fontWeight: "bold" }}>{item.room}</Text></Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 3 }}>
                        <Text style={{ color: 'black', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{"Ngày khám: "} <Text style={{ color: 'black', fontSize: 14, fontWeight: "bold" }}>{dateOrder}</Text></Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: 'black', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{"Giờ khám dự kiến: "} <Text style={{ color: 'black', fontSize: 14, fontWeight: "bold" }}>{dateEstimationText}</Text></Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    },

    renderFooter: function () {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={8} number={8} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có số thứ tự'} backgroundColor={OHConfig.backgroundColor} />
            </ScrollView>
        );
    },

    refresh: function () {
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        });
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
        this.sendMsgToBackendListNumericalOrder();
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

    render() {

        let view = null;
        if (this.state.arrayListNumericalOrder.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    {this.renderTabView()}
                    {view}
                </View>
            </OHView>
        );
    }

});

const styles = StyleSheet.create({
    containerSub: {
        flex: 1,
        padding: 0,
        backgroundColor: OHConfig.backgroundColor,
    },
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerEmpty: {
        flex: 1,
        backgroundColor: "transparent"
    }
});

module.exports = OHNumericalOrderMain;
AppRegistry.registerComponent('OHNumericalOrderMain', () => OHNumericalOrderMain);
