import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHHealthTrackingUsersMain from './OHHealthTrackingUsersMain';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

export default class OHHealthTrackingUsersMainRoot extends Component {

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
        let profile = JSON.parse(this.props.REACT_DEFAULT);
        let fullname = OHModel.getFullName(profile);
        var initialRoute = {
            name: 'OHHealthTrackingUsersMain',
            title: fullname,
            component: OHHealthTrackingUsersMain,
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHHealthTrackingUsersMainRoot", {});
            },
            passProps: {
                parameters: {
                    userId: profile.profileId,
                    fullname: fullname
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
