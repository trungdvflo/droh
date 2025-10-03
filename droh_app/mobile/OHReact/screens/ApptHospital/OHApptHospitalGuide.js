import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    Platform,
    WebView
} from 'react-native';

import { Button, Spinner, Input, Item, Label } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHReactToNative = require('../../native/OHReactToNative');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHApptHospitalGuide extends Component {

    constructor(props) {
        super(props);

        this.state = {

        }
    }

    componentWillMount() {
        tracker.trackScreenView('Đặt lịch khám tại bệnh viện - Hướng dẫn đến bệnh viện khám');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLKBV_HD_DEN_BENH_VIEN_KHAM,{note:FacebookAppEventKeys.DLKBV + ', ' + FacebookAppEventKeys.HD})
        //-----------------------------------------------------------------------

    }

    componentDidMount() {
        if (this.ohView) {
            this.ohView.showProgressTopBar();
        }
        setTimeout(
            () => {
                if (this.ohView) {
                    this.ohView.hideProgressTopBar();
                }
            },
            5000
        );
    }

    componentWillUnmount() {

    }

    onLoadEnd = () => {
        if( this.ohView) {
            this.ohView.hideProgressTopBar();
        }
    }

    render() {
        var url = this.props.parameters.url;
        if (Platform.OS === "android") {
            return (
                <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={{ uri: url }}
                        onLoadEnd={() => this.onLoadEnd()}
                    />
                </OHView>
            );
        } else {
            return (
                <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                    <WebView
                        scalesPageToFit={true}
                        source={{ uri: url }}
                    />
                </OHView>
            );
        }
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white'
    }
});
