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

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHContext = require('../../../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHView = require('../../../../component/OHView');

var createReactClass = require('create-react-class');

var TimerMixin = require('react-timer-mixin');

var OHSocialNetworkWebviewMain = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function() {
        return {
            url: "",
            status: 'No Page Loaded',
            backButtonEnabled: false,
            forwardButtonEnabled: false,
            loading: true,
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function() {
        // if( this.ohView) {
        //     this.ohView.showProgressBar();
        // }
        if( this.ohView) {
            this.ohView.showProgressTopBar();
        }
        this.setTimeout(
            () => {
                if( this.ohView) {
                    this.ohView.hideProgressTopBar();
                }
            },
            5000
        );
    },

    onLoadEnd: function () {
        if( this.ohView) {
            this.ohView.hideProgressTopBar();
        }
    },

    componentWillUnmount: function() {
        OHContext.removeActivity("OHSocialNetworkWebviewRoot")
    },

    render() {

        var dataReact = JSON.parse(this.props.parameters);

        var url = dataReact.url;

        if(Platform.OS === "android") {
            return (
                <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={{uri: url}}
                        onLoadEnd={() => this.onLoadEnd()}
                    />
                </OHView>
            );
        } else {
            return (
                <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={{uri: url}}
                    />
                </OHView>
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

module.exports = OHSocialNetworkWebviewMain;
AppRegistry.registerComponent('OHSocialNetworkWebviewMain', () => OHSocialNetworkWebviewMain);
