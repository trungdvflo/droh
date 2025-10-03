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
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";

import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { HealthTrackingAction, GlobalAction } from "../../redux/action/index";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');

var cryptojsmd5 = require('crypto-js/md5');

import { encrypt, decrypt } from 'react-native-simple-encryption';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHAuthNewPass = createReactClass({

    idUser: "",
    pass: "",

    getInitialState: function () {
        return {
            newPass: "",
            confirmNewPass: "",
            showError: false,
            descError: ""
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.AUTH_NHAP_MAT_KHAU_MOI, { note: FacebookAppEventKeys.AUTH })
        tracker.trackScreenView('Authentication - Nhập mật khẩu mới');
        //--------------------------------------------------------------------------
        this.idUser = this.props.parameters.idUser;
    },

    componentDidMount: function () {
        AsyncStorage.setItem("OH_TOKEN", '');
    },

    componentWillUnmount() {

    },

    setTokenDeviceId: function (_idUser) {
        OHReactToNative.getTokenNotification((token) => {
            OHReactToNative.getDeivceId((deviceId) => {
                var _token = (Platform.OS === 'android' ? token : (token ? token[0] : 0));
                var url = OHConfig.ohDomain + '/firebase-token/create-device-id';
                var _body = {
                    firebase_token: {
                        user: {
                            id: _idUser
                        },
                        os: Platform.OS,
                        token: _token,
                        device_id: deviceId
                    }
                };
                AsyncStorage.setItem("FIREBASE_TOKEN", _token);
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedTokenDeviceId)
            });
        });
    },

    onDataReceivedTokenDeviceId: function (responseData) {

        const { HealthTrackingAction, HealthTrackingReducer, GlobalAction, GlobalReducer } = this.props;
        if (GlobalReducer.tokenNotFound) {
            GlobalAction.setStateSaga({ tokenNotFound: false });
        }
        if (HealthTrackingReducer.logoutStatus) {
            HealthTrackingAction.setStateSaga({ logoutStatus: false });
        }

        setTimeout(() => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            this.onReplaceActivity();
        }, 200);
    },

    onChangeTextNewPass: function (text) {
        this.setState({
            newPass: text,
            showError: false,
        })
    },

    onChangeTextConfirmNewPass: function (text) {
        this.setState({
            confirmNewPass: text,
            showError: false,
        })
    },

    validateOTP: function () {
        if (this.state.newPass.length < 6) {
            this.setState({
                showError: true,
                descError: "Mật khẩu phải ít nhất 6 kí tự"
            })
            return false;
        } else if (this.state.newPass != this.state.confirmNewPass) {
            this.setState({
                showError: true,
                descError: "Mật khẩu không trùng khớp"
            })
            return false;
        } else {
            return true;
        }
    },

    onPressNewPass: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                if (this.validateOTP()) {
                    if (this.props.parameters && this.props.parameters.type != null && this.props.parameters.type == "reset_pass") {
                        this.sendMsgToBackendResetPass();
                    } else {
                        this.sendMsgToBackend();
                    }
                }
            } else {
                this.ohView.showAlertBarMessage("Vui lòng kiểm tra lại kết nối mạng!");
            }
        });
    },

    sendMsgToBackend: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        this.pass = this.state.newPass;
        var passMD5 = cryptojsmd5(this.state.newPass).toString();
        var url = OHConfig.ohDomain + '/users/patient';
        var _body = {
            "id": this.idUser,
            "phone": this.props.parameters.phone,
            "password": passMD5
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived);
    },

    sendMsgToBackendResetPass: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        this.pass = this.state.newPass;
        var passMD5 = cryptojsmd5(this.state.newPass).toString();
        var url = OHConfig.ohDomain + '/users/patient/reset-password';
        var _body = {
            "id": this.idUser,
            "phone": this.props.parameters.phone,
            "password": passMD5
        };
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceived);
    },

    onDataReceived: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg) {
            let resData = responseData.one_health_msg;

            AsyncStorage.setItem("ID", resData._id);
            AsyncStorage.setItem("AUTH", "LOGGED");
            AsyncStorage.setItem("USERNAME", this.props.parameters.phone);
            AsyncStorage.setItem("OH_TOKEN", resData.token);
            var mkencrypt = encrypt('MK', this.pass);
            AsyncStorage.setItem("MK", mkencrypt);

            OHModel.setDatabaseUserInfo(
                this.props.parameters.phone,
                (resData.first_name) ? resData.first_name : "",
                (resData.last_name) ? resData.last_name : "",
                (resData.sex) ? resData.sex : "",
                (resData.email) ? resData.email : "",
                (resData.birthday) ? resData.birthday : "",
                (resData.type) ? resData.type : "",
                (resData.address) ? resData.address : "",
                (resData.ward && resData.ward.ward_id) ? resData.ward.ward_id : "",
                (resData.district && resData.district.district_id) ? resData.district.district_id : "",
                (resData.province && resData.province.province_id) ? resData.province.province_id : "",
                (resData.avatar) ? resData.avatar.url : null);

            setTimeout(() => {
                this.setTokenDeviceId(resData._id);
            }, 200);
        } else {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            this.setState({
                showError: true,
                descError: "Đã có lỗi trong quá trình xử lý"
            });
        }
    },

    onReplaceActivity: function () {
        var phoneNumber = {
            phone: this.props.parameters.phone
        }
        OHReactToNative.replaceActivity("OHMainRoot", JSON.stringify(phoneNumber));
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style={styles.containerSub}>
                            <Image style={{ height: 150, width: 150, marginTop: 10, marginBottom: 10, resizeMode: 'stretch' }} source={require('../../image/logo/logo-full.png')} />
                            <View>
                                <Form>
                                    <Item style={{ width: (widthScreen - (OHConfig.marginHorizontalApp * 2)), marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                                        <Label style={{ color: 'white' }}>{'Mật khẩu mới'}</Label>
                                        <Input style={{ color: 'white' }} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextNewPass(t)} />
                                    </Item>
                                    <Item style={{ width: (widthScreen - (OHConfig.marginHorizontalApp * 2)), marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                                        <Label style={{ color: 'white' }}>{'Xác nhận mật khẩu mới'}</Label>
                                        <Input style={{ color: 'white' }} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextConfirmNewPass(t)} />
                                    </Item>
                                </Form>
                                {
                                    (this.state.showError) ? <Text style={{ color: OHConfig.errorColor, marginHorizontal: 20, marginTop: 5, fontSize: 11 }}>{this.state.descError}</Text> : null
                                }
                                <Button block style={{ marginHorizontal: 20, marginTop: 20, backgroundColor: 'white' }} onPress={() => this.onPressNewPass()}>
                                    <Text style={{ color: OHConfig.OHColor }}>{'TIẾP TỤC'}</Text>
                                </Button>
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

// reducer
const mapStateToProps = state => ({
    HealthTrackingReducer: state.HealthTrackingReducer,
    GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
    HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch),
    GlobalAction: bindActionCreators(GlobalAction, dispatch)
});

const OHAuthNewPassSaga = connect(
    mapStateToProps,
    mapDispatchToProps
)(OHAuthNewPass);

module.exports = OHAuthNewPassSaga;
AppRegistry.registerComponent('OHAuthNewPass', () => OHAuthNewPassSaga);
