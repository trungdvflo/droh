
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
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var OHNavigation = require('../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import PropTypes from 'prop-types';

var borderColor = "#D2CECE";

var createReactClass = require('create-react-class');

var OHButtonConfirm = createReactClass({

    propTypes: {
        style: PropTypes.object,
        disableConfirm: PropTypes.bool,
        onPress: PropTypes.func,
        onEnable: PropTypes.func,
        text: PropTypes.string,
        textColor: PropTypes.string,
    },

    getDefaultProps: function () {
        return {
            style: {},
            disableConfirm: false,
            onPress: () => { },
        }
    },

    getInitialState: function () {
        return {

        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        // if(this.props.length !== newProps.length){
        //     this.setState({
        //         length: newProps.length
        //     })
        // }
    },

    onPress: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                this.props.onPress();
            } else {
                OHReactToNative.broadcastData("noneNetwork", "");
            }
        });
    },

    render() {
        return (
            <Button block disabled={this.props.disableConfirm} style={this.props.style} onPress={this.onPress}>
                <Text style={{ color: this.props.textColor }}>{this.props.text}</Text>
            </Button>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerSub: {
        flex: 1,
        width: widthScreen,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHButtonConfirm;
AppRegistry.registerComponent('OHButtonConfirm', () => OHButtonConfirm);
