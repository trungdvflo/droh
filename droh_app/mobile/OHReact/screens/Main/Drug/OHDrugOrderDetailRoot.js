import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet
} from 'react-native';

import OHDrugOrderDetail from './OHDrugOrderDetail';

var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

export default class OHDrugOrderDetailRoot extends Component {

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
        let drugData = JSON.parse(this.props.REACT_DEFAULT);
        var initialRoute = {
            name: 'OHDrugOrderDetail',
            title: 'Chi tiết đơn hàng',
            component: OHDrugOrderDetail,
            leftButtonIcon: require('../../../image/navigation/ic_back.png'),
            onLeftButtonPress: () => {
                OHContext.finishActivity("OHDrugOrderDetailRoot", {});
            },
            passProps: {
                parameters: {
                    id: drugData.presID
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
