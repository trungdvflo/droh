/**
 * Created by khoatran on 3/30/17.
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

var createReactClass = require('create-react-class');

var OHSpecialtyIntroduction = createReactClass({

    getInitialState: function() {
        return {

        };
    },

    componentWillMount: function () {

    },

    render() {
        return (
            <WebView
              source={{uri: this.props.parameters.data.url}}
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
