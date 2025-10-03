/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHFoundationRoot = createReactClass({

    render: function () {
        var initialRoute = {
            name: 'OHFoundationMain',
            title: 'Quyên góp',
            component: require("./OHFoundationMain"),
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHFoundationRoot", {});
            },
            passProps: {
                
            }
        };

        return (
            <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor} />
        );
    }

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

module.exports = OHFoundationRoot;
AppRegistry.registerComponent('OHFoundationRoot', () => OHFoundationRoot);
