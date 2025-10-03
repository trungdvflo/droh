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
    ImageBackground,
    ListView,
    Animated,
    Alert,
    ActivityIndicator,
} from 'react-native';
var TimerMixin = require('react-timer-mixin');

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-community/async-storage';
import OHLoading from '../../component/OHLoading';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSelect = require('../../component/OHSelect');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');
var Contacts = require('react-native-contacts');

const IS_IOS = Platform.OS === 'ios';
const entryBorderRadius = 8;

//import CarouselPager from 'react-native-carousel-pager';
//import Carousel from 'react-native-snap-carousel';
import SnapCarousel from '../../component/SnapCarousel';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
const BOX_HEIGHT = (widthScreen - 40) / 3;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var meee = null;
var OHLixiMain = createReactClass({
    mixins: [TimerMixin],
    // baoLixiList: [
    //     { id: 0, img: require('../../image/lixi/baomomo/bao1.png') },
    //     { id: 1, img: require('../../image/lixi/baomomo/bao2.png') },
    //     { id: 3, img: require('../../image/lixi/baomomo/bao4.png') },
    //     { id: 4, img: require('../../image/lixi/baomomo/bao5.png') },
    //     { id: 5, img: require('../../image/lixi/baomomo/bao6.png') }
    // ],

    hintWishList: [
        { id: 0, text: 'Một nụ cười cho lòng\nthêm ấm áp. Một ánh mắt\ncho hạnh phúc tràn đầy.', originText: 'Một nụ cười cho lòng thêm ấm áp. Một ánh mắt cho hạnh phúc tràn đầy.' },
        { id: 1, text: 'Năm cũ đi qua, năm mới\nlại về, kính chúc gia đạo\nthuận hòa, song thân đắc thọ.', originText: 'Năm cũ đi qua, năm mới lại về, kính chúc gia đạo thuận hòa, song thân đắc thọ.' },
        { id: 2, text: 'Chúc bạn có 1 bầu\ntrời sức khỏe, 1 biển\ncả tình thương.', originText: 'Chúc bạn có 1 bầu trời sức khỏe, 1 biển cả tình thương.' },
        { id: 3, text: 'Chúc mọi người vui vẻ\nnhư Chim Sẻ, khỏe mạnh như\nĐại Bàng.', originText: 'Chúc mọi người vui vẻ như Chim Sẻ, khỏe mạnh như Đại Bàng.' },
        { id: 4, text: 'Chúc năm mới: 1 vợ,\n2 con, nhà 3 tầng,\nxe 4 chỗ!', originText: 'Chúc năm mới: 1 vợ, 2 con, nhà 3 tầng, xe 4 chỗ!' },
    ],

    hintMoneyList8: [
        { id: 0, text: '888đ', value: 888 },
        { id: 1, text: '8,888đ', value: 8888 },
        { id: 2, text: '88,888đ', value: 88888 },
        { id: 3, text: '888,888đ', value: 888888 },
        { id: 4, text: '8,888,888đ', value: 8888888 }
    ],

    hintMoneyList9: [
        { id: 0, text: '999đ', value: 999 },
        { id: 1, text: '9,999đ', value: 9999 },
        { id: 2, text: '99,999đ', value: 99999 },
        { id: 3, text: '999,999đ', value: 999999 },
        { id: 4, text: '9,999,999đ', value: 9999999 }
    ],

    credit: 0,
    point: 0,

    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    textSearch: '',
    hasMore: false,
    service_regs: null,
    totalPrice: null,
    oh_foundation_events: [],

    getInitialState: function () {
        return {
            wish: "",
            hiddenWish: "",
            personName: [],
            listData: [],
            cataSelected: "59c7614285e41690d99d9e68",
            pageCount: 1,
            selectedService: 0,
            urlImageLixi: null,
            showBaoLixi: false,
            tabSelected: 0,
            leftTabView: new Animated.Value(0),
            moneyLixi: 0,
            totalMoney: 0,
            lixiFoundationSelected: true,
            selectedServiceItem: {},
            hintWishList: this.hintWishList,
            baoLixiList: [],
            showSnapCarousel: false,
            isLoadingLixi: false,
        };
    },

    sendMsgToBackendListService: function () {
        var url = "";
        if (this.textSearch == "") {
            url = OHConfig.ohDomain + '/healthService?categorytype=' + this.state.cataSelected + '&page=' + this.pageCount + '&limit=20';
        } else {
            url = OHConfig.ohDomain + '/healthService?categorytype=' + this.state.cataSelected + '&search=' + this.textSearch + '&page=' + this.pageCount + '&limit=20';
        }
        //url = OHConfig.ohDomain + '/lucky-money/service?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListService);
    },

    onDataReceivedListService: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            console.log("[React] 113 Received result: " + JSON.stringify(responseData));
            let arrResponse = responseData.one_health_msg;
            this.setState({ listData: arrResponse }, () => {
                let dataSource = null;
                dataSource = this.state.listData;
                if (dataSource.length > 0) {
                    this.setState({
                        selectedServiceItem: dataSource[0]
                    }, () => {
                        this.sendMsgToBackendItemServiceRegs();
                        this.comTotalMoney();
                    });
                }
            });
        } else {

        }
    },

    sendMsgToBackendItemServiceRegs: function () {
        let { _id = '' } = this.state.selectedServiceItem;
        var url = OHConfig.ohDomain + '/healthService/' + _id + "?showContent=1&checkinvoice=true" + '&lucky-money=true';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedItemServiceRegs)
    },

    onDataReceivedItemServiceRegs: function (responseData) {
        let { one_health_msg = [] } = responseData;
        let { services = [] } = one_health_msg[0];
        let service_ids = [];
        if (responseData.result == "true") {
            for (var i = 0; i < services.length; i++) {
                let item = services[i];
                service_ids.push(item.service_id);
            }
        }
        this.service_regs = JSON.stringify(service_ids);
    },

    sendMsgToBackendOHFoundationEvents: function () {
        var url = OHConfig.ohDomain + '/oh_foundation/events';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedOHFoundationEvents);
    },

    onDataReceivedOHFoundationEvents: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg) {
            if (responseData.one_health_msg.list) {
                this.oh_foundation_events = responseData.one_health_msg.list;
            }
        } else {

        }
    },

    sendMsgToBackendDeposit: async function (amount, callback) {
        var url = OHConfig.ohDomain + '/lucky-money/foundation';
        let eventID = '';
        if (this.oh_foundation_events.length >= 3) {
            eventID = this.oh_foundation_events[2]._id;
        }
        var _body =
        {
            "amount": amount,
            "type": "droh_credit",
            "schedule_type": "one",
            "oh_foundation_event": eventID,
            "nickname": "",
            "send_confirm": false
        };
        if (eventID !== '') {
            await OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDeposit);
            await this.setTimeout(() => {
                callback()
            }, 2000);
            //await callback();
        }
    },

    onDataReceivedDeposit: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg) {

        } else {

        }
    },

    sendMsgToBackendItemService: function (_id, service) {
        var url = OHConfig.ohDomain + '/healthService/' + _id + "?showContent=1&checkinvoice=true";
        var _body = {};
        this.service_regs = service.services_reg;
        this.totalPrice = service.totalPrice;
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedItemService)
    },

    onDataReceivedItemService: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            // this.setState({
            //     itemServices: responseData.one_health_msg[0],
            // });
            this.setState({
                selectedServiceItem: responseData.one_health_msg[0],
            }, () => {
                this.comTotalMoney();
            });
        }
        // if (this.ohView) {
        //     this.ohView.hideProgressBar();
        // }
    },

    getConfirmServiceData: function (service) {
        //alert("welcome!" + JSON.stringify(this.state.selectedServiceItem));
        let _id = service.service;
        this.sendMsgToBackendItemService(_id, service);
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LI_XI_MH_CHINH,{note:FacebookAppEventKeys.MH})
        tracker.trackScreenView('Li xi - Màn hình chính');
        // -------- ------------ ------------- -------------- --------------- ----------------------
        this.setTimeout(() => {
            this.setState({ showBaoLixi: true });
        }, 0);
        meee = this;
    },

    sendMsgToBackendLoiChuc: function () {
        var _url_loichuc = OHConfig.ohDomain + '/lucky-money/wishes/list';
        OHModel.sendMsgToBackend(_url_loichuc, {}, 'GET', this.onDataReceivedLoiChuc);
    },

    async sendMsgToBackendBalance() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/accounts/get-balance';
            var _body = {
                user: {
                    id: result
                }
            };
            console.log("[React] _body: " + JSON.stringify(_body));
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance)
        }
    },

    onDataReceivedBalance: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg[0]) {
                this.credit = responseData.one_health_msg[0].balance;
                this.point = responseData.one_health_msg[0].point;
            }
        }
    },

    onDataReceivedLoiChuc: function (response) {
        if (response && response.one_health_msg) {
            if (Array.isArray(response.one_health_msg)) {
                this.setState({ hintWishList: response.one_health_msg });
            }
        }
    },

    sendMsgToBackendBaoLixi: function () {
        var _url_baolixi = OHConfig.ohDomain + '/lucky-money/envelope/list';
        OHModel.sendMsgToBackend(_url_baolixi, {}, 'GET', this.onDataReceivedBaoLixi);
    },

    onDataReceivedBaoLixi: function (response) {
        if (response && response.one_health_msg) {
            this.setState({ baoLixiList: response.one_health_msg }, () => {
                this.setState({ showSnapCarousel: true });
            });
        }
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.sendMsgToBackendBaoLixi();
        }, 300);
        this.setTimeout(() => {
            this.overwriteNavBar();
            this.sendMsgToBackendListService();
            this.sendMsgToBackendLoiChuc();
            this.sendMsgToBackendBalance();
            this.sendMsgToBackendOHFoundationEvents();
        }, 500);
        this.setTimeout(() => {
            this.getPhoneNumbFromContactList();
        }, 2000);
        // this.setTimeout(()=>{
        //     this.setState({showSnapCarousel: true});
        // },700)
    },

    async sendPhoneContactToBE(phoneContacts) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/contact/backup_phones';
        let newData = {
            contacts: []
        };

        phoneContacts.forEach(function (element) {
            let user = {
                first_name: '',
                last_name: '',
                company: '',
                emails: [],
                phones: []
            }
            user.first_name = (element.givenName) ? (element.givenName) : '';
            user.last_name = (element.familyName) ? (element.familyName) : '';
            user.company = (element.company) ? (element.company) : '';

            element.emailAddresses.forEach(function (data) {
                user.emails.push(data.email);
            });

            element.phoneNumbers.forEach(function (phone) {
                user.phones.push(phone.number.toString().replace(/\s/g, ''));
            });

            newData.contacts.push(user);
        });

        // 1 check phones = []
        for (let i = newData.contacts.length - 1; i >= 0; i--) {
            if (newData.contacts[i].phones.length == 0) {
                newData.contacts.splice(i, 1);
            }
        }

        let value = await AsyncStorage.getItem('CONTACT_LIST');
        try {
            let jContact = JSON.stringify(newData.contacts);
            AsyncStorage.setItem('CONTACT_LIST', jContact);
        } catch (ex) {
            console.log('async storage save contact failed: ' + ex);
        }
        if (value && JSON.parse(value) && JSON.parse(value).length > 0) {
            let oldData = JSON.parse(value);
            oldData.forEach(function (oldItem) {
                newData.contacts.forEach(function (newItem) {
                    oldItem.phones.forEach(function (oldPhone) {
                        for (let i = newItem.phones.length - 1; i >= 0; i--) {
                            if (oldPhone == newItem.phones[i]) {
                                newItem.phones.splice(i, 1);
                            }
                        }
                    });
                });
            });

            // 2 check phones = []
            for (let i = newData.contacts.length - 1; i >= 0; i--) {
                if (newData.contacts[i].phones.length == 0) {
                    newData.contacts.splice(i, 1);
                }
            }
        }

        // allow send newData = {}
        OHModel.sendMsgToBackend(url, newData, 'PUT', (responseData) => {
            console.log("Send contacts to BE: " + JSON.stringify(responseData));
        });
    },

    getPhoneNumbFromContactList: () => {
        try {
            Contacts.checkPermission((err, permission) => {
                // Contacts.PERMISSION_AUTHORIZED || Contacts.PERMISSION_UNDEFINED || Contacts.PERMISSION_DENIED
                if (permission === 'undefined') {
                    Contacts.requestPermission((err, permission) => {
                        if (permission === 'authorized') {
                            Contacts.getAllWithoutPhotos((err, contacts) => {
                                if (err === 'denied') {
                                    console.log('permissiondenied');
                                    // error
                                } else {
                                    console.log('get contacts');
                                    meee.sendPhoneContactToBE(contacts);
                                }
                            });
                        } else {
                            if (this.ohView) {
                    this.ohView.showAlert(
                                    "Thông báo",
                                    "Bạn chưa mở quyền truy cập danh bạ. Hãy vào cài đặt để bật tính năng này.",
                                    ["CÀI ĐẶT", "HỦY"],
                                    (selectedIndex) => {
                                        if (selectedIndex == 0) {
                                            OHReactToNative.gotoSettingPermission();
                                        }
                                    }
                                );
                            }
                        }
                    })
                }
                if (permission === 'authorized') {
                    Contacts.getAllWithoutPhotos((err, contacts) => {
                        if (err === 'denied') {
                            console.log('permissiondenied');
                            // error
                        } else {
                            console.log('get contacts');
                            meee.sendPhoneContactToBE(contacts);
                        }
                    });
                }
                if (permission === 'denied') {
                    Contacts.requestPermission((err, permission) => {
                        console.log(err);
                        console.log(permission);
                        if (permission === 'authorized') {
                            Contacts.getAllWithoutPhotos((err, contacts) => {
                                if (err === 'denied') {
                                    console.log('permissiondenied');
                                    // error
                                } else {
                                    console.log('get contacts');
                                    meee.sendPhoneContactToBE(contacts);
                                }
                            });
                        } else {
                            if (meee.ohView) {
                                meee.ohView.showAlert(
                                    "Thông báo",
                                    "Bạn chưa mở quyền truy cập danh bạ. Hãy vào cài đặt để bật tính năng này.",
                                    ["CÀI ĐẶT", "HỦY"],
                                    (selectedIndex) => {
                                        if (selectedIndex == 0) {
                                            OHReactToNative.gotoSettingPermission();
                                        }
                                    }
                                );
                            }
                        }
                    })
                }
            })
        } catch (ex) {
            console.log('Contacts exception: ' + ex);
        }
    },

    componentWillUnmount: function () {

    },

    overwriteNavBar: function () {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/lixi/ic_history.png");
            route.onRightButtonPress = this.onPressRightButton;
            navigator.replace(route);
        }
    },

    onPressRightButton: function () {
        this.props.navigator.push({
            title: "Lịch sử lì xì",
            name: 'OHLixiHistory',
            component: require('./OHLixiHistory'),
            passProps: {
                parameters: {
                }
            }
        });
    },

    renderBaoLixiItem: function (item, i) {
        return (
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} key={'page-' + i}>
                <Image style={{ width: widthScreen - 70, height: widthScreen - 70, resizeMode: 'stretch' }} source={item.imageUrl} />
                <TouchableOpacity style={{ position: 'absolute', bottom: 5, right: 5 }} onPress={() => {
                    this.setState({ urlImageLixi: item.img })
                }}>
                    {/* <Text>Welcome !</Text> */}
                </TouchableOpacity>
            </View>
        );
    },

    renderItem({ item, index }) {
        return (
            <View style={{}}>
                <Text style={{}}>{'renderItem'}</Text>
            </View>
        );
    },

    renderBaoLixi: function () {

        // var view = [];
        // for (var i = 0; i < this.baoLixiList.length; i++) {
        //     view.push(this.renderBaoLixiItem(this.baoLixiList[i],i));
        // }
        let view = [];
        view.push(
            <SnapCarousel
                source={this.state.baoLixiList}
                currentIndex={(c) => {
                    this._slider1Ref = c
                }}
            />
        );
        return (
            <View style={{ backgroundColor: "white", width: widthScreen, height: widthScreen, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#B3B3B3", paddingVertical: 10, marginTop: 20 }}>
                <Text style={{ textAlign: 'left', fontSize: 18, color: "#999999", marginBottom: 10, marginLeft: 15, marginTop: 10 }}>{"Chọn thiệp lì xì"}</Text>
                {this.state.showSnapCarousel ? view : null}
            </View>
        );
    },

    showAlert: function (toName, username) {
        let _ = this;
        if (this.ohView) {
                    this.ohView.showAlert(
            "DrOH",
            "Bạn có chắc chắn muốn xoá người này khỏi danh sách lì xì",
            ["OK", "Cancel"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    _.removePersonFromList(toName, username)
                }
            }
        );}
    },

    removePersonFromList: function (toName, username = '') {
        let deletedElements = null;
        let tempPersonName = [];
        if (toName !== '') {
            for (let obj of this.state.personName) {
                var objToName = OHModel.getFullName(obj);
                if (objToName.search(toName) === -1) {
                    tempPersonName.push(obj);
                }
            }
        } else {
            if (username !== '') {
                for (let obj of this.state.personName) {
                    var objToName = obj.username;
                    if (objToName !== username) {
                        tempPersonName.push(obj);
                    }
                }
            }
        }
        this.setState({ personName: tempPersonName }, () => {
            this.comTotalMoney();
        });
    },

    onPressContact: function () {
        this.props.navigator.push({
            title: "Danh bạ",
            name: 'OHLixiContact',
            component: require('./OHLixiContact'),
            passProps: {
                parameters: {
                    onChangedData: this.onChangedData,
                    personName: this.state.personName,
                }
            }
        });
    },

    onPressLixiFoundation: function () {
        this.setState({
            lixiFoundationSelected: !this.state.lixiFoundationSelected
        }, () => {
            this.comTotalMoney();
        });
    },

    renderLixiFoundation: function () {
        return (
            <View style={{ width: widthScreen, height: 100, marginBottom: 10, backgroundColor: "white", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <TouchableOpacity style={{ width: widthScreen - 40, height: 100, marginLeft: 20, borderRadius: 10, borderWidth: 4, borderColor: (this.state.lixiFoundationSelected) ? 'orange' : OHConfig.borderColor }} onPress={() => this.onPressLixiFoundation()}>
                    <Image style={{ width: widthScreen - 40 - 8, height: 100 - 8, borderRadius: 6, resizeMode: 'cover' }} source={require('../../image/lixi/default.png')} />
                </TouchableOpacity>
            </View>
        );
    },

    renderLixiTo: function () {
        const view = [];
        const { personName } = this.state;
        for (let obj of personName) {
            // const toName = obj.toName.slice(0, 7);
            const toName = OHModel.getFullName(obj);
            const username = obj && obj.username;
            const toAvatar = obj.avatar && obj.avatar.url;
            view.push(
                <TouchableOpacity
                    style={{ marginVertical: 5, marginLeft: 20, width: 52 }}
                    onPress={() => { this.showAlert(toName, username) }}
                >
                    <View style={{ width: 52, height: 52, borderRadius: 26, borderColor: 'green', borderWidth: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: toAvatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                    </View>
                    <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginTop: 5 }}>
                        <View style={{ width: 60, marginLeft: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text numberOfLines={1} style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{toName}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            )
        }

        if (personName.length <= 5) {
            view.push(
                <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', paddingBottom: 10, paddingHorizontal: 10, paddingTop: personName.length === 0 ? 10 : 10 }}>
                    <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', marginLeft: 5 }}>
                            <TouchableOpacity
                                onPress={() => this.onPressContact()} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}
                            >
                                <Image style={{ width: 48, height: 48, resizeMode: 'stretch' }} source={require('../../image/lixi/ic_addcontact3.png')} />
                                {
                                    (personName.length === 0) ? (
                                        <Text style={{ textAlign: 'left', fontSize: 18, color: "#999999", marginLeft: 10 }}>
                                            {'Chọn người lì xì'}
                                        </Text>) : null
                                }
                            </TouchableOpacity>
                            {
                                (personName.length > 0 && personName.length <= 5) ? (
                                    <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginTop: 5 }}>
                                        <View style={{ width: 60, marginLeft: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{"Thêm"}</Text>
                                        </View>
                                    </View>) : null
                            }
                        </View>
                    </View>
                </View>
            );
        }

        return (
            <View style={{ flex: 1, backgroundColor: "white", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', width: widthScreen, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#B3B3B3", marginTop: 20 }}>
                <View style={{ backgroundColor: "white" }}>
                    <Text style={{ textAlign: 'left', fontSize: 18, color: "#999999", marginBottom: 10, marginLeft: 20, marginTop: 10 }}>{"Lì xì cho"}</Text>
                </View>
                {/* {this.renderLixiFoundation()} */}
                <ScrollView horizontal={true} style={{ width: widthScreen }}>
                    {view}
                </ScrollView>
            </View>
        )
    },

    onChangeTextWish: function (text) {
        this.setState({
            wish: text,
        });
    },

    showDetailWish: function () {
        if (this.ohView) {
                    this.ohView.showAlert(
            "",
            this.state.hiddenWish,
            [],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                }
            }
        );}
    },

    renderWish: function () {
        return (
            <View style={{ backgroundColor: "white", flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', width: widthScreen, borderTopWidth: 1, borderColor: "#B3B3B3", paddingVertical: 10, marginTop: 20, paddingTop: 20 }}>
                <Form>
                    <Label style={{ color: OHConfig.textColorPlaceHolder, marginLeft: 20 }}>{'Nhập lời chúc'}</Label>
                    <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.wish != null && this.state.wish.length > 0)}>
                        <Input style={{ color: 'black' }} maxLength={150} value={this.state.wish} onChangeText={(t) => this.onChangeTextWish(t)} />
                    </Item>
                    {/* <Icon name='information-circle' style={{marginTop:20}} onPress={this.showDetailWish}/> */}
                </Form>
            </View>
        );
    },

    renderServicesItem: function () {

        let data = this.state.selectedServiceItem;

        return (
            <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: widthScreen - 40, paddingVertical: 20, paddingLeft: 20, marginRight: 20 }}>
                <TouchableOpacity onPress={() => this.onPressService()}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', borderRadius: 10, width: widthScreen - 40, overflow: 'hidden', borderWidth: 4, borderColor: "#B3B3B3" }}>
                        <ImageBackground style={{ flex: 2, height: BOX_HEIGHT }} source={{ uri: ((data && data.service_img && data.service_img.url) ? data.service_img.url : "") }} >
                            <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}></View>
                        </ImageBackground>
                        <View style={{ flex: 1, height: BOX_HEIGHT, paddingHorizontal: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundColor: OHConfig.OHColor }}>
                            <Text numberOfLines={2} style={{ color: 'white', fontWeight: 'bold', fontSize: 14, textAlign: 'center' }}>{data.title}</Text>
                            <View style={{ flexDirection: 'column', alignItems: 'center', marginTop: 5 }}>
                                <Text numberOfLines={1} style={{ paddingHorizontal: 5, color: 'white', fontSize: 14, fontWeight: 'bold', borderColor: 'white', borderWidth: 1, borderRadius: 10 }}>{OHModel.formatNumberToMoney(data.price) + "đ"}</Text>
                                {
                                    data.originPrice ? (
                                        <Text style={{ marginTop: 4, color: 'white', fontSize: 12, textDecorationLine: 'line-through' }}>{OHModel.formatNumberToMoney(data.originPrice) + "đ"}</Text>
                                    ) : null
                                }
                            </View>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderServices: function () {
        return (
            <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                {this.renderServicesItem()}
            </View>
        );
    },

    serviceSelected: function (item) {
        this.setState({
            selectedServiceItem: item
        }, () => {
            this.comTotalMoney();
        });
    },

    onPressService: function () {
        this.props.navigator.push({
            title: "Dịch vụ",
            name: 'OHLixiService',
            component: require('./OHLixiService'),
            passProps: {
                parameters: {
                    // serviceSelected: this.serviceSelected,
                    // getConfirmServiceData: this.getConfirmServiceData,
                    lixiScreen: true,
                }
            }
        });
    },

    comTotalMoney: function () {
        var totalMoney = 0;
        var lengthPerson = this.state.personName.length;
        // if(this.state.lixiFoundationSelected == true) {
        //     lengthPerson = this.state.personName.length + 1;
        // }
        if (this.state.tabSelected !== 0) {
            if (this.totalPrice === null) {
                totalMoney = this.state.selectedServiceItem.price * lengthPerson;
            } else {
                totalMoney = this.totalPrice * lengthPerson;
            }
        } else {
            totalMoney = this.state.moneyLixi * lengthPerson;
        }
        this.setState({
            totalMoney
        });
    },

    onChangeMoney: function (text) {
        var textNumber = OHModel.formatMoneyToNumber(text);
        var textFormat = OHModel.formatNumberToMoney(textNumber);
        this.setState({
            money: textFormat,
            moneyLixi: textNumber,
        }, () => {
            this.comTotalMoney();
        });
    },

    onPressHintMoney: function (value) {
        // this.setState({ money : value});
        this.onChangeMoney(value)
    },

    renderHintMoneyItem: function (text, value, last) {
        return (
            <View style={{ flex: 1, paddingVertical: 5, paddingLeft: 20, marginRight: last ? 20 : 0 }}>
                <TouchableOpacity onPress={() => this.onPressHintMoney(value)}>
                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#DE4C4A' }}>
                        <Text style={{ color: "black", fontWeight: 'bold', fontSize: 14, textAlign: 'center', padding: 10 }}>{text}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderHintMoney8: function () {

        let view = [];
        for (var i = 0; i < this.hintMoneyList8.length; i++) {
            view.push(this.renderHintMoneyItem(this.hintMoneyList8[i].text, this.hintMoneyList8[i].value, i == (this.hintMoneyList8.length - 1)))
        }

        return (
            <View style={{ flex: 1, width: widthScreen, backgroundColor: 'white', marginTop: 15 }}>
                <ScrollView horizontal={true} style={{ flex: 1 }}>
                    {view}
                </ScrollView>
            </View>
        );
    },

    renderHintMoney9: function () {

        let view = [];
        for (var i = 0; i < this.hintMoneyList9.length; i++) {
            view.push(this.renderHintMoneyItem(this.hintMoneyList9[i].text, this.hintMoneyList9[i].value, i == (this.hintMoneyList9.length - 1)))
        }

        return (
            <View style={{ flex: 1, width: widthScreen, backgroundColor: 'white', marginTop: 5 }}>
                <ScrollView horizontal={true} style={{ flex: 1 }}>
                    {view}
                </ScrollView>
            </View>
        );
    },

    renderMoney: function () {
        return (
            <View style={{ backgroundColor: 'white', width: widthScreen, flex: 1, borderBottomWidth: 1, borderColor: "#B3B3B3", paddingVertical: 20 }}>
                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.money != null && this.state.money.length > 0)} floatingLabel>
                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Nhập số tiền'}</Label>
                    <Input style={{ color: 'black' }} maxLength={10} value={this.state.money} onChangeText={(t) => this.onChangeMoney(t)} />
                </Item>
                {this.renderHintMoney8()}
                {this.renderHintMoney9()}
            </View>
        );
    },

    onPressTabView1: function () {
        this.setState({
            tabSelected: 0,
            selectedService: 0
        }, () => {
            this.comTotalMoney();
        });
        Animated.timing(this.state.leftTabView, {
            toValue: 0,
            duration: 200
        }).start();
    },

    onPressTabView2: function () {
        this.setState({
            tabSelected: 1,
            selectedService: 0
        }, () => {
            this.comTotalMoney();
        });
        Animated.timing(this.state.leftTabView, {
            toValue: widthScreen / 2,
            duration: 200
        }).start();
    },

    renderTabView: function () {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 40, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                        <Text style={{ alignItems: 'center', justifyContent: 'center', color: (this.state.tabSelected == 1) ? OHConfig.textColor : OHConfig.secondTextColor, fontSize: 14 }}>
                            {"TIỀN TỆ"}
                        </Text>
                        <View style={{ height: 1, backgroundColor: "black", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }} />
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                        <Text style={{ alignItems: 'center', justifyContent: 'center', color: (this.state.tabSelected == 0) ? OHConfig.textColor : OHConfig.secondTextColor, fontSize: 14 }}>
                            {"DỊCH VỤ"}
                        </Text>
                        <View style={{ height: 1, backgroundColor: "black", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }} />
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 1, backgroundColor: OHConfig.backgroundColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Animated.View style={{ width: widthScreen / 2, height: 1, marginLeft: this.state.leftTabView, backgroundColor: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} />
                </View>
            </View>
        );
    },

    renderTypeLixi: function () {
        return (
            <View style={{ backgroundColor: 'white', width: widthScreen, flex: 1, borderTopWidth: 1, borderColor: "#B3B3B3", marginTop: 20 }}>
                <Text style={{ textAlign: 'left', fontSize: 18, color: "#999999", marginBottom: 10, marginLeft: 20, marginTop: 10 }}>{"Hình thức lì xì"}</Text>
                {this.renderTabView()}
                {(this.state.tabSelected == 0) ? this.renderMoney() : this.renderServices()}
            </View>
        );
    },

    onChangedData: function (changedData) {
        // let toName = '';
        // toName = changedData && changedData.toName;
        // let toAvatar = '';
        // toAvatar = changedData && changedData.toAvatar;
        // let {personName} = this.state;
        // personName.push({
        //     toAvatar,
        //     toName
        // });
        // this.setState({personName}, () => {
        //     this.comTotalMoney();
        // });

        this.setState({ personName: changedData || [] }, () => {
            this.comTotalMoney();
        });
    },

    onPressHintWish: function (text, textOrgin) {
        this.setState({ wish: textOrgin, hiddenWish: text });
    },

    renderHintWishItem: function (text, textOrgin, last) {
        var lineNumber = text.split('\n');
        var breakLine = '';
        return (
            <View style={{ flex: 1, paddingVertical: 5, paddingLeft: 20, marginRight: last ? 20 : 0 }}>
                <TouchableOpacity onPress={() => this.onPressHintWish(text, textOrgin)}>
                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: OHConfig.borderColor }}>
                        {
                            lineNumber.length > 3 ? (
                                Platform.OS === 'ios' ? (
                                    <View>
                                        <Text numberOfLines={4} ellipsizeMode={'tail'} style={{ color: "black", fontWeight: 'bold', fontSize: 14, textAlign: 'center', padding: 10 }}>{text}
                                        </Text>
                                        {/* <Text style={{ color: "black", fontWeight: 'bold', fontSize: 14, textAlign: 'center', padding: 10, paddingTop: 0 }}>{'...'}</Text> */}
                                    </View>
                                ) : (
                                        <Text numberOfLines={4} ellipsizeMode={'tail'} style={{ color: "black", fontWeight: 'bold', fontSize: 14, textAlign: 'center', padding: 10 }}>{text}
                                        </Text>
                                    )
                            ) : (
                                    <View>
                                        <Text style={{ color: "black", fontWeight: 'bold', fontSize: 14, textAlign: 'center', padding: 10, marginBottom: Platform.OS === 'ios' ? 0 : 0 }}>{text + '\n'}</Text>
                                        {/* <Text></Text> */}
                                    </View>
                                )
                        }

                    </View>
                </TouchableOpacity>
            </View>
        )
    },

    renderHintWish: function () {

        let view = [];
        for (var i = 0; i < this.state.hintWishList.length; i++) {
            view.push(this.renderHintWishItem(this.state.hintWishList[i].text, this.state.hintWishList[i].originText, i == (this.state.hintWishList.length - 1)))
        }

        return (
            <View style={{ flex: 1, width: widthScreen, backgroundColor: 'white', borderBottomWidth: 1, borderColor: "#B3B3B3", paddingBottom: 20, marginBottom: 20 }}>
                <Text style={{ textAlign: 'left', fontSize: 16, color: "#999999", marginBottom: 10, marginLeft: 20, marginTop: 10 }}>{"Gợi ý lời chúc"}</Text>
                <ScrollView horizontal={true} style={{ flex: 1 }}>
                    {view}
                </ScrollView>
            </View>
        )
    },

    renderTotal: function () {
        return (<View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: widthScreen, paddingBottom: 20, paddingHorizontal: 20 }}>
            <Text style={{ textAlign: 'left', fontSize: 16, color: "black" }}>{"Tổng tiền"}</Text>
            <Text style={{ textAlign: 'right', fontSize: 16, color: "red" }}>{OHModel.formatNumberToMoney(this.state.totalMoney) + "đ"}</Text>
        </View>)
    },

    sendMsgToBackendTangLixi: function () {
        const _url_tanglixi = OHConfig.ohDomain + '/lucky-money';
        const currentActiveItemIndex = this._slider1Ref.currentIndex;
        const currentActiveItemData = this.state.baoLixiList[currentActiveItemIndex];
        const serviceType = this.state.tabSelected === 0 ? 'money' : 'service';
        const { wish, moneyLixi, totalMoney, personName = [] } = this.state;
        const selectedPersonTelephones = [];
        for (let item of personName) {
            let { choosedTelephone = '' } = item;
            selectedPersonTelephones.push(choosedTelephone);
        }
        let _body = serviceType === 'money' ? {
            "lixiId": currentActiveItemData._id,
            "toUser": selectedPersonTelephones,
            "serviceType": serviceType,
            "message": wish,
            "amount": moneyLixi
        } : {
                "lixiId": currentActiveItemData._id,
                "toUser": selectedPersonTelephones,
                "serviceType": serviceType,
                "message": wish,
                "serviceId": this.state.selectedServiceItem._id,
                "service_regs": JSON.parse(this.service_regs),
            }



        if (selectedPersonTelephones.length !== 0 && totalMoney !== 0) {
            if (this.ohView) {
                // this.ohView.showModalLixiFoundation(
                //     "Quyên góp từ thiện",
                //     "Lan tỏa điều tốt đến cộng đồng và mang đến điều kiện sinh hoạt cơ bản đầy đủ cho các gia đình Việt kém may mắn",
                //     ["QUYÊN GÓP", "BỎ QUA"],
                //     require("../../image/lixi/default.png"),
                //     (selectedIndex, value) => {
                //         if (selectedIndex == 0) {
                //             //this.sendMsgToBackendTangLixi();
                //             //this.showAlertSendLixi();
                //             if((totalMoney + value) > this.credit){
                //                 if (this.ohView) {
                //    this.ohView.showAlert(
                //                     "Thông báo",
                //                     "Số tiền trong tài khoản của bạn không đủ để lì xì",
                //                     ["OK"],
                //                     (selectedIndex) => {
                //                         if (selectedIndex == 0) {
                //                         }
                //                     }
                //                 );} 
                //             }else{
                //                 this.sendMsgToBackendDeposit(value,()=>{
                //                     OHModel.sendMsgToBackend(_url_tanglixi, _body, 'POST', this.onDataReceivedTangLixi, (error) => {
                //                     });
                //                 });
                //             }
                //         } else {
                //             if(totalMoney > this.credit){
                //                 if (this.ohView) {
                //   this.ohView.showAlert(
                //                     "Thông báo",
                //                     "Số tiền trong tài khoản của bạn không đủ để lì xì",
                //                     ["OK"],
                //                     (selectedIndex) => {
                //                         if (selectedIndex == 0) {
                //                         }
                //                     }
                //                 ); }
                //             }else{
                //                 OHModel.sendMsgToBackend(_url_tanglixi, _body, 'POST', this.onDataReceivedTangLixi, (error) => {
                //                 });
                //             }
                //         }
                //     }
                // );
                if (totalMoney > this.credit) {
                    if(this.ohView !== null){
            this.ohView.showAlertView(
                        "Thông báo",
                        "Số tiền trong tài khoản của bạn không đủ để lì xì",
                        ["OK"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.setState({ isLoadingLixi: false });
                            }
                        },
                        false,
                        null,
                        true
                    );}
                } else {
                    OHModel.sendMsgToBackend(_url_tanglixi, _body, 'POST', this.onDataReceivedTangLixi, (error) => {
                        this.setState({ isLoadingLixi: false });
                    });
                }
            }

        } else {
            if (selectedPersonTelephones.length == 0) {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Vui lòng chọn người lì xì",
                    ["OK"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.setState({ isLoadingLixi: false });
                        }
                    },
                    false,
                    null,
                    true
                );}
            } else {
                if(this.ohView !== null){
            this.ohView.showAlertView(
                    "Thông báo",
                    "Vui lòng chọn dịch vụ hoặc số tiền lì xì gửi",
                    ["OK"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.setState({ isLoadingLixi: false });
                        }
                    },
                    false,
                    null,
                    true
                );}
            }
        }
    },

    onDataReceivedTangLixi: function (response) {
        let messageNoti = '';
        let messageSuccess = 'Bạn đã gửi lì xì thành công cho số điện thoại ';
        let { one_health_msg = [] } = response;
        let flagSuccess = true;
        if (response.result) {
            for (var i = 0; i < one_health_msg.length; i++) {
                let item = one_health_msg[i];
                if (!item.status) {
                    let { error = {} } = item;
                    let { code = '' } = error;
                    if (code === "LIXI02") {
                        let messItem = 'Số điện thoại ' + item.phone + ' đã được lì xì hoặc đã đăng ký dịch vụ này' + '\n';
                        messageNoti = messageNoti + messItem;
                    } else if (code === "LIXI01") {
                        let messItem = 'Không thể lì xì dịch vụ này cho chính mình' + '\n';
                        messageNoti = messageNoti + messItem;
                    } else if (code === "LIXI03") {
                        let messItem = 'Số điện thoại ' + item.phone + ' có hồ sơ cá nhân trong danh sách người thân vui lòng thông báo người này xoá hồ sơ trước khi gửi lì xì' + '\n';
                        messageNoti = messageNoti + messItem;
                    } else if (code === "LIXI04") {
                        let messItem = 'Số điện thoại ' + item.phone + ' chưa cập nhật hồ sơ cá nhân vui lòng thông báo người này trước khi gửi lì xì' + '\n';
                        messageNoti = messageNoti + messItem;
                    }
                    flagSuccess = false;
                } else {
                    messageSuccess = messageSuccess + item.phone + ', ';
                }
            }
            if (flagSuccess) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    "Gửi lì xì thành công",
                    ["OK"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                        }
                    }
                );}
            } else {
                if (messageSuccess.trim() === 'Bạn đã gửi lì xì thành công cho số điện thoại') {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        messageNoti,
                        ["OK"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                            }
                        }
                    );}
                } else {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        (messageSuccess + '\n' + messageNoti),
                        ["OK"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                            }
                        }
                    );}
                }
            }
            this.setState({ isLoadingLixi: false });
        } else {
            this.setState({ isLoadingLixi: false });
        }
    },

    showAlertSendLixi: function () {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Thông báo",
            "Bạn muốn tiếp tục gửi lì xì",
            ["OK", "Cancel"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.sendMsgToBackendTangLixi();
                }
            }
        );}
    },

    onPressLixi: function () {
        // if(this.ohView) {
        //     if (this.ohView) {
        //            this.ohView.showAlert(
        //         "Thành công",
        //         "Bạn đã thực hiện lì xì thành công.",
        //         ["ĐỒNG Ý"],
        //         (selectedIndex) => {
        //             if (selectedIndex == 0) {
        //
        //             }
        //         }
        //     );}
        // }
        this.setState({ isLoadingLixi: true }, () => {
            this.sendMsgToBackendTangLixi();
        });
        // if (this.ohView) {
        //     this.ohView.showModalLixiFoundation(
        //         "Quyên góp từ thiện",
        //         "Lan tỏa điều tốt đến cộng đồng và mang đến điều kiện sinh hoạt cơ bản đầy đủ cho các gia đình Việt kém may mắn",
        //         ["QUYÊN GÓP", "BỎ QUA"],
        //         require("../../image/lixi/default.png"),
        //         (selectedIndex, value) => {
        //             if (selectedIndex == 0) {
        //                 //this.sendMsgToBackendTangLixi();
        //                 //this.showAlertSendLixi();
        //             } else {
        //                 //this.showAlertSendLixi();
        //             }
        //         }
        //     );
        // }
    },

    renderButton: function () {
        return (<Button block disabled={this.state.disableConfirm} style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : '#DE4C4A') }} onPress={() => this.onPressLixi()}>
            <Text style={{ color: 'white' }}>{'LÌ XÌ'}</Text>
        </Button>)
    },

    renderBody: function () {
        return (
            <View style={{ flex: 1, backgroundColor: "#D7DBDD" }}>
                {this.renderBaoLixi()}
                {this.renderLixiTo()}
                {this.renderTypeLixi()}
                {this.renderWish()}
                {this.renderHintWish()}
                {this.renderTotal()}
                {this.renderButton()}
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ backgroundColor: "#D7DBDD" }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'
                >
                    <ScrollView
                        style={styles.containerRoot}
                        keyboardShouldPersistTaps='always'
                        scrollEnabled={false}
                    >
                        {this.renderBody()}
                    </ScrollView>
                </KeyboardAwareScrollView>
                {
                    this.state.isLoadingLixi ? (
                        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, backgroundColor: '#00000050' }}>
                            <OHLoading type={2} text={' '} />
                        </View>
                    ) : null
                }
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white',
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
    slider: {
        marginTop: 15,
        overflow: 'visible' // for custom animations
    },
    sliderContentContainer: {
        paddingVertical: 10 // for custom animation
    },
    image: {
        ...StyleSheet.absoluteFillObject,
        resizeMode: 'cover',
        borderRadius: IS_IOS ? entryBorderRadius : 0,
        borderTopLeftRadius: entryBorderRadius,
        borderTopRightRadius: entryBorderRadius,
        backgroundColor: "red",
        width: widthScreen,
        height: widthScreen
    },
    imageContainer: {
        flex: 1,
        marginBottom: IS_IOS ? 0 : -1, // Prevent a random Android rendering issue
        backgroundColor: 'white',
        borderTopLeftRadius: entryBorderRadius,
        borderTopRightRadius: entryBorderRadius
    },
    imageContainerEven: {
        backgroundColor: "black"
    },
});

module.exports = OHLixiMain;
AppRegistry.registerComponent('OHLixiMain', () => OHLixiMain);
