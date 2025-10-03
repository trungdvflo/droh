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
    Dimensions
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';

var OHConfig = require('../../controls/OHConfig');
var TimerMixin = require('react-timer-mixin');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var PasswordGesture = require('react-native-gesture-password');

var OHLockScreenPattern = createReactClass({

    mixins: [TimerMixin],

    passwordFirst: "",
    passwordConfirm: "",

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getInitialState: function () {
        return {
            message: 'Vẽ hình mở khoá của bạn.',
            status: 'normal'
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {

    },

    async onEnd(pass) {
        console.log("password" + pass);

        if (pass.length < 4) {
            this.setState({
                status: 'wrong',
                message: 'Bạn cần kết nối ít nhất 4 chấm.'
            });
            return;
        }

        if (this.passwordFirst == "") {
            this.passwordFirst = pass;
            this.refs.passwordGesture.resetActive();
            this.setState({
                status: 'normal',
                message: 'Vẽ lại hình để xác nhận'
            });
        } else {
            if (this.passwordFirst != pass) {
                this.setState({
                    status: 'wrong',
                    message: 'Hình vẽ không trùng nhau.'
                });
                setTimeout(() => {
                    this.props.navigator.pop();
                }, 500);
            } else {
                this.setState({
                    status: 'right',
                    message: 'Vẽ hình thành công.'
                });
                let result = await AsyncStorage.getItem('CONFIG_LOCKSCREEN');
                if (result != null && result != "") {
                    var configLockscreenResult = JSON.parse(result);
                    var configLockscreen = {
                        type: 'pattern',
                        password: pass,
                        finger: configLockscreenResult.finger
                    }
                    AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
                } else {
                    var configLockscreen = {
                        type: 'pattern',
                        password: pass,
                        finger: false
                    }
                    AsyncStorage.setItem("CONFIG_LOCKSCREEN", JSON.stringify(configLockscreen));
                }
                setTimeout(() => {
                    this.props.parameters.onLockScreenTurnOn();
                    this.props.navigator.pop();
                }, 500);
            }
        }
    },

    onStart: function () {
        this.setState({
            status: 'normal',
            message: 'Vẽ hình mở khoá của bạn.'
        });
    },

    render() {
        return (
            <View style={{ flex: 1 }}>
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

module.exports = OHLockScreenPattern;
AppRegistry.registerComponent('OHLockScreenPattern', () => OHLockScreenPattern);
