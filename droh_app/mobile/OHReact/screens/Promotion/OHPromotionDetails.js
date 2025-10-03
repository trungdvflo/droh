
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
    ListView,
    WebView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHContext = require('../../controls/OHContext');
var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');

import OHApptHospital from '../ApptHospital/OHApptHospital';
import OHParallaxScrollView from '../../component/OHParallaxScrollView';
import MyWebView from 'react-native-webview-autoheight';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var HEIGHT_IMAGE = widthScreen * 4 / 7;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHPromotionDetails = createReactClass({

    mixins: [TimerMixin],
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getInitialState: function () {
        return {
            itemPromotion: {},
            webViewHeight: 100,
            point: 0,
            isUsed: false
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.KM_XEM_CHI_TIET,{note:FacebookAppEventKeys.KM}) 
        tracker.trackScreenView('Khuyến mãi - Xem chi tiết');
    },

    componentDidMount: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.sendMsgToBackendItemService();
        }, 500);
        this.sendMsgToBackendGetPoint();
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

    sendMsgToBackendItemService: function () {
        let url = OHConfig.ohDomain + '/api/voucher/mobile/detail/' + this.props.parameters.id;
        let dataPromo = this.props.parameters.item;
        if (dataPromo && dataPromo.voucher) {
            if (dataPromo.voucher.point) {
                url = url + "?point=" + dataPromo.voucher.point;
            } else if (dataPromo.voucher.rewards) {
                url = url + "?point=" + dataPromo.voucher.rewards;
            }
        }
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedItemService);
    },

    onDataReceivedItemService: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                itemPromotion: responseData.one_health_msg,
            });
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    onPressBuy: function () {
        switch (this.props.parameters.type) {
            case 'promotion':
                this.sendMsgToBackendUsePromotion();
                break;
            case 'voucher_store':
                this.sendMsgToBackendBuy();
                break;
            case 'voucher_me':
                if (this.props.parameters.voucher_promotion == "voucher") {
                    this.sendMsgToBackendUseVoucher();
                } else if (this.props.parameters.voucher_promotion == "promotion") {
                    this.setState({
                        isUsed: true
                    }, () => {
                        this.onPressUseNow();
                    });
                }
                break;
            default:

        }
    },

    goToWebView: function (data) {
        this.props.navigator.push({
            title: "Quà tặng",
            name: 'OHPromotionWebView',
            component: require('./OHPromotionWebView'),
            passProps: {
                parameters: {
                    url: data
                }
            }
        });
    },

    onPressUseNow: function () {
        switch (this.state.itemPromotion.serviceType) {
            case 'video':
                this.props.navigator.push({
                    title: "TÌM BÁC SĨ",
                    name: 'OHHomeListDortor',
                    component: require('../Main/Home/OHHomeListDortor'),
                    passProps: {
                        parameters: {
                            data: {
                                backToTop: false
                            }
                        }
                    },
                });
                break;
            case 'chat':
                this.props.navigator.push({
                    title: "TÌM BÁC SĨ",
                    name: 'OHHomeListDortor',
                    component: require('../Main/Home/OHHomeListDortor'),
                    passProps: {
                        parameters: {
                            data: {
                                backToTop: false
                            }
                        }
                    },
                });
                break;
            case 'prescription':
                this.props.navigator.push({
                    title: "Toa thuốc",
                    name: 'OHPrescriptionHis',
                    component: require('../Medical/Prescription/OHPrescriptionHis'),
                    passProps: {
                        parameters: {
                            type: 1
                        }
                    },
                });
                break;
            case 'paraclinical':
                this.props.navigator.push({
                    title: "Chỉ định cận lâm sàng",
                    name: 'OHSubclinicalHis',
                    component: require('../Medical/Subclinical/OHSubclinicalHis'),
                    passProps: {
                        parameters: {
                            type: 1
                        }
                    },
                });
                break;
            case 'appointment':
                OHContext.startActivity("OHAppointmentsRoot", { fromPromotion: true });
                break;
            case 'service':
            case 'promo_exam':
                if (this.state.itemPromotion.serviceId != "") {
                    this.props.navigator.push({
                        title: "Chi tiết dịch vụ",
                        name: 'OHServicesDetails',
                        component: require('../Main/Services/OHServicesDetails'),
                        passProps: {
                            parameters: {
                                id: this.state.itemPromotion.serviceId
                            }
                        },
                    });
                }
                break;
            case 'schedule_appointment':
                this.props.navigator.push({
                    title: "Đặt khám tại bệnh viện",
                    name: 'OHApptHospital',
                    component: OHApptHospital,
                    passProps: {
                        parameters: {}
                    }
                });
                break;
            default:
                this.props.navigator.pop();
        }
    },

    sendMsgToBackendUseVoucher: function () {
        if (this.props.parameters.idVoucher) {
            var url = OHConfig.ohDomain + '/api/exchange/apply/voucher/' + this.props.parameters.idVoucher;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedUseVoucher)
        }
    },

    onDataReceivedUseVoucher: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            OHReactToNative.broadcastData("refreshDataPromotion", "{}");
            OHReactToNative.broadcastData("updateBalance", "{}");

            if (this.ohView) {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thành công",
                    "Bạn muốn sử dụng quà tặng?",
                    ["SỬ DỤNG NGAY", "ĐỂ SAU"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            if (responseData.one_health_msg && responseData.one_health_msg != "") { // urbox
                                this.goToWebView(responseData.one_health_msg);
                            } else {
                                this.setState({
                                    isUsed: true
                                }, () => {
                                    this.onPressUseNow();
                                });
                            }
                        } else if (selectedIndex == 1) {
                            this.props.navigator.pop();
                        }
                    },
                    false,
                    null,
                    true
                );}
            }
        } else {
            if (this.ohView) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thất bại",
                    (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                    ["HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );}
            }
        }
    },

    sendMsgToBackendUsePromotion: function () {
        if (this.state.itemPromotion.promotionCode) {
            var url = OHConfig.ohDomain + '/api/exchange/apply/promotion';
            var _body = {
                code: this.state.itemPromotion.promotionCode
            };
            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedUsePromotion)
        }
    },

    onDataReceivedUsePromotion: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            OHReactToNative.broadcastData("refreshDataPromotion", "{}");
            OHReactToNative.broadcastData("updateBalance", "{}");
            if (this.ohView) {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thành công",
                    "Bạn muốn sử dụng khuyến mãi?",
                    ["SỬ DỤNG NGAY", "ĐỂ SAU"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.setState({
                                isUsed: true
                            }, () => {
                                this.onPressUseNow();
                            });
                        } else if (selectedIndex == 1) {
                            this.props.navigator.pop();
                        }
                    },
                    false,
                    null,
                    true
                );}
            }
        } else {
            if (this.ohView) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thất bại",
                    (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                    ["HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );}
            }
        }
    },

    sendMsgToBackendBuy: function () {
        if (this.state.itemPromotion && this.state.itemPromotion._id) {
            var url = OHConfig.ohDomain + '/api/exchange/' + this.state.itemPromotion._id;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedBuy)
        }
    },

    onDataReceivedBuy: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            OHReactToNative.broadcastData("refreshDataPromotion", "{}");
            OHReactToNative.broadcastData("updateBalance", "{}");
            if (this.ohView) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thành công",
                    "Bạn đã đổi quà, đi đến QUÀ CỦA TÔI để sử dụng quà.",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );}
            }
        } else {
            if (this.ohView) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thất bại",
                    (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "Đã có lỗi xảy ra",
                    ["HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );}
            }
        }
    },

    renderImageBanner: function () {
        return (
            <View style={{ width: widthScreen, height: HEIGHT_IMAGE }}>
                <Image style={{ width: widthScreen, height: HEIGHT_IMAGE, resizeMode: 'cover' }} source={{ uri: (this.state.itemPromotion && this.state.itemPromotion.image && this.state.itemPromotion.image.url) ? this.state.itemPromotion.image.url : null }} />
            </View>
        );
    },

    renderInfo: function () {
        var start = "";
        if (this.state.itemPromotion.start) {
            start = OHModel.formatDate(this.state.itemPromotion.start);
        }
        var end = "";
        if (this.state.itemPromotion.end) {
            end = OHModel.formatDate(this.state.itemPromotion.end);
        }
        return (
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: "white", width: widthScreen }}>
                {
                    (this.state.itemPromotion.promotionCode) ? <Text style={{ color: OHConfig.textColor, marginBottom: 2, fontSize: 20, borderRadius: 4, borderWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: 10 }}>{this.state.itemPromotion.promotionCode}</Text> : null
                }
                <Text style={{ marginHorizontal: 20, color: OHConfig.textColor, marginBottom: 2, fontSize: 20, textAlign: 'center' }}>{this.state.itemPromotion.title}</Text>
                {
                    (start != "" || end != "") ? <Text style={{ color: OHConfig.secondTextColor, marginBottom: 2, fontSize: 14 }}>{"Giá trị từ " + start + " đến " + end}</Text> : null
                }
                {
                    (this.state.itemPromotion.rewards) ? <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{this.state.itemPromotion.rewards + " điểm"}</Text> : null
                }
            </View>
        );
    },

    renderDetails: function () {
        if (this.state.itemPromotion && this.state.itemPromotion.content) {
            let htmlData = this.state.itemPromotion.content;

            let srcURL = { html: htmlData };
            if (Platform.OS === 'android') {
                htmlData = htmlData.replace(/<br>/g, '');
                srcURL = { html: htmlData, baseUrl: '' };
            }

            return (
                <View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>MÔ TẢ QUÀ</Text>
                    </View>
                    <View style={{ overflow:'hidden', backgroundColor: "white", borderTopWidth: 1, borderColor: OHConfig.borderColor }}>
                        <MyWebView
                            source={srcURL}
                            startInLoadingState={true}
                            style={{ width: widthScreen - OHConfig.marginHorizontalApp, marginLeft: OHConfig.marginHorizontalApp / 2, marginVertical: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}
                        />
                    </View>
                </View>
            );
        }
    },

    renderMain: function () {
        let dataSource = this.ds.cloneWithRows([]);
        return (
            <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white' }}>
                <ListView
                    ref="ListView"
                    style={{ flex: 1, backgroundColor: 'white' }}
                    dataSource={dataSource}
                    renderHeader={this.renderDetails}
                    renderRow={(rowData) => { }}
                    enableEmptySections={true}
                    renderScrollComponent={(props) => (
                        <OHParallaxScrollView
                            parallaxHeaderHeight={HEIGHT_IMAGE}
                            backgroundSpeed={10}
                            renderBackground={() => this.renderImageBanner()}
                            renderTabs={() => this.renderInfo()} />
                    )}
                />
            </View>
        );
    },

    render() {

        var status = -1;
        var buyStatus = false;

        if (this.state.itemPromotion && this.state.itemPromotion.status) {
            status = this.state.itemPromotion.status;
        }

        var textButton = "";

        switch (this.props.parameters.type) {
            case 'promotion':
                textButton = 'SỬ DỤNG';
                buyStatus = true;
                break;
            case 'voucher_store':
                textButton = 'ĐỔI QUÀ';
                buyStatus = (this.props.parameters.point >= this.state.itemPromotion.rewards);
                break;
            case 'voucher_me':
                textButton = 'SỬ DỤNG';
                buyStatus = true;
                break;
            default:
                textButton = 'SỬ DỤNG';
                buyStatus = true;
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {this.renderMain()}
                {
                    (status != 0 && buyStatus && this.state.isUsed == false) ? (
                        <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressBuy()}>
                            <Text style={{ color: 'white' }}>{textButton}</Text>
                        </Button>
                    ) : null
                }
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    }
});

module.exports = OHPromotionDetails;
AppRegistry.registerComponent('OHPromotionDetails', () => OHPromotionDetails);
