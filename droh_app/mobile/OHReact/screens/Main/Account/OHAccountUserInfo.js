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
    NativeModules,
    BackHandler
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import AsyncStorage from '@react-native-community/async-storage';
var ImagePicker = require('react-native-image-picker');

import Moment from 'moment';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHView = require('../../../component/OHView');
var OHContext = require('../../../controls/OHContext');
var OHInputTextDateTime = require('../../../component/OHInputTextDateTime');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var options = {
    title: 'Chọn ảnh đại diện',
    maxWidth: 750,
    maxHeight: 750,
    allowsEditing: true,
    rotation: 0,
    quality: 0.5,
    storageOptions: {
        skipBackup: true,
        path: 'images'
    }
};

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHAccountUserInfo = createReactClass({

    mixins: [TimerMixin],
    idAvatar: Math.random(),

    sexList: [
        { id: 0, value: 1, text: 'Nam' },
        { id: 1, value: 2, text: 'Nữ' }
    ],

    getInitialState: function () {
        var dataReact = JSON.parse(this.props.parameters);

        return {
            isDateTimePickerVisible: false,
            username: "",
            firstname: "",
            lastname: "",
            fullname: "",
            sex: -1,
            birthday: "",
            email: "",
            province: "",
            district: "",
            ward: "",
            textProvince: "",
            textDistrict: "",
            textWard: "",
            address: "",
            height: "",
            weight: "",
            selected1: 'key1',
            visible: false,
            error: "",
            avatarBase64: '',
            avatarUrl: dataReact.avatarUrl,
            listProvince: [],
            listDistrict: [],
            listWard: [],
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.THONG_TIN_CA_NHAN)
        tracker.trackScreenView('Thông tin cá nhân');

        // if (Platform.OS === 'android') {
        //     BackHandler.addEventListener('backPressAccountUser', () => {
        //         OHContext.finishActivity("OHAccountUserInfoRoot", {});
        //     });
        // }
    },

    componentDidMount: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        this.setTimeout(() => {
            this.sendMsgToBackendFindUser();
            this.getProvince();
        }, 1000);
    },

    componentWillUnmount: function () {
        // if (Platform.OS === 'android') {
        //     BackHandler.removeEventListener('backPressAccountUser', () => {});
        // }
    },

    getProvince: function () {
        this.sendMsgToBackendProvince();
    },

    sendMsgToBackendProvince: function () {
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    },

    onDataReceivedProvince: function (responseData) {
        this.ohView.hideProgressBar();
        var listProvince = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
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

    sendMsgToBackendDistrict: function (value) {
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

    onDataReceivedDistrict: function (responseData) {
        this.ohView.hideProgressBar();
        var listDistrict = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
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

    sendMsgToBackendWard: function (value) {
        var url = OHConfig.ohDomain + '/wards/find/district';
        var _body = {
            "data": {
                "district": {
                    "id": value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedWard);
    },

    onDataReceivedWard: function (responseData) {
        this.ohView.hideProgressBar();
        var listWard = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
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

    async sendMsgToBackendFindUser() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/users/' + result;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedFindUser)
        }
    },

    onDataReceivedFindUser: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg.length > 0) {
                let res = responseData.one_health_msg[0];
                var province_id;
                if (res.province && res.province.province_id) {
                    province_id = res.province.province_id;
                    this.getDistrict(province_id);
                }
                var district_id;
                if (res.district && res.district.district_id) {
                    district_id = res.district.district_id;
                    this.getWard(district_id);
                }
                var ward_id;
                if (res.ward && res.ward.ward_id) {
                    ward_id = res.ward.ward_id;
                }

                let name = res.vi_fullname ? res.vi_fullname : '';
                if (name == '') {
                    name = OHModel.getFullName(res);
                }
                this.setState({
                    username: res.username,
                    firstname: res.first_name,
                    lastname: res.last_name,
                    fullname: name,
                    sex: res.sex,
                    birthday: new Date(res.birthday),
                    email: res.email,
                    province: province_id,
                    district: district_id,
                    ward: ward_id,
                    address: res.address
                });
            }
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    onSelectedProvince: function (value, text) {
        if (!this.state.listProvince || this.state.listProvince.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Tỉnh/Thành");
        } else {
            this.setState({
                province: value,
                textProvince: text,
                district: "",
                textDistrict: "",
                ward: "",
                textWard: "",
                listWard: []
            });
            this.getDistrict(value)
        }
    },

    onSelectedDistrict: function (value, text) {
        if (!this.state.listDistrict || this.state.listDistrict.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Quận/Huyện");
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

    onSelectedWard: function (value, text) {
        if (!this.state.listWard || this.state.listWard.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Xã/Phường");
        } else {
            this.setState({
                ward: value,
                textWard: text
            });
        }
    },

    onChangeTextFullName: function (text) {
        this.setState({
            fullname: text,
        });
    },

    onChangeTextSex: function (text) {
        this.setState({
            sex: text,
        });
    },

    onChangeTextEmail: function (text) {
        this.setState({
            email: text,
        });
    },

    onChangeTextAddress: function (text) {
        this.setState({
            address: text,
        });
    },

    onChangeTextHeight: function (text) {
        this.setState({
            height: text,
        });
    },

    onChangeTextWeight: function (text) {
        this.setState({
            weight: text,
        });
    },

    onDateChangeBirthday: function (date, isValid) {
        if (isValid) {
            this.setState({
                birthday: OHModel.formatStringToDate(date),
            });
        }
    },

    onPressChangeAvatar: function () {
        ImagePicker.showImagePicker(options, (response) => {
            console.log("[React] response image: " + response);
            if (response.data) {
                this.setState({
                    avatarBase64: 'data:image/png;base64,' + response.data
                });
                this.sendMsgToBackendAvatar();
            } else if (response.error) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    "Bạn chưa mở quyền truy cập hình ảnh. Hãy vào cài đặt để bật tính năng này.",
                    ["CÀI ĐẶT", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHReactToNative.gotoSettingPermission();
                        }
                    }
                );}
            }
        });
    },

    async sendMsgToBackendAvatar() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/images';
            var _body = {
                "image": {
                    "type": 1,
                    "data": this.state.avatarBase64,
                    "user": {
                        "id": result
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedAvatar)
        }
    },

    onDataReceivedAvatar: function (responseData) {
        console.log("[React] onDataReceivedAvatar result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                console.log("[React] responseData.one_health_msg.url:" + responseData.one_health_msg.url);
                this.setState({
                    avatarUrl: responseData.one_health_msg.url
                });
                OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                    OHModel.setDatabaseUserInfo(username,
                        firstname,
                        lastname,
                        sex,
                        email,
                        birthday,
                        type,
                        address,
                        ward,
                        district,
                        province,
                        responseData.one_health_msg.url);
                });
                OHReactToNative.broadcastData("updateProfile", "{}");
                OHReactToNative.broadcastData("reloadProfile", JSON.stringify({ type: "reload" }));
            }
        }
    },

    validateUserinfo: function () {
        if (this.state.fullname == null || this.state.fullname.trim() == "") {
            return "Họ Tên không được để trống";
        } else {
            let res = this.state.fullname.trim().split(" ");
            if (res.length < 2) {
                return "Họ tên phải gồm 2 từ trở lên";
            } else {
                if (OHModel.checkSpecialCharacters(this.state.fullname)) {
                    return "Họ tên không được chứa ký tự đặc biệt!";
                }
            }
        }
        if (this.state.sex == null || this.state.sex == "") {
            return "Giới tính không được để trống";
        }
        if (this.state.birthday == "Invalid Date") {
            return "Ngày sinh không được để trống";
        }
        if (this.state.email != "" && (OHModel.dectectEmail(this.state.email.trim()) == false || OHModel.isVietNamese(this.state.email.trim()) == true)) {
            return "Email không hợp lệ!";
        }
        if (!this.state.province || this.state.province.length == 0) {
            return "Vui lòng chọn Tỉnh/Thành";
        }
        if (!this.state.district || this.state.district.length == 0) {
            return "Vui lòng chọn Quận/Huyện";
        }
        if (!this.state.ward || this.state.ward.length == 0) {
            return "Vui lòng chọn Xã/Phường";
        }
        return "";
    },

    async onPressSave() {
        let errorDesc = this.validateUserinfo();
        if (errorDesc == "") {
            this.sendMsgToBackendSave();
        } else {
            this.ohView.showAlertBarMessage(errorDesc);
        }
    },

    async sendMsgToBackendSave() {
        this.ohView.showProgressBar();
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/users/' + result;
            var _body = {
                "user": {
                    "name": ((this.state.fullname) ? this.state.fullname.trim() : ""),
                    "sex": this.state.sex,
                    "email": ((this.state.email) ? this.state.email.trim() : ""),
                    "birthday": this.state.birthday,
                    "province": this.state.province,
                    "district": this.state.district,
                    "ward": this.state.ward,
                    "address": ((this.state.address) ? this.state.address.trim() : ""),
                }
            };

            
            
            OHModel.sendMsgToBackend(url, _body, 'PUT', (response)=>this.onDataReceivedSave(response))
        }
    },

    onDataReceivedSave(responseData) {
        this.ohView.hideProgressBar();
    
        if (responseData.result == "true" && responseData.one_health_msg) {
            let resData = responseData.one_health_msg;
            let fisrtName = (resData && resData.first_name) ? resData.first_name : '';
            let lastName = (resData && resData.last_name) ? resData.last_name : '';
            

            OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                OHModel.setDatabaseUserInfo(
                    username,
                    fisrtName,
                    lastName,
                    this.state.sex,
                    this.state.email,
                    this.state.birthday,
                    type,
                    this.state.address,
                    this.state.ward,
                    this.state.district,
                    this.state.province,
                    avatar);
                this.setTimeout(() => {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thành công",
                        "Thông tin cá nhân của bạn đã được cập nhật.",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                OHContext.finishActivity("OHAccountUserInfoRoot", {});
                            }
                        }
                    );}
                }, 500);
                this.setTimeout(() => {
                    let dataReact = JSON.parse(this.props.parameters);
                    if(dataReact && dataReact.fromApptHome){
                        OHReactToNative.broadcastData("updateApptHome", "{}");
                    }
                    OHReactToNative.broadcastData("updateProfile", "{}");
                    OHReactToNative.broadcastData("reloadProfile", JSON.stringify({ type: "reload" }));
                }, 600);
            });
            
        } else {
            let mess = 'Không thể kết nối đến hệ thống!';
            if (responseData && responseData.error && responseData.error.description) {
                mess = responseData.error.description;
            }
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thất bại",
                mess,
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    },

    onSelectedSex: function (value) {
        console.log("onSelectedSex");
        this.setState({
            sex: value,
        })
    },

    sendMsgToBackend: function () {
        var url = OHConfig.ohDomain + '/verify';
        var _body = {
            "phone": this.state.phone
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived)
    },

    onDataReceived: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.onPushNavOTP();
        }
        else {
            if (responseData.error.code == "U004") {
                this.onPushNavPassword();
                this.setState({
                    showLoading: false,
                });
            } else {
                let mess = 'Không thể kết nối đến hệ thống!';
                if (responseData && responseData.error && responseData.error.description) {
                    mess = responseData.error.description;
                }
                this.setState({
                    showLoading: false,
                    showError: true,
                    descError: mess
                });
            }
        }
    },

    showDatePicker: function () {
        var date = this.state.date;
        this.picker.showDatePicker(date, (d) => {
            this.setState({ date: d });
        });
    },

    reloadProvice() {
        this.ohView.showProgressBar();
        console.log('reloadProvice');
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    },

    reloadDistrict() {
        if (this.state.province != "") {
            this.ohView.showProgressBar();
            console.log('reloadDistrict');
            var url = OHConfig.ohDomain + '/districts/find/province';
            var _body = {
                "data": {
                    "province": {
                        "id": this.state.province
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDistrict);
        } else {
            this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
        }
    },

    reloadWard() {
        if (this.state.district != "") {
            this.ohView.showProgressBar();
            console.log('reloadWard');
            var url = OHConfig.ohDomain + '/wards/find/district';
            var _body = {
                "data": {
                    "district": {
                        "id": this.state.district
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedWard);
        } else {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
        }
    },

    renderListInfo: function () {
        let yesterday = OHModel.getYesterday();
        return (
            <View style={styles.container}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN CÁ NHÂN</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingBottom: 10 }}>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.fullname && this.state.fullname.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Họ Tên'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Label>
                                <Input style={{ color: 'black' }} maxLength={150} value={this.state.fullname} onChangeText={(t) => this.onChangeTextFullName(t)} />
                            </Item>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <OHSelect text={'Giới tính'} star={true} list={this.sexList} valueSelected={this.state.sex} navigator={this.props.navigator} onSelected={(v) => this.onSelectedSex(v)} />
                            </View>
                            <OHInputTextDateTime placeholder={'Ngày sinh (DD/MM/YYYY)'} star={true} maxDate={yesterday} value={OHModel.formatDate(this.state.birthday)} onTextChanged={(date, isValid) => this.onDateChangeBirthday(date, isValid)} />
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 15, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.email && this.state.email.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Email'}</Label>
                                <Input style={{ color: 'black' }} maxLength={50} value={this.state.email} onChangeText={(t) => this.onChangeTextEmail(t)} />
                            </Item>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <OHSelect text={'Tỉnh/Thành'} star={true} reload={this.reloadProvice} list={this.state.listProvince} valueSelected={this.state.province} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                            </View>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                <OHSelect text={'Quận/Huyện'} star={true} reload={this.reloadDistrict} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                            </View>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                <OHSelect text={'Phường/Xã'} star={true} reload={this.reloadWard} list={this.state.listWard} valueSelected={this.state.ward} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedWard(v, t)} />
                            </View>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.address != null && this.state.address.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Số nhà, đường, thôn, ấp...'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Label>
                                <Input style={{ color: 'black' }} maxLength={100} value={this.state.address} onChangeText={(t) => this.onChangeTextAddress(t)} />
                            </Item>
                        </View>
                    </View>
                    <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressSave()}>
                        <Text style={{ color: 'white' }}>{'CẬP NHẬT'}</Text>
                    </Button>
                </KeyboardAwareScrollView>
            </View>
        );
    },

    renderAvatar: function (context) {
        return (
            <View style={{ width: widthScreen, backgroundColor: 'white', height: 70, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ width: widthScreen, height: 70, borderBottomWidth: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressChangeAvatar()}>
                    <View style={{ flex: 1, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{"Thay đổi ảnh đại diện"}</Text>
                    </View>
                    <Image style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: this.state.avatarUrl + "?$" + this.idAvatar } : require('../../../image/avatar/ic_avatar2.jpg')} />
                    <View style={{ width: 24, height: 24, borderColor: OHConfig.OHColor, marginHorizontal: OHConfig.marginHorizontalApp / 2, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ width: 16, height: 16, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={styles.containerRoot}>
                    {this.renderAvatar()}
                    {this.renderListInfo()}
                </ScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor
    },
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHAccountUserInfo;
AppRegistry.registerComponent('OHAccountUserInfo', () => OHAccountUserInfo);
