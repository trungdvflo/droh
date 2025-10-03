/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/18/17
 * Time: 3:39 PM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import Moment from 'moment';
import DatePicker from 'react-native-datepicker';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHView = require('../../../component/OHView');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHFloatingLabel = require('../../../component/OHFloatingLabel');
var OHSelect = require('../../../component/OHSelect');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var InfoPersonal = createReactClass({

    getDefaultProps: function () {
        return {
            dataUserInfo: {},
            birthday: null
        };
    },

    getInitialState: function () {
        let dataUserInfo = this.props.dataUserInfo;
        return {
            dataUserInfo: dataUserInfo,
            province: -1,
            district: -1,
            ward: -1,
            textProvince: "",
            textDistrict: "",
            textWard: "",
            listProvince: [],
            listDistrict: [],
            listWard: [],
            sex: -1,
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Thông tin cá nhân');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        this.getProvince();
    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps(newProps = {}) {
        if (newProps.dataUserInfo && newProps.dataUserInfo != this.props.dataUserInfo) {
            this.updateInfoUser(newProps.dataUserInfo);
        }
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

    onSelectedSex: function (value, text) {
        this.setState({
            sex: value
        });
    },

    onSelectedProvince: function (value, text) {
        if (!this.state.listProvince || this.state.listProvince.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Tỉnh/Thành");
        } else {
            this.setState({
                province: value,
                textProvince: text,
                district: -1,
                textDistrict: "",
                ward: -1,
                textWard: ""
            });
            this.getDistrict(value)
        }
    },

    onSelectedDistrict: function (value, text) {
        if (!this.state.listDistrict || this.state.listDistrict.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
        } else {
            this.setState({
                district: value,
                textDistrict: text,
                ward: -1,
                textWard: ""
            });
        }
        this.getWard(value);
    },

    onSelectedWard: function (value, text) {
        if (!this.state.listWard || this.state.listWard.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
        } else {
            this.setState({
                ward: value,
                textWard: text
            });
        }
    },

    updateInfoUser: function (dataUserInfo) {
        var province = (dataUserInfo && dataUserInfo.province) ? dataUserInfo.province : "";
        var district = (dataUserInfo && dataUserInfo.district) ? dataUserInfo.district : "";
        var ward = (dataUserInfo && dataUserInfo.ward) ? dataUserInfo.ward : "";
        this.getDistrict(province);
        this.getWard(district);
        this.setState({
            dataUserInfo: dataUserInfo,
            province: province,
            district: district,
            ward: ward,
            sex: dataUserInfo.sex
        });
    },

    onDateChangeBirthday: function (date) {
        this.setState({
            birthday: new Date(Moment(date, "DD/MM/YYYY")),
        });
    },

    showDatePicker: function () {
        var date = this.state.date;
        this.picker.showDatePicker(date, (d) => {
            this.setState({ date: d });
        });
    },

    onPress() {

        if(!this.ohFloatingLastName.getValue().trim()) {
            this.ohView.showAlertBarMessage("Họ không được để trống");
            return;
        }
        if(!this.ohFloatingFirstName.getValue().trim()) {
            this.ohView.showAlertBarMessage("Tên không được để trống");
            return;
        }

        if (!this.state.province || this.state.province.length == 0 || this.state.province == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
            return;
        }
        if (!this.state.district || this.state.district.length == 0 || this.state.district == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
            return;
        }
        if (!this.state.ward || this.state.ward.length == 0 || this.state.ward == -1) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Phường/Xã");
            return;
        }
        var _body = {
            "user": {
                "first_name": this.ohFloatingFirstName.getValue(),
                "last_name": this.ohFloatingLastName.getValue(),
                "sex": this.ohSelectedSex.getValue().value,
                "email": this.ohFloatingEmail.getValue(),
                "birthday": this.state.birthday,
                "address": this.ohFloatingAddress.getValue(),
                "province": this.state.province,
                "district": this.state.district,
                "ward": this.state.ward,
            }
        };
        if (this.props.sendMsgToBackendSave) {
            this.props.sendMsgToBackendSave(_body);
        }
    },

    render() {
        let { dataUserInfo } = this.state;
        OHModel.ShowFullLog("InfoPersonal.js-InfoPersonal-render-dataUserInfo: " + JSON.stringify(dataUserInfo));
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style={{ backgroundColor: 'white' }}>
                            <View style={{ paddingBottom: 10 }}>
                                <OHFloatingLabel
                                    ref={ref => { this.ohFloatingLastName = ref; }}
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                        marginTop: 10,
                                        marginLeft: OHConfig.marginHorizontalApp,
                                        marginRight: OHConfig.marginHorizontalApp,
                                        borderColor: OHConfig.borderColor
                                    }}
                                    value={(dataUserInfo) ? dataUserInfo.lastname : ""}
                                    placeHolder={"Họ"}
                                    maxLength={75} />
                                <OHFloatingLabel
                                    ref={ref => { this.ohFloatingFirstName = ref; }}
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                        marginTop: 10,
                                        marginLeft: OHConfig.marginHorizontalApp,
                                        marginRight: OHConfig.marginHorizontalApp,
                                        borderColor: OHConfig.borderColor
                                    }}
                                    value={(dataUserInfo) ? dataUserInfo.firstname : ""}
                                    placeHolder={"Tên"}
                                    maxLength={75} />
                                <View style={{ flex: 1, marginVertical: 10, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    <OHSelect ref={ref => { this.ohSelectedSex = ref; }} text={'Giới tính'} list={OHConfig.sexList} valueSelected={this.state.sex} onSelected={(v, t) => this.onSelectedSex(v, t)} navigator={this.props.navigator} />
                                </View>
                                <DatePicker
                                    style={{ marginHorizontal: OHConfig.marginHorizontalApp, width: widthScreen - OHConfig.marginHorizontalApp * 2, borderColor: OHConfig.borderColor }}
                                    date={OHModel.formatDate(this.state.birthday ? this.state.birthday : (dataUserInfo ? dataUserInfo.birthday : ""))}
                                    mode="date"
                                    placeholder="Ngày sinh"
                                    format="DD/MM/YYYY"
                                    minDate="01/01/1900"
                                    maxDate={OHModel.formatDateMilisecond(OHModel.getCurrentTotalMiliSeconds())}
                                    confirmBtnText="Chọn"
                                    cancelBtnText="Huỷ"
                                    customStyles={{
                                        dateIcon: {
                                            position: 'absolute',
                                            left: 0,
                                            top: 4,
                                            marginLeft: 0
                                        },
                                        dateInput: {
                                            marginLeft: 36
                                        }
                                    }}
                                    onDateChange={(date) => this.onDateChangeBirthday(date)}
                                />
                                <OHFloatingLabel
                                    ref={ref => { this.ohFloatingEmail = ref; }}
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                        marginTop: 10,
                                        marginLeft: OHConfig.marginHorizontalApp,
                                        marginRight: OHConfig.marginHorizontalApp,
                                        borderColor: OHConfig.borderColor
                                    }}
                                    value={(dataUserInfo) ? dataUserInfo.email : ""}
                                    placeHolder={"Email"}
                                    maxLength={50} />
                                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    <OHSelect text={'Tỉnh/Thành'} list={this.state.listProvince} valueSelected={this.state.province} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                                </View>
                                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    <OHSelect text={'Quận/Huyện'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                                </View>
                                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                    <OHSelect text={'Phường/Xã'} list={this.state.listWard} valueSelected={this.state.ward} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedWard(v, t)} />
                                </View>
                                <OHFloatingLabel
                                    ref={ref => { this.ohFloatingAddress = ref; }}
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                        marginTop: 10,
                                        marginLeft: OHConfig.marginHorizontalApp,
                                        marginRight: OHConfig.marginHorizontalApp,
                                        borderColor: OHConfig.borderColor
                                    }}
                                    value={(dataUserInfo) ? dataUserInfo.address : ""}
                                    placeHolder={"Địa chỉ"}
                                    maxLength={100} />
                            </View>
                        </View>
                        <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={this.onPress}>
                            <Text style={{ color: 'white' }}>{'CẬP NHẬT'}</Text>
                        </Button>
                    </KeyboardAwareScrollView>
                </ScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = InfoPersonal;
AppRegistry.registerComponent('InfoPersonal', () => InfoPersonal);
