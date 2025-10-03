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

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNavigation = require('../../../controls/OHNavigation');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');

var createReactClass = require('create-react-class');

var OHHomeRoot = createReactClass({

    render: function () {
        var initialRoute = {
            name: 'OHHomeMain',
            title: 'DR.OH',
            component: require("./OHHomeMain"),
            leftButtonIcon: require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () =>
                OHContext.finishActivity("OHHomeRoot", {}),
            passProps: {
                parameters: {
                    onClickNotification: this.props.onClickNotification
                }
            }
        };
        if (this.props.REACT_DEFAULT) {
            let prop = this.props.REACT_DEFAULT;
            try {
                prop = JSON.parse(this.props.REACT_DEFAULT);
            } catch (ex) {
                console.log(ex);
            }
            if (prop.id != undefined) {
                var initialRoute = {
                    title: 'DR.OH',
                    name: 'OHDoctorDetail',
                    component: require('./OHDoctorDetail'),
                    passProps: {
                        parameters: prop
                    },
                    onLeftButtonPress: () =>
                        OHContext.finishActivity("OHHomeRoot", {}),
                };
            }
        }
        return (
            <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor}/>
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
        marginTop: 20,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: "white",
    },
});

module.exports = OHHomeRoot;
AppRegistry.registerComponent('OHHomeRoot', () => OHHomeRoot);
