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

export default class OHHealthTrackingPressureTarget extends Component {

    constructor(props) {
        super(props);
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MUC_TIEU_HUYET_AP,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Mục tiêu huyết áp');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }


    render() {

        return (
            <View style={styles.container}>
                <View style={{ flexDirection: 'column', width: widthScreen }}>
                    <View style={{ flexDirection: 'row', borderColor: OHConfig.OHColor, borderBottomWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.OHColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor, fontWeight: 'bold' }} numberOfLines={1}>{'Phân loại huyết áp'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.OHColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor, fontWeight: 'bold' }} numberOfLines={1}>{'Tâm thu'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor, fontWeight: 'bold' }} numberOfLines={1}>{'Tâm trương'}</Text>
                        </View>
                    </View>

                    <View style={{ flexDirection: 'row', backgroundColor: '#ff8080', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Tăng huyết áp độ 3'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'>180'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'>110'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ffa64d', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Tăng huyết áp độ 2'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'160-179'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'100-109'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ffb366', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Tăng huyết áp độ 1'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'140-159'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'90-99'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ffff99', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Huyết áp bình thường cao'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'130-139'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'85-89'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ccffb3', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Huyết áp bình thường'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'<130'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'<85'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ccffb3', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 2, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'Huyết áp tối ưu'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'<120'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'<80'}</Text>
                        </View>
                    </View>
                </View>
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