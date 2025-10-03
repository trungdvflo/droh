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
    BackHandler,
    Keyboard
} from 'react-native';
import OHInputText from '../../component/OHInputText';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner, CheckBox } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');
var OHSelect = require('../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); 
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHAppointmentAddress = createReactClass({

    getInitialState: function () {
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
            checked: false,
        };
    },

    // onBackPress:function() {
    //   this.props.navigator.pop();
    //   return true;
    // },

    componentWillMount: function () {
        tracker.trackScreenView('Đặt lịch khám - Địa chỉ khám bệnh');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_DIA_CHI_KHAM_BENH);
        //--------------------------------------------------------------------------

        // BackHandler.addEventListener('hardwareBackPress',this.onBackPress);
    },

    componentWillUnmount() {
        // BackHandler.removeEventListener('hardwareBackPress',this.onBackPress);
    },

    componentDidMount: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(async () => {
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
                if (province) {
                    this.getDistrict(province);
                }
                if (district) {
                    this.getWard(district);
                }
                if (this.ohView) {
                    this.ohView.hideProgressBar();
                }
            });
        }, 1000);
    },

    getProvince: function () {
        OHModel.getProvinces((provinces) => {
            if (provinces == null || provinces.length == 0) {
                this.sendMsgToBackendProvince();
            } else {
                this.parseProvinces(provinces);
            }
        });
    },

    sendMsgToBackendProvince: function () {
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    },

    parseProvinces: function (provinces) {
        var listProvince = [];
        for (var i in provinces) {
            if (this.state.province == provinces[i].province_id) {
                this.setState({
                    textProvince: provinces[i].vi_name,
                })
            }
            listProvince.push({
                province_id: provinces[i].province_id,
                vi_name: provinces[i].vi_name,
                en_name: provinces[i].en_name,
                code: provinces[i].code,
                text: provinces[i].vi_name,
                id: provinces[i].province_id,
                value: provinces[i].province_id
            })
        }
        this.setState({
            listProvince: listProvince,
        })
    },

    onDataReceivedProvince: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                this.parseProvinces(responseData.one_health_msg);
                OHModel.saveProvinces(responseData.one_health_msg);
            }
        }
    },

    getDistrict: function (value) {
        OHModel.getDistricts(value, (provinceId, districts) => {
            if (districts == null || districts.length == 0) {
                this.sendMsgToBackendDistrict(value);
            } else {
                if (value == provinceId) {
                    this.parseDistricts(districts);
                }
            }
        });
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
    parseDistricts: function (districts) {
        var listDistrict = [];
        for (var i in districts) {
            if (this.state.district == districts[i].district_id) {
                this.setState({
                    textDistrict: districts[i].vi_name,
                })
            }
            listDistrict.push({
                district_id: districts[i].district_id,
                vi_name: districts[i].vi_name,
                en_name: districts[i].en_name,
                province_id: districts[i].province_id,
                text: districts[i].vi_name,
                id: districts[i].district_id,
                value: districts[i].district_id
            })
        }
        this.setState({
            listDistrict: listDistrict,
        })
    },
    onDataReceivedDistrict: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                this.parseDistricts(responseData.one_health_msg);
                OHModel.saveDistricts(responseData.one_health_msg);
            }
        }
    },

    getWard: function (value) {
        OHModel.getWards(value, (districtId, wards) => {
            if (wards == null || wards.length == 0) {
                this.sendMsgToBackendWard(value);
            } else {
                if (value == districtId) {
                    this.parseWards(wards);
                }
            }
        });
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

    parseWards(wards) {
        var listWard = [];
        for (var i in wards) {
            if (this.state.ward == wards[i].ward_id) {
                this.setState({
                    textWard: wards[i].vi_name,
                })
            }
            listWard.push({
                district_id: wards[i].province_id,
                auto_suggest_code: wards[i].auto_suggest_code,
                ward_id: wards[i].ward_id,
                vi_name: wards[i].vi_name,
                en_name: wards[i].en_name,
                text: wards[i].vi_name,
                id: wards[i].ward_id,
                value: wards[i].ward_id
            })
        }
        this.setState({
            listWard: listWard,
        })
    },

    onDataReceivedWard: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                this.parseWards(responseData.one_health_msg);
                OHModel.saveWards(responseData.one_health_msg);
            }
        }

    },
    onChangeTextFirstName: function (text) {
        this.setState({
            firstname: text
        });
    },

    onChangeTextLastName: function (text) {
        this.setState({
            lastname: text
        });
    },

    onChangeTextPhone: function (text) {
        this.setState({
            phonenumber: text
        });
    },

    onSelectedProvince: function (value, text) {
        if (value == -1) {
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

    onSelectedDistrict: function (value, text) {
        if (value == -1) {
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

    onSelectedWard: function (value, text) {
        if (value == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
        } else {
            this.setState({
                ward: value,
                textWard: text
            });
        }
    },

    onChangeTextAddress: function (text) {
        this.setState({
            address: text
        });
    },
    validateInput: function () {
        var error = "";
        if (this.state.lastname == null || this.state.lastname == "") {
            error = "Nhập họ người khám";
            return error;
        }
        if (this.state.firstname == null || this.state.firstname == "") {
            error = "Nhập tên người khám";
            return error;
        }
        if (this.state.phonenumber == null || this.state.phonenumber == "") {
            error = "Nhập số điện thoại";
            return error;
        }
        if (this.state.province == null || this.state.textProvince == "") {
            error = "Chọn Tỉnh/Thành";
            return error;
        }
        if (this.state.district == null || this.state.textDistrict == "") {
            error = "Chọn Quận/Huyện";
            return error;
        }
        if (this.state.ward == null || this.state.textWard == "") {
            error = "Chọn Phường/Xã";
            return error;
        }
        if (this.state.address == null || this.state.address == "") {
            error = "Nhập Số nhà, đường, thôn, ấp...";
            return error;
        }
        return error;
    },

    saveAddress: function () {
        this.ohView.showProgressBar();
        this.sendMsgToBackendSave();
    },

    async sendMsgToBackendSave() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/users/' + result;
            var _body = {
                "user": {
                    "first_name": this.state.firstname,
                    "last_name": this.state.lastname,
                    "province": this.state.province,
                    "district": this.state.district,
                    "ward": this.state.ward,
                    "address": this.state.address,
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedSave)
        }
    },

    onDataReceivedSave: function (responseData) {
        this.ohView.hideProgressBar();
        if (responseData.result == "true") {
            OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                OHModel.setDatabaseUserInfo(username,
                    this.state.firstname,
                    this.state.lastname,
                    sex,
                    email,
                    birthday,
                    type,
                    this.state.address,
                    this.state.ward,
                    this.state.district,
                    this.state.province,
                    avatar);
                this.next();
            });
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thất bại",
                responseData.error.description,
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    },

    onPressNext: function () {
        var error = this.validateInput();
        if (error != "") {
            this.ohView.showAlertBarMessage(error);
        } else {
            if (this.state.checked) {
                this.saveAddress();
            } else {
                NetInfo.fetch().then(state => {
                    if (state.isConnected) {
                        this.next();
                    } else {
                        this.ohView.showAlertBarMessage(OHConfig.networkError);
                    }
                });
            }
        }
    },

    next: function () {
        Keyboard.dismiss();
        this.props.navigator.push({
            title: "Thông tin lịch khám",
            name: 'OHAppointmentsMain',
            component: require('./OHAppointmentsMain'),
            passProps: {
                parameters: {
                    specialityId: this.props.parameters.specialityId,
                    reason: this.props.parameters.reason,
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
                    appointmentId: this.props.parameters.appointmentId

                }
            },
        });
    },

    onCheckedChange() {
        this.setState({
            checked: !this.state.checked
        });
    },
    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>Vui lòng nhập địa chỉ khám bệnh</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', paddingBottom: 10 }}>
                            <Item style={{ width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.lastname != null && this.state.lastname.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Họ người đặt khám'}</Label>
                                <Input style={{ color: 'black' }} maxLength={75} value={this.state.lastname} onChangeText={(t) => this.onChangeTextLastName(t)} />
                            </Item>
                            <Item style={{ width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.firstname != null && this.state.firstname.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Tên người đặt khám'}</Label>
                                <Input style={{ color: 'black' }} maxLength={75} value={this.state.firstname} onChangeText={(t) => this.onChangeTextFirstName(t)} />
                            </Item>
                            <Item style={{ width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.phonenumber != null && this.state.phonenumber.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Số điện thoại'}</Label>
                                <Input style={{ color: 'black' }} maxLength={15} value={this.state.phonenumber} onChangeText={(t) => this.onChangeTextPhone(t)} />
                            </Item>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10 }}>
                                <OHSelect text={'Tỉnh/Thành'} list={this.state.listProvince} valueSelected={this.state.province} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                            </View>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10 }}>
                                <OHSelect text={'Quận/Huyện'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                            </View>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10 }}>
                                <OHSelect text={'Phường/Xã'} list={this.state.listWard} valueSelected={this.state.ward} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedWard(v, t)} />
                            </View>
                            <Item style={{ width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.address != null && this.state.address.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Số nhà, đường, thôn, ấp...'}</Label>
                                <Input style={{ color: 'black' }} maxLength={100} value={this.state.address} onChangeText={(t) => this.onChangeTextAddress(t)} />
                            </Item>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                    <Text style={{ color: 'white' }}>{'TIẾP TỤC'}</Text>
                </Button>
            </OHView>
        );
    },
})
const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHAppointmentAddress;
AppRegistry.registerComponent('OHAppointmentAddress', () => OHAppointmentAddress);
