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

var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHContext = require('../../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHSpecialtyIntroductionRoot = createReactClass({

    render: function () {
        let propsData = JSON.parse(this.props.REACT_DEFAULT);
        let url = '';
        if(propsData && propsData.url){
            url = propsData.url;
        }
        var initialRoute = {
            name: 'OHSpecialtyIntroduction',
            title: 'Điều khoản sử dụng',
            component: require("./OHSpecialtyIntroduction"),
            leftButtonIcon: require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHSpecialtyIntroductionRoot", {})
            },
            passProps: {
                parameters: {
                    data: {
                        url: url
                    }
                }
            }
        };

        return (
            <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor} />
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

module.exports = OHSpecialtyIntroductionRoot;
AppRegistry.registerComponent('OHSpecialtyIntroductionRoot', () => OHSpecialtyIntroductionRoot);
