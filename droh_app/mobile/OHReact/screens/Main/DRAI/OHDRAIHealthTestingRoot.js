import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHDRAIHealthTesting from './OHDRAIHealthTesting';

var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

export default class OHDRAIHealthTestingRoot extends Component {

    constructor(props) {
        super(props);
    }

    componentWillMount() {

    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    render() {
        var initialRoute = {
            name: 'OHDRAIHealthTesting',
            title: 'Dr.Hera',
            component: OHDRAIHealthTesting,
            leftButtonIcon: require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHDRAIHealthTestingRoot", {});
            },
            passProps: {
                parameters: {
                    
                } 
            }
        };

        return (
            <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.OHColor} />
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    }
});
