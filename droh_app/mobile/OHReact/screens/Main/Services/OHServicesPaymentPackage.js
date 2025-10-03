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
    Modal,
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner, CheckBox } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHStepsDelivery = require('../../../component/OHStepsDelivery');
var OHView = require('../../../component/OHView');
var OHSelect = require('../../../component/OHSelect');
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
import OHCheckBox from '../../../component/OHCheckBox';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var OHServicesPaymentPackage = createReactClass({



    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.paymentList = OHConfig.paymentServices;
        this.itemData = null;
        this.hideFormOfPayment = false;
        this.lixiScreen = false;

        return {
            checkAll: false,
            listData: [],
            servicesReg: [],
            discountPrice: '0',
            totalPrice: '0',
            reasonText: "",
            disableConfirm: false,
            payment: 1,              // 1 cash , 2 credit
            isShowWN: false,
            dataCheckSerReg: []
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.CTDV_THONG_TIN_THANH_TOAN, { note: FacebookAppEventKeys.CTDV })
        tracker.trackScreenView('Chi tiết dịch vụ - Thông tin thanh toán');

        if (this.props.parameters) {
            if (this.props.parameters.item) {
                this.itemData = this.props.parameters.item;
            }
            if (this.props.parameters.hideFormOfPayment) {
                this.hideFormOfPayment = true;
            }
            if (this.props.parameters.lixiScreen) {
                this.lixiScreen = true;
            }
        }
    },

    componentDidMount: function () {
        if (this.itemData && this.itemData.payment_only) {
            let pay_only = this.itemData.payment_only;
            // ['all', 'prepay', 'postpaid']
            if (pay_only == "postpaid") {
                this.paymentList = [];
                this.paymentList.push(OHConfig.paymentServices[0]);
                this.setState({
                    payment: 1
                });
            } else if (pay_only == "prepay") {
                this.paymentList = [];
                this.paymentList.push(OHConfig.paymentServices[1]);
                this.setState({
                    payment: 2
                });
            }
        }

        // -- default data --------------------------------------------------------------------------------
        if (this.itemData && this.itemData.services) {
            let temp = new Array(); // new list data
            for (let i = 0; i < this.itemData.services.length; i++) {
                let itemTemp = this.itemData.services[i];
                if (i == 0) {
                    itemTemp.isChecked = true;
                } else {
                    itemTemp.isChecked = false;
                }
                temp.push(itemTemp);
            }

            let svReg = [];
            temp.forEach(element => {
                if (element.isChecked) {
                    svReg.push(element.service_id);
                }
            });
            this.setState({
                servicesReg: svReg,
                listData: temp
            }, () => {
                // get price
                this.getPriceFromBackend();
            });
        }
    },

    getPriceFromBackend: function () {
        this.ohView.showProgressBar();

        let svReg = JSON.stringify(this.state.servicesReg);
        let payment = (this.state.payment == 1) ? 'postpaid' : 'prepay';
        var url = OHConfig.ohDomain + '/order/price_register?app_service_id=' + this.itemData._id + '&payment=' + payment + '&services_reg=' + svReg;
        if (this.lixiScreen) {
            payment = 'prepay';
            url = OHConfig.ohDomain + '/order/price_register?app_service_id=' + this.itemData._id + '&payment=' + payment + '&services_reg=' + svReg + '&lucky-money=true';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPrice);
    },

    onDataReceivedPrice: function (responseData) {
        this.ohView.hideProgressBar();

        if (responseData.result == "true" && responseData.one_health_msg) {
            let temp = responseData.one_health_msg;
            let service = this.state.listData;
            let discountPrice = temp.discount + '';
            let totalPrice = temp.payment + '';
            if (this.lixiScreen) {
                discountPrice = '0';
            }
            for (let i = 0; i < service.length; i++) {    // update discount price, payment price
                for (let j = 0; j < temp.services.length; j++) {
                    if (service[i].service_id == temp.services[j].service_id) {
                        let check = service[i].isChecked;
                        service[i] = temp.services[j];
                        service[i].isChecked = check;
                    }
                }
            }

            this.setState({
                listData: service,
                discountPrice,
                totalPrice,
            });
        }
    },

    checkServiceRegisted: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        let profileID = (this.props.parameters.profileId ? this.props.parameters.profileId : '');
        let serReg = JSON.stringify(this.state.servicesReg);
        let url = OHConfig.ohDomain + '/order/check-his-registed?profile=' + profileID + '&services_reg=' + serReg;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true") {
                setTimeout(() => {
                    this.onPressNext();
                }, 200);
            } else {
                if (response.error && response.error.data && response.error.data.length > 0) {
                    setTimeout(() => {
                        this.setState({
                            isShowWN: true,
                            dataCheckSerReg: response.error.data
                        });
                    }, 200);
                } else {
                    let mess = 'Không thể kết nối đến hệ thống!';
                    if (response.error && response.error.message) {
                        mess = response.error.message;
                    }
                    setTimeout(() => {
                        this.ohView.showAlert(
                            "Thông báo",
                            mess,
                            ["ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {

                                }
                            }
                        );
                    }, 200);
                }
            }
        });
    },

    onPressNext: function () {
        let hideRegisterInfo = false;
        let payment = this.state.payment;
        if (this.hideFormOfPayment) {
            hideRegisterInfo = true;
            payment = 2;
        }
        let { parameters } = this.props;
        let lixiScreen = parameters && parameters.lixiScreen ? true : false;
        let typeLixiScreen = parameters && parameters.typeLixiScreen;
        let detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        this.props.navigator.push({
            title: "Xác nhận thông tin",
            name: 'OHServicesConfirmPackage',
            component: require('./OHServicesConfirmPackage'),
            passProps: {
                parameters: {
                    profileId: (this.props.parameters.profileId ? this.props.parameters.profileId : ''),
                    relationship: this.props.parameters.relationship,
                    sex: this.props.parameters.sex,
                    birthday: this.props.parameters.birthday,
                    firstname: this.props.parameters.firstname,
                    lastname: this.props.parameters.lastname,
                    phonenumber: this.props.parameters.phonenumber,
                    province: this.props.parameters.province,
                    textProvince: this.props.parameters.textProvince,
                    district: this.props.parameters.district,
                    textDistrict: this.props.parameters.textDistrict,
                    ward: this.props.parameters.ward,
                    textWard: this.props.parameters.textWard,
                    address: this.props.parameters.address,
                    //payment: this.state.payment,
                    payment,
                    item: this.props.parameters.item,
                    discountPrice: this.state.discountPrice,
                    totalPrice: this.state.totalPrice,
                    servicesReg: this.state.servicesReg,
                    hideRegisterInfo,
                    getConfirmServiceData: parameters.getConfirmServiceData,
                    lixiScreen,
                    typeLixiScreen,
                    detailLuckyMoney
                }
            },
        });
    },

    onSelectedPayment: function (value) {
        this.setState({
            payment: value
        }, () => {
            // get price
            this.getPriceFromBackend();
        });
    },

    onPressCheckAll: function () {
        let temp = this.state.listData;
        let svReg = [];
        if (this.state.checkAll == false) {
            temp.forEach(element => {
                element.isChecked = true;
                svReg.push(element.service_id);
            });
        } else {
            for (let i = 0; i < temp.length; i++) {
                if (i == 0) {
                    temp[i].isChecked = true;
                    svReg.push(temp[i].service_id);
                } else {
                    temp[i].isChecked = false;
                }
            }
        }
        this.setState({
            checkAll: !this.state.checkAll,
            servicesReg: svReg,
            listData: temp
        }, () => {
            this.getPriceFromBackend();
        });
    },

    onPressCheckBox: function (item) {
        this.ohView.showProgressBar();

        let temp = this.state.listData;
        let svReg = [];
        temp.forEach(element => {
            if (element.service_id == item.service_id) {
                element.isChecked = !element.isChecked; // remove check
            }
        });
        temp.forEach(element => {
            if (element.isChecked == true) {
                svReg.push(element.service_id);
            }
        });
        if (svReg.length == 0) {
            this.ohView.hideProgressBar();
            // roll back
            temp.forEach(element => {
                if (element.service_id == item.service_id) {
                    element.isChecked = !element.isChecked; // remove check
                }
            });
            if (this.ohView) {
                this.ohView.showAlert(
                    "Thông báo",
                    "Vui lòng chọn tối thiểu một dịch vụ trong danh sách!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                        }
                    }
                );
            }
        } else {
            let ckall = false;
            if (temp.length == svReg.length) {
                ckall = true;
            }
            this.setState({
                checkAll: ckall,
                listData: temp,
                servicesReg: svReg
            }, () => {
                // get price
                this.getPriceFromBackend();
            });
        }
    },

    renderServiceInfo: function () {
        var item = this.itemData;
        var img = (item && item.service_img && item.service_img.url) ? item.service_img.url : "";
        var title = (item && item.title) ? item.title : "";
        var price = (item && item.price) ? item.price : "0";
        var provider = (item && item.provider && item.provider.name) ? item.provider.name : "";
        return (
            <View style={{ width: widthScreen, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Image style={{ width: widthScreen / 3, height: (widthScreen / 3) * 2 / 3, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', resizeMode: 'cover' }} source={{ uri: img }} />
                <View style={{ flex: 1, minHeight: (widthScreen / 3) * 2 / 3, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <Text style={{ color: OHConfig.textColor, fontWeight: 'bold', fontSize: 14 }} numberOfLines={3}>{title}</Text>
                    <Text style={{ color: OHConfig.OHColor, fontSize: 14 }}>{OHModel.formatNumberToMoney(price) + "đ"}</Text>
                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={1}>{provider}</Text>
                </View>
            </View>
        );
    },

    renderItemData: function (item) {
        let title = (item && item.vi_name) ? item.vi_name : '';
        let nm_price = (item && item.normal_price) ? (OHModel.formatNumberToMoney(item.normal_price) + "đ") : '0đ';
        let pm_price = (item && item.payment_price) ? (OHModel.formatNumberToMoney(item.payment_price) + "đ") : '0đ';
        let check = (item && item.isChecked) ? true : false;
        let typeLixiScreen = this.props.parameters && this.props.parameters.typeLixiScreen;
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 }} >
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{title}</Text>
                    {/* {
                        (nm_price == pm_price) ? (
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{pm_price}</Text>
                        ) : (
                                <View style={{ flex: 1, flexDirection: 'row' }}>
                                    <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{pm_price}</Text>  
                                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, textDecorationLine: 'line-through', marginLeft: 10 }}>{nm_price}</Text>
                                </View>
                            )
                    } */}
                </View>
                {
                    (typeLixiScreen === 'OHLixiHistoryRecv' || typeLixiScreen === 'OHLixiHistorySend') ? (
                        <OHCheckBox checked={check} color={OHConfig.OHColor} size={26} />
                    ) : (
                            <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox(item) }}>
                                <OHCheckBox checked={check} color={OHConfig.OHColor} size={26} />
                            </TouchableOpacity>
                        )
                }
            </View>
        );
    },

    renderSendItemData: function (item, service_regs) {
        let title = (item && item.vi_name) ? item.vi_name : '';
        let nm_price = (item && item.normal_price) ? (OHModel.formatNumberToMoney(item.normal_price) + "đ") : '0đ';
        let pm_price = (item && item.payment_price) ? (OHModel.formatNumberToMoney(item.payment_price) + "đ") : '0đ';
        //let check = (item && item.isChecked) ? true : false;
        let { service_id = '' } = item;
        let check = service_regs.includes(service_id);
        let typeLixiScreen = this.props.parameters && this.props.parameters.typeLixiScreen;
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 }} >
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{title}</Text>
                    {
                        (nm_price == pm_price) ? (
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{pm_price}</Text>
                        ) : (
                                <View style={{ flex: 1, flexDirection: 'row' }}>
                                    <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{pm_price}</Text>
                                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, textDecorationLine: 'line-through', marginLeft: 10 }}>{nm_price}</Text>
                                </View>
                            )
                    }
                </View>
                {
                    (typeLixiScreen === 'OHLixiHistoryRecv' || typeLixiScreen === 'OHLixiHistorySend') ? (
                        <OHCheckBox checked={check} color={OHConfig.OHColor} size={26} />
                    ) : (
                            <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox(item) }}>
                                <OHCheckBox checked={check} color={OHConfig.OHColor} size={26} />
                            </TouchableOpacity>
                        )
                }
            </View>
        );
    },

    renderReceiveItemData: function (item, service_regs) {
        let title = (item && item.vi_name) ? item.vi_name : '';
        let nm_price = (item && item.normal_price) ? (OHModel.formatNumberToMoney(item.normal_price) + "đ") : '0đ';
        let pm_price = (item && item.payment_price) ? (OHModel.formatNumberToMoney(item.payment_price) + "đ") : '0đ';
        //let check = (item && item.isChecked) ? true : false;
        let { service_id = '' } = item;
        let check = service_regs.includes(service_id);
        let typeLixiScreen = this.props.parameters && this.props.parameters.typeLixiScreen;
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 }} >
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{title}</Text>
                    {
                        (nm_price == pm_price) ? (
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{pm_price}</Text>
                        ) : (
                                <View style={{ flex: 1, flexDirection: 'row' }}>
                                    <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{pm_price}</Text>
                                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, textDecorationLine: 'line-through', marginLeft: 10 }}>{nm_price}</Text>
                                </View>
                            )
                    }
                </View>
                {
                    (typeLixiScreen === 'OHLixiHistoryRecv' || typeLixiScreen === 'OHLixiHistorySend') ? (
                        <OHCheckBox checked={check} color={OHConfig.OHColor} size={26} />
                    ) : (
                            <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox(item) }}>
                                <OHCheckBox checked={check} color={OHConfig.OHColor} size={26} />
                            </TouchableOpacity>
                        )
                }
            </View>
        );
    },


    renderListData: function () {
        let view = [];
        for (let i = 0; i < this.state.listData.length; i++) {
            view.push(this.renderItemData(this.state.listData[i]));
        }
        return view;
    },

    renderListSendData: function () {
        let view = [];
        let service_regs = [];
        let { parameters } = this.props;
        let detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        service_regs = detailLuckyMoney && detailLuckyMoney.service_regs;
        for (let i = 0; i < this.state.listData.length; i++) {
            view.push(this.renderSendItemData(this.state.listData[i], service_regs));
        }
        return view;
    },

    renderListReceiveData: function () {
        let view = [];
        let service_regs = [];
        let { parameters } = this.props;
        let detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        service_regs = detailLuckyMoney && detailLuckyMoney.service_regs;
        for (let i = 0; i < this.state.listData.length; i++) {
            view.push(this.renderReceiveItemData(this.state.listData[i], service_regs));
        }
        return view;
    },

    renderItemWarning: function (item) {
        let created = item.created ? OHModel.convertTime(new Date(item.created).getTime()) : '';
        let title = item.s_name ? item.s_name : '';
        return (
            <View style={{ width: widthScreen, backgroundColor: 'white' }}>
                <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <View style={{ flexDirection: 'row' }}>
                        <Icon name="md-calendar" style={styles.icon} />
                        <Text style={{ minWidth: 70, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ngày đặt:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }} >{created}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Icon name="md-medkit" style={styles.icon} />
                        <Text style={{ minWidth: 70, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Dịch vụ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 14 }} numberOfLines={2}>{title}</Text>
                    </View>
                </View>
            </View>
        );
    },

    renderModalWarning: function () {
        let dataSource = this.ds.cloneWithRows(this.state.dataCheckSerReg);
        return (
            <Modal
                animationType={'slide'}
                transparent={true}
                visible={this.state.isShowWN}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, marginTop: (Platform.OS == 'ios' ? 40 : 0), backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingTop: 20, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: 'white' }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', padding: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}>
                            <Text style={{ fontSize: 18, color: OHConfig.OHColor }}>
                                {'XÁC NHẬN'}
                            </Text>
                            <Text style={{ marginTop: 5, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>
                                {'Một số dịch vụ bạn chọn trùng lặp với những dịch vụ trong lịch sử đăng ký. Vui lòng kiểm tra lại trước khi đăng ký.'}
                            </Text>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>
                                {'Bên dưới là danh sách những dịch vụ trùng lặp.'}
                            </Text>
                        </View>
                        <ListView
                            style={{ flex: 1 }}
                            dataSource={dataSource}
                            renderRow={this.renderItemWarning}
                            enableEmptySections={true}
                            removeClippedSubviews={false}
                        />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") ? 20 : 0 }}>
                            <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, backgroundColor: OHConfig.colorCancel }}
                                onPress={() => { this.setState({ isShowWN: false }); }}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'ĐÓNG'}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, backgroundColor: OHConfig.OHColor }}
                                onPress={() => { this.setState({ isShowWN: false }, () => { this.onPressNext() }); }}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'TIẾP TỤC'}</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={{ position: 'absolute', top: 10, right: 20 }} onPress={() => { this.setState({ isShowWN: false }); }}>
                            <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../../image/socialnetwork/ic_close_red.png")} />
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        );
    },

    render() {
        let discountPrice = this.state.discountPrice != '0' ? (OHModel.formatNumberToMoney(this.state.discountPrice) + "đ") : '';
        let totalPrice = OHModel.formatNumberToMoney(this.state.totalPrice) + "đ";
        const { parameters } = this.props;
        const typeLixiScreen = parameters && parameters.typeLixiScreen;
        const detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        let totalLixiPrice = OHModel.formatNumberToMoney(detailLuckyMoney && detailLuckyMoney.amount) + "đ";

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {this.renderServiceInfo()}
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                <Text style={{ flex: 1, marginLeft: 20, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>CHỌN DỊCH VỤ</Text>
                                <Text style={{ fontSize: 14, color: '#7f7f7f' }}>{'Tất cả'}</Text>
                                {
                                    (typeLixiScreen === 'OHLixiHistoryRecv' || typeLixiScreen === 'OHLixiHistorySend') ? (
                                        <View style={{ marginLeft: 10, marginRight: 20 }}>
                                            <OHCheckBox checked={this.state.checkAll} color={OHConfig.OHColor} size={26} />
                                        </View>
                                    ) : (
                                            <TouchableOpacity style={{ marginLeft: 10, marginRight: 20 }} onPress={() => { this.onPressCheckAll() }}>
                                                <OHCheckBox checked={this.state.checkAll} color={OHConfig.OHColor} size={26} />
                                            </TouchableOpacity>
                                        )
                                }
                            </View>
                            <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                {/* {this.renderListData()} */}
                                {
                                    typeLixiScreen === 'OHLixiHistorySend' ? this.renderListSendData() : null
                                }
                                {
                                    typeLixiScreen === 'OHLixiHistoryRecv' ? this.renderListReceiveData() : null
                                }
                                {
                                    (typeLixiScreen !== 'OHLixiHistoryRecv' && typeLixiScreen !== 'OHLixiHistorySend') ? this.renderListData() : null
                                }
                            </View>
                        </View>
                        {
                            this.hideFormOfPayment ? null : (
                                <View>
                                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>CHỌN HÌNH THỨC THANH TOÁN</Text>
                                    </View>
                                    <View style={{ flex: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                                        <OHSelect text={'Thanh Toán'} list={this.paymentList} isTouch={(this.paymentList.length > 1) ? true : false} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                                    </View>
                                </View>
                            )
                        }
                        <View style={{ flexDirection: 'column', borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 7 }}>
                            {
                                (discountPrice != '') ? (
                                    <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, fontSize: 14 }}>{'Giảm:'}</Text>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 7, color: OHConfig.textColor, textAlign: "right", fontSize: 16 }}>{discountPrice}</Text>
                                    </View>
                                ) : null
                            }
                            <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                {
                                    (typeLixiScreen !== 'OHLixiHistorySend' && typeLixiScreen !== 'OHLixiHistoryRecv') ? (
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{totalPrice}</Text>
                                    ) : (
                                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 16 }}>{totalLixiPrice}</Text>
                                        )
                                }

                            </View>
                        </View>

                        <Button block disabled={this.state.disableConfirm} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }} onPress={() => this.checkServiceRegisted()}>
                            <Text style={{ color: 'white' }}>{'TIẾP TỤC'}</Text>
                        </Button>
                    </View>
                </KeyboardAwareScrollView>
                {this.renderModalWarning()}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
});

module.exports = OHServicesPaymentPackage;
AppRegistry.registerComponent('OHServicesPaymentPackage', () => OHServicesPaymentPackage);
