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
    ScrollView,
    Alert
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNavigation = require('../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHLixiRoot = createReactClass({

    render: function () {
        var initialRoute = {
            name: 'OHLixiMain',
            title: 'Lì xì',
            component: require("./OHLixiMain"),
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHLixiRoot", {});
            },
            passProps: {
                parameters: this.props.REACT_DEFAULT
            }
        };

        return (
            <View style={{flex:1}}>
                <OHNavigation initialRoute={initialRoute} navigationBarColor={"#DE4C4A"} />
            </View>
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
        backgroundColor: "white",
    },
});

module.exports = OHLixiRoot;
AppRegistry.registerComponent('OHLixiRoot', () => OHLixiRoot);
