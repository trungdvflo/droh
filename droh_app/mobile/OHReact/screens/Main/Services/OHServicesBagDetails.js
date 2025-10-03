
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
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var OHNullScreen = require('../../../component/OHNullScreen');

var OHServicesBanner = require('./OHServicesBanner');

var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHServicesBagDetails = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            itemOrder: {},
            disableConfirm: false,
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {
        this.loadData();
    },

    loadData: function (success = false) {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.sendMsgToBackendItemOrder(success);
        }, 500);
        setTimeout(() => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
        }, 10000);
    },

    sendMsgToBackendItemOrder: function (success) {
        let id = ((this.props.parameters.item && this.props.parameters.item._id) ? this.props.parameters.item._id : "");
        var url = OHConfig.ohDomain + '/order/' + id + "?checkinvoice=true";
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (result) => this.onDataReceivedItemOrder(result, success));
    },

    onDataReceivedItemOrder: function (responseData, success) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                itemOrder: responseData.one_health_msg[0],
            }, () => {
                if (success) {
                    setTimeout(() => {
                        if (this.ohView) {
                    this.ohView.showAlert(
                            "Thành công",
                            "Bạn đã hủy thành công dịch vụ.",
                            ["ĐỒNG Ý"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {
                                }
                            }
                        );}
                    }, 500);
                }
            }
            );
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    onPressDetails: function (servicesID) {
        if (servicesID) {
            this.props.navigator.push({
                title: "Chi tiết dịch vụ",
                name: 'OHServicesDetails',
                component: require('./OHServicesDetails'),
                passProps: {
                    parameters: {
                        id: servicesID,
                    }
                },
            });
        }
    },

    onPressCancel: function (idOrder) {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Thông báo",
            "Bạn muốn hủy dịch vụ đã đặt",
            ["ĐỒNG Ý", "HỦY"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendMsgToBackendCancel(idOrder);
                } else if (selectedIndex == 1) {

                }
            }
        );}
    },

    async sendMsgToBackendCancel(idOrder) {
        this.setState({
            disableConfirm: true,
        });
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/order/patient/' + result;
            var _body = {
                "order": idOrder,
                "status": 3
            };
            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedCancel)
        }
    },

    onDataReceivedCancel: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.props.parameters.loadData();
            this.loadData(true);
        } else {
            this.setState({
                disableConfirm: false,
            });
            var error = (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "";
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thất bại",
                error,
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    },

    onPressGoToSubclinical: function (orderId) {
        this.props.navigator.push({
            title: "Chỉ định cận lâm sàng",
            name: 'OHSubclinicalHis',
            component: require('../../Medical/Subclinical/OHSubclinicalHis'),
            passProps: {
                parameters: {
                    type: 3,
                    orderId: orderId
                }
            },
        });
    },

    renderImageBanner: function () {

        var imgServices = (this.state.itemOrder && this.state.itemOrder.service && this.state.itemOrder.service.service_img && this.state.itemOrder.service.service_img.url) ? this.state.itemOrder.service.service_img.url : "";

        return (
            <View style={{ width: widthScreen, height: widthScreen * 2 / 3, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image style={{ width: widthScreen, height: widthScreen * 2 / 3, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={{ uri: imgServices }} />
            </View>
        );
    },

    renderInfo: function () {

        var title = (this.state.itemOrder && this.state.itemOrder.service && this.state.itemOrder.service.title) ? this.state.itemOrder.service.title : "";

        let originPrice = "";
        let discountPrice = "";
        let totalPrice = "";
        let dataDetail = this.state.itemOrder;
        if (dataDetail) {
            totalPrice = OHModel.formatNumberToMoney(dataDetail.total_credit) + "đ";
            if (dataDetail.invoice && dataDetail.invoice.promotion) {     // only invoice
                originPrice = OHModel.formatNumberToMoney(dataDetail.invoice.originCredit) + "đ";
                discountPrice = OHModel.formatNumberToMoney(dataDetail.invoice.discountCredit) + "đ";
                totalPrice = OHModel.formatNumberToMoney(dataDetail.invoice.totalCredit) + "đ";
            }
        }

        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, borderTopWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN</Text>
                </View>
                <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                    <Text style={{ color: OHConfig.textColor, marginBottom: 5, fontWeight: (Platform.OS === 'android') ? '500' : 'bold', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{title}</Text>
                    {
                        (discountPrice != "") ? (
                            <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginVertical: 5 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{"Giá tiền"}</Text>
                                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{originPrice}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{"Khuyến mãi"}</Text>
                                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{discountPrice}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{"Thành tiền"}</Text>
                                    <Text style={{ flex: 1, color: 'red', fontSize: 16 }}>{totalPrice}</Text>
                                </View>
                            </View>
                        ) : (
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 16 }}>{"Thành tiền"}</Text>
                                    <Text style={{ flex: 1, color: 'red', fontSize: 16 }}>{totalPrice}</Text>
                                </View>
                            )
                    }
                </View>
            </View>
        );
    },

    renderBookInfo: function () {

        var status = "";
        var color = OHConfig.textColor;
        switch ((this.state.itemOrder && this.state.itemOrder.status) ? this.state.itemOrder.status : "") {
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

        var code = (this.state.itemOrder && this.state.itemOrder.code) ? this.state.itemOrder.code : "";
        var timeTmp = (this.state.itemOrder && this.state.itemOrder.created_time) ? this.state.itemOrder.created_time : "";
        var time = OHModel.convertTime(new Date(timeTmp).getTime())
        var servicesID = (this.state.itemOrder && this.state.itemOrder.service && this.state.itemOrder.service._id) ? this.state.itemOrder.service._id : "";
        var paymentType = (this.state.itemOrder && this.state.itemOrder.payment_type) ? this.state.itemOrder.payment_type : "1"; // 1 cash, 2 credit

        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN DỊCH VỤ</Text>
                </View>
                <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>Mã đặt dịch vụ</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontWeight: (Platform.OS === 'android') ? '500' : 'bold', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{code}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>Thời gian</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{time}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>Hình thức thanh toán</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{paymentType == 1 ? "Trả sau" : "Trả trước"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>Trạng thái</Text>
                        <Text style={{ flex: 1, color: color, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{status}</Text>
                    </View>
                    <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-end', marginTop: 10 }}>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', borderWidth: 1, borderRadius: 5, borderColor: OHConfig.OHColor }} onPress={() => this.onPressDetails(servicesID)}>
                            <Text style={{ margin: 5, color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{"Xem chi tiết"}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    },

    renderUserInfo: function () {
        var location = (this.state.itemOrder && this.state.itemOrder.location) ? this.state.itemOrder.location : null;
        var address = (location && location.address) ? location.address : "";
        var textWard = (location && location.ward && location.ward.vi_name) ? location.ward.vi_name : "";
        var textDistrict = (location && location.district && location.district.vi_name) ? location.district.vi_name : "";;
        var textProvince = (location && location.province && location.province.vi_name) ? location.province.vi_name : "";

        var address = address + ", " + textWard + ", " + textDistrict + ", " + textProvince;
        var name = OHModel.getFullName(this.state.itemOrder);
        var phonenumber = (this.state.itemOrder && this.state.itemOrder.phone) ? this.state.itemOrder.phone : null;

        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN NGƯỜI ĐẶT</Text>
                </View>
                <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: 'black', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{name}</Text>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{phonenumber}</Text>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{address}</Text>
                </View>
                <View style={{ width: widthScreen, height: 40 }}></View>
            </View>
        );
    },

    renderButtonSubclinical: function () {
        let order = this.state.itemOrder;
        if (order && order.paraclinicals && order.paraclinicals.length > 0) {
            return (
                <Button block style={{ margin: OHConfig.marginHorizontalApp, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressGoToSubclinical(order._id)}>
                    <Text style={{ color: 'white' }}>{'Danh sách cận lâm sàng'}</Text>
                </Button>
            );
        } else {
            return null;
        }
    },

    render() {
        var idOrder = (this.state.itemOrder && this.state.itemOrder._id) ? this.state.itemOrder._id : "";
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView>
                    {this.renderImageBanner()}
                    {this.renderInfo()}
                    {this.renderBookInfo()}
                    {this.renderUserInfo()}
                    {this.renderButtonSubclinical()}
                </ScrollView>
                {
                    (this.state.itemOrder && this.state.itemOrder.status != null && this.state.itemOrder.status == 1) ? (
                        <Button block disable={this.state.disableConfirm} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: "#FFCC66" }} onPress={() => this.onPressCancel(idOrder)}>
                            <Text style={{ color: 'white' }}>{'HỦY'}</Text>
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

module.exports = OHServicesBagDetails;
AppRegistry.registerComponent('OHServicesBagDetails', () => OHServicesBagDetails);
