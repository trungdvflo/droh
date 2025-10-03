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

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNavigation = require('../../controls/OHNavigation');

import OHMedicalRecordChooseHospital from './OHMedicalRecordChooseHospital';

var createReactClass = require('create-react-class');

var OHMedicalRecordRoot = createReactClass({

    render: function () {
        var initialRoute = {
            name: 'OHMedicalRecordChooseHospital',
            title: 'Bệnh án của tôi',
            component: OHMedicalRecordChooseHospital,
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHMedicalRecordRoot", {});
            },
            passProps: {
                parameters: this.props.REACT_DEFAULT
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

module.exports = OHMedicalRecordRoot;
AppRegistry.registerComponent('OHMedicalRecordRoot', () => OHMedicalRecordRoot);
