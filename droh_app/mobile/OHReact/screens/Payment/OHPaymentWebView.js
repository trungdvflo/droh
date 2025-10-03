/**
 * Created by DQV on 04/04/17.
 */
import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    TextInput,
    Image,
    Dimensions,
    ScrollView,
    WebView
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHPaymentWebView = createReactClass({

    lastTime: 0,
    url: '',

    getInitialState: function () {
        return {

        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.NTK_PAYMENT_WEBVIEW, { note: FacebookAppEventKeys.NTK })
        tracker.trackScreenView('Nạp tài khoản - Payment webview');
        //------------------------------------------------------------------------
        this.url = (this.props.parameters && this.props.parameters.url) ? this.props.parameters.url : '';

        this.overwriteNavBar();
    },

    componentDidMount: function () {
        if (this.ohView) {
            this.ohView.showProgressTopBar();
        }
        setTimeout(() => {
            if (this.ohView) {
                this.ohView.hideProgressTopBar();
            }
        }, 5000);
    },

    componentWillUnmount: function () {
        OHReactToNative.broadcastData("reloadOnePayCard", "{}");
    },

    overwriteNavBar() {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.onLeftButtonPress = this.onPressButtonLeft;
            navigator.replaceAtIndex(route, 1);
        }
    },

    onPressButtonLeft: function () {
        // check back
        let now = new Date();
        if (this.lastTime == 0 || ((now.getTime() - this.lastTime) < (10 * 1000))) {   // 10 seconds
            this.lastTime = now.getTime();
            this.ohView.showAlertBarMessage("Hệ thống đang xử lý. Vui lòng đợi khoảng 10 giây.");
            return;
        }
        OHContext.finishActivity("OHPaymentWebViewRoot", {});
    },

    onLoadEnd: function () {
        if (this.ohView) {
            this.ohView.hideProgressTopBar();
        }
    },

    render() {
        if (Platform.OS === "android") {
            return (
                <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={{ uri: this.url }}
                        onLoadEnd={() => this.onLoadEnd()}
                    />
                </OHView>
            );
        } else {
            return (
                <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={{ uri: this.url }}
                    />
                </OHView>
            );
        }
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white'
    }
});

module.exports = OHPaymentWebView;
AppRegistry.registerComponent('OHPaymentWebView', () => OHPaymentWebView);
