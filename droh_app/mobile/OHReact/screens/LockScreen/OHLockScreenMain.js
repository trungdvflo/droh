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
    Switch
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var PasswordGesture = require('react-native-gesture-password');

var OHLockScreenMain = createReactClass({

    listItem: [
        {
            id: 0,
            icon: require('../../image/lockscreen/icon_lock1.png'),
            text: "Vẽ hình",
            turnon: false
        },
        {
            id: 1,
            icon: require('../../image/lockscreen/icon_lock2.png'),
            text: "Mã PIN",
            turnon: false
        }
    ],

    listItemFinger: [
        {
            id: 2,
            icon: require('../../image/lockscreen/icon_lock4.png'),
            text: "Vân tay",
            turnon: false
        }
    ],

    mixins: [TimerMixin],

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getInitialState: function () {
        return {
            message: 'Please input your password.',
            status: 'normal',
            fingerSet: false,
            disabledFinger: true,
            listItem: this.listItem,
            listItemFinger: this.listItemFinger,
            availableFinger: false
        };
    },

    async componentDidMount() {
        let result = await AsyncStorage.getItem('CONFIG_LOCKSCREEN');
        if (result != null && result != "") {
            var configLockscreen = JSON.parse(result);
            var typeLock = configLockscreen.type;
            var password = configLockscreen.password;
            var finger = configLockscreen.finger;
            if (finger != null) {
                this.listItemFinger[0].turnon = finger;
            }
            switch (typeLock) {
                case 'pattern':
                    this.listItem[0].turnon = true;
                    this.listItem[1].turnon = false;
                    this.setState({
                        listItem: this.listItem,
                        listItemFinger: this.listItemFinger,
                        disabledFinger: false
                    });
                    break;
                case 'pincode':
                    this.listItem[1].turnon = true;
                    this.listItem[0].turnon = false;
                    this.setState({
                        listItem: this.listItem,
                        listItemFinger: this.listItemFinger,
                        disabledFinger: false
                    });
                    break;
                default:

            }
        } else {
            this.listItem = [
                {
                    id: 0,
                    icon: require('../../image/lockscreen/icon_lock1.png'),
                    text: "Vẽ hình",
                    turnon: false
                },
                {
                    id: 1,
                    icon: require('../../image/lockscreen/icon_lock2.png'),
                    text: "Mã PIN",
                    turnon: false
                }
            ];
            this.listItemFinger = [
                {
                    id: 2,
                    icon: require('../../image/lockscreen/icon_lock4.png'),
                    text: "Vân tay",
                    turnon: false
                }
            ];
            this.setState({
                listItem: this.listItem,
                listItemFinger: this.listItemFinger,
                disabledFinger: true
            });
        }
    },

    componentWillMount: function () {
        OHReactToNative.isSensorAvailableFingerprint((availableFinger) => {
            if (availableFinger) {
                this.setState({
                    availableFinger: true
                })
            } else {
                this.setState({
                    availableFinger: false
                })
            }
        });
    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {

    },

    onPatternOn: function () {
        this.props.navigator.push({
            title: "Vẽ hình",
            name: 'OHLockScreenPattern',
            component: require('./OHLockScreenPattern'),
            passProps: {
                parameters: {
                    onLockScreenTurnOn: this.onLockScreenTurnOn
                }
            },
        });
    },

    onPinCodeOn: function () {
        this.props.navigator.push({
            title: "Mã PIN",
            name: 'OHLockScreenPinCode',
            component: require('./OHLockScreenPinCode'),
            passProps: {
                parameters: {
                    onLockScreenTurnOn: this.onLockScreenTurnOn
                }
            },
        });
    },

    onPatternOff: function () {
        AsyncStorage.setItem("CONFIG_LOCKSCREEN", "");
        this.listItem[0].turnon = false;
        this.listItem[1].turnon = false;
        this.listItemFinger[0].turnon = false;
        this.setState({
            listItem: this.listItem,
            listItemFinger: this.listItemFinger,
            disabledFinger: true
        });
    },

    onPinCodeOff: function () {
        AsyncStorage.setItem("CONFIG_LOCKSCREEN", "");
        this.listItem[0].turnon = false;
        this.listItem[1].turnon = false;
        this.listItemFinger[0].turnon = false;
        this.setState({
            listItem: this.listItem,
            listItemFinger: this.listItemFinger,
            disabledFinger: true
        });
    },

    onFingerOnOff: function (value) {
        AsyncStorage.getItem("CONFIG_LOCKSCREEN").then((result) => {
            if (result != null && result != "") {
                var configLockscreen = JSON.parse(result);
                var typeLock = configLockscreen.type;
                var password = configLockscreen.password;
                var finger = configLockscreen.finger;
                var configLockscreen = {
                    type: typeLock,
                    password: password,
                    finger: value
                }
                AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
            } else {
                var configLockscreen = JSON.parse(result);
                var typeLock = "";
                var password = "";
                var finger = configLockscreen.finger;
                var configLockscreen = {
                    type: typeLock,
                    password: password,
                    finger: value
                }
                AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
            }
            this.componentDidMount();
        }).done();
    },

    onLockScreenTurnOn: function () {
        this.componentDidMount();
    },

    renderBanner: function (item, index) {
        return (
            <View style={{ width: widthScreen, height: widthScreen / 2, }}>
                <Image style={{ width: widthScreen, height: widthScreen / 2, marginRight: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/lockscreen/banner_droh_shield.png')} />
            </View>
        );
    },

    renderItem: function (item, index) {
        return (
            <View key={"to" + index} style={{ height: 50, width: widthScreen, flexDirection: 'row', justifyContent: 'center' }}>
                <View key={"v1" + index} style={{ width: widthScreen - 20, marginLeft: 20, borderBottomWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 50 }}>
                    <View key={"v3" + index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
                        <Image key={"i1" + index} style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={item.icon} />
                        <View key={"v2" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t1" + index} style={{ color: '#4c4c4c', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{item.text}</Text>
                        </View>
                    </View>
                    <View key={"v4" + index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
                        <Switch
                            onValueChange={(value) => this.onSwitchChange(value, item.id)}
                            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 10, }}
                            value={item.turnon} />
                    </View>
                </View>
            </View>
        );
    },

    onSwitchChange: function (value, id) {
        if (value) {
            switch (id) {
                case 0:
                    this.onPatternOn();
                    break;
                case 1:
                    this.onPinCodeOn();
                    break;
                case 2:
                    this.onFingerOnOff(value);
                    break;
                default:
                    break;
            }
        } else {
            switch (id) {
                case 0:
                    this.onPatternOff();
                    break;
                case 1:
                    this.onPinCodeOff();
                    break;
                case 2:
                    this.onFingerOnOff(value);
                    break;
                default:
                    break;
            }
        }
    },

    renderItemFinger: function (item, index) {
        return (
            <View style={{ height: 50, width: widthScreen, flexDirection: 'row', justifyContent: 'center' }}>
                <View key={"v1" + index} style={{ width: widthScreen - 20, marginLeft: 20, borderBottomWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 50 }}>
                    <View key={"v3" + index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
                        <Image key={"i1" + index} style={{ width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={item.icon} />
                        <View key={"v2" + index} style={{ marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text key={"t1" + index} style={{ color: '#4c4c4c', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{item.text}</Text>
                        </View>
                    </View>
                    <View key={"v4" + index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50 }}>
                        <Switch
                            onValueChange={(value) => this.onSwitchChange(value, item.id)}
                            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 10, }}
                            value={item.turnon}
                            disabled={this.state.disabledFinger} />
                    </View>
                </View>
            </View>
        );
    },

    renderListItem: function () {
        var arrItem = [];
        var index = 0;
        for (var i in this.state.listItem) {
            arrItem.push(this.renderItem(this.state.listItem[i], index));
            index++;
        }
        var arrItemFinger = [];
        var index1 = 0;
        for (var i in this.state.listItemFinger) {
            arrItemFinger.push(this.renderItemFinger(this.state.listItemFinger[i], index1));
            index1++;
        }
        return (
            <View style={styles.container}>
                <View style={{ backgroundColor: 'white', width: widthScreen, borderBottomWidth: 1, borderColor: '#cccccc' }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CÀI ĐẶT KHOÁ MÀN HÌNH</Text>
                </View>
                {arrItem}
                {
                    (this.state.availableFinger) ? (<View>
                        <View style={{ backgroundColor: 'white', width: widthScreen, borderBottomWidth: 1, borderColor: '#cccccc' }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>SINH TRẮC HỌC</Text>
                        </View>
                        {arrItemFinger}
                    </View>) : null
                }
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView style={{ backgroundColor: 'white' }} bounces={false}>
                    {this.renderBanner()}
                    {this.renderListItem()}
                </ScrollView>
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "black",
    }
});

module.exports = OHLockScreenMain;
AppRegistry.registerComponent('OHLockScreenMain', () => OHLockScreenMain);
