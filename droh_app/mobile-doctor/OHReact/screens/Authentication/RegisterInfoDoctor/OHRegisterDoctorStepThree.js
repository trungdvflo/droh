/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/10/17
 * Time: 3:15 PM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {InputGroup,ListItem,CheckBox, Picker,Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHInputText =  require('../../../component/OHInputText');
var OHView = require('../../../component/OHView');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHSelect = require('../../../component/OHSelect');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHAuthUtils = require('../OHAuthUtils');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHRegisterDoctorStepThree = createReactClass({
    idUser:0,
    arrIDImage:[],

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
          work_at:'',
        };
    },

    componentWillMount: async function () {
        tracker.trackScreenView('Đăng ký tài khoản - Bước 3');
        //--------------------------------------------------------------------------

        // AsyncStorage.getItem("ID").then((result) => {
        //     this.UserID = result;
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.UserID = result;
        } catch(e) {
            // error reading value
        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    onPushDoctorInfo(){
        try{
            let listSpec=[];
            for (const item of this.props.parameters.specialist){
                listSpec.push(item.value);
            }
            let doctor={
                doctor_info:{
                    id:this.UserID,
                    first_name:this.props.parameters.first_name,
                    last_name:this.props.parameters.last_name,
                    sex:this.props.parameters.sex,
                    birthday:this.props.parameters.birthday,
                    province: this.props.parameters.province,
                    district: this.props.parameters.district,
                    ward: this.props.parameters.ward,
                    address: this.props.parameters.address,
                    doctor_profile:{
                        practice_certificate: this.props.parameters.textLicence,
                        doctor_title:this.props.parameters.doctorTitle.text,
                        specialities:listSpec,
                        graduation_year:this.props.parameters.yearGraduation.value,
                        diploma:this.props.parameters.cartificate,
                        intro:this.inputTextIntrodue.getText(),
                        diploma_img:this.arrIDImage,
                        work_at: this.state.work_at
                    },
                }
            };

            OHModel.sendMsgToBackend(OHConfig.ohDomain+"/users/doctor/profile",doctor,"PUT",(response)=>{
                if(this.ohView){
                    this.ohView.hideProgressBar();
                }
                if(response.result && response.result == 'true'){
                    OHAuthUtils.setAuthStatus("WAITING",()=>{
                        OHReactToNative.replaceActivity("OHDoctorWaitComfirm", "{}");
                    });
                }else {
                    this.showAlertError(response.error.description);
                }
            });
            OHModel.ShowFullLog("OHRegisterDoctorStepThree.js-OHRegisterDoctorStepThree-onPushDoctorInfo-doctor: "+ JSON.stringify(doctor));
        } catch (ex){
            OHModel.ShowFullLog("OHRegisterDoctorStepThree.js-OHRegisterDoctorStepThree-onPushDoctorInfo-ex: "+ JSON.stringify(ex),true);
        }
    },

    putImageToServer(){
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        this.arrIDImage = [];
        if(this.props.parameters.listImageBase64.length > 0){
            for (const item of this.props.parameters.listImageBase64){
                this.sendImageToBE(item);
            }
        } else {
            this.sendImageLicenceToBE(this.props.parameters.imageLicence);
        }
    },

    sendImageLicenceToBE(imageLicence){
        var url = OHConfig.ohDomain + '/images';
        var _body = {
            "image" : {
                "type" : 4,
                "data" : imageLicence,
                "user" : {
                    "id" : this.UserID
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => {
            if (responseData.result == "true") {
                this.onPushDoctorInfo();
            }
        });
    },

    sendImageToBE(imageBase64){
        var url = OHConfig.ohDomain + '/images';
        var _body = {
            "image" : {
                "type" : 3,
                "data" : imageBase64,
                "user" : {
                    "id" : this.UserID
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedImage)
    },

    onDataReceivedImage: function(responseData) {
        if (responseData.result == "true") {
            this.arrIDImage.push(OHModel.getID(responseData.one_health_msg));
            if(this.arrIDImage.length == this.props.parameters.listImageBase64.length){
                this.sendImageLicenceToBE(this.props.parameters.imageLicence);
            }
        }
    },

    showAlertError(msg){
        if(this.ohView) {
            this.ohView.showAlert("",msg,["ĐỒNG Ý"],(indexSelected)=>{
                OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-showAlertError-indexSelected: "+ indexSelected);
            })
        }else {

        }
    },

    onChangeTextPlace(t) {
      this.setState({
        work_at: t
      })
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style={styles.container}>
                            <Item style={{marginTop:20,width: widthScreen - OHConfig.marginHorizontalApp*2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} floatingLabel>
                                <Label style={{color: OHConfig.textColor,fontSize:16}}>{'Nơi làm việc'}</Label>
                                <Input style={{color: OHConfig.textColor,fontSize:16}} maxLength={100} onChangeText={this.onChangeTextPlace}/>
                            </Item>

                            <Label
                                style={{
                                    marginTop: 20,
                                    marginBottom:3,
                                    marginHorizontal:OHConfig.marginHorizontalApp,
                                    color: OHConfig.textColor
                                }}>{'Giới thiệu công việc, các chức vụ, thành tựu đã đạt được:'}</Label>
                            <OHInputText
                                ref={ref => { this.inputTextIntrodue = ref; }}
                                style={{
                                    marginHorizontal:OHConfig.marginHorizontalApp,
                                    marginVertical:10,
                                    paddingHorizontal:10,
                                    backgroundColor:OHConfig.backgroundColor,
                                    color:OHConfig.textColor,
                                    textAlign:'justify',
                                    height:150,
                                    borderWidth:1,
                                    borderColor:OHConfig.borderColor,
                                    borderRadius:5,
                                    textAlignVertical:'top',
                                }}
                                styleLable={{
                                    position:'absolute',
                                    right:25,
                                    bottom:15,
                                    textAlign: 'right',
                                    color: OHConfig.secondTextColor,
                                    fontSize: 12
                                }}
                                placeholder={'VD: Giới thiệu đôi chút về kinh nghiệm, nơi làm việc ...'}
                                placeholderTextColor={OHConfig.secondTextColor}
                                maxLength={1000}
                                multiline={true}
                                onChangeText={(t) => {}}
                            />
                            <Button block
                                    style={{
                                        marginHorizontal:OHConfig.marginHorizontalApp,
                                        borderRadius:5,
                                        marginTop: 20,
                                        backgroundColor: OHConfig.OHColor
                                    }}
                                    onPress={this.putImageToServer}>
                                <Text style={{color:OHConfig.textColorButton }}>{'ĐĂNG KÝ'}</Text>
                            </Button>
                            <Text
                                style={{
                                    flex:1,
                                    width:widthScreen - OHConfig.marginHorizontalApp*2,
                                    margin:OHConfig.marginHorizontalApp,
                                    color: OHConfig.secondTextColor,
                                    fontSize:16,
                                    textAlign:'center'
                                }}>{'Step 3/3'}</Text>
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
});

module.exports = OHRegisterDoctorStepThree;
AppRegistry.registerComponent('OHRegisterDoctorStepThree', () => OHRegisterDoctorStepThree);
