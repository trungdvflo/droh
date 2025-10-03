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
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
var TimerMixin = require('react-timer-mixin');
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../component/OHLoading';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import call from 'react-native-phone-call';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import {AppEventsLogger} from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHAuthSignOtp = createReactClass({

    mixins: [TimerMixin],
    idUser: "",

    getInitialState: function () {
        return {
            textOTP: "",
            showError: false,
            descError: "",
            timer: 29
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.AUTH_NHAP_MA_OTP,{note:FacebookAppEventKeys.AUTH})
        tracker.trackScreenView('Authentication - Nhập mã OTP');
        //--------------------------------------------------------------------------
        this.startCountDown();
    },

    componentWillUnmount: function () {
        clearInterval(this.interval);
    },

    componentDidUpdate: function () {
        if (this.state.timer <= 0) {
            clearInterval(this.interval);
        }
    },

    startCountDown: function () {
        this.interval = setInterval(
            () => this.setState((prevState) => ({ timer: prevState.timer - 1 })),
            1000
        );
    },

    onChangeTextOTP: function (text) {
        this.setState({
            textOTP: text,
            showError: false,
        })
    },

    validateOTP: function () {
        if (!this.state.textOTP || this.state.textOTP.length <= 0) {
            this.setState({
                showError: true,
                descError: "Vui lòng nhập mã OTP"
            })
            return false;
        } else {
            var result = OHModel.dectectOTP(this.state.textOTP);
            if (!result) {
                this.setState({
                    showError: true,
                    descError: "Mã OTP không đúng"
                })
            }
            return result;
        }
    },

    onPressOTP: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                if (this.validateOTP()) {
                    if (this.ohView) {
                        this.ohView.showProgressBar();
                    }
                    this.sendMsgToBackend();
                }
            } else {
                this.ohView.showAlertBarMessage("Vui lòng kiểm tra lại kết nối mạng!");
            }
        });
    },

    onPressCustomerService: function () {
        const args = {
            number: '19001851', // String value with the number to call
            prompt: false // Optional boolean property. Determines if the user should be prompt prior to the call
        };
        call(args).catch(console.error);
    },

    onPressResendOTP: function () {
        this.ohView.showAlertOTP(
          "",
          "",
          ["HỦY"],
          true,
          () => {
            this.onPressResendOTPVoice();
          },
          () => {
            this.onPressResendOTPSMS();
          },
          selectedIndex => {
            if (selectedIndex == 0) {
            }
          }
        );
    },

    onPressResendOTPVoice: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                if (this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
                    this.sendMsgToBackendResendOTPResetPassVoice();
                } else {
                    this.sendMsgToBackendResendOTPVoice();
                }
            } else {
                this.ohView.showAlertBarMessage("Vui lòng kiểm tra lại kết nối mạng!");
            }
        });
    },

    onPressResendOTPSMS: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                if (this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
                    this.sendMsgToBackendResendOTPResetPass();
                } else {
                    this.sendMsgToBackendResendOTP();
                }
            } else {
                this.ohView.showAlertBarMessage("Vui lòng kiểm tra lại kết nối mạng!");
            }
        });
    },

    sendMsgToBackendResendOTPVoice: function () {
        var url = OHConfig.ohDomain + '/verify';
        var _body = {
            "phone": this.props.parameters.phone,
            "voice_otp": true
        };
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTPVoice);
        TimerMixin.setTimeout(
            () => {
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            },
            500
        );
    },

    sendMsgToBackendResendOTPResetPassVoice: function () {
        var url = OHConfig.ohDomain + '/verify/reset-password';
        var _body = {
            "data": {
                "user": {
                    "phone": this.props.parameters.phone,
                },
                "voice_otp" : true
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTPVoice);
    },

    onDataReceivedResendOTPVoice: function (responseData) {
        if (responseData.result == "true") {
            this.setState({
                timer: 29
            }, () => {
                this.startCountDown();
            });
        } else {

        }
    },

    sendMsgToBackendResendOTP: function () {
        var url = OHConfig.ohDomain + '/verify';
        var _body = {
            "phone": this.props.parameters.phone
        };
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTP);
        TimerMixin.setTimeout(
            () => {
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            },
            500
        );
    },

    sendMsgToBackendResendOTPResetPass: function () {
        var url = OHConfig.ohDomain + '/verify/reset-password';
        var _body = {
            "data": {
                "user": {
                    "phone": this.props.parameters.phone,
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTP);
    },

    onDataReceivedResendOTP: function (responseData) {
        if (responseData.result == "true") {
            this.setState({
                timer: 29
            }, () => {
                this.startCountDown();
            });
        } else {

        }
    },

    sendMsgToBackend: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomain + '/verify/check';
        if (this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
            url = OHConfig.ohDomain + '/verify/check?type=reset';
        }
        var _body = {
            "verify_code": {
                "phone": this.props.parameters.phone,
                "pin_code": this.state.textOTP
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived);
        TimerMixin.setTimeout(
            () => {
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            },
            500
        );
    },

    onDataReceived: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.id) {
                this.idUser = responseData.one_health_msg.id;
            }
            this.onPushNav();
        }
        else {
            this.setState({
                showError: true,
                descError: "Mã OTP không đúng"
            })
            console.log('[React] errorCode: ' + responseData.error.code);
            console.log('[React] errorDesc: ' + responseData.error.description);
        }
    },

    onPushNav: function () {
        this.props.navigator.push({
            title: "",
            name: 'OHAuthNewPass',
            component: require('./OHAuthNewPass'),
            passProps: {
                parameters: {
                    phone: this.props.parameters.phone,
                    idUser: this.idUser,
                    type: this.props.parameters.type,
                }
            },
        });
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style={styles.containerSub}>
                            <Image style={{ height: 150, width: 150, marginTop: 10, marginBottom: 10, resizeMode: 'stretch' }} source={require('../../image/logo/logo-full.png')} />
                            <View>
                                <Label style={{ marginTop: 20, marginHorizontal: 20, color: 'white' }}>{'Vui lòng nhập mã xác thực được gửi về số điện thoại ' + this.props.parameters.phone}</Label>
                                <Form>
                                    <Item style={{ width: (widthScreen - (OHConfig.marginHorizontalApp * 2)), marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.textOTP && this.state.textOTP.length > 0)} floatingLabel>
                                        <Label style={{ color: 'white' }}>{'Mã OTP'}</Label>
                                        <Input style={{ color: 'white' }} value={this.state.textOTP} keyboardType={'phone-pad'} maxLength={5} onChangeText={(t) => this.onChangeTextOTP(t)} />
                                    </Item>
                                </Form>
                                {
                                    (this.state.showError) ? <Text style={{ color: OHConfig.errorColor, marginHorizontal: 20, marginTop: 5, fontSize: 11 }}>{this.state.descError}</Text> : null
                                }
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                    {
                                        (this.state.timer <= 0) ? (
                                            <TouchableOpacity style={{ justifyContent: 'center', alignItems: 'center', margin: 20, minWidth: 100, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: 'white', borderRadius: 5 }} onPress={() => this.onPressResendOTP()}>
                                                <Text style={{ color: OHConfig.OHColor }} >{"Gửi lại mã OTP"}</Text>
                                            </TouchableOpacity>
                                        ) : (
                                                <View style={{ justifyContent: 'center', alignItems: 'center', margin: 20, minWidth: 100, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: 'white', borderRadius: 5 }}>
                                                    <Text style={{ color: OHConfig.OHColor }} >{"Gửi lại mã OTP (" + this.state.timer + ")"}</Text>
                                                </View>
                                            )
                                    }
                                    <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', margin: 20, minWidth: 100, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: 'white', borderRadius: 5 }} onPress={() => this.onPressCustomerService()}>
                                        <Text style={{ color: OHConfig.OHColor }}>{'Gọi CSKH'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <Button block style={{ marginHorizontal: 20, marginTop: 10, backgroundColor: 'white' }} onPress={() => this.onPressOTP()}>
                                    <Text style={{ color: OHConfig.OHColor }}>{'TIẾP TỤC'}</Text>
                                </Button>
                                {
                                    (this.state.showLoading) ? <OHLoading /> : null
                                }
                            </View>
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.OHColor,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: OHConfig.OHColor,
    },
});

module.exports = OHAuthSignOtp;
AppRegistry.registerComponent('OHAuthSignOtp', () => OHAuthSignOtp);
