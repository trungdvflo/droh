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

var OHAccountPayHis = createReactClass({

    mixins: [TimerMixin],
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    getInitialState: function () {
        return {
            listPaymentHis: [],
            isLoading: true,
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Lịch sử giao dịch');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendPaymentHis();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    sendMsgToBackendPaymentHis: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/invoices/users/' + result + '?page=' + this.pageCount;
        //     var _body = {};
        //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPaymentHis);
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/invoices/users/' + result + '?page=' + this.pageCount;
                var _body = {};
                OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPaymentHis);
          } catch(e) {
            // error reading value
          }
    },

    onDataReceivedPaymentHis: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
                let listResult = responseData.one_health_msg.list;
                // listResult.sort(function (a, b) {
                //     if (a.modified_time > b.modified_time)
                //         return -1;
                //     if (a.modified_time < b.modified_time)
                //         return 1;
                //     return 0;
                // });

                let arrTemp = [];
                if (this.pageCount > 1) {
                    arrTemp = this.state.listPaymentHis.concat(listResult);
                } else {
                    arrTemp = listResult;
                }

                this.setState({
                    listPaymentHis: arrTemp,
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

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Chi tiết giao dịch",
            name: 'OHAccountPayHisDetails',
            component: require('./OHAccountPayHisDetails'),
            passProps: {
                parameters: {
                    type: "payment_history",
                    id: item._id
                }
            },
        });
    },

    loadMoreData: function () {
        if (this.state.listPaymentHis.length >= 25) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendPaymentHis();
        }
    },

    getTitle: function (type) {
        switch (type) {
            case "prescription":
                return "Toa thuốc";
                break;
            case "paraclinical":
                return "Cận lâm sàng";
                break;
            case "service":
                return "Dịch vụ";
                break;
            case "promotion":
                return "Mã khuyến mãi";
                break;
            case "call_his":
                return "Cuộc gọi Video";
                break;
            case "chat":
                return "Phiên Chat";
                break;
            case "appointment":
                return "Đặt lịch khám";
                break;
            case 'refund_prescription':
                return "Hoàn tiền toa thuốc";
                break;
            case 'refund_appointment':
                return "Hoàn tiền đặt lịch khám";
                break;
            case 'refund_paraclinical':
                return "Hoàn tiền cận lâm sàng";
                break;
            case 'refund_service':
                return "Hoàn tiền dịch vụ";
                break;
            case 'refund_other':
                return "Hoàn tiền";
                break;
            case "napas":
                return "Nạp tiền Napas";
                break;
            case "one_pay":
                return "Nạp tiền thẻ cào";
                break;
            case "top-up":
                return "Nạp tiền Top-up";
                break;
            case "oh_card":
                return "Nạp tiền thẻ OH";
                break;
            default:
                return "Không xác định";
                break;
        }
    },

    renderIcon: function (type, index) {
        var icon = null;
        switch (type) {
            case "prescription":
                icon = require('../../../image/payhis/ic_visit_doctor_seccolor.png');
                break;
            case "paraclinical":
                icon = require('../../../image/payhis/ic_meste_gray.png');
                break;
            case "service":
                icon = require('../../../image/payhis/ic_cashout_services.png');
                break;
            case "promotion":
                icon = require('../../../image/payhis/ic_cashin_gray.png');
                break;
            case "call_his":
                icon = require('../../../image/payhis/ic_video_call_gray.png');
                break;
            case "chat":
                icon = require('../../../image/payhis/ic_chat_gray.png');
                break;
            case "appointment":
                icon = require('../../../image/payhis/ic_visit_doctor_seccolor.png');
                break;
            case 'refund_prescription':
            case 'refund_appointment':
            case 'refund_paraclinical':
            case 'refund_service':
            case 'refund_other':
                icon = require('../../../image/payhis/ic_prepay.png');
                break;
            case "napas":
                icon = require('../../../image/payhis/ic_cashout_gray.png');
                break;
            case "one_pay":
                icon = require('../../../image/payhis/ic_cashout_gray.png');
                break;
            case "top-up":
                icon = require('../../../image/payhis/ic_cashout_gray.png');
                break;
            case "oh_card":
                icon = require('../../../image/payhis/ic_cashout_gray.png');
                break;
            default:
                icon = require('../../../image/payhis/ic_cashin_gray.png');
                break;
        }

        return (
            <View key={"v4" + index} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image key={"i1" + index} style={{ width: 25, height: 25, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={icon} />
            </View>
        )
    },

    renderItem: function (item, index) {
        var title = this.getTitle(item.invoiceType);
        var icon = this.renderIcon(item.invoiceType, index);
        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    {icon}
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View key={"v2" + index} style={{ flex: 1, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t1" + index} style={{ color: OHConfig.secondTextColor, marginBottom: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{title}</Text>
                            <Text key={"t2" + index} style={{ color: (item.status == "paid") ? OHConfig.OHColor : 'red', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{(item.status == "paid") ? "Đã thanh toán" : "Chưa thanh toán"}</Text>
                        </View>
                        <View key={"v5" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>
                            <View key={"v6" + index} style={{ flexDirection: 'row', marginBottom: 5 }}>
                                {
                                    (item.promotion && item.promotion != "") ?
                                        <Image key={"i2" + index} style={{ width: 20, height: 20, resizeMode: 'cover', marginRight: 2 }} source={require('../../../image/promotion/ic_percent.png')} />
                                        : null
                                }
                                <Text key={"t3" + index} style={{ color: OHConfig.secondTextColor, fontSize: 16 }}>{OHModel.formatNumberToMoney(item.totalCredit) + "đ"}</Text>
                            </View>
                            <Text key={"t4" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{OHModel.convertTime(new Date(item.modified_time).getTime())}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderListItem: function () {
        let dataSource = this.ds.cloneWithRows(this.state.listPaymentHis);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.sendMsgToBackendPaymentHis();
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
                <OHNullScreen text={'Chưa có lịch sử giao dịch'} />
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
        if (this.state.listPaymentHis.length > 0) {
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
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHAccountPayHis;
AppRegistry.registerComponent('OHAccountPayHis', () => OHAccountPayHis);
