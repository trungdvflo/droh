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
    Keyboard,
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-community/async-storage';

var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHSelect = require('../../../component/OHSelect');
var OHInputTextDateTime = require('../../../component/OHInputTextDateTime');
var OHContext = require('../../../controls/OHContext');
var OHReactToNative = require('../../../native/OHReactToNative');

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var moment = require('moment');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var OHAccountRelativeAdd = createReactClass({

    lastPatCode: 'hong_duc',
    isEdit: false,
    mixins: [TimerMixin],
    sexList: [
        { id: 0, value: 1, text: 'Nam' },
        { id: 1, value: 2, text: 'Nữ' }
    ],
    relationshipList: OHModel.getRelationshipList(),

    getInitialState: function () {
        this.oldData = (this.props.parameters && this.props.parameters.item) ? this.props.parameters.item : null;
        this.oldRelationship = '';

        return {
            user: '',
            profileId: '',
            relationship: '',
            sex: -1,
            birthday: "",
            fullname: "",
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
            numberInsur: '',
            identity: '',
            gurdian: '',

            patCodeHongDuc: '',
            patCodeDrKhoa: '',
            patCodeUngBuou: '',
            patCodeNhiDong: ''
        };
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.HSNT_THEM_HO_SO, { note: FacebookAppEventKeys.HSNT })
        tracker.trackScreenView('Hồ sơ người thân - Thêm hồ sơ');
        // -----------------------------------------------
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.setState({
                user: result
            });
        }
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.getProvince();
        }, 800);

        if (this.props.parameters.item) {
            this.isEdit = true;

            let address = '';
            let province = '';
            let textProvince = '';
            let district = '';
            let textDistrict = '';
            let ward = '';
            let textWard = '';
            let phone = (this.oldData.phone && this.oldData.phone != 'false') ? this.oldData.phone : '';
            if (phone == '') {
                phone = (this.oldData.phones && this.oldData.phones.length > 0) ? this.oldData.phones[0] : '';
            }
            let codeHongDuc = (this.oldData.his_profile && this.oldData.his_profile.patient_code) ? (this.oldData.his_profile.patient_code) : '';
            let codeDrKhoa = (this.oldData.drkhoa && this.oldData.drkhoa.patient_code) ? (this.oldData.drkhoa.patient_code) : '';
            let codeNhiDong = (this.oldData.nhi_dong && this.oldData.nhi_dong.patient_code) ? (this.oldData.nhi_dong.patient_code) : '';
            let codeUngBuou = (this.oldData.ung_buou && this.oldData.ung_buou.patient_code) ? (this.oldData.ung_buou.patient_code) : '';

            if (this.oldData.location) {
                let loc = this.oldData.location;
                address = loc.address ? loc.address : "";
                ward = (loc.ward && loc.ward.ward_id) ? loc.ward.ward_id : "";
                textWard = (loc.ward && loc.ward.vi_name) ? loc.ward.vi_name : "";
                district = (loc.district && loc.district.district_id) ? loc.district.district_id : "";
                textDistrict = (loc.district && loc.district.vi_name) ? loc.district.vi_name : "";
                province = (loc.province && loc.province.province_id) ? loc.province.province_id : "";
                textProvince = (loc.province && loc.province.vi_name) ? loc.province.vi_name : "";

                this.setTimeout(() => {
                    this.getDistrict(province);
                    this.getWard(district);
                }, 800);
            }

            this.oldRelationship = this.oldData.relationship ? this.oldData.relationship : '';

            this.setState({
                profileId: this.oldData._id,
                relationship: this.oldRelationship,
                fullname: OHModel.getFullName(this.oldData),
                sex: this.oldData.sex,
                birthday: new Date(this.oldData.birthday),
                numberInsur: this.oldData.num_insurance ? this.oldData.num_insurance : '',
                identity: this.oldData.identity_num ? this.oldData.identity_num : '',
                gurdian: this.oldData.gurdian_name ? this.oldData.gurdian_name : '',
                phonenumber: phone,
                province: province,
                district: district,
                ward: ward,
                address: address,
                textProvince: textProvince,
                textDistrict: textDistrict,
                textWard: textWard,

                patCodeHongDuc: codeHongDuc,
                patCodeDrKhoa: codeDrKhoa,
                patCodeUngBuou: codeUngBuou,
                patCodeNhiDong: codeNhiDong
            });
        }
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "onReceivedBroadCast": this.revcDataQRCode
            }
        ]);
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            }
        ]);
    },

    revcDataQRCode: function (result) {
        let data = JSON.parse(result);
        let ref = data.ref;
        let code = data.code;

        if (ref == 'bhyt') {
            let res = code.split("|");
            if (res.length < 15) {
                if (this.ohView) {
                    if (this.ohView) {
                        this.ohView.showAlert(
                            "Đã có lỗi",
                            "QRCode không hợp lệ",
                            ["ĐỒNG Ý"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {

                                }
                            }
                        );
                    }
                }
            } else {
                if (this.ohView) {
                    if (this.ohView) {
                        this.ohView.showAlert(
                            "Thành công",
                            "Bạn có muốn sử dụng dữ liệu từ thẻ BHYT",
                            ["ĐỒNG Ý", "HỦY"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {
                                    var bhyt0 = res[0];
                                    var bhyt1 = OHModel.hexToASCII(res[1]);
                                    var bhyt2 = res[2];
                                    var bhyt3 = res[3];
                                    var bhyt4 = OHModel.hexToASCII(res[4]);
                                    var bhyt5 = res[5];
                                    var bhyt6 = res[6];
                                    var bhyt7 = res[7];
                                    var bhyt8 = res[8];
                                    var bhyt9 = res[9];
                                    var bhyt10 = res[10];
                                    var bhyt11 = res[11];
                                    var bhyt12 = res[12];
                                    var bhyt13 = res[13];
                                    var bhyt14 = res[14];

                                    var birthdayTmp = moment(bhyt2, "DD/MM/YYYY");

                                    this.setState({
                                        numberInsur: bhyt0,
                                        fullname: bhyt1,
                                        birthday: birthdayTmp,
                                        sex: bhyt3,
                                    });
                                } else {

                                }
                            }
                        );
                    }
                }
            }
        }
    },

    onPressSearchCode: function (key, name) {
        let hospital = {
            key: key,
            name: name
        };
        this.props.navigator.push({
            title: "Tìm hồ sơ",
            name: 'OHAccountRelativeSearch',
            component: require('./OHAccountRelativeSearch'),
            passProps: {
                parameters: {
                    applyCallback: this.onPressApply,
                    hospital: hospital
                }
            }
        });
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
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        var listProvince = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
                    if (this.state.province == responseData.one_health_msg[i].province_id) {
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
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        var listDistrict = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
                    if (this.state.district == responseData.one_health_msg[i].district_id) {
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
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        var listWard = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
                    if (this.state.ward == responseData.one_health_msg[i].ward_id) {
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

    // check bhyt
    getCheckInsurance: function () {
        this.ohView.showProgressBar();

        var url = OHConfig.ohDomain + '/other_hos/schedule_appointments/check-insurrance?name=' + encodeURIComponent(this.state.fullname) + '&birthday=' + encodeURIComponent(this.state.birthday.toISOString()) + '&num_insurrance=' + encodeURIComponent(this.state.numberInsur);
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedCheckInsurance);
    },

    receivedCheckInsurance: function (response) {
        if (response.result == "true") {
            this.postData();
        } else {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            let message = 'Vui lòng kiểm tra lại số bảo hiểm y tế!';
            if (response.error && response.error.message) {
                message = response.error.message;
            }
            this.setTimeout(() => {
                if (this.ohView !== null) {
                    this.ohView.showAlertView(
                        "Thông báo",
                        message,
                        ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        },
                        false,
                        null,
                        true
                    );
                }
            }, 500);
        }
    },

    validateInput: function () {
        if (this.state.fullname == null || this.state.fullname.trim() == "") {
            return "Nhập họ tên!";
        } else {
            let res = this.state.fullname.trim().split(" ");
            if (res.length < 2) {
                return "Họ tên phải gồm 2 từ trở lên!";
            } else {
                if (OHModel.checkSpecialCharacters(this.state.fullname)) {
                    return "Họ tên không được chứa ký tự đặc biệt!";
                }
            }
        }
        if (this.state.sex == null || this.state.sex == -1 || this.state.sex == "") {
            return "Chọn giới tính!";
        }
        if (this.state.birthday == "" || this.state.birthday == "Invalid Date") {
            return "Nhập ngày sinh!";
        }
        if (this.state.phonenumber == null || this.state.phonenumber == "") {
            return "Nhập số điện thoại!";
        } else if (this.state.phonenumber.length < 8) {
            return "Số điện thoại phải hơn 7 chữ số!";
        } else {
            let filter = /^[0-9-+]+$/;
            if (filter.test(this.state.phonenumber) == false) {
                return "Số điện thoại không hợp lệ!";
            }
        }
        if (this.state.identity != null && this.state.identity != "") {
            if (this.state.identity.length == 9 || this.state.identity.length == 12) {
                // true
                let filter = /^[0-9]+$/;
                if (filter.test(this.state.identity) == false) {
                    return "Chứng minh nhân dân không hợp lệ!";
                }
            } else {
                return "Chứng minh nhân dân phải 9 hoặc 12 chữ số!";
            }
        }
        if (this.state.relationship == "") {
            return "Chọn mối quan hệ!";
        }
        if (this.state.relationship == 'son' || this.state.relationship == 'daughter') {
            if (this.state.gurdian == null || this.state.gurdian.trim() == "") {
                return "Nhập họ tên người giám hộ!";
            } else {
                let res = this.state.gurdian.trim().split(" ");
                if (res.length < 2) {
                    return "Họ tên người giám hộ phải gồm 2 từ trở lên!";
                } else {
                    if (OHModel.checkSpecialCharacters(this.state.gurdian)) {
                        return "Họ tên người giám hộ không được chứa ký tự đặc biệt!";
                    }
                }
            }
        }
        if (this.state.province == null || this.state.province == "") {
            return "Chọn Tỉnh/Thành";
        }
        if (this.state.district == null || this.state.district == "") {
            return "Chọn Quận/Huyện";
        }
        if (this.state.listWard.length > 0 && (this.state.ward == null || this.state.ward == "")) {
            return "Chọn Phường/Xã";
        }
        if (this.state.address == null || this.state.address == "") {
            return "Nhập Số nhà, đường, thôn, ấp...";
        }
        return '';
    },

    onPressSave: function () {
        Keyboard.dismiss();
        var error = this.validateInput();
        if (error != "") {
            this.ohView.showAlertBarMessage(error);
        } else {
            if (this.state.numberInsur != '') {
                this.getCheckInsurance();
            } else {
                this.ohView.showProgressBar();
                this.postData();
            }
        }
    },

    postData: function () {
        let method = 'POST';
        let url = OHConfig.ohDomain + '/profiles';
        if (this.isEdit) {
            method = 'PUT';
            url = OHConfig.ohDomain + '/profiles/' + this.state.profileId;
        }
        let _body = {
            "user": this.state.user,
            "relationship": this.state.relationship,
            "sex": this.state.sex,
            "birthday": this.state.birthday,
            "name": this.state.fullname,
            "num_insurance": this.state.numberInsur,
            "identity_num": this.state.identity,
            "phone": this.state.phonenumber,
            "address": this.state.address,
            "province": this.state.province,
            "district": this.state.district,
            "ward": this.state.ward,
            "gurdian_name": this.state.gurdian
        };

        // only update hong_duc or drkhoa
        if (this.lastPatCode == 'hong_duc') {
            if (this.state.patCodeHongDuc != '') {
                _body.his_profile = {
                    "patient_code": this.state.patCodeHongDuc
                };
            }
        } else {
            if (this.state.patCodeDrKhoa != '') {
                _body.drkhoa = {
                    "patient_code": this.state.patCodeDrKhoa
                };
            }
        }

        if (this.state.patCodeNhiDong != '') {
            _body.nhi_dong = {
                "patient_code": this.state.patCodeNhiDong
            }
        }
        if (this.state.patCodeUngBuou != '') {
            _body.ung_buou = {
                "patient_code": this.state.patCodeUngBuou
            }
        }

        OHModel.sendMsgToBackend(url, _body, method, (response) => this.receivedAddData(response));
    },

    receivedAddData: function (response) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        if (response.result == "true") {
            let mess = 'Đã thêm hồ sơ!';
            let resss = response.one_health_msg;
            if (this.isEdit) {
                mess = 'Đã cập nhật hồ sơ!';
                if (this.state.relationship == 'owner') {
                    this.updateProfileLocal(resss);
                }
            }
            if (this.props.parameters.userInfoCallback) {
                let profile = {
                    "profileId": resss._id,
                    "last_name": resss.last_name,
                    "first_name": resss.first_name,
                    "relationship": this.state.relationship,
                    "sex": this.state.sex,
                    "birthday": this.state.birthday,
                    "num_insurance": this.state.numberInsur,
                    "identity_num": this.state.identity,
                    "phone": this.state.phonenumber,
                    "address": this.state.address,
                    "province": this.state.province,
                    "district": this.state.district,
                    "ward": this.state.ward,
                    "textProvince": this.state.textProvince,
                    "textDistrict": this.state.textDistrict,
                    "textWard": this.state.textWard
                };
                this.props.parameters.userInfoCallback(profile);
                this.props.navigator.pop();
            } else if (this.props.parameters.mainCallback) {
                this.props.parameters.mainCallback();
                this.setTimeout(() => {
                    if (this.ohView !== null) {
                        this.ohView.showAlertView(
                            "Thành công",
                            mess,
                            ["ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {
                                    this.props.navigator.pop();
                                }
                            }, false, null, true
                        );
                    }
                }, 800);
            }
        } else {
            let mess = 'Không thể kết nối đến hệ thống!';
            if (response.error && response.error.message) {
                mess = response.error.message;
            }
            if (this.ohView) {
                this.setTimeout(() => {
                    this.ohView.showAlert("Thông báo", mess, ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );
                }, 500);
            }
        }
    },

    getProfileOwner: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != '' && lastname && lastname != '') {
                if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Bạn có muốn thêm thông tin Người giám hộ (họ tên, số điện thoại, địa chỉ) từ hồ sơ của bạn vào hồ sơ này?",
                        ["ĐỒNG Ý", "HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.setState({
                                    gurdian: OHModel.getFullName_2(firstname, lastname),
                                    phonenumber: username,
                                    province: province,
                                    district: district,
                                    ward: ward,
                                    address: address
                                });
                                this.getProvince();
                                if (district && province) {
                                    this.getDistrict(province);
                                }
                                if (ward && district) {
                                    this.getWard(district);
                                }
                            }
                        }
                    );
                }
            }
        });
    },

    updateProfileLocal: function (resss) {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            OHModel.setDatabaseUserInfo(username,
                resss.first_name,
                resss.last_name,
                this.state.sex,
                email,
                this.state.birthday,
                type,
                this.state.address,
                this.state.ward,
                this.state.district,
                this.state.province,
                avatar);
            this.setTimeout(() => {
                OHReactToNative.broadcastData("updateProfile", "{}");
                OHReactToNative.broadcastData("reloadProfile", JSON.stringify({ type: "reload" }));
            }, 600);
        });
    },

    onSelectedSex: function (value) {
        console.log("onSelectedSex");
        this.setState({
            sex: value,
        });
    },

    onSelectedRelationship: function (value) {
        this.setState({
            relationship: value
        }, () => {
            if (value == 'son' || value == 'daughter') {
                this.getProfileOwner();
            }
        });
    },

    onDateChangeBirthday: function (date, isValid) {
        if (isValid) {
            this.setState({
                birthday: OHModel.formatStringToDate(date),
            });
        }
    },

    onChangeTextGurdian: function (text) {
        this.setState({
            gurdian: text
        });
    },

    onChangeTextFullName: function (text) {
        this.setState({
            fullname: text
        });
    },

    onChangeTextPhone: function (text) {
        this.setState({
            phonenumber: text
        });
    },

    onChangeTextIdentity: function (text) {
        this.setState({
            identity: text
        });
    },

    onChangeTextNumberInsur: function (text) {
        this.setState({
            numberInsur: text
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
                textWard: "",
                listWard: []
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

    onPressQRCode: function (ref) {
        OHReactToNative.checkCameraPermission((resultCamera) => {
            if (resultCamera) {
                this.openQRCode(ref);
            } else {
                if (this.ohView) {
                    if (this.ohView) {
                        this.ohView.showAlert(
                            "Thông báo",
                            "Bạn chưa mở quyền truy cập camera. Hãy vào cài đặt để bật tính năng này.",
                            ["CÀI ĐẶT", "HỦY"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {
                                    OHReactToNative.gotoSettingPermission();
                                }
                                else {
                                }
                            }
                        );
                    }
                }
            }
        });
    },

    openQRCode: function (ref) {
        let data = {
            decs: 'Vui lòng đặt QR Code trước ống kính',
            ref: ref
        };
        OHContext.startActivity("QRCodeRoot", data);
    },

    onPressApply: function (item, hospital) {
        let code = item.patient_code ? item.patient_code : '';
        let name = item.name ? item.name : this.state.fullname;
        let sex = (item.sex) ? (item.sex == 'male' ? 1 : 2) : this.state.sex;
        let phone = item.phone ? item.phone : this.state.phonenumber;

        let strBD = item.birthday ? item.birthday : '';
        let newBD = '';
        if (strBD && strBD.length == 10) {
            let arrTemp = strBD.split(/[-/]+/);             // split '-' or '/'
            if (arrTemp.length == 3) {
                if (hospital.key == 'hong_duc' || hospital.key == 'drkhoa') {           // hong_duc : 1955-05-22
                    newBD = arrTemp[0];
                    if (arrTemp[1] == '00') {
                        newBD += '/01';
                    } else {
                        newBD += '/' + arrTemp[1];
                    }
                    if (arrTemp[2] == '00') {
                        newBD += '/01';
                    } else {
                        newBD += '/' + arrTemp[2];
                    }
                }
            }
        } else {
            newBD = strBD;
        }

        let province = item.province ? item.province : this.state.province;
        let district = item.district ? item.district : this.state.district;
        let ward = item.ward ? item.ward : this.state.ward;
        let address = item.address ? item.address : this.state.address;

        if (hospital.key == 'hong_duc') {
            this.lastPatCode = 'hong_duc';
        } else if (hospital.key == 'drkhoa') {
            this.lastPatCode = 'drkhoa';
        }

        this.setState({
            patCodeHongDuc: (hospital.key == 'hong_duc') ? code : this.state.patCodeHongDuc,
            patCodeDrKhoa: (hospital.key == 'drkhoa') ? code : this.state.patCodeDrKhoa,
            patCodeNhiDong: (hospital.key == 'nhi_dong') ? code : this.state.patCodeNhiDong,
            patCodeUngBuou: (hospital.key == 'ung_buou') ? code : this.state.patCodeUngBuou,
            fullname: name,
            birthday: ((newBD.length == 10) ? new Date(newBD) : (newBD == '' ? this.state.birthday : '')),
            sex: sex,
            phonenumber: phone,
            province: province,
            district: district,
            ward: ward,
            address: address
        }, () => {
            if (province) {
                this.getProvince();
                if (district && province) {
                    this.getDistrict(province);
                }
                if (ward && district) {
                    this.getWard(district);
                }
            }
        });
    },

    render() {
        let yesterday = OHModel.getYesterday();
        let textPhone = (this.state.relationship == 'son' || this.state.relationship == 'daughter') ? 'Số điện thoại người giám hộ' : 'Số điện thoại';
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={{ paddingBottom: 10 }}>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2 - (40), marginTop: 15, marginLeft: 0, marginRight: 10 }} isFocused={(this.state.numberInsur != null && this.state.numberInsur.length > 0)} floatingLabel>
                                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Bảo hiểm y tế'}</Label>
                                    <Input style={{ color: 'black' }} maxLength={25} value={this.state.numberInsur} onChangeText={(t) => this.onChangeTextNumberInsur(t)} />
                                </Item>
                                <TouchableOpacity onPress={() => this.onPressQRCode('bhyt')}>
                                    <Image style={{ width: 40, height: 40, resizeMode: 'cover' }} source={require('../../../image/qrcode/icon_qrcode2.png')} />
                                </TouchableOpacity>
                            </View>
                            {
                                (this.isEdit && this.oldRelationship == 'owner') ? null : (
                                    <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                        <OHSelect text={'Mối quan hệ'} star={true} list={this.relationshipList} valueSelected={this.state.relationship} navigator={this.props.navigator} onSelected={(v) => this.onSelectedRelationship(v)} />
                                    </View>
                                )
                            }
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.fullname != null && this.state.fullname.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Họ tên'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Label>
                                <Input style={{ color: 'black' }} maxLength={75} value={this.state.fullname} onChangeText={(t) => this.onChangeTextFullName(t)} />
                            </Item>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <OHSelect text={'Giới tính'} star={true} list={this.sexList} valueSelected={this.state.sex} navigator={this.props.navigator} onSelected={(v) => this.onSelectedSex(v)} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <OHInputTextDateTime placeholder={'Ngày sinh (DD/MM/YYYY)'} star={true} maxDate={yesterday} value={OHModel.formatDate(this.state.birthday)} onTextChanged={(date, isValid) => this.onDateChangeBirthday(date, isValid)} />
                            </View>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 15, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.phonenumber != null && this.state.phonenumber.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{textPhone}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Label>
                                <Input style={{ color: 'black' }} maxLength={10} keyboardType={'phone-pad'} value={this.state.phonenumber} onChangeText={(t) => this.onChangeTextPhone(t)} />
                            </Item>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 15, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.identity != null && this.state.identity.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Chứng minh nhân dân'}</Label>
                                <Input style={{ color: 'black' }} maxLength={12} keyboardType={'phone-pad'} value={this.state.identity} onChangeText={(t) => this.onChangeTextIdentity(t)} />
                            </Item>
                            {
                                (this.state.relationship == 'son' || this.state.relationship == 'daughter') ? (
                                    <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 15, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.gurdian != null && this.state.gurdian.length > 0)} floatingLabel>
                                        <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Họ tên người giám hộ'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Label>
                                        <Input style={{ color: 'black' }} maxLength={75} value={this.state.gurdian} onChangeText={(t) => this.onChangeTextGurdian(t)} />
                                    </Item>
                                ) : null
                            }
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
                            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 50, width: widthScreen - 40, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 15, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}
                                    onPress={() => this.onPressSearchCode('hong_duc', 'Hồng Đức')}>
                                    <View style={{ flex: 1, flexDirection: 'column' }}>
                                        <Label style={{ color: OHConfig.textColorPlaceHolder, fontSize: (this.state.patCodeHongDuc != '') ? 14 : 16 }}>{'Mã hồ sơ Hồng Đức'}</Label>
                                        {
                                            (this.state.patCodeHongDuc != '') ? (
                                                <Label style={{ marginTop: 5, color: 'black' }}>{this.state.patCodeHongDuc}</Label>
                                            ) : null
                                        }
                                    </View>
                                    <Image style={{ width: 24, height: 24, resizeMode: 'cover', tintColor: OHConfig.secondTextColor }} source={require("../../../image/homepage/ic_search.png")} />
                                </TouchableOpacity>
                            </View>
                            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 50, width: widthScreen - 40, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 15, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}
                                    onPress={() => this.onPressSearchCode('drkhoa', 'Dr.Khoa')}>
                                    <View style={{ flex: 1, flexDirection: 'column' }}>
                                        <Label style={{ color: OHConfig.textColorPlaceHolder, fontSize: (this.state.patCodeDrKhoa != '') ? 14 : 16 }}>{'Mã hồ sơ Dr.Khoa'}</Label>
                                        {
                                            (this.state.patCodeDrKhoa != '') ? (
                                                <Label style={{ marginTop: 5, color: 'black' }}>{this.state.patCodeDrKhoa}</Label>
                                            ) : null
                                        }
                                    </View>
                                    <Image style={{ width: 24, height: 24, resizeMode: 'cover', tintColor: OHConfig.secondTextColor }} source={require("../../../image/homepage/ic_search.png")} />
                                </TouchableOpacity>
                            </View>
                            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 50, width: widthScreen - 40, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 15, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}
                                    onPress={() => this.onPressSearchCode('nhi_dong', 'Nhi Đồng 2')}>
                                    <View style={{ flex: 1, flexDirection: 'column' }}>
                                        <Label style={{ color: OHConfig.textColorPlaceHolder, fontSize: (this.state.patCodeNhiDong != '') ? 14 : 16 }}>{'Mã hồ sơ Nhi Đồng 2'}</Label>
                                        {
                                            (this.state.patCodeNhiDong != '') ? (
                                                <Label style={{ marginTop: 5, color: 'black' }}>{this.state.patCodeNhiDong}</Label>
                                            ) : null
                                        }
                                    </View>
                                    <Image style={{ width: 24, height: 24, resizeMode: 'cover', tintColor: OHConfig.secondTextColor }} source={require("../../../image/homepage/ic_search.png")} />
                                </TouchableOpacity>
                            </View>
                            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 50, width: widthScreen - 40, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 15, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}
                                    onPress={() => this.onPressSearchCode('ung_buou', 'Ung Bướu')}>
                                    <View style={{ flex: 1, flexDirection: 'column' }}>
                                        <Label style={{ color: OHConfig.textColorPlaceHolder, fontSize: (this.state.patCodeUngBuou != '') ? 14 : 16 }}>{'Mã hồ sơ Ung Bướu'}</Label>
                                        {
                                            (this.state.patCodeUngBuou != '') ? (
                                                <Label style={{ marginTop: 5, color: 'black' }}>{this.state.patCodeUngBuou}</Label>
                                            ) : null
                                        }
                                    </View>
                                    <Image style={{ width: 24, height: 24, resizeMode: 'cover', tintColor: OHConfig.secondTextColor }} source={require("../../../image/homepage/ic_search.png")} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressSave()}>
                    <Text style={{ color: 'white' }}>{'LƯU'}</Text>
                </Button>
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
});

module.exports = OHAccountRelativeAdd;
AppRegistry.registerComponent('OHAccountRelativeAdd', () => OHAccountRelativeAdd);
