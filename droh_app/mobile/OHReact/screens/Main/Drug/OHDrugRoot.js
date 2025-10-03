import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHDrug from './OHDrug';

var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

export default class OHDrugRoot extends Component {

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
            name: 'OHDrug',
            title: 'Đặt hàng theo đơn thuốc',
            component: OHDrug,
            leftButtonIcon: require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHDrugRoot", {});
            },
            passProps: {
                parameters: {
                    profile: JSON.parse(this.props.REACT_DEFAULT)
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
