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
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';    

var OHSpecialtyIntroduction = createReactClass({

    getInitialState: function() {
        return {

        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.GIOI_THIEU_DIEU_KHOAN_SU_DUNG)
        tracker.trackScreenView('Giới thiệu - Điều khoản sử dụng');
    },

    render() {

        var urlFull = OHConfig.ohDomainData + this.props.parameters.data.url;

        return (
            <WebView
              source={{uri: urlFull}}
              style={{}}
            />
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerSub: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
        height: 150,
    },
});

module.exports = OHSpecialtyIntroduction;
AppRegistry.registerComponent('OHSpecialtyIntroduction', () => OHSpecialtyIntroduction);
