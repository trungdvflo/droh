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
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHView = require('../../../component/OHView');

import OHLoading from "../../../component/OHLoading";
import Share from 'react-native-share';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

let shareOptions = {
    title: "Hãy sử dụng ứng dụng DR.OH",
    message: "Ứng dụng DR.OH sẽ giúp bạn chăm sóc sức khoẻ mọi lúc mọi nơi",
    url: (Platform.OS === 'android') ? "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHApp" : "https://itunes.apple.com/vn/app/droh/id1264916712?mt=8",
    //url: "http://q-r.to/droh",
    subject: "Hãy sử dụng ứng dụng DR.OH" //  for email
};

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); 
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var OHAccountMain = createReactClass({

    creatorId: '',
    listItem: [
        {
            id: 0,
            icon: require('../../../image/accountpage/icon/ic_acc1.png'),
            text: "Nạp tài khoản"
        },
        {
            id: 1,
            icon: require('../../../image/accountpage/icon/ic_acc2.png'),
            text: "Lịch sử GD"
        },
        {
            id: 2,
            icon: require('../../../image/accountpage/icon/ic_acc3.png'),
            text: "Sức khoẻ"
        },
        {
            id: 3,
            icon: require('../../../image/accountpage/icon/ic_acc4.png'),
            text: "Ưu đãi"
        },
        {
            id: 4,
            icon: require('../../../image/accountpage/icon/ic_acc5.png'),
            text: "Mời bạn bè"
        },
        {
            id: 5,
            icon: require('../../../image/accountpage/icon/ic_acc6.png'),
            text: "Cài đặt"
        }
    ],

    getInitialState: function () {
        return {
            isLoadMoney: false,
            avatarUrl: '',
            credit: null,
            point: "",
            badgeMess: 0
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TAI_KHOAN)
        tracker.trackScreenView('Tài khoản');

        this.overwriteNavBar();
        this.getUserInfo();
        this.getBalance();
        this.sendMsgToBackendMessagesBadge();
    },

    componentDidMount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "cancelPayment",
                "broadCastFunc": this.cancelPayment
            },
            {
                "broadCastName": "updateBadeMessMain",
                "broadCastFunc": this.updateBadeMessMain
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateBalance",
                "onReceivedBroadCast": this.updateBalance
            },
            {
                "broadCastName": "cancelPayment",
                "onReceivedBroadCast": this.cancelPayment
            },
            {
                "broadCastName": "updateBadeMessMain",
                "onReceivedBroadCast": this.updateBadeMessMain
            },
            {
                "broadCastName": "updateProfile",
                "onReceivedBroadCast": this.updateProfile
            }
        ]);
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "cancelPayment",
                "broadCastFunc": this.cancelPayment
            },
            {
                "broadCastName": "updateBadeMessMain",
                "broadCastFunc": this.updateBadeMessMain
            }
        ]);
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            if (Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    onRightButtonPress: function () {
        this.props.navigator.push({
            title: "Trò chuyện",
            name: 'OHMyHealthChatHis',
            component: require('../MyHealth/OHMyHealthChatHis'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    updateProfile: function () {
        this.getUserInfo();
    },

    updateBadeMessMain: function (result) {
        if (result == 'getdata' || !result) {
            this.sendMsgToBackendMessagesBadge();
        } else {
            this.setState({
                badgeMess: result,
            });
        }
    },

    async sendMsgToBackendMessagesBadge() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/messenger/count-unread';
            var _body = {
                "data": {
                    "user": {
                        "id": result
                    },
                }
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessagesBadge)
        }
    },

    onDataReceivedMessagesBadge: function (responseData) {
        var countBadge = 0;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg[0] && responseData.one_health_msg[0].count_unread) {
                countBadge = responseData.one_health_msg[0].count_unread;
            }
        }
        this.setState({
            badgeMess: countBadge,
        });
    },

    updateBalance: function (result) {
        this.getBalance();
    },

    cancelPayment: function (result) {
        this.getBalance();
    },

    getUserInfo: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            this.setState({
                firstname: firstname,
                lastname: lastname,
                avatarUrl: avatar,
                username: username
            });
        });
    },

    getBalance: function () {
        this.sendMsgToBackendBalance();
    },

    async sendMsgToBackendBalance() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.creatorId = result;
            this.setState({
                isLoadMoney: true
            }, () => {
                var url = OHConfig.ohDomain + '/accounts/get-balance';
                var _body = {
                    user: {
                        id: result
                    }
                };
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance);
            });
        }
    },

    onDataReceivedBalance: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg[0]) {
            this.setState({
                isLoadMoney: false,
                credit: responseData.one_health_msg[0].balance,
                point: responseData.one_health_msg[0].point,
            });
        } else {
            this.setState({
                isLoadMoney: false
            });
        }
    },

    onPressAvatar: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            var name = OHModel.getFullName_2(firstname, lastname);
            var profileTmp = {
                avatar: avatar,
                name: name,
                creatorId: this.creatorId
            };
            this.props.navigator.push({
                title: "Trang cá nhân",
                name: 'OHSocialNetworkProfileMain',
                component: require('../SocialNetwork/Profile/OHSocialNetworkProfileMain'),
                passProps: {
                    parameters: {
                        profile: profileTmp,
                        avatarUrl: this.state.avatarUrl
                    }
                },
            });
        });
    },

    onPressCredit: function () {
        this.props.navigator.push({
            title: "Lịch sử giao dịch",
            name: 'OHAccountPayHis',
            component: require('./OHAccountPayHis'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPressPromotion: function () {
        this.props.navigator.push({
            title: "Lịch sử điểm",
            name: 'OHAccountPromotionHis',
            component: require('./OHAccountPromotionHis'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPaymentCashin: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../../Payment/OHPaymentMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPressHealthCare: function () {
        this.props.navigator.push({
            title: "Thông tin sức khoẻ",
            name: 'OHMyHealthMain',
            component: require('../MyHealth/OHMyHealthMain'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPaymentPromotion: function () {
        this.props.navigator.push({
            title: "Ưu đãi",
            name: 'OHPromotionMain',
            component: require('../../Promotion/OHPromotionMain'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPaymentSetting: function () {
        this.props.navigator.push({
            title: "Cài đặt",
            name: 'OHAccountSetting',
            component: require('./OHAccountSetting'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPressItem: function (item) {
        switch (item.id) {
            case 0:
                this.onPaymentCashin();
                break;
            case 1:
                this.onPressCredit()
                break;
            case 2:
                this.onPressHealthCare()
                break;
            case 3:
                this.onPaymentPromotion()
                break;
            case 4:
                Share.open(shareOptions);
                break;
            case 5:
                this.onPaymentSetting()
                break;
            default:
                break;
        }
    },

    renderItem: function (item, index, badge) {
        var badgeShow = "";

        if (badge > 9) {
            badgeShow = "9+";
        } else {
            badgeShow = badge;
        }
        return (
            <TouchableOpacity key={"to" + index} style={{ width: widthScreen / 3, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: widthScreen / 3 + 10 }} onPress={() => this.onPressItem(item)}>
                <Image key={"i1" + index} style={{ width: 50, height: 50, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={item.icon} />
                <View key={"v2" + index} style={{ marginTop: 15, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Text key={"t1" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{item.text}</Text>
                </View>
                {
                    (badge && badge != 0) ? (
                        <View key={"v3" + index} style={{ position: 'absolute', right: 40, top: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: '#ffffff', backgroundColor: '#ff0000', }}>
                            <Text key={"t2" + index} style={{ fontSize: 11, color: 'white', backgroundColor: 'transparent' }}>{badgeShow}</Text>
                        </View>
                    ) : null
                }
            </TouchableOpacity>
        );
    },

    renderListItem: function () {
        var arrItemSub = [];
        var arrItem = [];
        var index = 1;
        for (var i in this.listItem) {
            if (index % 3 == 0) {
                if (index == 3 && this.state.badgeMess) {
                    arrItemSub.push(this.renderItem(this.listItem[i], index, this.state.badgeMess));
                } else {
                    arrItemSub.push(this.renderItem(this.listItem[i], index, false));
                }
                arrItem.push(
                    <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        {arrItemSub}
                    </View>);
                arrItemSub = [];
            } else {
                if (index == 3 && this.state.badgeMess) {
                    arrItemSub.push(this.renderItem(this.listItem[i], index, this.state.badgeMess));
                } else {
                    arrItemSub.push(this.renderItem(this.listItem[i], index, false));
                }
            }
            index++;
        }
        return (
            <ScrollView style={{ width: widthScreen, marginTop: 10, flexDirection: 'column' }}>
                {arrItem}
            </ScrollView>
        );
    },

    renderAvatar: function () {
        var avatar = (this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: this.state.avatarUrl } : require('../../../image/avatar/ic_avatar2.jpg');
        return (
            <View>
                <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: heightScreen / 5, backgroundColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    {/* <Image style={{width: widthScreen, height: widthScreen * 3 / 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'stretch'}} source={require('../../../image/accountpage/img_background_account2.png')} /> */}
                </View>
                <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), height: 200, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: (Platform.OS === 'android') ? 10 : 15, borderRadius: 10, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), height: 200, flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
                        <TouchableOpacity style={{ flex: 1, width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressAvatar()}>
                            <View style={{ alignItems: 'center', justifyContent: 'center', width: 62, height: 62, borderRadius: 31, borderWidth: 1, borderColor: OHConfig.OHColor }}>
                                <Image style={{ width: 58, height: 58, borderRadius: 29, resizeMode: 'cover' }} source={avatar} />
                            </View>
                            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                {
                                    (this.state.firstname && this.state.lastname && this.state.username) ?
                                        (<View style={{ marginTop: 7, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                            <Text numberOfLines={1} style={{ color: OHConfig.OHColor, textAlign: 'center', fontSize: 18 }}>{OHModel.getFullName_2(this.state.firstname, this.state.lastname)}</Text>
                                            <Text numberOfLines={1} style={{ color: OHConfig.secondTextColor, textAlign: 'center', fontSize: 14, marginTop: 5 }}>{OHModel.formatPhone(this.state.username)}</Text>
                                        </View>) : (this.state.username) ?
                                            (<View style={{ marginTop: 7, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                                <Text numberOfLines={1} style={{ color: OHConfig.secondTextColor, textAlign: 'center', fontSize: 14, marginTop: 5 }}>{OHModel.formatPhone(this.state.username)}</Text>
                                            </View>) : null
                                }
                            </View>
                        </TouchableOpacity>
                        <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <TouchableOpacity style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressCredit()}>
                                <View style={{ justifyContent: 'center', alignItems: 'center', width: 120, backgroundColor: OHConfig.OHColor, borderRadius: 13, height: 26 }}>
                                    <Text style={{ color: 'white', fontSize: 16 }} numberOfLines={1}>{((this.state.credit != null) ? (OHModel.formatNumberToMoney(this.state.credit) + "đ") : "")}</Text>
                                </View>
                                <Text style={{ color: OHConfig.secondTextColor, marginTop: 5, fontSize: 14 }}>{'Số dư'}</Text>
                            </TouchableOpacity>
                            <View style={{ width: 25, height: 20 }}>
                                {
                                    this.state.isLoadMoney ? (
                                        <OHLoading width={25} size={'small'} />
                                    ) : null
                                }
                            </View>
                            <TouchableOpacity style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressPromotion()}>
                                <View style={{ justifyContent: 'center', alignItems: 'center', width: 120, backgroundColor: '#F7941D', borderRadius: 13, height: 26 }}>
                                    <Text style={{ color: 'white', fontSize: 16 }} numberOfLines={1}>{OHModel.formatNumberToMoney(this.state.point)}</Text>
                                </View>
                                <Text style={{ color: OHConfig.secondTextColor, marginTop: 5, fontSize: 14 }}>{'Điểm tích luỹ'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View >
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={styles.container}>
                    {this.renderAvatar()}
                    {this.renderListItem()}
                </View>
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

module.exports = OHAccountMain;
AppRegistry.registerComponent('OHAccountMain', () => OHAccountMain);
