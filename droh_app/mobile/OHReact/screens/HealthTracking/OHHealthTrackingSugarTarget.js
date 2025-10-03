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
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingSugarTarget extends Component {

    constructor(props) {
        super(props);
    }

    componentWillMount() {
        AppEventsLogger.logEvent('TDSK-MH chi tiet duong huyet',{note:FacebookAppEventKeys.TDSK + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chi tiết đường huyết');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }


    render() {

        return (
            <View style={styles.container}>
                <ScrollView style={{ flex: 1, width: widthScreen }}>
                    <View style={{ flexDirection: 'row', borderColor: OHConfig.OHColor, borderBottomWidth: 1, borderTopWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.OHColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor, fontWeight: 'bold' }}>{'Chỉ số'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.OHColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor, fontWeight: 'bold' }}>{'mg/dL'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor, fontWeight: 'bold' }}>{'mmol/L'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ff9999', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'14.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'380'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'21.1'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ff9999', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'13.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'350'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'19.3'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ff9999', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'12.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'315'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'17.9'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ff9999', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'11.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'280'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'15.6'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ff9999', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'10.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'250'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'13.7'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ff9999', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'9.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'215'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'11.9'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ffff99', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'8.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'180'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'10.0'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ffff99', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'7.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'150'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'8.2'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ccffb3', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'6.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'115'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'6.3'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ccffb3', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'5.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'80'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'4.7'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: '#ccffb3', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'4.0'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10, borderColor: OHConfig.borderColor, borderRightWidth: 1 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'50'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 10, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'2.6'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', padding: 20 }}>
                        <View style={{ flexDirection: 'row', marginLeft: 10 }}>
                            <View style={{ width: 20, height: 20, backgroundColor: '#ccffb3', borderRadius: 5 }}></View>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor, marginLeft: 5 }}>{'An toàn'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginLeft: 10 }}>
                            <View style={{ width: 20, height: 20, backgroundColor: '#ffff99', borderRadius: 5 }}></View>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor, marginLeft: 5 }}>{'Nguy cơ'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginLeft: 10 }}>
                            <View style={{ width: 20, height: 20, backgroundColor: '#ff9999', borderRadius: 5 }}></View>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor, marginLeft: 5 }}>{'Nguy hiểm'}</Text>
                        </View>
                    </View>
                </ScrollView>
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