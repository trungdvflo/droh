/**
 * Created by khoatran on 3/30/17.
 */
import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Dimensions,
    ScrollView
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

var OHDoctorInfo = createReactClass({

    getInitialState: function() {
        return {

        };
    },

    componentWillMount: function () {
        this.getInfoDoctor(this.props.userId);
    },

    getInfoDoctor(_id){
        try{
            OHModel.sendMsgToBackend(OHConfig.ohDomain+'/users/'+_id,null,"GET",this.onReceiveResponseInfoDoctor);
        } catch (ex){
            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-getInfoDoctor-ex: "+ JSON.stringify(ex),true);
        }
    },

    onReceiveResponseInfoDoctor(responseData){
        let {one_health_msg,result} = responseData;
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-onReceiveResponseInfoDoctor-typeof: "+ (typeof one_health_msg));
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
        }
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

module.exports = OHDoctorInfo;
AppRegistry.registerComponent('OHDoctorInfo', () => OHDoctorInfo);
