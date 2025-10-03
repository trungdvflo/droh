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
    Keyboard,
    ListView,
    TextInput
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');
var OHReactToNative = require('../../native/OHReactToNative');

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalSearch extends Component {

    constructor(props) {
        super(props);

        this.hospital = this.props.parameters.hospital;
        this.profile = this.props.parameters.profile;
        this.state = {
            resultSearch: null,
            textPC: '',
            resultPC: ''
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.HSNT_KTMBN_DA_TON_TAI, { note: FacebookAppEventKeys.HSNT + ', ' + FacebookAppEventKeys.KTMBN })
        tracker.trackScreenView('Hồ sơ người thân - Kiểm tra mã bệnh nhân đã tồn tại');
        //----------------------------------------------------------------------------------
    }

    componentDidMount() {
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
    }

    componentWillUnmount() {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "revcDataQRCode",
                "hideKeyboard": this.revcDataQRCode
            }
        ]);
    }

    revcDataQRCode = (result) => {
        let data = JSON.parse(result);
        let ref = data.ref;
        let code = data.code;
        if (ref == 'hong_duc' || ref == 'drkhoa') {
            let temp = code.split('|');     // "QRC|379619||SA001126|2019-05-14T03:39:57.386Z|"
            if (temp.length > 1) {
                code = temp[1];
            }
        } else if (ref == 'nhi_dong') {

        } else if (ref == 'ung_buou') {

        }
        this.setState({
            textPC: code
        }, () => {
            this.getCheckPatientCode(code);
        });
    }

    onChangeTextSearchPC = (text) => {
        this.setState({
            textPC: text
        });
    }

    onPressSearch = () => {
        Keyboard.dismiss();

        if (this.state.textPC && this.state.textPC != '') {
            this.getCheckPatientCode(this.state.textPC);
        }
    }

    onPressApply = () => {
        Keyboard.dismiss();

        this.updateProfileWithNewPatientCode();
    }

    onPressQRCode = () => {
        Keyboard.dismiss();

        OHReactToNative.checkCameraPermission((resultCamera) => {
            if (resultCamera) {
                this.openQRCode(this.props.parameters.hospital.key);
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
                    );}
                }
            }
        });
    }

    openQRCode = (ref) => {
        let data = {
            decs: 'Vui lòng đặt QRcode/Barcode trước ống kính',
            ref: ref
        };
        OHContext.startActivity("QRCodeRoot", data);
    }

    // check exist patient code
    getCheckPatientCode = (code) => {
        this.ohView.showProgressBar();

        let url = OHConfig.ohDomain + '/profiles/check-info?';
        url += 'patient_code=' + code;
        url += '&source=' + this.props.parameters.hospital.key;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedCheckPatientCode);
    }

    receivedCheckPatientCode = (response) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        if (response.result == "true" && response.one_health_msg) {
            let resData = response.one_health_msg;
            if (resData.length > 0) {
                setTimeout(() => {
                    this.setState({
                        resultSearch: resData[0],
                        resultPC: (resData[0] != null && resData[0].patient_code != null) ? resData[0].patient_code : ''
                    });
                }, 500);
            } else {
                setTimeout(() => {
                    this.setState({
                        resultSearch: null
                    });
                    if(this.ohView !== null){
            this.ohView.showAlertView(
                        "Thông báo",
                        "Không tìm thấy hồ sơ!",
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
                );
                }
            }, 500);
        }
    }

    updateProfileWithNewPatientCode = () => {
        let address = '';
        let ward = '';
        let district = '';
        let province = '';
        if (this.profile.location) {
            let loc = this.profile.location;
            address = loc.address ? loc.address : "";
            ward = (loc.ward && loc.ward.ward_id) ? loc.ward.ward_id : "";
            district = (loc.district && loc.district.district_id) ? loc.district.district_id : "";
            province = (loc.province && loc.province.province_id) ? loc.province.province_id : "";
        }
        let method = 'PUT';
        let url = OHConfig.ohDomain + '/profiles/' + this.profile._id;
        let _body = {
            "address": address,
            "province": province,
            "district": district,
            "ward": ward
        };

        let patCode = this.state.resultPC.trim();
        if (this.hospital.key == 'hong_duc') {
            _body.his_profile = {
                "patient_code": patCode
            };
        } else if (this.hospital.key == 'drkhoa') {
            _body.drkhoa = {
                "patient_code": patCode
            }
        } else if (this.hospital.key == 'nhi_dong') {
            _body.nhi_dong = {
                "patient_code": patCode
            }
        } else if (this.hospital.key == 'ung_buou') {
            _body.ung_buou = {
                "patient_code": patCode
            }
        }

        this.ohView.showProgressBar();
        OHModel.sendMsgToBackend(url, _body, method, (response) => {
            // update profile
            this.ohView.hideProgressBar();
            if (response.result == "true") {
                setTimeout(() => {
                    this.props.parameters.searchCallback();
                    this.props.navigator.pop();
                }, 500);
            }
        });
    }

    renderModalItem = (item) => {
        let sex = item.sex ? item.sex : '';
        let phone = item.phone ? OHModel.hidePhone(item.phone) : '';
        let address = item.full_address ? item.full_address : '';
        let strBD = item.birthday ? item.birthday : '';
        let newBD = '';
        if (strBD && strBD.length == 10) {
            let arrTemp = strBD.split('-');
            if (arrTemp.length == 3) {              // hong_duc : 1955-05-22
                if (arrTemp[2] == '00') {
                    newBD = '01';
                } else {
                    newBD = arrTemp[2];
                }
                if (arrTemp[1] == '00') {
                    newBD += '/01';
                } else {
                    newBD += '/' + arrTemp[1];
                }
                newBD += '/' + arrTemp[0];
            } else {                                // nhi_dong : 28/06/2018
                newBD = strBD;
            }
        } else if (strBD && strBD.length == 4) {     // ung buou: 1979
            newBD = strBD;
        }

        return (
            <View style={{ width: widthScreen, backgroundColor: 'white' }}>
                <TouchableOpacity onPress={() => { this.onPressApply() }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderTopWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <View style={{ flexDirection: 'row' }}>
                                <Icon name="md-barcode" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }} >{item.patient_code ? item.patient_code : ''}</Text>
                            </View>
                            {
                                item.name ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-person" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={1}>{item.name}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                sex != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name={sex == 'male' ? "md-male" : "md-female"} style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex == 'male' ? 'Nam' : 'Nữ'}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                newBD != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-calendar" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{newBD}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                phone != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-call" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                address != '' ? (
                                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                        <Icon name="md-pin" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{address}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                        <View style={{ marginLeft: 10 }}>
                            <TouchableOpacity onPress={() => this.onPressApply()} >
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: OHConfig.OHColor, paddingHorizontal: 10, paddingVertical: 5 }}>
                                    <Text style={{ fontSize: 14, color: 'white', marginRight: 5 }}>{'CHỌN'}</Text>
                                    <Image style={{ width: 12, height: 12, tintColor: 'white' }} source={require('../../image/homepage/ic_next.png')} />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ paddingVertical: 10, paddingHorizontal: 20 }}>
                    <Text style={{ width: widthScreen - 40, fontSize: 18, color: OHConfig.OHColor, textAlign: 'center' }}>
                        {'Bệnh viện ' + this.props.parameters.hospital.name}
                    </Text>
                    <Text style={{ marginTop: 10, fontSize: 16, color: OHConfig.secondTextColor }}>
                        {'Quét QRcode/Barcode hoặc nhập mã số bệnh nhân in trên toa thuốc, phiếu chỉ định, phiếu trả kết quả cận lâm sàng để tìm hồ sơ.'}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
                        <TextInput
                            style={{ flex: 1, height: 40, marginVertical: 10, borderColor: OHConfig.borderColor, borderWidth: 1, color: 'black' }}
                            underlineColorAndroid={'transparent'}
                            maxLength={100}
                            placeholder={'Ví dụ: 123456'}
                            onChangeText={(t) => this.onChangeTextSearchPC(t)}
                            value={this.state.textPC}
                        />
                        <TouchableOpacity onPress={() => this.onPressQRCode()}>
                            <Image style={{ width: 45, height: 45, marginLeft: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/qrcode/icon_qrcode2.png')} />
                        </TouchableOpacity>
                        <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', marginLeft: 10, height: 40, minWidth: 60, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}
                            onPress={() => this.onPressSearch()}>
                            <Text style={{ fontSize: 16, color: 'white' }}>{'TÌM'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{ marginTop: 20 }}>
                    {
                        (this.state.resultSearch) ? (
                            this.renderModalItem(this.state.resultSearch)
                        ) : null
                    }
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: widthScreen,
        flexDirection: 'column',
        backgroundColor: 'white'
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
});
