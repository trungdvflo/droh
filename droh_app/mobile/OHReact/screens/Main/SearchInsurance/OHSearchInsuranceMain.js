import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Keyboard
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Button, Spinner, Item, Label, Input } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import OHSearchInsuranceResult from './OHSearchInsuranceResult';

var OHContext = require('../../../controls/OHContext');
var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHModel = require('../../../controls/OHModel');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHInputTextDateTime = require('../../../component/OHInputTextDateTime');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var moment = require('moment');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHSearchInsuranceMain extends Component {
    constructor(props) {
        super(props);

        this.state = {
            numberInsur: '',
            fullname: '',
            birthday: ''
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TCBH_MH_CHINH,{note:FacebookAppEventKeys.TCBH + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Tra cứu BHYT - Màn hình chính');
        //------------------------------------------------------------------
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

    searchData = () => {
        this.ohView.showProgressBar();
        let url = OHConfig.ohDomain + '/other_hos/insurance/search_info?';
        url += 'name=' + encodeURIComponent(this.state.fullname);
        url += '&birthday=' + encodeURIComponent(this.state.birthday._i);
        url += '&num_insurance=' + encodeURIComponent(this.state.numberInsur);
        let method = 'GET';
        let body = {};
        OHModel.sendMsgToBackend(url, body, method, (response) => this.receivedAddData(response));
    }

    receivedAddData = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg) {
            let res = response.one_health_msg;
            if (res.maThe != null) {
                this.gotoResult(res);
            } else {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    "Không tìm thấy kết quả. Vui lòng kiểm tra lại thông tin tra cứu.",
                    ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );}
            }
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thông báo",
                "Không thể kết nối đến hệ thống.",
                ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    }

    gotoResult = (data) => {
        this.props.navigator.push({
            title: "Kết quả tra cứu",
            name: 'OHSearchInsuranceResult',
            component: OHSearchInsuranceResult,
            passProps: {
                parameters: {
                    data: data
                }
            }
        });
    }

    onDateChangeBirthday = (date, isValid) => {
        if (isValid) {
            this.setState({
                birthday: OHModel.formatStringToDate(date),
            });
        }
    }

    onChangeTextNumberInsur = (text) => {
        this.setState({
            numberInsur: text
        });
    }

    onChangeTextFullName = (text) => {
        this.setState({
            fullname: text
        });
    }

    onPressQRCode = (ref) => {
        Keyboard.dismiss();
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
                    );}
                }
            }
        });
    }

    openQRCode = (ref) => {
        let data = {
            decs: 'Vui lòng đặt QR Code thẻ bảo hiểm trước ống kính',
            ref: ref
        };
        OHContext.startActivity("QRCodeRoot", data);
    }

    revcDataQRCode = (result) => {
        var data = JSON.parse(result);
        var type = data.type;
        var code = data.code;

        var res = code.split("|");

        if (res.length < 15) {
            if (this.ohView) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Đã có lỗi",
                    "QRCode không hợp lệ!",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );}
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
                                birthday: birthdayTmp
                            });
                        } else {

                        }
                    }
                );}
            }
        }
    }

    validateInput = () => {
        var error = "";
        if (this.state.numberInsur == null || this.state.numberInsur == "") {
            error = "Nhập mã bảo hiểm y tế!";
            return error;
        }
        if (this.state.fullname == null || this.state.fullname == "") {
            error = "Nhập họ tên!";
            return error;
        } else {
            let res = this.state.fullname.trim().split(" ");
            if (res.length < 2) {
                error = "Họ tên phải gồm 2 từ trở lên!";
                return error;
            }
        }
        if (this.state.birthday == "" || this.state.birthday == "Invalid Date") {
            return "Nhập ngày sinh!";
        }
        return error;
    }

    onPressSearch = () => {
        Keyboard.dismiss();
        var error = this.validateInput();
        if (error != "") {
            this.ohView.showAlertBarMessage(error);
        } else {
            this.searchData();
        }
    }

    render() {
        let yesterday = OHModel.getYesterday();
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ flexDirection: 'column', backgroundColor: 'white' }}>
                        <View style={{ paddingBottom: 40 }}>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2 - (40), marginTop: 10, marginLeft: 0, marginRight: 10 }} isFocused={(this.state.numberInsur != null && this.state.numberInsur.length > 0)} floatingLabel>
                                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Bảo hiểm y tế'}</Label>
                                    <Input style={{ color: 'black' }} maxLength={25} value={this.state.numberInsur} onChangeText={(t) => this.onChangeTextNumberInsur(t)} />
                                </Item>
                                <TouchableOpacity onPress={() => this.onPressQRCode('bhyt')}>
                                    <Image style={{ width: 40, height: 40, marginLeft: 0, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/qrcode/icon_qrcode2.png')} />
                                </TouchableOpacity>
                            </View>
                            <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} isFocused={(this.state.fullname != null && this.state.fullname.length > 0)} floatingLabel>
                                <Label style={{ color: OHConfig.textColorPlaceHolder }}>{'Họ tên'}</Label>
                                <Input style={{ color: 'black' }} maxLength={75} value={this.state.fullname} onChangeText={(t) => this.onChangeTextFullName(t)} />
                            </Item>
                            <OHInputTextDateTime placeholder={'Ngày sinh (DD/MM/YYYY)'} maxDate={yesterday} value={OHModel.formatDate(this.state.birthday)} onTextChanged={(date, isValid) => this.onDateChangeBirthday(date, isValid)} />
                        </View>
                        <View style={{ borderTopWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'HƯỚNG DẪN'}</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white', paddingVertical: 10 }}>
                            <View style={{ flex: 1, flexDirection: 'column', marginHorizontal: OHConfig.marginHorizontalApp }}>
                                <Text style={{ marginVertical: 10, color: OHConfig.textColor, fontSize: 14 }}>{'1. Thiết bị phải kết nối internet.'}</Text>
                                <Text style={{ marginVertical: 10, color: OHConfig.textColor, fontSize: 14 }}>{'2. Tra cứu BHYT bằng cách nhập tay hoặc quét QR code.'}</Text>
                                <Text style={{ marginVertical: 10, color: OHConfig.textColor, fontSize: 14 }}>{'3. Bấm chọn TRA CỨU và xem kết quả.'}</Text>
                            </View>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressSearch()}>
                    <Text style={{ color: 'white' }}>{'TRA CỨU'}</Text>
                </Button>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        paddingHorizontal: 20,
        backgroundColor: 'white'
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
});