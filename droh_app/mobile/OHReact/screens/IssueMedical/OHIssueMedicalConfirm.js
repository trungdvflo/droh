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
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSteps = require('../../component/OHSteps');
var OHView = require('../../component/OHView');
var TexboxKeyValue = require('../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../component/Item/TextBoxKeyValueItem');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHIssueMedicalConfirm = createReactClass({

    getInitialState: function () {
        return {
            textAllergy: "",
            listAllergy: []
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_XAC_NHAN_THONG_TIN,{note:FacebookAppEventKeys.VDC})
        tracker.trackScreenView('Video call, Chat - Xác nhận thông tin');
    },

    componentDidMount: function () {
        this.getSymptoms();
    },

    sendMsgToBackendSymptoms: function () {
        var url = OHConfig.ohDomain + '/symptoms';
        var _body = {};
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSymptoms);
    },

    onDataReceivedSymptoms: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        var symptoms = this.props.parameters.symptoms;
        var listSymptoms = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in symptoms) {
                    for (var j in responseData.one_health_msg) {
                        if (symptoms[i].value == responseData.one_health_msg[j]._id) {
                            listSymptoms.push({
                                title: responseData.one_health_msg[j].name,
                                value: ""
                            })
                        }
                    }
                }
            }
        }
        this.setState({
            listSymptomsState: listSymptoms,
        })
    },

    async sendMsgToBackendConfirm() {

        var reasonConfirm = this.props.parameters.reason;
        var timeConfirm = this.props.parameters.time;
        var symptoms = this.props.parameters.symptoms;
        var symptomsConfirm = [];
        for (var i in symptoms) {
            symptomsConfirm.push(symptoms[i].value);
        }
        var medications = this.props.parameters.medications;
        var medicationsConfirm = [];
        for (var i in medications) {
            medicationsConfirm.push({
                drug: medications[i].text,
                value: medications[i].value,
            });
        }
        var allergy = this.props.parameters.allergy;
        var allergyConfirm = [];
        for (var i in allergy) {
            allergyConfirm.push(allergy[i].text);
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/medical-records';
            var _body = {
                "user": {
                    "id": result
                },
                "medical_record": {
                    "description": reasonConfirm,
                    "symptom": symptomsConfirm,
                    "date_of_appear": timeConfirm,
                    "allergies": allergyConfirm,
                    "medications": medicationsConfirm,
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedConfirm)
        }
    },

    onDataReceivedConfirm: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.props.navigator.push({
                title: "Liên hệ bác sĩ",
                name: 'OHHomeListDortor',
                component: require('../Main/Home/OHHomeListDortor'),
                passProps: {
                    parameters: {
                        special: this.props.parameters.special
                    }
                }
            });
        } else {
            this.ohView.showAlertBarMessage("Đã có lỗi xảy ra");
        }
    },

    onPressConfirm: function () {
        this.sendMsgToBackendConfirm();
    },

    getTime: function (time) {
        var timeText = ""
        for (var i in OHConfig.listTimePeriod) {
            if (OHConfig.listTimePeriod[i].value == time) {
                timeText = OHConfig.listTimePeriod[i].text;
            }
        }
        return timeText;
    },

    getSymptoms: function () {
        this.sendMsgToBackendSymptoms();
    },

    getMedicationsValue: function (value) {
        var timeText = ""
        for (var i in OHConfig.medicationsList) {
            if (OHConfig.medicationsList[i].value == value) {
                timeText = OHConfig.medicationsList[i].text;
            }
        }
        return timeText;
    },

    getMedications: function (medications) {
        var medicationsList = [];
        for (var i in medications) {
            medicationsList.push({
                title: medications[i].text,
                value: this.getMedicationsValue(medications[i].value)
            })
        }
        return medicationsList;
    },

    getAllergy: function (allergy) {
        var allergyList = [];
        for (var i in allergy) {
            allergyList.push({
                title: allergy[i].text,
                value: ""
            })
        }
        return allergyList;
    },

    render() {
        var reason = this.props.parameters.reason;
        var time = this.props.parameters.time;
        var timeFormat = this.getTime(time);
        var medications = this.props.parameters.medications;
        var allergy = this.props.parameters.allergy;
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{ marginVertical: 10 }}>
                    <OHSteps length={5} value={5} />
                </View>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>Lý do gặp bác sĩ</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        {
                            (reason && (reason != null)) ? (
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{reason}</Text>
                            ) : null
                        }
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>Thời gian xuất hiện</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        {
                            (timeFormat && (timeFormat != null)) ? (
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{timeFormat}</Text>
                            ) : null
                        }
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>Triệu chứng xuất hiện</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <TexboxKeyValue
                            listTextBox={this.state.listSymptomsState}
                        />
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>Thuốc đang dùng</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <TexboxKeyValue
                            listTextBox={this.getMedications(medications)}
                        />
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>Dị ứng</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <TexboxKeyValue
                            listTextBox={this.getAllergy(allergy)}
                        />
                    </View>
                </ScrollView>
                <View style={{ flexDirection: 'row', width: widthScreen }}>
                    <Button block style={{ width: (widthScreen - OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressConfirm()}>
                        <Text style={{ color: 'white' }}>{'Xác nhận'}</Text>
                    </Button>
                </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
    }
});

module.exports = OHIssueMedicalConfirm;
AppRegistry.registerComponent('OHIssueMedicalConfirm', () => OHIssueMedicalConfirm);
