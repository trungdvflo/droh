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
    NetInfo
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHContext = require('../../../controls/OHContext');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHView = require('../../../component/OHView');
import { ImageCache } from "react-native-img-cache";

import Share from 'react-native-share';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let shareOptions = {
    title: "Hãy sử dụng ứng dụng DROH",
    message: "Ứng dụng DROH sẽ giúp bạn chăm sóc sức khoẻ mọi lúc mọi nơi",
    url: "http://q-r.to/drohdoctor",
    subject: "Hãy sử dụng ứng dụng DROH" //  for email
};

import VersionNumber from 'react-native-version-number';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAccountMain = createReactClass({

    keyAvatar: Math.random(),

    listItemAndroid: [
        {
            id: 1,
            icon: require('../../../image/accountpage/ic_wrench.png'),
            text: "Cài đặt thông báo"
        },
        {
            id: 2,
            icon: require('../../../image/accountpage/ic_worldwide.png'),
            text: "Mời bạn bè sử dụng"
        },
        {
            id: 3,
            icon: require('../../../image/accountpage/ic_writing.png'),
            text: "Góp ý - thắc mắc"
        },
        {
            id: 4,
            icon: require('../../../image/accountpage/ic_shield.png'),
            text: "Đổi mật khẩu"
        },
        {
            id: 5,
            icon: require('../../../image/accountpage/ic_term_condition.png'),
            text: "Điều khoản sử dụng"
        },
        {
            id: 6,
            icon: require('../../../image/accountpage/ic_levels.png'),
            text: "Phiên bản " + VersionNumber.appVersion
        }
    ],

    listItemiOS: [
        {
            id: 2,
            icon: require('../../../image/accountpage/ic_worldwide.png'),
            text: "Mời bạn bè sử dụng"
        },
        {
            id: 3,
            icon: require('../../../image/accountpage/ic_writing.png'),
            text: "Góp ý - thắc mắc"
        },
        {
            id: 4,
            icon: require('../../../image/accountpage/ic_shield.png'),
            text: "Đổi mật khẩu"
        },
        {
            id: 5,
            icon: require('../../../image/accountpage/ic_term_condition.png'),
            text: "Điều khoản sử dụng"
        },
        {
            id: 6,
            icon: require('../../../image/accountpage/ic_levels.png'),
            text: "Phiên bản 2.1.8"
        }
    ],

    getInitialState: function () {
        return {
            avatarUrl: '',
            firstname: '',
            lastname: '',
            username: '',
            credit: "0",
        };
    },

    _handleConnectionInfoChange: function (connectionInfo) {
        if (connectionInfo.toUpperCase() == 'NONE') {
            this.isNetworkConnected = false;
        } else {
            this.isNetworkConnected = true;
        }
    },

    componentWillMount: function () {
        tracker.trackScreenView('Tài khoản');
        //--------------------------------------------------------------------------
        NetInfo.removeEventListener('change', this._handleConnectionInfoChange);
        //---------------------------------------------------------------------------
        this.overwriteNavBar();
        this.getUserInfo();
        this.getBalance();
    },

    componentDidMount: function () {
        NetInfo.addEventListener('change', this._handleConnectionInfoChange);
        // NetInfo.fetch().done(
        //     (connectionInfo) => {
        //         this._handleConnectionInfoChange(connectionInfo);
        //     }
        // );
        NetInfo.fetch().then((connectionInfo) => {
            this._handleConnectionInfoChange(connectionInfo);
        });
        //-----------------------------------------------------------------------------------------
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateBalance",
                "onReceivedBroadCast": this.updateBalance
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateBalance",
                "onReceivedBroadCast": this.updateBalance
            }
        ]);
    },

    updateBalance: function () {
        this.getBalance();
    },

    getBalance: function () {
        this.sendMsgToBackendBalance();
    },

    sendMsgToBackendBalance: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/accounts/get-balance';
        //     var _body = {
        //         user: {
        //             id: result,
        //         }
        //     };
        //     console.log("[React] _body: " + JSON.stringify(_body));
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/accounts/get-balance';
                var _body = {
                    user: {
                        id: result,
                    }
                };
                console.log("[React] _body: " + JSON.stringify(_body));
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance)
        } catch(e) {
            // error reading value
        }
    },

    onDataReceivedBalance: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg[0] && responseData.one_health_msg[0].balance) {
                this.setState({
                    credit: (responseData.one_health_msg[0].balance + ''),
                });
            }
        }
    },

    getUserInfo: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities) => {
            this.setState({
                username: username,
                firstname: firstname,
                lastname: lastname,
                avatarUrl: avatar
            });
        })
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            // route.overrideRightElement = this.renderRightElement();
            // iOS need replace current route
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            route.rightButtonIcon = require("../../../image/accountpage/ic_logout.png");
            route.onRightButtonPress = this.onRightButtonPress;
            if (Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    onRightButtonPress: function () {
        this.showPopupLogout();
    },

    onPressLogout: function () {
        this.showPopupLogout();
    },

    showPopupLogout: function () {
        this.ohView.showAlert(
            "Đăng xuất",
            "Tài khoản của bạn sẽ được đăng xuất.",
            ["ĐỒNG Ý", "HỦY"],
            async (selectedIndex) => {
                if (selectedIndex == 0) {
                    // AsyncStorage.getItem("ID").then((result) => {
                    //     var url = OHConfig.ohDomain + '/users/logout';
                    //     var _body = {
                    //         user: result
                    //     };
                    //     OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedLogout);
                    // }).done()
                    try {
                        const result = await AsyncStorage.getItem('ID')
                            var url = OHConfig.ohDomain + '/users/logout';
                            var _body = {
                                user: result
                            };
                            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedLogout);
                      } catch(e) {
                        // error reading value
                      }
                }
            }
        );
    },

    onDataReceivedLogout: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            ImageCache.get().clear();
            OHModel.logOut();
            OHReactToNative.replaceActivity("OHAuthRoot", "{}");
            if (Platform.OS != "ios") {
                OHReactToNative.updateBadge(0);
            }
        } else {
            console.log("server can't responseData or some thing wrong")
            let { error = {}, version = {} } = responseData;
            console.log("error 007",error.code, version.platform);
            if(error !== null && error.code == "007"){
                if(version.platform == 'android' || version.platform == 'ios'){
                    ImageCache.get().clear();
                    OHModel.logOut();
                    OHReactToNative.replaceActivity("OHAuthRoot", "{}");
                    if (Platform.OS != "ios") {
                        OHReactToNative.updateBadge(0);
                    }
                }
            }
        }
    },

    onPressItem: function (item) {
        switch (item.id) {
            case 0:
                this.onPaymentCashin();
                break;
            case 1:
                this.onNotiConfig()
                break;
            case 2:
                Share.open(shareOptions);
                break;
            case 3:
                this.onReport()
                break;
            case 4:
                this.onChangePass()
                break;
            case 5:
                this.onTermCondition()
                break;
            default:
                break;
        }
    },

    onReport: function () {
        this.props.navigator.push({
            title: "Góp ý - thắc mắc",
            name: 'OHAccountReport',
            component: require('./OHAccountReport'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPaymentCashin: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentCashin',
            component: require('../../Payment/OHPaymentCashin'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onNotiConfig: function () {
        this.props.navigator.push({
            title: "Cài đặt thông báo",
            name: 'OHAccountNotiConfig',
            component: require('./OHAccountNotiConfig'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onTermCondition: function () {
        this.props.navigator.push({
            title: "Điều khoản sử dụng",
            name: 'OHSpecialtyIntroduction',
            component: require('../Home/OHSpecialtyIntroduction'),
            passProps: {
                parameters: {
                    data: {
                        url: OHConfig.ohDomainData + "/termcondition/terms_and_condition.html"
                    }
                }
            },
        });
    },

    onChangePass: function () {
        this.props.navigator.push({
            title: "Đổi mật khẩu",
            name: 'OHAccountChangePass',
            component: require('./OHAccountChangePass'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPressAvatar: function () {
        let data = {
            avatarUrl: this.state.avatarUrl
        };
        OHContext.startActivity("OHAccountUserInfoRoot", data);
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

    onPressRegisterAppointments: function () {
        if (this.isNetworkConnected) {
            this.props.navigator.push({
                title: "Đăng ký khám tại nhà",
                name: 'OHRegisterAppointmentsStep1',
                component: require('../../RegisterAppointments/OHRegisterAppointmentsStep1'),
                passProps: {
                    parameters: {
                    }
                },
            });
        } else {
            this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
        }
    },

    onPressRatingList: function () {
        if (this.isNetworkConnected) {
            this.props.navigator.push({
                title: "Chấm điểm bác sĩ",
                name: 'OHRatingList',
                component: require('../../Rating/OHRatingList'),
                passProps: {
                    parameters: {
                    }
                },
            });
        } else {
            this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
        }
    },

    renderLogout: function () {
        return (
            <View style={[styles.container, { marginBottom: 50 }]}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>TÀI KHOẢN</Text>
                </View>
                <TouchableOpacity style={{ height: 50 }} onPress={() => this.onPressLogout()}>
                    <View style={{ flex: 1, flexDirection: 'column', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: 'red', fontSize: 14 }}>{'ĐĂNG XUẤT'}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderItem: function (item, index) {
        return (
            <TouchableOpacity key={"to" + index} style={{ height: 50 }} onPress={() => this.onPressItem(item)}>
                <View key={"v1" + index} style={{ width: widthScreen, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
                    <Image key={"i1" + index} style={{ width: 30, height: 30, marginRight: 10, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={item.icon} />
                    <View key={"v2" + index} style={{ flex: 1, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text key={"t1" + index} style={{ color: '#4c4c4c', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{item.text}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    },

    renderListItem: function () {
        var arrItem = [];
        var index = 0;
        if (Platform.OS === 'android') {
            for (var i in this.listItemAndroid) {
                arrItem.push(this.renderItem(this.listItemAndroid[i], index));
                index++;
            }
        } else {
            for (var i in this.listItemiOS) {
                arrItem.push(this.renderItem(this.listItemiOS[i], index));
                index++;
            }
        }
        return (
            <View style={styles.container}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN</Text>
                </View>
                {arrItem}
            </View>
        );
    },

    renderAvatar: function () {
        return (
            <View style={{ width: widthScreen, backgroundColor: 'white', height: 70, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ width: widthScreen, height: 70, borderBottomWidth: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressAvatar()}>
                    <View style={{width: 52, height: 52, borderRadius: 26, marginHorizontal: OHConfig.marginHorizontalApp, borderWidth: 1, borderColor: OHConfig.OHColor, justifyContent: 'center', alignItems: 'center'}}>
                    <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }}
                        source={(this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: (this.state.avatarUrl.startsWith('http') ? this.state.avatarUrl : (OHConfig.ohDomainData + "/" + this.state.avatarUrl)) + "?$" + this.keyAvatar } : require('../../../image/avatar/ic_doctor6.png')} />
                    </View>
                    <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        {
                            (this.state.firstname && this.state.lastname) ?
                                (<View>
                                    <Text style={{ fontWeight: 'bold', color: OHConfig.textColor, fontSize: 14 }}>{OHModel.getFullName_2(this.state.firstname, this.state.lastname)}</Text>
                                </View>) : null
                        }
                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{OHModel.formatPhone(this.state.username)}</Text>
                    </View>
                    <View style={{ width: 24, height: 24, marginHorizontal: OHConfig.marginHorizontalApp / 2, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ width: 16, height: 16, backgroundColor: 'transparent', resizeMode: 'cover' }} source={require('../../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderRegisterAppointments: function () {
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>KHÁM BỆNH TẠI NHÀ</Text>
                </View>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 60, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity style={{ height: 60 }} onPress={() => this.onPressRegisterAppointments()}>
                        <View style={{ width: widthScreen, borderBottomWidth: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60 }}>
                            <Image style={{
                                width: 40,
                                height: 40,
                                marginRight: 10,
                                marginLeft: OHConfig.marginHorizontalApp,
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                resizeMode: 'cover'
                            }}
                                source={require('../../../image/accountpage/ic_calendar.png')} />
                            <View style={{ flex: 1, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                                <Text style={{ color: '#4c4c4c', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                                    {'Đăng ký khám bệnh tại nhà'}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    renderRatingList: function () {
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CHẤM ĐIỂM BÁC SĨ</Text>
                </View>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 50, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity style={{ height: 50 }} onPress={() => this.onPressRatingList()}>
                        <View style={{ width: widthScreen, borderBottomWidth: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
                            <Image style={{
                                width: 30,
                                height: 30,
                                marginRight: 10,
                                marginLeft: OHConfig.marginHorizontalApp,
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                resizeMode: 'cover'
                            }}
                                source={require('../../../image/accountpage/ic_star.png')} />
                            <View style={{ flex: 1, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                                <Text style={{ color: '#4c4c4c', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                                    {'Bệnh nhân chấm điểm bác sĩ'}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    renderCredit: function () {
        let money = OHModel.formatNumberToMoney(parseInt(this.state.credit ? this.state.credit : "0"));
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>SỐ DƯ</Text>
                </View>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 60, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity style={{ width: widthScreen, height: 60, borderBottomWidth: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressCredit()}>
                        <Image style={{ width: 40, height: 40, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/accountpage/ic_credit.png')} />
                        <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', marginLeft: 10 }}>
                            <View>
                                <Text style={{ color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                                    {money + 'đ'}
                                </Text>
                            </View>
                        </View>
                        <View style={{ marginHorizontal: OHConfig.marginHorizontalApp / 2, borderColor: OHConfig.OHColor, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                            <Text style={{ color: 'black', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14, marginRight: 10 }}>
                                {'LSGD'}
                            </Text>
                            <Image style={{ width: 16, height: 16, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/homepage/ic_next_red.png')} />
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView style={styles.containerRoot}>
                    {this.renderAvatar()}
                    {this.renderCredit()}
                    {this.renderRegisterAppointments()}
                    {this.renderRatingList()}
                    {this.renderListItem()}
                    {this.renderLogout()}
                </ScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor,
    },
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHAccountMain;
AppRegistry.registerComponent('OHAccountMain', () => OHAccountMain);
