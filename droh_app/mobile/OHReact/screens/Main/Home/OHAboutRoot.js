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

import OHAbout from './OHAbout';

var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

var createReactClass = require('create-react-class');

var OHAboutRoot = createReactClass({

    render: function () {
        var initialRoute = {
            name: 'OHAbout',
            title: 'Giới thiệu DR.OH',
            component: OHAbout,
            leftButtonIcon: require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHAboutRoot", {});
            },
            passProps: {
                parameters: this.props.REACT_DEFAULT
            }
        };

        return (
            <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor} />
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1
    }
});

module.exports = OHAboutRoot;
AppRegistry.registerComponent('OHAboutRoot', () => OHAboutRoot);
