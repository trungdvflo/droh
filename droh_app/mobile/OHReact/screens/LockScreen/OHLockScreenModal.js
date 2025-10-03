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
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');

var OHLockScreenModalForget = require('./OHLockScreenModalForget');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var PasswordGesture = require('react-native-gesture-password');

// import PINCode from 'react-native-pincode';

import { encrypt, decrypt } from 'react-native-simple-encryption';

import FingerprintScanner from 'react-native-fingerprint-scanner';

var OHDoctorDetailsPopup = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            modalVisible: false,
            pinCodeStatus: "initial",
            lockScreen: this.props.lockScreen,
            status: 'normal',
            message: 'Vẽ hình để mở khoá.',
            typeLock: this.props.typeLock,
            password: this.props.password,
            isSensorAvailable: true,
            finger: false,
            showForgetPass: false
        };
    },

    componentDidMount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (this.state.lockScreen !== newProps.lockScreen) {
            this.setState({
                modalVisible: true,
                lockScreen: newProps.lockScreen,
                pinCodeStatus: "initial",
                status: 'normal',
                message: 'Vẽ hình để mở khoá.',
                isSensorAvailable: true
            });
            if (newProps.finger) {
                setTimeout(() => {
                    this.showFinger();
                }, (Platform.OS === "android") ? 800 : 0);
            }
        }
        if (this.state.typeLock !== newProps.typeLock) {
            this.setState({
                typeLock: newProps.typeLock
            })
        }
        if (this.state.password !== newProps.password) {
            this.setState({
                password: newProps.password
            })
        }
        if (this.state.finger !== newProps.finger) {
            this.setState({
                finger: newProps.finger
            })
        }
    },

    componentWillUnmount: function () {
        FingerprintScanner.release();
    },

    onModalClose() {
        this.showPopup(false);
    },

    showPopup: function (show) {
        this.setState({
            modalVisible: show
        }, () => {
            OHReactToNative.broadcastData("unLockScreen", "{}");
        })
    },

    showFinger: function () {
        if (this.state.finger) {
            if (Platform.OS === "android") {
                OHReactToNative
                    .authenticateFingerprint()
                    .then(() => {
                        this.onModalClose();
                    })
                    .catch((error) => {
                        if (error.code === "FingerprintScannerNotEnrolled" || error.code === "AuthenticationFailed") {
                            this.setState({
                                isSensorAvailable: false,
                            }, () => {

                            })
                        }
                    });
            } else {
                FingerprintScanner
                    .authenticate({ description: 'Sử dụng Touch ID để mở khoá DR.OH' })
                    .then(() => {
                        this.onModalClose();
                    })
                    .catch((error) => {
                        ;
                        if (error.name === "FingerprintScannerNotSupported") {
                            this.setState({
                                isSensorAvailable: false,
                            }, () => {

                            })
                        }
                    });
            }
        }
    },

    onPressFinger: function () {
        this.showFinger();
    },

    onEnd: function (password) {
        console.log("password" + password);
        if (password == this.state.password) {
            this.onModalClose();
            // your codes to close this view
        } else {
            this.setState({
                status: 'wrong',
                message: 'Bạn đã vẽ sai hình.'
            });
            setTimeout(() => {
                this.refs.passwordGesture.resetActive();
                this.setState({
                    status: 'normal',
                    message: 'Vẽ hình để mở khoá.'
                });
            }, 500);
        }
    },

    onStart: function () {
        this.setState({
            status: 'normal',
            message: 'Vẽ hình để mở khoá.'
        });
    },

    onReset: function () {
        this.setState({
            status: 'normal',
            message: 'Please input your password (again).'
        });
    },

    renderPattern: function () {
        return (
            <View style={{ flex: 1, backgroundColor: OHConfig.OHColor }}>
                <PasswordGesture
                    ref='passwordGesture'
                    normalColor={'white'}
                    rightColor={'white'}
                    status={this.state.status}
                    message={this.state.message}
                    onStart={() => this.onStart()}
                    onEnd={(password) => this.onEnd(password)}
                />
            </View>
        );
    },

    handleResultEnterPin: function (pass) {
        if (pass == this.state.password) {
            this.onModalClose();
        } else {
            console.log("OHLockScreenPinCode pass:" + pass);
            this.setState({
                pinCodeStatus: "failure"
            });
            setTimeout(() => {
                this.setState({
                    pinCodeStatus: "initial"
                });
            }, 500);
        }
    },

    storePin: function (pass) {
        console.log("OHLockScreenPinCode pass:" + pass);
    },

    renderPinCode: function () {
        // return (
        //     <View style={{ flex: 1, backgroundColor: OHConfig.OHColor }}>
        //         <PINCode
        //             ref='pinCode'
        //             status={'enter'}
        //             titleEnter={'Nhập mã PIN để mở khoá'}
        //             titleAttemptFailed={'Bạn nhập sai mã PIN'}
        //             subtitleError={'Vui lòng thử lại'}
        //             colorPassword={'white'}
        //             numbersButtonOverlayColor={'white'}
        //             storePin={this.storePin}
        //             pinStatus={this.state.pinCodeStatus}
        //             handleResultEnterPin={this.handleResultEnterPin} />
        //     </View>
        // );
        return (
            <View style={{ flex: 1, backgroundColor: OHConfig.OHColor }}>
                
            </View>
        );
    },

    renderFinger: function () {
        return (
            <View>
                <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: widthScreen - (OHConfig.marginHorizontalApp * 4), height: 40, marginLeft: OHConfig.marginHorizontalApp * 2, borderRadius: 8, backgroundColor: 'rgba(255, 255, 255, 0.2)' }} onPress={() => this.onPressFinger()}>
                    <Image style={{ width: 25, height: 25, marginRight: 10 }} source={require('../../image/payment/icon_fingerprint_white.png')} />
                    <Text style={{ color: 'white' }}>{'Mở khoá bằng vân tay'}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    onPressResetPass: function () {
        this.setState({
            showForgetPass: true
        })
    },

    renderResetPassword: function (text) {
        return (
            <View style={{ marginTop: 10 }}>
                <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: widthScreen - (OHConfig.marginHorizontalApp * 4), height: 40, marginLeft: OHConfig.marginHorizontalApp * 2, borderRadius: 8, backgroundColor: 'rgba(255, 255, 255, 0.2)' }} onPress={() => this.onPressResetPass()}>
                    <Text style={{ color: 'white', opacity: 0.8 }}>{text}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    onLeftButtonPress: function () {
        this.setState({
            showForgetPass: false
        })
    },

    onPressNextForget: function () {
        this.setState({
            modalVisible: false,
            showForgetPass: false
        });
        OHContext.startActivity("OHLockScreenRoot", {});
    },

    render() {
        var view = null;
        var forget = "Quên mã PIN";
        switch (this.state.typeLock) {
            case 'pattern':
                forget = "Quên hình vẽ";
                view = this.renderPattern();
                break;
            case 'pincode':
                forget = "Quên mã PIN";
                view = this.renderPinCode();
                break;
            default:

        }
        return (
            <Modal animationType={'fade'}
                transparent={true}
                onRequestClose={() => { }}
                style={{ backgroundColor: OHConfig.OHColor }}
                visible={this.state.modalVisible} >
                {
                    (this.state.showForgetPass) ? (<OHLockScreenModalForget onLeftButtonPress={this.onLeftButtonPress} onPressNextForget={this.onPressNextForget} />) :
                        (<View style={{ flex: 1, backgroundColor: 'white' }}>
                            {view}
                            <View style={{ position: 'absolute', left: 0, right: 0, bottom: (Platform.OS === "android") ? 20 : 30 }}>
                                {(this.state.isSensorAvailable && this.state.finger) ? this.renderFinger() : null}
                                {this.renderResetPassword(forget)}
                            </View>
                        </View>)
                }

            </Modal>
        );
    },
});

const styles = StyleSheet.create({
    container: {

    },
    containerSub: {

    },
});

module.exports = OHDoctorDetailsPopup;
AppRegistry.registerComponent('OHDoctorDetailsPopup', () => OHDoctorDetailsPopup);
