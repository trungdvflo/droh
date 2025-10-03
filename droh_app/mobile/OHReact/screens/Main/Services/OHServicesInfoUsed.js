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
    ListView,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';

var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHContext = require('../../../controls/OHContext');
var OHAccountRelativePatientCode = require("../../../screens/Main/Account/OHAccountRelativePatientCode");

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHServicesInfoUsed = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.itemSelected = null;
        this.isUpdate = false;
        return {
            listProfile: this.props.parameters.listProfile,
            reload: false,
            isShowPC: false,
            dataPC: []
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.CTDV_DS_TTBN_DA_DAT_DICH_VU,{note:FacebookAppEventKeys.CTDV + ', ' + FacebookAppEventKeys.DS + ', ' + FacebookAppEventKeys.TTBN}) 
        tracker.trackScreenView('Chi tiết dịch vụ - Danh sách thông tin bệnh nhân đã đặt dịch vụ');
    },

    componentDidMount: function () {

    },

    sendMsgToBackendProfiles: function () {
        var url = OHConfig.ohDomain + '/profiles';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProfiles);
    },

    onDataReceivedProfiles: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg
            && responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
            this.setState({
                listProfile: responseData.one_health_msg.list
            });
        } else {
            this.setState({
                listProfile: []
            });
        }
    },

    gotoRegisterInfo: function () {
        this.props.navigator.push({
            title: "Đăng ký thông tin",
            name: 'OHAccountRelativeAdd',
            component: require('../Account/OHAccountRelativeAdd'),
            passProps: {
                parameters: {
                    userInfoCallback: this.messageResult,
                }
            }
        });
    },

    messageResult: function (profile) {
        this.sendMsgToBackendProfiles();

        setTimeout(() => {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thông báo",
                "Đã thêm hồ sơ mới!",
                ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                },
                false,
                null,
                true
            );}
        }, 1000);
    },

    onPressNext: function (itemData) {
        this.itemSelected = itemData;
        this.isUpdate = false;

        let pat_code = (itemData.his_profile && itemData.his_profile.patient_code && itemData.his_profile.patient_code != '') ? itemData.his_profile.patient_code : '';
        if (pat_code == '') {
            this.getCheckPatientCode();
        } else {
            this.gotoNextPage();
        }
    },

    gotoNextPage: function () {
        let itemData = this.itemSelected;

        let address = '';
        let province = '';
        let textProvince = '';
        let district = '';
        let textDistrict = '';
        let ward = '';
        let textWard = '';
        let phone = (itemData.phone && itemData.phone != 'false') ? itemData.phone : '';
        if (phone == '') {
            phone = (itemData.phones && itemData.phones.length > 0) ? itemData.phones[0] : '';
        }

        if (itemData.location) {
            let loc = itemData.location;
            address = loc.address ? loc.address : "";
            ward = (loc.ward && loc.ward.ward_id) ? loc.ward.ward_id : "";
            textWard = (loc.ward && loc.ward.vi_name) ? loc.ward.vi_name : "";
            district = (loc.district && loc.district.district_id) ? loc.district.district_id : "";
            textDistrict = (loc.district && loc.district.vi_name) ? loc.district.vi_name : "";
            province = (loc.province && loc.province.province_id) ? loc.province.province_id : "";
            textProvince = (loc.province && loc.province.vi_name) ? loc.province.vi_name : "";
        }

        //-- check service is package --
        let screen_name = 'OHServicesPayment';
        let screen_path = require('./OHServicesPayment');
        if (this.props.parameters.item &&
            this.props.parameters.item.categoryType &&
            this.props.parameters.item.categoryType == 'examination') {
            screen_name = 'OHServicesPaymentPackage';
            screen_path = require('./OHServicesPaymentPackage');
        }

        this.props.navigator.push({
            title: "Thông tin thanh toán",
            name: screen_name,
            component: screen_path,
            passProps: {
                parameters: {
                    profileId: itemData._id,
                    relationship: (itemData.relationship ? itemData.relationship : ''),
                    sex: itemData.sex,
                    birthday: itemData.birthday,
                    firstname: itemData.first_name,
                    lastname: itemData.last_name,
                    phonenumber: phone,
                    province: province,
                    textProvince: textProvince,
                    district: district,
                    textDistrict: textDistrict,
                    ward: ward,
                    textWard: textWard,
                    address: address,
                    item: this.props.parameters.item
                }
            },
        });
    },

    // check exist patient code
    getCheckPatientCode: function () {
        this.ohView.showProgressBar();

        let name = OHModel.getFullName(this.itemSelected);
        let sex = this.itemSelected.sex ? this.itemSelected.sex : "";
        let birthday = this.itemSelected.birthday ? this.itemSelected.birthday : "";
        let identity = this.itemSelected.identity_num ? this.itemSelected.identity_num : "";

        let url = OHConfig.ohDomain + '/profiles/check-info?';
        url += 'name=' + encodeURIComponent(name);
        url += '&birthday=' + encodeURIComponent(birthday);
        url += '&sex=' + (sex == 1 ? 'male' : 'female');
        if (identity != '') {
            url += '&identity_num=' + encodeURIComponent(identity);
        }
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedCheckPatientCode);
    },

    receivedCheckPatientCode: function (response) {
        this.ohView.hideProgressBar();

        if (response.result == "true" && response.one_health_msg) {
            let resData = response.one_health_msg;
            if (resData.length > 0) {
                setTimeout(() => {
                    this.setState({
                        isShowPC: true,
                        dataPC: resData
                    });
                }, 500);
            } else {
                if (this.isUpdate) {
                    setTimeout(() => {
                        if(this.ohView !== null){
            this.ohView.showAlertView(
                            "Thông báo",
                            "Không tìm thấy hồ sơ của bạn ở bệnh viện đa khoa Hồng Đức!",
                            ["ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {

                                }
                            },
                            false,
                            null,
                            true
                        );}
                    }, 500);
                } else {
                    this.gotoNextPage();
                    this.updateProfileWithNewPatientCode("new");
                }
            }
        } else {
            let message = 'Không kết nối được với hệ thống!';
            if (response.error && response.error.message) {
                message = response.error.message;
            }
            setTimeout(() => {
                if(this.ohView !== null){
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
                );}
            }, 500);
        }
    },

    updateProfileWithNewPatientCode: function (patCode) {
        let address = '';
        let ward = '';
        let district = '';
        let province = '';
        if (this.itemSelected.location) {
            let loc = this.itemSelected.location;
            address = loc.address ? loc.address : "";
            ward = (loc.ward && loc.ward.ward_id) ? loc.ward.ward_id : "";
            district = (loc.district && loc.district.district_id) ? loc.district.district_id : "";
            province = (loc.province && loc.province.province_id) ? loc.province.province_id : "";
        }

        let method = 'PUT';
        let url = OHConfig.ohDomain + '/profiles/' + this.itemSelected._id;
        let _body = {
            "address": address,
            "province": province,
            "district": district,
            "ward": ward,
            "his_profile": {
                "patient_code": patCode
            }
        };
        OHModel.sendMsgToBackend(url, _body, method, (response) => {
            // update profile
            if (response.result == "true") {
                this.sendMsgToBackendProfiles();
            }
        });
    },

    onPressUpdatePatientCode: function (itemData) {
        this.itemSelected = itemData;
        this.isUpdate = true;
        this.getCheckPatientCode();
    },

    onPressDelete: function () {
        this.setState({
            isShowPC: false
        }, () => {
            this.updateProfileWithNewPatientCode("");
        });
    },

    onPressSkip: function (pat_code) {
        this.setState({
            isShowPC: false
        }, () => {
            this.gotoNextPage();
            if(pat_code == ''){
                this.updateProfileWithNewPatientCode("new");
            }
        });
    },

    onPressSelected: function (patCode) {
        this.setState({
            isShowPC: false
        }, () => {
            this.updateProfileWithNewPatientCode(patCode);
        });
    },

    // ============= ============== ================= =============== ===========

    renderServiceInfo: function () {
        var item = this.props.parameters.item;
        var img = (item && item.service_img && item.service_img.url) ? item.service_img.url : "";
        var title = (item && item.title) ? item.title : ""
        var price = (item && item.price) ? item.price : 0
        var provider = (item && item.provider && item.provider.name) ? item.provider.name : ""
        return (
            <View style={{ width: widthScreen, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Image style={{ width: widthScreen / 3, height: (widthScreen / 3) * 2 / 3, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', resizeMode: 'cover' }} source={{ uri: img }} />
                <View style={{ flex: 1, minHeight: (widthScreen / 3) * 2 / 3, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <Text style={{ color: OHConfig.textColor, fontWeight: 'bold', fontSize: 14 }} numberOfLines={3}>{title}</Text>
                    <Text style={{ color: OHConfig.OHColor, fontSize: 14 }}>{OHModel.formatNumberToMoney(price) + "đ"}</Text>
                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={1}>{provider}</Text>
                </View>
            </View>
        );
    },

    renderItemData: function (item) {
        let name = OHModel.getFullName(item);
        let relationship = OHModel.getRelationshipName(item.relationship);
        let sex = item.sex ? OHModel.getNameSex(item.sex) : "";
        let yearold = item.birthday ? OHModel.getYearOld(item.birthday) : "";
        let phone = (item.phone && item.phone != 'false') ? item.phone : '';
        if (phone == '') {
            phone = (item.phones && item.phones.length > 0) ? item.phones[0] : '';
        }

        let address = '';
        if (item.location) {
            let loc = item.location;
            address = loc.address ? (loc.address + " ") : "";
            address += (loc.ward && loc.ward.vi_name) ? (loc.ward.vi_name + " ") : "";
            address += (loc.district && loc.district.vi_name) ? (loc.district.vi_name + " ") : "";
            address += (loc.province && loc.province.vi_name) ? (loc.province.vi_name + " ") : "";
        }

        let pat_code = (item.his_profile && item.his_profile.patient_code && item.his_profile.patient_code != '') ? item.his_profile.patient_code : '';

        return (
            <TouchableOpacity onPress={() => { this.onPressNext(item) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14, fontWeight: 'bold' }} numberOfLines={1}>{name}</Text>
                        </View>
                        {
                            (sex.trim() != "") ? (
                                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                    <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (yearold.trim() != "") ? (
                                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                    <Icon name="md-calendar" style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{yearold}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Icon name="md-people" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{relationship}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Icon name="md-call" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Icon name="md-pin" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={2} >{address}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                            <Icon name="md-barcode" style={styles.icon} />
                            {
                                (pat_code != '') ? (
                                    <Text style={{ color: OHConfig.colorCancel, fontSize: 14, marginRight: 10 }} >{pat_code}</Text>
                                ) : null
                            }
                            <TouchableOpacity style={{ borderRadius: 12, borderColor: OHConfig.OHColor, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 3 }}
                                onPress={() => this.onPressUpdatePatientCode(item)}>
                                <Text style={{ color: OHConfig.OHColor, fontSize: 14 }} >{'CẬP NHẬT'}</Text>
                            </TouchableOpacity>
                        </View>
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
        );
    },

    renderListData: function () {
        let listData = this.state.listProfile;
        var dataSource = this.ds.cloneWithRows(listData);
        return (
            <ListView
                dataSource={dataSource}
                keyExtractor={(item, index) => index}
                renderRow={(item) => this.renderItemData(item)}
                style={{ flex: 1 }}
                enableEmptySections={true}
            />
        );
    },

    renderModalPatientCode: function () {
        let pat_code = (this.itemSelected && this.itemSelected.his_profile && this.itemSelected.his_profile.patient_code && this.itemSelected.his_profile.patient_code != '') ? this.itemSelected.his_profile.patient_code : '';
        return (
            <Modal
                animationType={'slide'}
                transparent={true}
                visible={this.state.isShowPC}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, marginTop: (Platform.OS == 'ios' ? 30 : 0), backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingTop: 20, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: 'white' }}>
                        <OHAccountRelativePatientCode data={this.state.dataPC} next={this.onPressSelected} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") ? 20 : 0 }}>
                            {
                                (pat_code != '') ? (
                                    <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, backgroundColor: OHConfig.colorCancel }}
                                        onPress={() => this.onPressDelete()}>
                                        <Text style={{ fontSize: 16, color: 'white' }}>{'XÓA MÃ'}</Text>
                                    </TouchableOpacity>
                                ) : null
                            }
                            <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, backgroundColor: OHConfig.OHColor }}
                                onPress={() => this.onPressSkip(pat_code)}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'BỎ QUA'}</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={{ position: 'absolute', top: 10, right: 20 }} onPress={() => { this.setState({ isShowPC: false }); }}>
                            <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../../image/socialnetwork/ic_close_red.png")} />
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {this.renderServiceInfo()}
                <View style={{ flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'⚬ Chọn thông tin người dùng.'}</Text>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'⚬ Hoặc đăng ký mới '}</Text>
                        <TouchableOpacity onPress={() => { this.gotoRegisterInfo() }}>
                            <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{'TẠI ĐÂY.'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {this.renderListData()}
                {this.renderModalPatientCode()}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
        backgroundColor: 'white'
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor,
    },
});

module.exports = OHServicesInfoUsed;
AppRegistry.registerComponent('OHServicesInfoUsed', () => OHServicesInfoUsed);
