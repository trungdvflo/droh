import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    RefreshControl
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';
import OHTogglePanel from '../../../component/OHTogglePanel';

var OHSocialNetworkViewPhoto = require('../SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHModel = require('../../../controls/OHModel');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHSelect = require('../../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

export default class OHDrugOrderDetail extends Component {

    constructor(props) {
        super(props);

        this.paymentList = OHConfig.paymentServices;

        this.state = {
            isLoading: true,
            data: null,
            token: '',
            payment: 1,          // 1 cash , 2 credit
            refreshing: false
        }
    }

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DHTDT_CHI_TIET_DON_HANG, { note: FacebookAppEventKeys.DHTDT })
        tracker.trackScreenView('Đặt hàng theo đơn thuốc - Chi tiết đơn hàng');
        //-----------------------------------------------------------------------
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            this.setState({
                token: result
            });
        }

        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "drugOrderToTop",
                "hideKeyboard": this.drugOrderToTop
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "drugOrderToTop",
                "onReceivedBroadCast": this.drugOrderToTop
            }
        ]);
    }

    componentDidMount() {
        setTimeout(() => {
            this.getData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() {
        if (this.props.parameters && this.props.parameters.callbackDrug) {
            this.props.parameters.callbackDrug();
        }
    }

    drugOrderToTop = () => {
        this.props.navigator.popToTop();
    }

    reloadData = () => {
        this.setState({
            refreshing: true
        }, () => {
            this.getData();
        });
    }

    sendMsgToBackendBalance = async () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/accounts/get-balance';
            var _body = {
                user: {
                    id: result
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance);
        }
    }

    onDataReceivedBalance = (responseData) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let resData = responseData.one_health_msg[0];
            let credit = resData.balance ? resData.balance : 0;
            this.checkBalance(credit);
        } else {
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                message = responseData.error.message;
            }
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    message,
                    ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    },
                    false, null, true
                );}
            }, 500);
        }
    }

    getData = () => {
        var url = OHConfig.ohDomain + '/api/prescription/' + this.props.parameters.id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedData);
    }

    onDataReceivedData = (responseData) => {
        if (responseData.result == "true") {
            this.setState({
                isLoading: false,
                refreshing: false,
                data: responseData.one_health_msg ? responseData.one_health_msg : null
            });
        } else {
            this.setState({
                isLoading: false,
                refreshing: false
            });
        }
    }

    cancelOrder = () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        var url = OHConfig.ohDomain + '/api/prescription/' + this.props.parameters.id;
        var _body = {
            "pres_status_new": "cancel"
        };
        OHModel.sendMsgToBackend(url, _body, 'PATCH', this.onDataReceivedCancel);
    }

    onDataReceivedCancel = (responseData) => {
        this.ohView.hideProgressBar();

        if (responseData.result == "true") {
            if (this.props.parameters && this.props.parameters.mainCallback) {
                this.props.parameters.mainCallback();
            }
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thành công",
                "Bạn đã hủy đơn hàng thành công!",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.getData();
                    }
                },
                false,
                null,
                true
            );}
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    sendOrder = () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        let pay = (this.state.payment == 1) ? 'postpaid' : 'prepay';
        let url = OHConfig.ohDomain + '/api/prescription/' + this.props.parameters.id;
        let _body = {
            "byUser": true,
            "paymentType": pay
        };
        OHModel.sendMsgToBackend(url, _body, 'PATCH', this.onDataReceivedConfirm);
    }

    onDataReceivedConfirm = (responseData) => {
        this.ohView.hideProgressBar();

        if (responseData.result == "true") {
            if (this.props.parameters && this.props.parameters.mainCallback) {
                this.props.parameters.mainCallback();
            }
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thành công",
                "Bạn đã xác nhận giao hàng thành công!",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.getData();
                    }
                },
                false,
                null,
                true
            );}
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    onPressCancelOrder = () => {
        if(this.ohView !== null){
            this.ohView.showAlertView(
            "Thông báo",
            "Bạn có chắc muốn hủy đơn hàng?",
            ["ĐỒNG Ý", "THOÁT"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.cancelOrder();
                }
            },
            false,
            null,
            true
        );}
    }

    onPressCashIn = () => {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../../Payment/OHPaymentMain'),
            passProps: {
                parameters: {

                }
            }
        });
    }

    onPressConfirmOrder = () => {
        if (this.state.payment == 2) {    // pre pay
            this.sendMsgToBackendBalance();
        } else {
            this.confirmOrder();
        }
    }

    checkBalance = (credit) => {
        if (credit <= 0 || credit < this.state.data.totalAmount) {
            setTimeout(() => {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Tài khoản của bạn không đủ để thanh toán trả trước!",
                    ["NẠP TÀI KHOẢN", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.onPressCashIn();
                        }
                    },
                    false, null, true
                );}
            }, 500);
        } else {
            this.confirmOrder();
        }
    }

    confirmOrder = () => {
        setTimeout(() => {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Xác nhận",
                "Bạn có chắc muốn đặt giao hàng?",
                ["ĐỒNG Ý", "THOÁT"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.sendOrder();
                    }
                },
                false,
                null,
                true
            );}
        }, 500);
    }

    onSelectedPayment = (value) => {
        this.setState({
            payment: value
        });
    }

    onPressImage = (index) => {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    }

    renderImage = (images) => {
        if (images && images.length == 0) {
            return null;
        }

        var arrItem = [];
        for (let i = 0; i < images.length; i++) {
            let url = images[i].url;
            arrItem.push(
                <View style={{ width: 140, height: 100, borderRadius: 10, overflow: 'hidden', marginRight: 10 }}>
                    <TouchableOpacity onPress={() => { this.onPressImage(i) }}>
                        <Image style={{ width: 140, height: 100 }} resizeMode={'cover'} source={{ uri: url + '?oh_token=' + this.state.token }} />
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <View style={{ flexDirection: 'column' }} >
                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'HÌNH ẢNH TOA THUỐC'}</Text>
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                    <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                        <View style={{ marginVertical: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                            {arrItem}
                        </View>
                    </ScrollView>
                </View>
            </View>
        );
    }

    renderItemExtraDrug = (item, index) => {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{(index + 1)}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{item.name}</Text>
                <Text style={{ width: 80, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{item.quantity}</Text>
            </View>
        );
    }

    renderListExtraDrug = (textDrug) => {
        let view = [];
        let index = 0;
        let data = textDrug;
        if (data && data.length == 0) {
            return null;
        }

        data.forEach(element => {
            view.push(this.renderItemExtraDrug(element, index));
            index++;
        });
        return (
            <View style={{ flexDirection: 'column' }}>
                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor, marginBottom: 10, backgroundColor: OHConfig.backgroundColor }}>{'THUỐC NGOÀI TOA'}</Text>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                    <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'STT'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên thuốc'}</Text>
                    <Text style={{ width: 80, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Số lượng'}</Text>
                </View>
                {view}
            </View>
        );
    }

    renderListDrug = () => {
        let drugData = this.state.data.prescription;
        if (drugData && drugData.length > 0) {
            let listDrug = [];
            for (let i = 0; i < drugData.length; i++) {
                let drugItem = drugData[i];
                let number = i + 1;
                let name = (drugItem.drug && drugItem.drug.original_name) ? drugItem.drug.original_name : "";
                let count = drugItem.total_quantity + " " + drugItem.unit;
                let isNormal = drugItem.other_use ? false : true;
                let usageNormal = drugItem.other_use ? null : { morning: (drugItem.how_use.morning) ? drugItem.how_use.morning.quantity : 0, afternoon: (drugItem.how_use.afternoon) ? drugItem.how_use.afternoon.quantity : 0, evening: (drugItem.how_use.evening) ? drugItem.how_use.evening.quantity : 0, night: (drugItem.how_use.night) ? drugItem.how_use.night.quantity : 0 };
                let usage = drugItem.usage;
                let usageOrther = drugItem.other_use;
                let note = drugItem.other_use ? null : drugItem.note;
                listDrug.push(this.renderDrugItem(number, name, count, isNormal, usageNormal, usage, usageOrther, note));
            }
            return (
                <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10 }}>
                    <View style={{ flexDirection: 'row', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"STT"}</Text>
                        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 20 }}>
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>
                                {"Tên thuốc\nLiều dùng"}
                            </Text>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>
                                {"Số lượng\nCách dùng"}
                            </Text>
                        </View>
                    </View>
                    {listDrug}
                </View>
            );
        } else {
            return null;
        }
    }

    renderDrugItem = (number, name, count, isNormal, usageNormal, usage, usageOrther, note) => {
        return (
            <View style={{ flexDirection: 'row', paddingVertical: 5 }}>
                <Text style={{ fontSize: 14 }}>{number}</Text>
                <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'space-between', marginLeft: 5 }}>
                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 5 }}>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: '500' }}>{name}</Text>
                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 14 }}>{count}</Text>
                    </View>
                    {
                        (isNormal) ? (
                            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 5 }}>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Sáng: " + (usageNormal.morning ? usageNormal.morning : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Trưa: " + (usageNormal.afternoon ? usageNormal.afternoon : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Chiều: " + (usageNormal.evening ? usageNormal.evening : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Tối: " + (usageNormal.night ? usageNormal.night : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.colorConfirm, fontSize: 14 }}>{usage}</Text>
                            </View>
                        ) : (
                                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={{ flex: 1, color: OHConfig.colorConfirm, marginLeft: 5, fontSize: 14 }} numberOfLines={0} >
                                        {usageOrther}
                                    </Text>
                                    <Text style={{ color: OHConfig.colorConfirm, fontSize: 14 }}>
                                        {usage}
                                    </Text>
                                </View>
                            )
                    }
                    {
                        (note && note != "") ? (
                            <View style={{ flex: 1, flexDirection: 'row', marginLeft: 5, marginTop: 2 }}>
                                <Text style={{ color: OHConfig.colorCancel, fontSize: 14 }}>
                                    {"Chú ý: "}
                                </Text>
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>
                                    {note}
                                </Text>
                            </View>
                        ) : null
                    }
                    <View style={{ marginTop: 5, height: 1, backgroundColor: OHConfig.borderColor }} />
                </View>
            </View>
        );
    }

    renderOrderInfo = (item) => {
        let headerTime = '';
        let code = '';
        let status = "";
        let name = '';
        let colorStatus = OHConfig.colorCreate;    // lime
        let address = '';
        if (item) {
            headerTime = (item.created_time) ? OHModel.convertTime(new Date(item.created_time).getTime()) : "";
            code = item.code ? item.code : "";
            name = item.patient ? OHModel.getFullName(item.patient) : '';
            address = item.address ? item.address : '';

            if (item.pres_status_new == 'draft') {
                status = "Chờ nhập thuốc";
                colorStatus = OHConfig.colorCreate;     // lime
            } else if (item.pres_status_new == 'wait_confirm') {
                status = "Chờ xác nhận";
                colorStatus = OHConfig.colorConfirm;    // Green
            } else if (item.pres_status_new == 'confirmed') {
                status = "Đã xác nhận";
                colorStatus = OHConfig.colorWait;       // Blue Sky
            } else if (item.pres_status_new == 'delivery') {
                status = "Chờ giao hàng";
                colorStatus = OHConfig.colorDelivery;    // Purpil
            } else if (item.pres_status_new == 'done') {
                status = "Hoàn thành";
                colorStatus = OHConfig.colorFinish;     // Blue
            } else if (item.pres_status_new == 'cancel') {
                status = "Hủy";
                colorStatus = OHConfig.colorCancel;    // Red
            } else if (item.pres_status_new == 'refund') {
                status = "Đã hoàn tiền";
                colorStatus = OHConfig.colorRefund;    // orange
            }
        }
        return (
            <View style={{ flexDirection: 'column' }} >
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                    <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Mã đơn hàng:"}</Text>
                    <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }}>{code}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Ngày đặt:"}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{headerTime}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Người đặt:"}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{name}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Trạng thái:"}</Text>
                    <Text style={{ flex: 1, color: colorStatus, fontSize: 14 }}>{status}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 50 }}>
                    <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Địa chỉ:"}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{address}</Text>
                </View>
            </View>
        );
    }

    renderMain = () => {

        let status_type = "";
        let note = '';
        let payText = '';
        let images = [];
        let textDrug = [];
        let dataImage = {};

        let totalPrice = '';
        let originPrice = '';
        let discountPrice = '';
        let shipPrice = '';

        let item = this.state.data;
        if (item) {
            textDrug = item.textDrugs ? item.textDrugs : [];
            status_type = item.pres_status_new;
            note = item.note ? item.note : '';
            payText = item.paymentType ? (item.paymentType == 'postpaid' ? 'Thanh toán trả sau' : 'Thanh toán trả trước') : '';

            totalPrice = item.totalAmount ? OHModel.formatNumberToMoney(item.totalAmount) + "đ" : '0đ';
            originPrice = item.originAmount ? OHModel.formatNumberToMoney(item.originAmount) + "đ" : '';
            discountPrice = item.discountAmount ? OHModel.formatNumberToMoney(item.discountAmount) + "đ" : '';
            shipPrice = item.shipPrice ? OHModel.formatNumberToMoney(item.shipPrice) + "đ" : '';

            // --- Show modal image ------
            images = item.images;
            if (images.length > 0) {
                let imagesShow = [];
                for (let i in images) {
                    let temp = images[i].url;
                    imagesShow.push({ url: temp + '?oh_token=' + this.state.token });
                }
                dataImage = {
                    data: {
                        data: {
                            liked: 0,
                            like_count: 0,
                            comment_count: 0
                        }
                    },
                    images: imagesShow
                };
            }
            // --- End show modal image -----
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column', width: widthScreen }}>
                <ScrollView style={{ width: widthScreen }} refreshControl={this.pullToRefresh()} >
                    <View style={{ flexDirection: 'column', borderBottomWidth: 1, borderColor: OHConfig.borderColor }} >
                        <OHTogglePanel title='THÔNG TIN ĐƠN HÀNG'>
                            {this.renderOrderInfo(item)}
                        </OHTogglePanel>
                    </View>
                    {
                        (note != "") ? (
                            <View style={{ flexDirection: 'column' }} >
                                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'GHI CHÚ'}</Text>
                                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{note}</Text>
                                </View>
                            </View>
                        ) : null
                    }
                    {this.renderImage(images)}
                    {this.renderListExtraDrug(textDrug)}
                    {
                        (item && item.prescription && item.prescription.length > 0) ? (
                            <View style={{ flexDirection: 'column' }} >
                                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'TOA THUỐC ĐÃ ĐƯỢC BÁC SĨ CHỈ ĐỊNH'}</Text>
                                {this.renderListDrug()}
                                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'HÌNH THỨC THANH TOÁN'}</Text>
                                <View style={{ paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                                    {(status_type == 'wait_confirm') ? (
                                        <OHSelect text={'Thanh Toán'} list={this.paymentList} isTouch={(this.paymentList.length > 1) ? true : false} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                                    ) : (
                                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{payText}</Text>
                                        )}
                                </View>
                                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'THANH TOÁN'}</Text>
                                <View style={{ flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10 }}>
                                    {
                                        (originPrice != '') ? (
                                            <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Giá tiền:'}</Text>
                                                <Text style={{ flex: 1, textAlign: 'right', fontSize: 14, color: OHConfig.textColor }}>{originPrice}</Text>
                                            </View>
                                        ) : null
                                    }
                                    {
                                        (discountPrice != '') ? (
                                            <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                                                <Text style={{ width: 100, fontSize: 14, color: OHConfig.textColor }}>{'Khuyến mãi:'}</Text>
                                                <Text style={{ flex: 1, textAlign: 'right', fontSize: 14, color: OHConfig.textColor }}>{discountPrice}</Text>
                                            </View>
                                        ) : null
                                    }
                                    {
                                        (shipPrice != '') ? (
                                            <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                                                <Text style={{ width: 100, fontSize: 14, color: OHConfig.textColor }}>{'Phí vận chuyển:'}</Text>
                                                <Text style={{ flex: 1, textAlign: 'right', fontSize: 14, color: OHConfig.textColor }}>{shipPrice}</Text>
                                            </View>
                                        ) : null
                                    }
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={{ width: 100, fontSize: 14, color: OHConfig.textColor }}>{'Thành tiền:'}</Text>
                                        <Text style={{ flex: 1, textAlign: 'right', fontWeight: 'bold', fontSize: 14, color: 'red' }}>{totalPrice}</Text>
                                    </View>
                                </View>
                            </View>
                        ) : null
                    }
                    <View style={{ flexDirection: 'column', paddingBottom: 20 }} ></View>
                </ScrollView>
                <View style={{ flexDirection: 'column', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                    {
                        (status_type == 'wait_confirm') ? (
                            <Button block style={{ margin: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressConfirmOrder()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'XÁC NHẬN GIAO HÀNG'}</Text>
                            </Button>
                        ) : null
                    }
                    {
                        (status_type == 'draft' || status_type == 'wait_confirm') ? (
                            <Button block style={{ marginHorizontal: 20, marginBottom: 20, marginTop: (status_type == 'wait_confirm') ? 0 : 20, backgroundColor: OHConfig.colorCancel }} onPress={() => this.onPressCancelOrder()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'HỦY ĐƠN HÀNG'}</Text>
                            </Button>
                        ) : null
                    }
                </View>
                {
                    (images.length > 0) ? (
                        <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataImage} token={""} />
                    ) : null
                }
            </View>
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }} refreshControl={this.pullToRefresh()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    pullToRefresh = () => {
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
    }

    render() {
        let view = null;
        if (this.state.data) {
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
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
});
