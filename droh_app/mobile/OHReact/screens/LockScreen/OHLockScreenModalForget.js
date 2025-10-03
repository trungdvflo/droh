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
    Dimensions
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

import { encrypt, decrypt } from 'react-native-simple-encryption';

var OHLockScreenModalForget = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            pass: "",
            error: ""
        };
    },

    componentDidMount: function () {
        setTimeout(() => {
            if (this.textInput && this.textInput._root) this.textInput._root.focus();
        }, (Platform.OS === "android") ? 800 : 0);
    },

    componentWillReceiveProps: function (newProps) {

    },

    componentWillUnmount: function () {

    },

    onChangeTextPass: function (text) {
        this.setState({
            error: "",
            pass: text
        })
    },

    onLeftButtonPress: function () {
        this.props.onLeftButtonPress();
    },

    async onPressNext() {
        let result = await AsyncStorage.getItem('MK');
        if (result) {
            var passDecrypt = decrypt('MK', result);
            if (passDecrypt == this.state.pass) {
                this.props.onPressNextForget();
            } else {
                this.setState({
                    error: "Sai mật khẩu"
                })
            }
        }
    },

    renderBody: function () {
        return (
            <View style={{ flex: 1, backgroundColor: "white" }}>
                <View style={{ height: 56, marginTop: (Platform.OS === 'android' ? 0 : 20), flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', backgroundColor: "white", width: widthScreen }}>
                    <TouchableOpacity onPress={() => this.onLeftButtonPress()} style={{}}>
                        <Image style={{ width: 20, height: 20, marginLeft: 20, resizeMode: 'contain' }} source={require('../../image/navigation/ic_back_gray.png')} />
                    </TouchableOpacity>
                </View>
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: "#FFFFFF",
                    width: widthScreen
                }}>
                    <Text>{'Mật khẩu của bạn là gì?'}</Text>
                </View>
                <View style={{
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    backgroundColor: "#FFFFFF",
                    width: widthScreen
                }}>
                    <Item style={{ width: widthScreen - 40, marginTop: 20, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                        <Label style={{ color: OHConfig.secondTextColor }}>{'Mật khẩu'}</Label>
                        <Input getRef={(input) => { this.textInput = input; }} style={{ color: OHConfig.textColor }} value={this.state.pass} maxLength={50} secureTextEntry={true} onChangeText={(t) => this.onChangeTextPass(t)} />
                    </Item>
                </View>
                <View style={{ flexDirection: 'row', marginLeft: OHConfig.marginHorizontalApp, justifyContent: 'flex-start', alignItems: 'center', backgroundColor: "#FFFFFF", width: widthScreen }}>
                    {
                        (this.state.error != "" && this.state.pass != "") ? <Text style={{ color: 'red', fontSize: 12, marginTop: 3 }}>{this.state.error}</Text> : null
                    }
                </View>
                <Button disabled={(this.state.pass == "")} block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: (this.state.pass == "") ? OHConfig.backgroundColor : OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                    <Text style={{ color: 'white' }}>{'TIẾP TỤC'}</Text>
                </Button>
            </View>
        )
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ flex: 1, backgroundColor: 'white' }}>
                {this.renderBody()}
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    container: {

    },
    containerSub: {

    },
});

module.exports = OHLockScreenModalForget;
AppRegistry.registerComponent('OHLockScreenModalForget', () => OHLockScreenModalForget);
