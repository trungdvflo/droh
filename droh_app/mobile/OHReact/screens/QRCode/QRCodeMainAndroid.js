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
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');

import QRCodeFinder from './QRCodeFinder';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

import Barcode from 'react-native-smart-barcode';

import BarcodeScanner, { TorchMode, Exception, FocusMode, CameraFillMode, BarcodeType, pauseScanner, resumeScanner } from 'react-native-barcode-scanner-google';

var QRCodeMain = createReactClass({

    mixins: [TimerMixin],
    lastTime: 0,

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    flash: false,

    getInitialState: function () {
        return {
            torchMode: TorchMode.OFF,
            cameraType: 'back',
            decs: "Vui lòng đặt QR Code thanh toán trước ống kính để thanh toán",
            ref: ""
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {
        var REACT_DEFAULT = this.props.parameters;
        var data = JSON.parse(REACT_DEFAULT);
        this.setState({
            decs: data.decs,
            ref: data.ref
        });
    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {

    },

    resultScaner: function (type, code) {

        var params = {
            type: type,
            code: code,
            ref: this.state.ref
        };
        OHReactToNative.broadcastData("revcDataQRCode", JSON.stringify(params));
        OHContext.finishActivity("QRCodeRoot", params);

        // if (this.ohView) {
        //            this.ohView.showAlert(
        //   type,
        //   code,
        //   ["ĐỒNG Ý"],
        //   (selectedIndex)=>{
        //       if (selectedIndex == 0) {
        //           // this._startScan()
        //       }
        //       else {
        //           // this._startScan()
        //       }
        //   }
        // );}
    },

    _startScan: function (e) {
        this._barCode.startScan()
    },

    _stopScan: function (e) {
        this._barCode.stopScan()
    },

    onPressTurnOnFlash: function () {
        this.setState({
            torchMode: ((this.state.torchMode == TorchMode.OFF) ? TorchMode.ON : TorchMode.OFF)
        })
    },

    barcodeReceived: function (data, type) {
        console.log('data: ' + JSON.stringify(data));
        console.log('Type: ' + type);

        // check double
        let d = new Date();
        if (d.getTime() - this.lastTime < 2000) {
            return;
        }
        this.lastTime = d.getTime();
        // end check double
        
        this.resultScaner(data.type, data.data);
    },

    renderBotton: function () {
        return (
            <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: 175, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 150, height: 40, borderWidth: 1, borderRadius: 20, borderColor: "white" }} onPress={() => this.onPressTurnOnFlash()}>
                    <Image style={{ width: 20, height: 20, marginRight: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/qrcode/icon_flash.png')} />
                    <Text style={{ fontSize: 14, color: "white", textAlign: "center", flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>{"Bật/Tắt flash"}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    renderText: function () {
        return (
            <View style={{ position: 'absolute', bottom: 0, left: 0, width: widthScreen, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 14, marginHorizontal: 20, paddingBottom: 20, color: "white", textAlign: "center", flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>{this.state.decs}</Text>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ flex: 1, backgroundColor: 'black' }}>
                <BarcodeScanner
                    style={{ flex: 1 }}
                    torchMode={this.state.torchMode}
                    focusMode={FocusMode.AUTO}
                    onBarcodeRead={this.barcodeReceived} />
                <QRCodeFinder />
                {this.renderBotton()}
                {this.renderText()}
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "black",
    }
});

module.exports = QRCodeMain;
AppRegistry.registerComponent('QRCodeMain', () => QRCodeMain);
