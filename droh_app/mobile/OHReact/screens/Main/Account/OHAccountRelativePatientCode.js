/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    Keyboard,
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';

var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHAccountRelativePatientCode = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.data = [];
        this.hospital = {};
        return {

        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.HSNT_KTMBN_DA_TON_TAI,{note:FacebookAppEventKeys.HSNT + ', ' + FacebookAppEventKeys.KTMBN}) 
        tracker.trackScreenView('Hồ sơ người thân - Kiểm tra mã bệnh nhân đã tồn tại');
        //--------------------------------------------------------------------------------------------
        this.data = this.props.data ? this.props.data : [];
        this.hospital = this.props.hospital ? this.props.hospital : {};
    },

    componentDidMount: function () {

    },

    onPressNext: function (item) {
        this.props.next(item.patient_code);
    },

    renderItem: function (item) {
        let sex = item.sex ? item.sex : 'male';
        let phone = item.phone ? OHModel.hidePhone(item.phone) : '';
        let address = item.full_address ? item.full_address : '';
        let strBD = item.birthday ? item.birthday : '';
        let newBD = '';
        if (strBD && strBD.length == 10) {
            let arrTemp = strBD.split('-');
            if (arrTemp.length == 3) {
                if (arrTemp[2] == '00') {
                    newBD = '01';
                } else {
                    newBD = arrTemp[2];
                }
                if (arrTemp[1] == '00') {
                    newBD += '/01';
                } else {
                    newBD += '/' + arrTemp[1];
                }
                newBD += '/' + arrTemp[0];
            }
        }

        return (
            <View style={{ width: widthScreen, backgroundColor: 'white' }}>
                <TouchableOpacity onPress={() => { this.onPressNext(item) }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <View style={{ flexDirection: 'row' }}>
                                <Icon name="md-barcode" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }} >{item.patient_code ? item.patient_code : ''}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Icon name="md-person" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={1}>{item.name ? item.name : ''}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Icon name={sex == 'male' ? "md-male" : "md-female"} style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex == 'male' ? 'Nam' : 'Nữ'}</Text>
                            </View>
                            {
                                newBD != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-calendar" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{newBD}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                phone != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-call" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                address != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-pin" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{address}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                        <View style={{ marginLeft: 10 }}>
                            <TouchableOpacity onPress={() => this.onPressNext(item)} >
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: OHConfig.OHColor, paddingHorizontal: 10, paddingVertical: 5 }}>
                                    <Text style={{ fontSize: 14, color: 'white', marginRight: 5 }}>{'CHỌN'}</Text>
                                    <Image style={{ width: 12, height: 12, tintColor: 'white' }} source={require('../../../image/homepage/ic_next.png')} />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderListView: function () {
        var dataSource = this.ds.cloneWithRows(this.data);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={this.renderItem}
                enableEmptySections={true}
                removeClippedSubviews={false}
            />
        );
    },

    render() {
        let title = 'Vui lòng chọn hồ sơ của bạn ở Bệnh viện đa khoa Hồng Đức (nếu có).';
        if(this.hospital && this.hospital.key){
            if(this.hospital.key == 'hong_duc'){
                title = 'Vui lòng chọn hồ sơ của bạn ở Bệnh viện đa khoa ' + this.hospital.name + ' (nếu có).';
            } else if (this.hospital.key == 'drkhoa'){
                title = 'Vui lòng chọn hồ sơ của bạn ở phòng khám ' + this.hospital.name + ' (nếu có).';
            }
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ flexDirection: 'column', padding: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}>
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>
                        {title}
                    </Text>
                </View>
                {this.renderListView()}
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: widthScreen,
        flexDirection: 'column',
        backgroundColor: 'white'
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
});

module.exports = OHAccountRelativePatientCode;
AppRegistry.registerComponent('OHAccountRelativePatientCode', () => OHAccountRelativePatientCode);
