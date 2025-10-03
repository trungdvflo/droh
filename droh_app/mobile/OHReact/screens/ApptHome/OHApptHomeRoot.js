import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHApptHome from './OHApptHome';

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

export default class OHApptHomeRoot extends Component {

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
            name: 'OHApptHome',
            title: 'Xét nghiệm tại nhà',
            component: OHApptHome,
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHApptHomeRoot", {});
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
