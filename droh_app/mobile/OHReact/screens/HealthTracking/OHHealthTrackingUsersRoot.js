import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHHealthTrackingUsers from './OHHealthTrackingUsers';

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

export default class OHHealthTrackingUsersRoot extends Component {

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
            name: 'OHHealthTrackingUsers',
            title: 'Danh sách người dùng',
            component: OHHealthTrackingUsers,
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHHealthTrackingUsersRoot", {});
            },
            passProps: {
                parameters: {
                    data: JSON.parse(this.props.REACT_DEFAULT)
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
