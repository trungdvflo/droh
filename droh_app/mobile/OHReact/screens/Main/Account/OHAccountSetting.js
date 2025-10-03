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

import Share from 'react-native-share';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let shareOptions = {
    title: "Hãy sử dụng ứng dụng DR.OH",
    message: "Ứng dụng DR.OH sẽ giúp bạn chăm sóc sức khoẻ mọi lúc mọi nơi",
    url: (Platform.OS === 'android') ? "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHApp" : "https://itunes.apple.com/vn/app/droh/id1264916712?mt=8",
    //url: "http://q-r.to/droh",
    subject: "Hãy sử dụng ứng dụng DR.OH" //  for email
};

import VersionNumber from 'react-native-version-number';

import call from 'react-native-phone-call';

const args = {
    number: '19001851', // String value with the number to call
    prompt: false // Optional boolean property. Determines if the user should be prompt prior to the call
};

var createReactClass = require('create-react-class');

var OHAccountSetting = createReactClass({

    listItemAndroid: [
        {
            id: 1,
            icon: require('../../../image/accountpage/ic_wrench.png'),
            text: "Cài đặt thông báo"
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
            icon: require('../../../image/accountpage/ic_customer.png'),
            text: "Gọi CSKH (1900 1851)"
        },
        {
            id: 7,
            icon: require('../../../image/accountpage/ic_levels.png'),
            text: "Phiên bản " + VersionNumber.appVersion
        }
    ],

    listItemiOS: [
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
            icon: require('../../../image/accountpage/ic_customer.png'),
            text: "Gọi CSKH (1900 1851)"
        },
        {
            id: 7,
            icon: require('../../../image/accountpage/ic_levels.png'),
            text: "Phiên bản " + "2.2.20"
        }
    ],

    getInitialState: function () {
        return {
            avatarUrl: '',
            firstname: '',
            lastname: '',
            username: '',
            credit: "",
        };
    },

    componentWillMount: function () {
        this.getUserInfo();
    },

    componentDidMount: function () {

    },

    async getUserInfo() {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            this.setState({
                firstname: firstname,
                lastname: lastname,
                avatarUrl: avatar
            });
        });
        let result = await AsyncStorage.getItem('USERNAME');
        if (result) {
            this.setState({
                username: result
            });
        }
    },

    onRightButtonPress: function () {
        this.showPopupLogout();
    },

    onPressLogout: function () {
        this.showPopupLogout();
    },

    showPopupLogout: function () {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Đăng xuất",
            "Tài khoản của bạn sẽ được đăng xuất.",
            ["ĐỒNG Ý", "HỦY"],
            async (selectedIndex) => {
                if (selectedIndex == 0) {
                    let result = await AsyncStorage.getItem('ID');
                    if (result) {
                        var url = OHConfig.ohDomain + '/users/logout';
                        var _body = {
                            user: result
                        };
                        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceived)
                    }
                }
            });}
    },

    onDataReceived: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            OHModel.logOut();
            OHReactToNative.replaceActivity("OHAuthRoot", "{}");
            OHReactToNative.clearNotification();
            if (Platform.OS === "android") {
                OHReactToNative.updateBadge(0);
            } else {
                OHReactToNative.updateBadge("0");
            }
        } else {
            console.log("server can't responseData or some thing wrong")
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
            case 6:
                this.onCallCustomer()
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
            name: 'OHPaymentMain',
            component: require('../../Payment/OHPaymentMain'),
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

    onChangeAvatar: function (url) {
        this.setState({
            avatarUrl: url,
        })
    },

    onChangeUserInfo: function (username, firstname, lastname) {
        this.setState({
            firstname: firstname,
            lastname: lastname,
        })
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

    onTermCondition: function () {
        this.props.navigator.push({
            title: "Điều khoản sử dụng",
            name: 'OHSpecialtyIntroduction',
            component: require('../Home/OHSpecialtyIntroduction'),
            passProps: {
                parameters: {
                    data: {
                        url: "/termcondition/terms_and_condition.html"
                    }
                }
            },
        });
    },

    onCallCustomer: function () {
        call(args).catch(console.error)
    },

    onPressAvatar: function () {
        // this.props.navigator.push({
        //     title: "Thông tin cá nhân",
        //     name: 'OHAccountUserInfo',
        //     component: require('./OHAccountUserInfo'),
        //     passProps:{
        //         parameters:{
        //             onChangeAvatar: this.onChangeAvatar,
        //             onChangeUserInfo: this.onChangeUserInfo,
        //             avatarUrl: this.state.avatarUrl
        //         }
        //     },
        // });



        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            var profileTmp = {
                avatar: avatar,
                name: OHModel.getFullName_2(firstname, lastname)
            };
            this.props.navigator.push({
                title: "Trang cá nhân",
                name: 'OHSocialNetworkProfileMain',
                component: require('../SocialNetwork/Profile/OHSocialNetworkProfileMain'),
                passProps: {
                    parameters: {
                        profile: profileTmp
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

    renderLogout: function () {
        return (
            <View style={[styles.container, { marginBottom: 10 }]}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>TÀI KHOẢN</Text>
                </View>
                <TouchableOpacity style={{ margin: 0, height: 50 }} onPress={() => this.onPressLogout()}>
                    <View style={{ flex: 1, flexDirection: 'column', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: 'red', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{'Đăng xuất'}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderItem: function (item, index) {
        return (
            <TouchableOpacity key={"to" + index} style={{ height: 50 }} onPress={() => this.onPressItem(item)}>
                <View key={"v1" + index} style={{ width: widthScreen, borderBottomWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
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
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, borderBottomWidth: 1, borderColor: '#cccccc' }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN</Text>
                </View>
                {arrItem}
            </View>
        );
    },

    renderAvatar: function () {
        var avatar = (this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: this.state.avatarUrl + "?$" + Math.random() } : require('../../../image/avatar/ic_avatar2.jpg');

        return (
            <View style={{ width: widthScreen, backgroundColor: 'white', height: 70, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ width: widthScreen, height: 70, borderBottomWidth: 1, borderTopWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressAvatar()}>
                    <Image style={{ width: 50, height: 50, borderRadius: 25, marginHorizontal: OHConfig.marginHorizontalApp, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={avatar} />
                    <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        {
                            (this.state.firstname && this.state.lastname) ?
                                (<View>
                                    <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{OHModel.getFullName_2(this.state.firstname, this.state.lastname)}</Text>
                                </View>) : null
                        }
                        <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{this.state.username}</Text>
                    </View>
                    <View style={{ width: 24, height: 24, marginHorizontal: OHConfig.marginHorizontalApp / 2, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ width: 16, height: 16, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderCredit: function () {
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>SỐ DƯ</Text>
                </View>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 60, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity style={{ width: widthScreen, height: 60, borderBottomWidth: 1, borderTopWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressCredit()}>
                        <Image style={{ width: 40, height: 40, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/accountpage/ic_credit.png')} />
                        <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', marginLeft: 10 }}>
                            <View>
                                <Text style={{ color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>
                                    {OHModel.formatNumberToMoney(this.state.credit)}
                                    <Text style={{ color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                                        {'đ'}
                                    </Text>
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

    renderHealthCare: function () {
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>SỨC KHOẺ</Text>
                </View>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 60, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity style={{ width: widthScreen, height: 60, borderBottomWidth: 1, borderTopWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }} onPress={() => this.onPressHealthCare()}>
                        <Image style={{ width: 40, height: 40, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/accountpage/ic_healthcare.png')} />
                        <View style={{ flex: 1, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text style={{ color: '#4c4c4c', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{'Thông tin sức khoẻ'}</Text>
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

module.exports = OHAccountSetting;
AppRegistry.registerComponent('OHAccountSetting', () => OHAccountSetting);
