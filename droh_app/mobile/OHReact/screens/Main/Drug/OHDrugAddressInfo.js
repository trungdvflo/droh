import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    Platform,
    TextInput,
    Keyboard
} from 'react-native';

import { Button, Spinner, Item, Label, Input } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import OHDrugConfirm from './OHDrugConfirm';

var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHModel = require('../../../controls/OHModel');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHSelect = require('../../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHDrugAddressInfo extends Component {

    constructor(props) {
        super(props);

        this.state = {
            province: "",
            district: "",
            ward: "",
            textProvince: "",
            textDistrict: "",
            textWard: "",
            street: "",
            note: "",
            listProvince: [],
            listDistrict: [],
            listWard: []
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DHTDT_DIA_CHI_GIAO_HANG,{note:FacebookAppEventKeys.DHTDT}) 
        tracker.trackScreenView('Đặt hàng theo đơn thuốc - Địa chỉ giao hàng');
        //-----------------------------------------------------------------------
    }

    componentDidMount() {
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                this.setState({
                    firstname: firstname,
                    lastname: lastname,
                    province: province,
                    district: district,
                    ward: ward,
                    street: address
                });
                
                this.getProvince();
                if(district && province) {
                    this.getDistrict(province);
                }
                if(ward && district) {
                    this.getWard(district);
                }
            });
        }, 800);
    }

    componentWillUnmount() {

    }

    getProvince = () => {
        this.sendMsgToBackendProvince();
    }

    sendMsgToBackendProvince = () => {
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    }

    onDataReceivedProvince = (responseData) => {
        this.ohView.hideProgressBar();
        var listProvince = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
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
            listProvince: listProvince
        });
    }

    getDistrict = (value) => {
        this.sendMsgToBackendDistrict(value);
    }

    sendMsgToBackendDistrict = (value) => {
        var url = OHConfig.ohDomain + '/districts/find/province';
        var _body = {
            "data": {
                "province": {
                    "id": value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDistrict);
    }

    onDataReceivedDistrict = (responseData) => {
        this.ohView.hideProgressBar();
        var listDistrict = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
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
            listDistrict: listDistrict
        });
    }

    getWard = (value) => {
        this.sendMsgToBackendWard(value);
    }

    sendMsgToBackendWard = (value) => {
        var url = OHConfig.ohDomain + '/wards/find/district';
        var _body = {
            "data": {
                "district": {
                    "id": value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedWard);
    }

    onDataReceivedWard = (responseData) => {
        this.ohView.hideProgressBar();
        var listWard = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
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
            listWard: listWard
        });
    }

    onSelectedProvince = (value, text) => {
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
            this.getDistrict(value);
        }
    }

    onSelectedDistrict = (value, text) => {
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
    }

    onSelectedWard = (value, text) => {
        if (!this.state.listWard || this.state.listWard.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Xã/Phường");
        } else {
            this.setState({
                ward: value,
                textWard: text
            });
        }
    }

    onChangeTextStreet = (text) => {
        this.setState({
            street: text
        });
    }

    onChangeTextNote = (text) => {
        this.setState({
            note: text
        });
    }

    reloadProvice = () => {
        this.ohView.showProgressBar();
        console.log('reloadProvice');
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    }

    reloadDistrict = () => {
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
    }

    reloadWard = () => {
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
    }

    checkValid = () => {
        if (!this.state.province || this.state.province.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
            return false;
        }
        if (!this.state.district || this.state.district.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
            return false;
        }
        if (!this.state.ward || this.state.ward.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Phường/Xã");
            return false;
        }
        if (this.state.street.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng nhập số nhà, đường, thôn, ấp...");
            return false;
        }
        return true;
    }

    onPressNext = () => {
        Keyboard.dismiss();
        if(this.checkValid() == true){
            this.props.navigator.push({
                title: "Xác nhận đặt hàng",
                name: 'OHDrugConfirm',
                component: OHDrugConfirm,
                passProps: {
                    parameters: {
                        images: this.props.parameters.images,
                        listDrug: this.props.parameters.listDrug,
                        province: this.state.province,
                        district: this.state.district,
                        ward: this.state.ward,
                        note: this.state.note,
                        address: this.state.street + ", " + this.state.textWard + ", " + this.state.textDistrict + ", " + this.state.textProvince
                    }
                }
            });
        }
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                            <OHSelect text={'Tỉnh/Thành'} star={true} reload={this.reloadProvice} list={this.state.listProvince} valueSelected={this.state.province} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                        </View>
                        <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                            <OHSelect text={'Quận/Huyện'} star={true} reload={this.reloadDistrict} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                        </View>
                        <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                            <OHSelect text={'Phường/Xã'} star={true} reload={this.reloadWard} list={this.state.listWard} valueSelected={this.state.ward} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedWard(v, t)} />
                        </View>
                        <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - 40 }} isFocused={(this.state.street != null && this.state.street.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Số nhà, đường, thôn, ấp...'}<Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label></Label>
                                <Input style={{ color: OHConfig.textColor }} maxLength={100} value={this.state.street} onChangeText={(t) => this.onChangeTextStreet(t)} />
                            </Item>
                        </View>
                        <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 15 }}>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - 40 }} isFocused={(this.state.note != null && this.state.note.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Ghi chú'}</Label>
                                <Input style={{ color: OHConfig.textColor }} maxLength={100} value={this.state.note} onChangeText={(t) => this.onChangeTextNote(t)} />
                            </Item>
                        </View>
                    </View>
                    <Button block style={{ margin: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'TIẾP TỤC'}</Text>
                    </Button>
                </KeyboardAwareScrollView>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white'
    }
});
