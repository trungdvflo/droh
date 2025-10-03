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
    ScrollView,
    Keyboard
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHStepsDelivery = require('../../component/OHStepsDelivery');
var OHView = require('../../component/OHView');
import OHInputText from  '../../component/OHInputText';
var OHSelect = require('../../component/OHSelect');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHDeliveryStep1 = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function() {
        return {
            firstname: "",
            lastname: "",
            phonenumber: "",
            province: "",
            district: "",
            ward: "",
            textProvince: "",
            textDistrict: "",
            textWard: "",
            address: "",
            listProvince: [],
            listDistrict: [],
            listWard: [],
        };
    },

    componentWillMount: function(){
        AppEventsLogger.logEvent(FacebookAppEventKeys.GIAO_HANG_DAU_HIEU)
        tracker.trackScreenView('Giao hàng - Dấu hiệu');
    },

    componentDidMount: function(){
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        setTimeout(async() => {
            let result = await AsyncStorage.getItem('USERNAME');
            if (result) {
                this.setState({
                    phonenumber: result
                });
            }
            
            OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                this.setState({
                    firstname: firstname,
                    lastname: lastname,
                    province: province,
                    district: district,
                    ward: ward,
                    address: address,
                });
                //if(province) {
                    this.getProvince();
                //}
                if(district && province) {
                    this.getDistrict(province);
                }
                if(ward && district) {
                    this.getWard(district);
                }
                if(this.ohView){
                    this.ohView.hideProgressBar();
                }
            });
        }, 500);
    },

    getProvince: function () {
        this.sendMsgToBackendProvince();
    },

    sendMsgToBackendProvince: function() {
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    },

    onDataReceivedProvince: function(responseData) {
        var listProvince = [];
        if (responseData.result == "true") {
            if(responseData.one_health_msg) {
                for(var i in responseData.one_health_msg) {
                    if(this.state.province == responseData.one_health_msg[i].province_id) {
                        this.setState({
                            textProvince: responseData.one_health_msg[i].vi_name,
                        })
                    }
                    listProvince.push({
                        province_id: responseData.one_health_msg[i].province_id,
                        vi_name: responseData.one_health_msg[i].vi_name,
                        en_name: responseData.one_health_msg[i].en_name,
                        code: responseData.one_health_msg[i].code,
                        text: responseData.one_health_msg[i].vi_name,
                        id: responseData.one_health_msg[i].province_id,
                        value: responseData.one_health_msg[i].province_id
                    })
                }
            }
        }
        this.setState({
            listProvince: listProvince,
        })
    },

    getDistrict: function (value) {
        this.sendMsgToBackendDistrict(value);
    },

    sendMsgToBackendDistrict: function(value) {
        var url = OHConfig.ohDomain + '/districts/find/province';
        var _body = {
            "data": {
                "province": {
                    "id": value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDistrict);
    },

    onDataReceivedDistrict: function(responseData) {
        var listDistrict = [];
        if (responseData.result == "true") {
            if(responseData.one_health_msg) {
                for(var i in responseData.one_health_msg) {
                    if(this.state.district == responseData.one_health_msg[i].district_id) {
                        this.setState({
                            textDistrict: responseData.one_health_msg[i].vi_name,
                        })
                    }
                    listDistrict.push({
                        district_id: responseData.one_health_msg[i].district_id,
                        vi_name: responseData.one_health_msg[i].vi_name,
                        en_name: responseData.one_health_msg[i].en_name,
                        province_id: responseData.one_health_msg[i].province_id,
                        text: responseData.one_health_msg[i].vi_name,
                        id: responseData.one_health_msg[i].district_id,
                        value: responseData.one_health_msg[i].district_id
                    })
                }
            }
        }
        this.setState({
            listDistrict: listDistrict,
        })
    },

    getWard: function (value) {
        this.sendMsgToBackendWard(value);
    },

    sendMsgToBackendWard: function(value) {
        var url = OHConfig.ohDomain + '/wards/find/district';
        var _body = {
            "data" : {
                "district" : {
                    "id" : value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedWard);
    },

    onDataReceivedWard: function(responseData) {
        var listWard = [];
        if (responseData.result == "true") {
            if(responseData.one_health_msg) {
                for(var i in responseData.one_health_msg) {
                    if(this.state.ward == responseData.one_health_msg[i].ward_id) {
                        this.setState({
                            textWard: responseData.one_health_msg[i].vi_name,
                        })
                    }
                    listWard.push({
                        district_id: responseData.one_health_msg[i].province_id,
                        auto_suggest_code: responseData.one_health_msg[i].auto_suggest_code,
                        ward_id: responseData.one_health_msg[i].ward_id,
                        vi_name: responseData.one_health_msg[i].vi_name,
                        en_name: responseData.one_health_msg[i].en_name,
                        text: responseData.one_health_msg[i].vi_name,
                        id: responseData.one_health_msg[i].ward_id,
                        value: responseData.one_health_msg[i].ward_id
                    })
                }
            }
        }
        this.setState({
            listWard: listWard,
        })
    },

    validateInput: function() {
        var error = "";
        if(this.state.lastname == null || this.state.lastname == "") {
            error = "Nhập họ người nhận";
            return error;
        }
        if(this.state.firstname == null || this.state.firstname == "") {
            error = "Nhập tên người nhận";
            return error;
        }
        if(this.state.phonenumber == null || this.state.phonenumber == "") {
            error = "Nhập số điện thoại";
            return error;
        }
        if(this.state.province == null || this.state.province == "") {
            error = "Chọn Tỉnh/Thành";
            return error;
        }
        if(this.state.district == null || this.state.district == "") {
            error = "Chọn Quận/Huyện";
            return error;
        }
        if(this.state.listWard.length > 0 && (this.state.ward == null || this.state.ward == "")) {
            error = "Chọn Phường/Xã";
            return error;
        }
        if(this.state.address == null || this.state.address == "") {
            error = "Nhập Số nhà, đường, thôn, ấp...";
            return error;
        }
        return error;
    },

    onPressNext: function() {
        Keyboard.dismiss();

        var error = this.validateInput();
        if(error != "") {
            this.ohView.showAlertBarMessage(error);
        } else {
            this.props.navigator.push({
                title: "Xác nhận đơn hàng",
                name: 'OHDeliveryStep2',
                component: require('./OHDeliveryStep2'),
                passProps:{
                    parameters:{
                        prescriptionId: this.props.parameters.prescriptionId,
                        total_credit: this.props.parameters.total_credit,
                        total: this.props.parameters.total,
                        delivery_fee: this.props.parameters.delivery_fee,
                        firstname: this.state.firstname,
                        lastname: this.state.lastname,
                        phonenumber: this.state.phonenumber,
                        province: this.state.province,
                        textProvince: this.state.textProvince,
                        district: this.state.district,
                        textDistrict: this.state.textDistrict,
                        ward: this.state.ward,
                        textWard: this.state.textWard,
                        address: this.state.address,
                        dataDetail: this.props.parameters.dataDetail
                    }
                },
            });
        }
    },

    onChangeTextFirstName: function(text) {
        this.setState({
            firstname: text
        });
    },

    onChangeTextLastName: function(text) {
        this.setState({
            lastname: text
        });
    },

    onChangeTextPhone: function(text) {
        this.setState({
            phonenumber: text
        });
    },

    onSelectedProvince: function(value, text) {
        if(value == -1) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Tỉnh/Thành");
        } else {
            this.setState({
                province: value,
                textProvince: text,
                district: "",
                textDistrict: "",
                ward: "",
                textWard: ""
            });
            this.getDistrict(value)
        }
    },

    onSelectedDistrict: function(value, text) {
        if(value == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
        } else {
            this.setState({
                district: value,
                textDistrict: text,
                ward: "",
                textWard: ""
            });
        }
        this.getWard(value);
    },

    onSelectedWard: function(value, text) {
        if(value == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
        } else {
            this.setState({
                ward: value,
                textWard: text
            });
        }
    },

    onChangeTextAddress: function(text) {
        this.setState({
            address: text
        });
    },

    render() {
      return (
          <OHView ref={ref => { this.ohView = ref; }}>
              <View style={{paddingVertical: 10, backgroundColor: 'white', borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                  <OHStepsDelivery length = {3} icon = {OHConfig.iconDelivery} text = {OHConfig.textDelivery} value = {0} />
              </View>
              <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                  <View style={{backgroundColor:  'white'}}>
                      <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                          <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>ĐỊA CHỈ NHẬN HÀNG</Text>
                      </View>
                      <View style = {{ paddingBottom: 10}}>
                          <Item style={{borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} isFocused={(this.state.lastname != null && this.state.lastname.length > 0)} floatingLabel>
                              <Label style={{color: OHConfig.textColorPlaceHolder}}>{'Họ người nhận'}</Label>
                              <Input style={{color: 'black'}} maxLength={75} value = {this.state.lastname} onChangeText={(t) => this.onChangeTextLastName(t)}/>
                          </Item>
                          <Item style={{borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} isFocused={(this.state.firstname != null && this.state.firstname.length > 0)} floatingLabel>
                              <Label style={{color: OHConfig.textColorPlaceHolder}}>{'Tên người nhận'}</Label>
                              <Input style={{color: 'black'}} maxLength={75} value = {this.state.firstname} onChangeText={(t) => this.onChangeTextFirstName(t)}/>
                          </Item>
                          <Item style={{borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} isFocused={(this.state.phonenumber != null && this.state.phonenumber.length > 0)} floatingLabel>
                              <Label style={{color: OHConfig.textColorPlaceHolder}}>{'Số điện thoại'}</Label>
                              <Input style={{color: 'black'}} maxLength={15} value = {this.state.phonenumber} onChangeText={(t) => this.onChangeTextPhone(t)}/>
                          </Item>
                          <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10}}>
                              <OHSelect text={'Tỉnh/Thành'} list={this.state.listProvince} valueSelected={this.state.province} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                          </View>
                          <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10}}>
                              <OHSelect text={'Quận/Huyện'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                          </View>
                          <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10}}>
                              <OHSelect text={'Phường/Xã'} list={this.state.listWard} valueSelected={this.state.ward} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedWard(v, t)} />
                          </View>
                          <Item style={{borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} isFocused={(this.state.address != null && this.state.address.length > 0)} floatingLabel>
                              <Label style={{color: OHConfig.textColorPlaceHolder}}>{'Số nhà, đường, thôn, ấp...'}</Label>
                              <Input style={{color: 'black'}} maxLength={100} value = {this.state.address} onChangeText={(t) => this.onChangeTextAddress(t)}/>
                          </Item>
                      </View>
                  </View>
              </KeyboardAwareScrollView>
              <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                  <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
              </Button>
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

module.exports = OHDeliveryStep1;
AppRegistry.registerComponent('OHDeliveryStep1', () => OHDeliveryStep1);
