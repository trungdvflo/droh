import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    ListView,
    Modal,
    ImageBackground
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';
import OHHealthTrackingChart from './OHHealthTrackingChart';
import OHLandscapeView from './OHLandscapeView';

import OHLoading from '../../component/OHLoading';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingStepsTarget extends Component {

    constructor(props) {
        super(props);
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MUC_TIEU_BUOC_CHAN_MOI_NGAY,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MT})
        tracker.trackScreenView('Theo dõi sức khoẻ - Mục tiêu bước chân mỗi ngày');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }


    render() {

        return (
            <View style={styles.container}>
                <ImageBackground style={{ flex: 1 }} source={require('../../image/healthtracking/10000.jpg')}>
                    <View style={{ flex:1, flexDirection: 'column', padding: 20, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
                        <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>{'10.000 BƯỚC'}</Text>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'Vận động viên leo núi chuyên nghiệp'}</Text>
                    </View>
                </ImageBackground>
                <ImageBackground style={{ flex: 1 }} source={require('../../image/healthtracking/7500.jpg')}>
                    <View style={{ flex:1, flexDirection: 'column', padding: 20, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
                        <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>{'7.500 BƯỚC'}</Text>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'Hướng dẫn viên leo núi'}</Text>
                    </View>
                </ImageBackground>
                <ImageBackground style={{ flex: 1 }} source={require('../../image/healthtracking/5000.jpg')}>
                    <View style={{ flex:1, flexDirection: 'column', padding: 20, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
                        <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>{'5.000 BƯỚC'}</Text>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'Đi bộ đường dài'}</Text>
                    </View>
                </ImageBackground>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
});