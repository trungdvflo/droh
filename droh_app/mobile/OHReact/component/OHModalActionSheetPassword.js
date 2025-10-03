'use strict';

var React = require('react');
var StyleSheet = require('StyleSheet');
import PropTypes from 'prop-types';
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');
import AsyncStorage from '@react-native-community/async-storage';

var {
    TouchableOpacity,
    ViewPropTypes,
    Image,
    Platform
} = ReactNative;

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var window = Dimensions.get('window');
var widthScreen = Dimensions.get('window').width;
var dismissKeyboard = require('dismissKeyboard');
var OHModal = require("./OHModal");
var Line = require('./LineComponent');
var TimerMixin = require('react-timer-mixin');
var OHConfig = require("../controls/OHConfig");
var OHReactToNative = require("../native/OHReactToNative");

var createReactClass = require('create-react-class');

import { encrypt, decrypt } from 'react-native-simple-encryption';

import FingerprintScanner from 'react-native-fingerprint-scanner';

var OHModalActionSheetPassword = createReactClass({
    mixins: [TimerMixin],
    propTypes: {
        ...ViewPropTypes,
        buttonTitles: PropTypes.array,
        buttonColor: PropTypes.string,
        didSelectButtonIndex: PropTypes.func,
        cancelButtonTitle: PropTypes.string,
        cancelButtonColor: PropTypes.string,
    },

    getDefaultProps: function () {
        return {
            titles: "",
            body: "",
        }
    },

    getInitialState: function () {
        return {
            titles: this.props.titles,
            body: this.props.body,
            pass: "",
            finger: "Xác thực bằng Touch ID",
            isSensorAvailable: true,
        };
    },

    componentWillReceiveProps: function (nextProps) {

    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {
        FingerprintScanner.release();
    },

    handleAuthenticationAttempted: function (error) {
        // this.setState({ errorMessage: error.message });
        // this.description.shake();
    },

    presentActionSheet: function (titles, body) {
        this.setState({
            titles: titles,
            body: body
        });
        this.show();
    },

    onPressClose: function () {
        this.dismiss();
    },

    onPressFinger: function () {
        this.showFinger();
    },

    onPressConfirm: function () {
        setTimeout(() => {
            this.dismiss();
        }, 5000);
    },

    showFinger: function () {
        if (Platform.OS === "android") {
            OHReactToNative
                .authenticateFingerprint()
                .then(async () => {
                    let result = await AsyncStorage.getItem('MK');
                    if (result) {
                        var passDecrypt = decrypt('MK', result);
                        this.setState({
                            pass: passDecrypt,
                        }, () => {
                            this.onPressConfirm();
                        });
                    }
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
            if (this.textInput && this.textInput._root) this.textInput._root.blur();
            FingerprintScanner
                .authenticate({ description: 'Sử dụng Touch ID để mở khoá DR.OH' })
                .then(async () => {
                    let result = await AsyncStorage.getItem('MK');
                    if (result) {
                        var passDecrypt = decrypt('MK', result);
                        this.setState({
                            pass: passDecrypt,
                        }, () => {
                            this.onPressConfirm();
                        });
                    }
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
    },

    show: function () {
        this.refs.actionSheetModal._setModalVisible(true);
        setTimeout(() => {
            this.showFinger();
            if (this.state.isSensorAvailable == false && this.textInput && this.textInput._root) this.textInput._root.focus();
        }, (Platform.OS === "android") ? 800 : 0);
    },

    dismiss: function () {
        this.setState({
            pass: "",
            isSensorAvailable: true,
        }, () => {
            this.refs.actionSheetModal._setModalVisible(false);
            FingerprintScanner.release();
        })
    },

    setModalVisible(showActionSheet) {
        this.refs.actionSheetModal._setModalVisible(showActionSheet);
    },

    didSelectButtonIndex: function (index) {
        this.refs.actionSheetModal._setModalVisibleCallBack(false, () => {
            if (this.props.didSelectButtonIndex) {
                this.props.didSelectButtonIndex(index);
            }
        });
    },

    onChangeTextPass: function (text) {
        this.setState({
            pass: text,
        })
    },

    renderActionSheet: function () {
        let actionSheet = (
            <View style={{
                height: 450,
                width: widthScreen,
                flexDirection: 'column',
                backgroundColor: "#FFFFFF",
                alignItems: 'center',
                borderTopWidth: 1,
                borderColor: OHConfig.borderColor
            }}>
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: "#FFFFFF",
                    height: 44,
                    width: widthScreen,
                    borderBottomWidth: 1,
                    borderColor: OHConfig.borderColor
                }}>
                    <TouchableOpacity style={{ width: 80 }} onPress={() => this.onPressClose()}>
                        <Image style={{ width: 20, height: 20, marginLeft: 10 }} source={require('../image/system/ic_close_alertbar.png')} />
                    </TouchableOpacity>
                    <Text>{this.state.titles}</Text>
                    <TouchableOpacity style={{ width: 80 }} onPress={() => this.onPressConfirm()}>
                        <Text style={{ marginRight: 10, color: "green" }}>{"Xác nhận"}</Text>
                    </TouchableOpacity>
                </View>
                <View style={{
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    backgroundColor: "#FFFFFF",
                    width: widthScreen
                }}>
                    {
                        (this.state.body && this.state.body != "") ? <Text>{this.state.body}</Text> : null
                    }
                    <Item style={{ width: widthScreen - 40, marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                        <Label style={{ color: OHConfig.secondTextColor }}>{'Mật khẩu'}</Label>
                        <Input getRef={(input) => { this.textInput = input; }} style={{ color: OHConfig.textColor }} value={this.state.pass} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextPass(t)} />
                    </Item>
                </View>
                {
                    (this.state.isSensorAvailable) ?
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: 50,
                            marginTop: 20,
                            width: widthScreen
                        }}>
                            <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }} onPress={() => this.onPressFinger()}>
                                <Image style={{ width: 40, height: 40, marginRight: 10 }} source={require('../image/payment/icon_fingerprint.png')} />
                                <Text style={{ color: OHConfig.secondTextColor }}>{this.state.finger}</Text>
                            </TouchableOpacity>
                        </View> : null
                }
            </View>
        )
        return actionSheet;
    },

    render: function () {
        return (
            <OHModal ref="actionSheetModal" onRequestClose={this.onRequestClose} isTouchOutSideToClose={true} positionContent={"bottom"}>
                {this.renderActionSheet()}
            </OHModal>
        );
    },

    onRequestClose() {

    }

});

var styles = StyleSheet.create({
    container: {
    },
});

module.exports = OHModalActionSheetPassword;
