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

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var OHAccountPayHis = createReactClass({

    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    getInitialState: function () {
        return {
            listPaymentHis: [],
            isLoading: true,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LICH_SU_GIAO_DICH)
        tracker.trackScreenView('Lịch sử giao dịch');
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendPaymentHis();
        }, 800);
    },

    async sendMsgToBackendPaymentHis() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/invoices/users/' + result + '?page=' + this.pageCount;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPaymentHis);
        }
    },

    onDataReceivedPaymentHis: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg &&
            responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
            let listResult = responseData.one_health_msg.list;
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
    },

    loadMoreData: function () {
        if (this.state.listPaymentHis.length > 0) {
            console.log("OHAccountPayHis - loadMoreData");
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendPaymentHis();
        }
    },

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Chi tiết giao dịch",
            name: 'OHAccountPayHisDetails',
            component: require('./OHAccountPayHisDetails'),
            passProps: {
                parameters: {
                    id: item._id
                }
            },
        });
    },

    getTitle: function (type) {
        switch (type) {
            case "sale_prescription":
                return "Bán thuốc qua toa";
            case "prescription":
                return "Toa thuốc";
            case "paraclinical":
                return "Cận lâm sàng";
            case "service":
                return "Dịch vụ";
            case "promotion":
                return "Mã khuyến mãi";
            case "call_his":
                return "Cuộc gọi Video";
            case "chat":
                return "Chat với Bác sĩ";
            case "appointment":
                return "Đặt khám tại nhà";
            case "schedule_appointment":
                return "Đặt khám tại bệnh viện";
            case 'refund_sale_prescription':
                return "Hoàn tiền bán thuốc qua toa";
            case 'refund_prescription':
                return "Hoàn tiền toa thuốc";
            case 'refund_schedule_appointment':
            case 'refund_appointment':
                return "Hoàn tiền đặt lịch khám";
            case 'refund_paraclinical':
                return "Hoàn tiền cận lâm sàng";
            case 'refund_service':
                return "Hoàn tiền dịch vụ";
            case 'refund_other':
                return "Hoàn tiền";
            case "napas":
                return "Nạp tiền Napas";
            case "one_pay":
                return "Nạp tiền thẻ cào";
            case "top-up":
                return "Nạp tiền Top-up";
            case "oh_card":
                return "Nạp tiền thẻ OH";
            case "epay_bank":
                return "Nạp tiền thẻ ATM";
            case "oh_foundation":
                return "Quyên góp";
            case "nganluong":
                return "Nạp tiền Visa/Master";
            case "onepay_atm":
                return "Nạp tiền ATM";
            case "onepay_visa":
                return "Nạp tiền thẻ quốc tế";
            case "debit":
                return "Trừ tiền";
            case "lixi":
                return "Lì xì";
            case "his_thuho_ngoaitru":
                return "Thanh toán ngoại trú";
            case "his_tamung_noitru":
                return "Tạm ứng nội trú";
            case "his_thuho_toathuoc":
                return "Thanh toán toa thuốc";
            case "his_thanhtoan_xuatvien":
                return "Thanh toán xuất viện";
            case "refund_his_thuho_ngoaitru":
                return "Hoàn tiền thanh toán ngoại trú";
            case "refund_his_tamung_noitru":
                return "Hoàn tiền tạm ứng nội trú";
            case "refund_his_thuho_toathuoc":
                return "Hoàn tiền thanh toán toa thuốc";
            case "refund_from_his":
                return "Hoàn tiền thanh toán viện phí";
            case "refund_his_thanhtoan_xuatvien":
                return "Hoàn tiền thanh toán xuất viện";
            default:
                return "Không xác định";
        }
    },

    renderIcon: function (type) {
        var icon = null;
        switch (type) {
            case "sale_prescription":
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
            case "refund_his_thuho_ngoaitru":
            case "refund_his_tamung_noitru":
            case "refund_his_thuho_toathuoc":
            case "refund_his_thanhtoan_xuatvien":
            case "refund_from_his":
                icon = require('../../../image/payhis/ic_cashin_gray.png');
                break;
            case "oh_foundation":
                icon = require('../../../image/payhis/ic_heart.png');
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
            case "schedule_appointment":
                icon = require('../../../image/payhis/ic_hospital.png');
                break;
            case 'refund_sale_prescription':
            case 'refund_prescription':
            case 'refund_schedule_appointment':
            case 'refund_appointment':
            case 'refund_paraclinical':
            case 'refund_service':
            case 'refund_other':
                icon = require('../../../image/payhis/ic_prepay.png');
                break;
            case "napas":
            case "one_pay":
            case "top-up":
            case "oh_card":
            case "epay_bank":
            case "nganluong":
            case "onepay":
            case "debit":
            case "his_thuho_ngoaitru":
            case "his_tamung_noitru":
            case "his_thuho_toathuoc":
            case "his_thanhtoan_xuatvien":
                icon = require('../../../image/payhis/ic_cashout_gray.png');
                break;
            case "lixi":
                icon = require('../../../image/payhis/ic_lixi.png');
                break;
            default:
                icon = require('../../../image/payhis/ic_cashin_gray.png');
                break;
        }

        return (
            <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image style={{ width: 25, height: 25, resizeMode: 'cover', tintColor: OHConfig.thirdTextColor }} source={icon} />
            </View>
        );
    },

    renderItem: function (item) {
        let title = this.getTitle(item.invoiceType);
        let icon = this.renderIcon(item.invoiceType);

        let sttColor = OHConfig.textColor;
        let sttText = '';
        let stt = item.status;
        if (stt == 'new') {
            sttColor = OHConfig.colorRefund;
            sttText = 'Chưa thanh toán';
        } else if (stt == 'paid') {
            sttColor = OHConfig.OHColor;
            sttText = 'Đã thanh toán';
        } else if (stt == 'cancel') {
            sttColor = OHConfig.colorCancel;
            sttText = 'Đã hủy';
        }

        return (
            <View style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    {icon}
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text style={{ color: OHConfig.secondTextColor, marginBottom: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{title}</Text>
                            <Text style={{ color: sttColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{sttText}</Text>
                        </View>
                        <View style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>
                            <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                                {
                                    (item.promotion && item.promotion != "") ?
                                        <Image style={{ width: 20, height: 20, resizeMode: 'cover', marginRight: 2 }} source={require('../../../image/promotion/ic_percent.png')} />
                                        : null
                                }
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 16 }}>{OHModel.formatNumberToMoney(Math.round(item.totalCredit)) + "đ"}</Text>
                            </View>
                            <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{OHModel.convertTime(new Date(item.created_time).getTime())}</Text>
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
                removeClippedSubviews={false}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.sendMsgToBackendPaymentHis();
        this.setState({
            isLoading: true
        });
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

module.exports = OHAccountPayHis;
AppRegistry.registerComponent('OHAccountPayHis', () => OHAccountPayHis);
