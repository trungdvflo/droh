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
    NativeModules
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import AsyncStorage from '@react-native-community/async-storage';
var ImagePicker = require('react-native-image-picker');

import Moment from 'moment';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHView = require('../../../component/OHView');

var cryptojsmd5 = require('crypto-js/md5');

import { encrypt, decrypt } from 'react-native-simple-encryption';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHAccountChangePass = createReactClass({

    passNew: "",

    getInitialState: function () {
        return {
            passOld: "",
            passNew: "",
            passNewConfirm: "",
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DOI_MAT_KHAU)
        tracker.trackScreenView('Đổi mật khẩu');
    },

    onChangeTextPassOld: function (text) {
        this.setState({
            passOld: text,
        });
    },

    onChangeTextPassNew: function (text) {
        this.setState({
            passNew: text,
        });
    },

    onChangeTextPassNewConfirm: function (text) {
        this.setState({
            passNewConfirm: text,
        });
    },

    validatePass: function () {
        var result = false;
        if (this.state.passOld.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng nhập mật khẩu cũ");
        } else if (this.state.passOld.length < 6) {
            this.ohView.showAlertBarMessage("Mật khẩu cũ phải ít nhất 6 kí tự");
        } else if (this.state.passNew.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng nhập mật khẩu mới");
        } else if (this.state.passNew.length < 6) {
            this.ohView.showAlertBarMessage("Mật khẩu mới phải ít nhất 6 kí tự");
        } else if (this.state.passNewConfirm.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng nhập mật khẩu xác nhận");
        } else if (this.state.passNewConfirm.length < 6) {
            this.ohView.showAlertBarMessage("Mật khẩu xác nhận phải ít nhất 6 kí tự");
        } else if (this.state.passNew != this.state.passNewConfirm) {
            this.ohView.showAlertBarMessage("Mật khẩu mới không trùng nhau");
        } else {
            result = true;
        }
        return result;
    },

    onPressChangePass: function () {
        if (this.validatePass()) {
            this.sendMsgToBackendChangePass();
        }
    },

    async sendMsgToBackendChangePass() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var passOldMD5 = cryptojsmd5(this.state.passOld).toString();
            var passNewMD5 = cryptojsmd5(this.state.passNew).toString();
            this.passNew = this.state.passNew;
            var url = OHConfig.ohDomain + '/users/password/' + result;
            var _body = {
                "old_password": passOldMD5,
                "new_password": passNewMD5
            }
            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedChangePass)
        }
    },

    onDataReceivedChangePass: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                passOld: "",
                passNew: "",
                passNewConfirm: ""
            });
            var mkencrypt = encrypt('MK', this.passNew);
            AsyncStorage.setItem("MK", mkencrypt);
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thành công",
                "Mật khẩu tài khoản của bạn đã được thay đổi.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.props.navigator.pop();
                    }
                }
            );}
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thất bại",
                responseData.error.description,
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    },

    renderListInfo: function () {
        return (
            <View>
                <KeyboardAwareScrollView>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>MẬT KHẨU CŨ</Text>
                    </View>
                    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingBottom: 10 }}>
                        <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.firstname && this.state.firstname.length > 0)} floatingLabel>
                            <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Mật khẩu cũ'}</Label>
                            <Input style={{ color: 'black' }} maxLength={50} value={this.state.passOld} secureTextEntry={true} onChangeText={(t) => this.onChangeTextPassOld(t)} />
                        </Item>
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>MẬT KHẨU MỚI</Text>
                    </View>
                    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingBottom: 10 }}>
                        <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.firstname && this.state.firstname.length > 0)} floatingLabel>
                            <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Mật khẩu mới'}</Label>
                            <Input style={{ color: 'black' }} maxLength={50} value={this.state.passNew} secureTextEntry={true} onChangeText={(t) => this.onChangeTextPassNew(t)} />
                        </Item>
                        <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.firstname && this.state.firstname.length > 0)} floatingLabel>
                            <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Nhập lại mật khẩu mới'}</Label>
                            <Input style={{ color: 'black' }} maxLength={50} value={this.state.passNewConfirm} secureTextEntry={true} onChangeText={(t) => this.onChangeTextPassNewConfirm(t)} />
                        </Item>
                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressChangePass()}>
                    <Text style={{ color: 'white' }}>{'ĐỔI MẬT KHẨU'}</Text>
                </Button>
            </View>
        );
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView style={styles.containerRoot}>
                    {this.renderListInfo()}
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
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHAccountChangePass;
AppRegistry.registerComponent('OHAccountChangePass', () => OHAccountChangePass);
