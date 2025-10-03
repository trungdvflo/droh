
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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
import OHLoading from '../../../component/OHLoading';
var OHNullScreen = require('../../../component/OHNullScreen');

var OHView = require('../../../component/OHView');

import MyWebView from 'react-native-webview-autoheight';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHServicesDetails = createReactClass({

    mixins: [TimerMixin],
    hideButtonRegister: false,
    hideOHServicesInfoUsed: false,
    lixiScreen: false,
    typeLixiScreen: '',

    getInitialState: function () {
        return {
            itemServices: null,
            webViewHeight: 100,
            hideButtonRegister: false,
            isLoading: true,
            refreshing: false
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DICH_VU_XEM_CHI_TIET) 
        tracker.trackScreenView('Dịch vụ - Xem chi tiết');
        let { parameters } = this.props;
        if (parameters) {
            if (parameters.hideButtonRegister) {
                this.hideButtonRegister = true;
            }
            // if(parameters.hideOHServicesInfoUsed){
            //     this.hideOHServicesInfoUsed = true;
            // }
            if (parameters.lixiScreen) {
                this.lixiScreen = true;
                this.typeLixiScreen = parameters.typeLixiScreen;
                this.hideOHServicesInfoUsed = true;
            } else {
                this.typeLixiScreen = undefined;
                this.hideOHServicesInfoUsed = false;
            }
            // if(parameters.typeLixiScreen){
            //     this.typeLixiScreen = parameters.typeLixiScreen;
            // }
        }
    },

    componentDidMount: function () {
        setTimeout(() => {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            this.sendMsgToBackendItemService();
        }, 800);
    },

    reloadData: function () {
        this.setState({
            refreshing: true
        }, () => {
            this.sendMsgToBackendItemService();
        });
    },

    sendMsgToBackendItemService: function () {
        var url = OHConfig.ohDomain + '/healthService/' + this.props.parameters.id + "?showContent=1&checkinvoice=true";
        if (this.lixiScreen) {
            url = OHConfig.ohDomain + '/healthService/' + this.props.parameters.id + "?showContent=1&checkinvoice=true" + '&lucky-money=true';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedItemService)
    },

    onDataReceivedItemService: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            this.setState({
                itemServices: responseData.one_health_msg[0],
                isLoading: false,
                refreshing: false
            });
        } else {
            this.setState({
                isLoading: false,
                refreshing: false
            });
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    sendMsgToBackendProfiles: function () {
        var url = OHConfig.ohDomain + '/profiles';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProfiles);
    },

    onDataReceivedProfiles: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg
            && responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
            if (!this.hideOHServicesInfoUsed) {
                this.gotoRegisterInfoUsed(responseData.one_health_msg.list);
            } else {
                this.goToPayment({});
            }
        } else {
            this.gotoRegisterInfo();
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    gotoRegisterInfo: function () {
        this.props.navigator.push({
            title: "Đăng ký thông tin",
            name: 'OHAccountRelativeAdd',
            component: require('../Account/OHAccountRelativeAdd'),
            passProps: {
                parameters: {
                    userInfoCallback: this.messageResult
                }
            }
        });
    },

    gotoRegisterInfoUsed: function (listData) {
        this.props.navigator.push({
            title: "Đăng ký thông tin",
            name: 'OHServicesInfoUsed',
            component: require('./OHServicesInfoUsed'),
            passProps: {
                parameters: {
                    item: this.state.itemServices,
                    listProfile: listData
                }
            },
        });
    },

    goToPayment: function (profile) {
        let item = this.state.itemServices;
        //-- check service is package --
        let screen_name = 'OHServicesPayment';
        let screen_path = require('./OHServicesPayment');
        if (item && item.categoryType && item.categoryType == 'examination') {
            screen_name = 'OHServicesPaymentPackage';
            screen_path = require('./OHServicesPaymentPackage');
        }
        let { parameters } = this.props;
        // let screen_name = 'OHServicesPaymentPackage';
        // let screen_path = require('./OHServicesPaymentPackage');
        let lixiScreen = parameters && parameters.lixiScreen ? true : false;
        let typeLixiScreen = parameters.typeLixiScreen;
        let detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        this.props.navigator.push({
            title: "Thông tin thanh toán",
            name: screen_name,
            component: screen_path,
            passProps: {
                parameters: {
                    profileId: profile.profileId,
                    relationship: profile.relationship,
                    sex: profile.sex,
                    birthday: profile.birthday,
                    firstname: profile.first_name,
                    lastname: profile.last_name,
                    phonenumber: profile.phone,
                    province: profile.province,
                    textProvince: profile.textProvince,
                    district: profile.district,
                    textDistrict: profile.textDistrict,
                    ward: profile.ward,
                    textWard: profile.textWard,
                    address: profile.address,
                    item: item,
                    hideFormOfPayment: true,
                    getConfirmServiceData: parameters.getConfirmServiceData,
                    lixiScreen,
                    typeLixiScreen,
                    detailLuckyMoney
                }
            }
        });
    },

    messageResult: function (profile) {
        setTimeout(() => {
            if (this.ohView) {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thành công",
                    "Đã thêm hồ sơ!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.goToPayment(profile);
                        }
                    }, false, null, true
                );}
            } else {
                this.goToPayment(profile);
            }
        }, 1000);
    },

    onPressNext: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        this.sendMsgToBackendProfiles();
    },

    renderImageBanner: function () {
        return (
            <View style={{ zIndex:1, width: widthScreen }}>
                <Image style={{ width: widthScreen, height: widthScreen * 4 / 7, resizeMode: 'cover' }} source={{ uri: (this.state.itemServices && this.state.itemServices.service_img && this.state.itemServices.service_img.url) ? this.state.itemServices.service_img.url : "" }} />
            </View>
        );
    },

    renderInfo: function () {

        var type = "";
        let price = "";
        let originPrice = "";
        if (this.state.itemServices && this.state.itemServices.type) {
            if (this.state.itemServices.type == 1) {
                type = "Tại nhà";
            } else if (this.state.itemServices.type == 2) {
                type = "Tại phòng khám";
            }
        }

        if (this.state.itemServices && this.state.itemServices.price) {
            price = OHModel.formatNumberToMoney(this.state.itemServices.price) + "đ";
        }

        if (this.state.itemServices && this.state.itemServices.originPrice) {
            originPrice = OHModel.formatNumberToMoney(this.state.itemServices.originPrice) + "đ";
        }

        var area = "";
        if (this.state.itemServices && this.state.itemServices.area) {
            area = this.state.itemServices.area;
        }

        return (
            <View style={{ zIndex:1, flexDirection: 'column', backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>{'THÔNG TIN DỊCH VỤ'}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên dịch vụ:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{(this.state.itemServices && this.state.itemServices.title) ? this.state.itemServices.title : ""}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Giá:'}</Text>
                    <Text style={{ color: OHConfig.OHColor, fontSize: 14 }}>{price}</Text>
                    {
                        (originPrice != '') ? (
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, textDecorationLine: 'line-through', marginLeft: 10 }}>{originPrice}</Text>
                        ) : null
                    }
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Loại dịch vụ:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{type}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Đơn vị cung cấp:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{(this.state.itemServices && this.state.itemServices.provider && this.state.itemServices.provider.name) ? this.state.itemServices.provider.name : ""}</Text>
                </View>
                {/* <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Khu vực:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{area}</Text>
                </View> */}
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Địa chỉ:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{(this.state.itemServices && this.state.itemServices.provider && this.state.itemServices.provider.address) ? this.state.itemServices.provider.address : ""}</Text>
                </View>
            </View>
        );
    },

    renderDetails: function () {
        if (this.state.itemServices && this.state.itemServices.content) {
            let htmlData = this.state.itemServices.content;

            let srcURL = { html: htmlData };
            if (Platform.OS === 'android') {
                htmlData = htmlData.replace(/<br>/g, '');
                srcURL = { html: htmlData, baseUrl: '' }
            }

            return (
                <View>
                    <View style={{zIndex:1, backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>{'MÔ TẢ CHI TIẾT'}</Text>
                    </View>
                    <View style={{ backgroundColor: "white", borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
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

    pullToRefresh: function () {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.refreshing}
                onRefresh={this.reloadData}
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
            <ScrollView style={{ flex: 1 }} refreshControl={this.pullToRefresh()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    },

    renderMain: function () {
        let status = -1;
        if (this.state.itemServices && this.state.itemServices.status) {
            status = this.state.itemServices.status;
        }
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <ScrollView refreshControl={this.pullToRefresh()}>
                    {this.renderImageBanner()}
                    {this.renderInfo()}
                    {this.renderDetails()}
                </ScrollView>
                {
                    (status != -1 && !this.hideButtonRegister) ? (
                        <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                            <Text style={{ color: 'white' }}>{'ĐĂNG KÝ'}</Text>
                        </Button>
                    ) : null
                }
            </View>
        );
    },

    render() {
        let view = null;
        if (this.state.itemServices) {
            view = this.renderMain();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    }
});

module.exports = OHServicesDetails;
AppRegistry.registerComponent('OHServicesDetails', () => OHServicesDetails);
