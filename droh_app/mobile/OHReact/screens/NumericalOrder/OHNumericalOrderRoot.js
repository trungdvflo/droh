import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

export default class OHNumericalOrderRoot extends Component {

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
            name: 'OHNumericalOrderMain',
            title: 'Số thứ tự',
            component: require("./OHNumericalOrderMain"),
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHNumericalOrderRoot", {});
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
