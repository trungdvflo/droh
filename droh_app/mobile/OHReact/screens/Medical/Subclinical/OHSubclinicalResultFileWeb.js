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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var SITE_URL = "https://www.google.com";

var createReactClass = require('create-react-class');

var OHSubclinicalResultFileWeb = createReactClass({

    getInitialState: function() {
        return {
            url: SITE_URL,
            status: 'No Page Loaded',
            backButtonEnabled: false,
            forwardButtonEnabled: false,
            loading: true,
        };
    },

    componentWillMount: function () {
        if(this.props.parameters.pdf) {
            for(var i in this.props.parameters.pdf) {
                if(this.props.parameters.pdf.url_mobile) {
                    this.sendMsgToBackendSubclinicalResultFile(this.props.parameters.pdf.url_mobile);
                }
            }
        }
    },

    sendMsgToBackendSubclinicalResultFile: function(url_mobile) {
        let is_medical_record =  this.props.parameters?.is_medical_record;
        var url = OHConfig.ohDomain + '/' + url_mobile;
        if(is_medical_record){
            url = OHConfig.ohDomainMedicalRecord + url_mobile;
        }
        var _body = {};
        console.log("[React] _body: "+ JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSubclinicalResultFile);
    },

    onDataReceivedSubclinicalResultFile: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg.url) {
                this.setState({
                    file: responseData.one_health_msg.url
                });
            }
        }
    },

    goBack: function() {
        this.refs.webViewAndroidSample.goBack(); // you can use this callbacks to control webview
    },
    goForward: function() {
        this.refs.webViewAndroidSample.goForward();
    },
    reload: function() {
        this.refs.webViewAndroidSample.reload();
    },
    onNavigationStateChange: function(event) {
        console.log(event);

        this.setState({
          backButtonEnabled: event.canGoBack,
          forwardButtonEnabled: event.canGoForward,
          url: event.url,
          status: event.title,
          loading: event.loading
        });
    },

    render() {

        let source = {uri: this.state.file};


        if(Platform.OS === "android") {
            return (
                <View style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={source}
                    />
                </View>
            );
        } else {
            return (
                <View style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={source}
                    />
                </View>
            );
        }

    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    containerSub: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
        height: 150,
    },
    containerWebView: {
        flex: 1,
    },
});

module.exports = OHSubclinicalResultFileWeb;
AppRegistry.registerComponent('OHSubclinicalResultFileWeb', () => OHSubclinicalResultFileWeb);
