import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHApptHomeHistoryDetail from './OHApptHomeHistoryDetail';

var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');

export default class OHApptHomeHistoryDetailRoot extends Component {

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
            name: 'OHApptHomeHistoryDetail',
            title: 'Chi tiết lịch hẹn',
            component: OHApptHomeHistoryDetail,
            leftButtonIcon: require('../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHApptHomeHistoryDetailRoot", {});
            },
            passProps: {
                parameters: {
                    item: JSON.parse(this.props.REACT_DEFAULT)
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
