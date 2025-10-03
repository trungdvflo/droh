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
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import OHLoading from '../../component/OHLoading';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');
var OHNullScreen = require('../../component/OHNullScreen');

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHAppointmentUserInfo = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });

        return {
            listProfile: [],
            isLoading: true
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Khám tại nhà - Danh sách hồ sơ người thân');
        AppEventsLogger.logEvent(FacebookAppEventKeys.KTN_DS_HSNT,{note: FacebookAppEventKeys.KTN + ', ' + FacebookAppEventKeys.DS + ', ' + FacebookAppEventKeys.HSNT})
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendProfiles();
        }, 800);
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
                listProfile: responseData.one_health_msg.list,
                isLoading: false
            });
        } else {
            this.setState({
                listProfile: [],
                isLoading: false
            });
        }
    },

    gotoRegisterInfo: function () {
        this.props.navigator.push({
            title: "Đăng ký thông tin",
            name: 'OHAccountRelativeAdd',
            component: require('../Main/Account/OHAccountRelativeAdd'),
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
            if(this.ohView && this.ohView !== null){
                this.ohView.showAlertView(
                    "Thành công",
                    "Đã thêm hồ sơ!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.goToPayment(profile);
                        }
                    }, false, null, true
                );
            } else {
                this.goToPayment(profile);
            }
        }, 1000);
    },

    goToPayment: function (profile) {
        let param = this.props.parameters;
        this.props.navigator.push({
            title: "Thông tin lịch khám",
            name: 'OHAppointmentPayment',
            component: require('./OHAppointmentPayment'),
            passProps: {
                parameters: {
                    doctorSchedule: (param && param.doctorSchedule) ? param.doctorSchedule : '',
                    date: (param && param.date) ? param.date : '',
                    specialityId: (param && param.specialityId) ? param.specialityId : '',
                    appointmentId: (param && param.appointmentId) ? param.appointmentId : '',
                    reason: (param && param.reason) ? param.reason : '',

                    profileId: profile.profileId,
                    relationship: profile.relationship,
                    sex: profile.sex,
                    birthday: profile.birthday,
                    firstname: profile.first_name,
                    lastname: profile.last_name,
                    phonenumber: profile.phone,
                    province: profile.province,
                    textProvince: profile.textProvince,
                    district: profile.district,
                    textDistrict: profile.textDistrict,
                    ward: profile.ward,
                    textWard: profile.textWard,
                    address: profile.address
                }
            }
        });
    },

    onPressNext: function (itemData) {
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

        let param = this.props.parameters;
        this.props.navigator.push({
            title: "Thông tin lịch khám",
            name: 'OHAppointmentPayment',
            component: require('./OHAppointmentPayment'),
            passProps: {
                parameters: {
                    doctorSchedule: (param && param.doctorSchedule) ? param.doctorSchedule : '',
                    date: (param && param.date) ? param.date : '',
                    specialityId: (param && param.specialityId) ? param.specialityId : '',
                    appointmentId: (param && param.appointmentId) ? param.appointmentId : '',
                    reason: (param && param.reason) ? param.reason : '',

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
                    address: address
                }
            },
        });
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

        return (
            <TouchableOpacity onPress={() => { this.onPressNext(item) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14, fontWeight: 'bold'}} numberOfLines={1}>{name}</Text>
                        </View>
                        {
                            (sex.trim() != "") ? (
                                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                    <Icon name={ sex == 'Nam' ? "md-male" : "md-female" } style={styles.icon} />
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
                    </View>
                    <View style={{ marginLeft: 10 }}>
                        <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }}
                            source={require('../../image/homepage/ic_next_oh.png')} />
                    </View>
                </View>
            </TouchableOpacity>
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={{ flex: 1 }}>
                <OHNullScreen text={'Chưa có hồ sơ'} backgroundColor={'white'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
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

    render() {
        let view = null;
        if(this.state.listProfile.length > 0){
            view = this.renderListData();
        } else if(this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'⚬ Vui lòng chọn thông tin bệnh nhân.'}</Text>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'⚬ Hoặc đăng ký mới '}</Text>
                        <TouchableOpacity onPress={() => { this.gotoRegisterInfo() }}>
                            <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{'TẠI ĐÂY.'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {view}
            </OHView>
        );
    }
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

module.exports = OHAppointmentUserInfo;
AppRegistry.registerComponent('OHAppointmentUserInfo', () => OHAppointmentUserInfo);
