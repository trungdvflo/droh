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
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { dataAction, StoriesAction } from '../../../redux/action/index';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHContext = require('../../../controls/OHContext')
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var OHStoriesPopup = require('./OHStoriesPopup');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHStoriesMain = createReactClass({

    getInitialState: function () {
        return {
            showPopup: false
        };
    },

    componentWillMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentDidMount: function () {

    },

    onPressTest: function () {
        this.setState({
            showPopup: true
        });
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                <TouchableOpacity style={{width: 100, height: 100, backgroundColor: "red"}} onPress={() => this.onPressTest()}>

                </TouchableOpacity>
                <OHStoriesPopup showPopup={this.state.showPopup}/>
            </OHView>
        )
    },

});

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'transparent',
        flex: 1,
    }
});

module.exports = OHStoriesMain;
AppRegistry.registerComponent('OHStoriesMain', () => OHStoriesMain);
