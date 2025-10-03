/**
 * Created by khoatran on 3/30/17.
 */
import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    TextInput,
    Image,
    Dimensions,
    ScrollView,
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import OHInputText from  '../../component/OHInputText';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var TexboxKeyValue = require('../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../component/Item/TextBoxKeyValueItem');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHPatientInfo = createReactClass({

    getInitialState: function() {
        return {

        };
    },

    componentWillMount: function () {
        this.getInfoPatient(this.props.userId);
    },

    getInfoPatient(_id){
        try{
            OHModel.sendMsgToBackend(OHConfig.ohDomain+'/users/'+_id,null,"GET",this.onReceiveResponseInfoPatient);
        } catch (ex){
            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-getInfoPatient-ex: "+ JSON.stringify(ex),true);
        }
    },

    onReceiveResponseInfoPatient(responseData){
        let {one_health_msg,result} = responseData;
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-onReceiveResponseInfoPatient-typeof: "+ (typeof one_health_msg));
        if(result == 'true'){
            let item = one_health_msg.length > 0? one_health_msg[0]:one_health_msg;

            let olds="";
            let durationTime=OHModel.durationDate(OHModel.getTimeFormServer( item.birthday?item.birthday:null).getTime(),OHModel.getCurrentTotalMiliSeconds());
            if(durationTime.year > 0){
                olds=durationTime.year+" tuổi";
            }else if(durationTime.month > 0){
                olds=durationTime.month+" tháng tuổi";
            }else {
                olds=durationTime.day+" ngày tuổi";
            }
            this.setState({
                name: OHModel.getFullName(item),
                old:olds,
                sex:item.sex,
                address:item.address
            });
            this.sendMsgToBackendIssueMedical(this.props.userId);
        }
    },

    sendMsgToBackendIssueMedical: function(userId) {
        var url = OHConfig.ohDomain + '/medical-records/find-user-id';
        var _body = {
            "user" : {
                "id" : userId
            }

        };
        console.log("[React] _body: "+ JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedIssueMedical);
    },

    onDataReceivedIssueMedical: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg[0]) {
                this.setState({
                    issueMedical: responseData.one_health_msg[0],
                })
            }
        }
    },

    getTime: function(time) {
        var timeText = ""
        for(var i in OHConfig.listTimePeriod) {
            if(OHConfig.listTimePeriod[i].value == time) {
                timeText = OHConfig.listTimePeriod[i].text;
            }
        }
        return timeText;
    },

    getMedicationsValue: function(value) {
        var timeText = ""
        for(var i in OHConfig.medicationsList) {
            if(OHConfig.medicationsList[i].value == value) {
                timeText = OHConfig.medicationsList[i].text;
            }
        }
        return timeText;
    },

    getMedications: function(medications) {
        var medicationsList = [];
        for(var i in medications) {
            medicationsList.push({
                title: medications[i].drug,
                value: this.getMedicationsValue(medications[i].value)
            })
        }
        return medicationsList;
    },

    getAllergy: function(allergy) {
        var allergyList = [];
        for(var i in allergy) {
            allergyList.push({
                title: allergy[i],
                value: ""
            })
        }
        return allergyList;
    },

    getSymptom: function(symptom) {
        var symptomList = [];
        for(var i in symptom) {
            symptomList.push({
                title: symptom[i].name,
                value: ""
            })
        }
        return symptomList;
    },

    render() {
        return (
            <View style={{flex: 1, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                <ScrollView style={{paddingHorizontal: 20, paddingVertical: 10}}>
                    <Text style={{marginVertical: 5}}>{'Thông tin bệnh nhân'}</Text>
                    <TexboxKeyValue width = {widthScreen - (OHConfig.marginHorizontalApp * 2)}
                        listTextBox={[
                            {title:"Họ Tên: ", value:this.state.name},
                            {title:"Tuổi: ", value:this.state.old},
                            {title:"Giới Tính: ", value:OHModel.getNameSex(this.state.sex)},
                            {title:"Địa Chỉ: ", value:this.state.address}
                        ]}
                    />
                    <Text style={{marginVertical: 5}}>{'Thông tin bệnh án'}</Text>
                    <View style = {{width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp / 2, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>Lý do gặp bác sĩ</Text>
                    </View>
                    <View style={{backgroundColor: 'white', flex: 1, paddingVertical: 10}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.secondTextColor, fontSize: 14}}>{(this.state.issueMedical && this.state.issueMedical.description) ? this.state.issueMedical.description : ""}</Text>
                    </View>
                    <View style = {{width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp / 2, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>Thời gian xuất hiện</Text>
                    </View>
                    <View style={{backgroundColor: 'white', flex: 1, paddingVertical: 10}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.secondTextColor, fontSize: 14}}>{this.getTime((this.state.issueMedical && this.state.issueMedical.date_of_appear != null) ? this.state.issueMedical.date_of_appear : -1)}</Text>
                    </View>
                    <View style = {{width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp / 2, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>Triệu chứng xuất hiện</Text>
                    </View>
                    <View style={{backgroundColor: 'white', flex: 1, paddingVertical: 10}}>
                        <TexboxKeyValue width = {widthScreen - (OHConfig.marginHorizontalApp * 2)}
                            listTextBox = {this.getSymptom((this.state.issueMedical && this.state.issueMedical.symptom) ? this.state.issueMedical.symptom : [])}
                        />
                    </View>
                    <View style = {{width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp / 2, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>Thuốc đang dùng</Text>
                    </View>
                    <View style={{backgroundColor: 'white', flex: 1, paddingVertical: 10}}>
                        <TexboxKeyValue width = {widthScreen - (OHConfig.marginHorizontalApp * 2)}
                            listTextBox = {this.getMedications((this.state.issueMedical && this.state.issueMedical.medications) ? this.state.issueMedical.medications : [])}
                        />
                    </View>
                    <View style = {{width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp / 2, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>Dị ứng</Text>
                    </View>
                    <View style={{backgroundColor: 'white', flex: 1, paddingVertical: 10, marginBottom: (!this.props.closeIssue) ? 20 : 0}}>
                        <TexboxKeyValue width = {widthScreen - (OHConfig.marginHorizontalApp * 2)}
                            listTextBox = {this.getAllergy((this.state.issueMedical && this.state.issueMedical.allergies) ? this.state.issueMedical.allergies : [])}
                        />
                    </View>
                    {
                        (this.props.closeIssue) ? (
                            <View>
                                <Text style={{marginVertical: 5}}>{'Đóng phiên Chat'}</Text>
                                <Button block style={{width: widthScreen - 40, marginTop: 10, marginBottom: 10, backgroundColor: OHConfig.OHColor}} onPress={() => this.props.closeIssue()}>
                                    <Text style={{color: 'white'}}>{'ĐÓNG PHIÊN CHAT'}</Text>
                                </Button>
                            </View>
                        ) : null
                    }
                    {
                        (this.props.onPressAdd) ? (
                            <View>
                                <Text style={{marginVertical: 5}}>{'Thêm chỉ định khám bệnh'}</Text>
                                <Button block style={{width: widthScreen - 40, marginTop: 10, marginBottom: 30, backgroundColor: OHConfig.OHColor}} onPress={() => this.props.onPressAdd()}>
                                    <Text style={{color: 'white'}}>{'TOA THUỐC, CLS'}</Text>
                                </Button>
                            </View>
                        ) : null
                    }
                </ScrollView>
            </View>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

});

module.exports = OHPatientInfo;
AppRegistry.registerComponent('OHPatientInfo', () => OHPatientInfo);
