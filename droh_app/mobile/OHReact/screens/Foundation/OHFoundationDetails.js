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
    TextInput,
    TouchableWithoutFeedback,
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner, CheckBox } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHSelectFoundation = require('../../component/OHSelectFoundation');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHFoundationDetails = createReactClass({

    pointList: [
        { id: 0, text: '10 điểm', value: 10 },
        { id: 1, text: '20 điểm', value: 20 },
        { id: 2, text: '50 điểm', value: 50 },
        { id: 3, text: '100 điểm', value: 100 },
        { id: 4, text: 'Toàn bộ số điểm', value: 'all' }
    ],

    moneyList: [
        { id: 0, text: '10.000', value: 10000 },
        { id: 1, text: '20.000', value: 20000 },
        { id: 2, text: '50.000', value: 50000 },
        { id: 3, text: '100.000', value: 100000 },
        { id: 4, text: 'Số khác...', value: 'all' }
    ],

    periodicList: [
        { id: 0, text: '1 lần', value: 'one' },
        { id: 1, text: 'Hàng tháng', value: 'month' },
        { id: 2, text: 'Hàng quý', value: 'quater' },
        { id: 3, text: 'Hàng năm', value: 'year' }
    ],

    getInitialState: function () {
        return {
            credit: 0,
            point: 0,
            idPointSelected: 0,
            idMoneySelected: 0,
            idPeriodicSelected: 0,
            idProgramSelected: -1,
            programList: [],
            checkedConfirm: false,
            textValueMoney: '',
            nickname: ''
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.NTOHF_MH_CHI_TIET, { note: FacebookAppEventKeys.NTOHF + ', ' + FacebookAppEventKeys.MH })
        tracker.trackScreenView('Nạp tền vào quỹ OHF - Màn hình chi tiết');
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.getEvents();
        }, 800);
    },

    async sendMsgToBackendBalance() {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/accounts/get-balance';
            var _body = {
                user: {
                    id: result
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance);
        }
    },

    onDataReceivedBalance: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let resData = responseData.one_health_msg[0];
            let credit = resData.balance ? resData.balance : 0;
            let point = resData.point ? resData.point : 0;
            this.setState({
                credit: credit,
                point: point
            }, () => {
                this.checkBalance();
            });
        } else {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                message = responseData.error.message;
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
                        false, null, true
                    );
                }
            }, 500);
        }
    },

    getEvents: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomain + '/oh_foundation/events';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.list
                && response.one_health_msg.list.length > 0) {
                let temp = response.one_health_msg.list;
                let arrData = [];
                for (let i = 0; i < temp.length; i++) {
                    let item = {
                        id: i,
                        value: temp[i]._id,
                        text: temp[i].name
                    }
                    arrData.push(item);
                }
                this.setState({
                    programList: arrData
                });
            } else {
            }
        });
    },

    gotoPaymentCash: function () {
        setTimeout(() => {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thông báo",
                "Số dư trong tài khoản của bạn không đủ để quyên góp!",
                ["NẠP TÀI KHOẢN", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.props.navigator.push({
                            title: "Nạp tài khoản",
                            name: 'OHPaymentMain',
                            component: require('../Payment/OHPaymentMain'),
                            passProps: {
                                parameters: {

                                }
                            }
                        });
                    }
                },
                false,
                null,
                true
            );
            }
        }, 200);
    },
    

    submitData: function () {
        this.sendMsgToBackendBalance();
    },

    checkBalance: function () {
        let typeee = this.props.parameters.pointormoney;
        let amounttt = 0;
        if (typeee) { // point
            if (this.state.idPointSelected == 4) { // all point
                amounttt = this.pointList[this.state.idPointSelected].value;
                if (this.state.point <= 0) {
                    if (this.ohView) {
                        this.ohView.hideProgressBar();
                    }
                    this.ohView.showAlertBarMessage("Số điểm tích luỹ của bạn không đủ để quyên góp!");
                    return;
                }
            } else { // choice point
                amounttt = this.pointList[this.state.idPointSelected].value;
                if (amounttt <= 0 || amounttt > this.state.point) {
                    if (this.ohView) {
                        this.ohView.hideProgressBar();
                    }
                    this.ohView.showAlertBarMessage("Số điểm tích luỹ của bạn không đủ để quyên góp!");
                    return;
                }
            }
        } else { // money
            if (this.state.idMoneySelected == 4) { // input money
                if (this.state.textValueMoney == "") {
                    if (this.ohView) {
                        this.ohView.hideProgressBar();
                    }
                    this.ohView.showAlertBarMessage("Vui lòng nhập số tiền quyên góp!");
                    return;
                } else {
                    amounttt = OHModel.formatMoneyToNumber(this.state.textValueMoney);
                    if (amounttt <= 0 || amounttt > this.state.credit) {
                        if (this.ohView) {
                            this.ohView.hideProgressBar();
                        }
                        this.renderPopupTopup();
                        return;
                    }
                }
            } else { // choice money
                amounttt = this.moneyList[this.state.idMoneySelected].value;
                if (amounttt <= 0 || amounttt > this.state.credit) {
                    if (this.ohView) {
                        this.ohView.hideProgressBar();
                    }
                    this.renderPopupTopup();
                    return;
                }
            }
        }

        if (this.state.idProgramSelected == -1) {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            this.ohView.showAlertBarMessage("Vui lòng chọn chương trình quyên góp!");
            return;
        }

        let scheduleee = 'one';
        let url = OHConfig.ohDomain + '/oh_foundation/accounts/deposit';
        if (this.state.idPeriodicSelected > 0) {
            url += '?create_schedule=true';
            scheduleee = this.periodicList[this.state.idPeriodicSelected].value;
        }
        let _body = {
            "amount": amounttt,
            "type": typeee ? "droh_point" : "droh_credit",
            "schedule_type": scheduleee, // day, week, month, quater, year
            "oh_foundation_event": this.state.idProgramSelected,
            "nickname": this.state.nickname,
            "send_confirm": this.state.checkedConfirm
        };

        OHModel.sendMsgToBackend(url, _body, 'PUT', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true") {
                this.setState({
                    idPointSelected: 0,
                    idMoneySelected: 0,
                    idPeriodicSelected: 0,
                    idProgramSelected: -1,
                    checkedConfirm: false,
                    textValueMoney: '',
                    nickname: ''
                });
                setTimeout(() => {
                    if(this.ohView !== null){
                    this.ohView.showAlertView(
                        "Thông báo",
                        "Bạn đã quyên góp thành công.",
                        ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        }, false, null, true
                    );}
                }, 200);
            } else {
                setTimeout(() => {
                    if(this.ohView !== null){
                    this.ohView.showAlertView(
                        "Thông báo",
                        "Không thể kết nối đến hệ thống.",
                        ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        }, false, null, true
                    );}
                }, 200);
            }
        });
    },

    renderPopupTopup: function () {
        setTimeout(
            () => {
                var button = [];
                button.push("NẠP TIỀN");
                button.push("HỦY");
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Số dư không đủ",
                    "Vui lòng nạp thêm vào tài khoản",
                    button,
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.onPressCashIn();
                        }
                    }
                );}
            }, 500
        );
    },

    onPressCashIn: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../Payment/OHPaymentMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    renderPoint: function () {
        var view = [];
        for (var i = 0; i < this.pointList.length; i++) {
            view.push(this.renderPointItem(this.pointList[i], i == (this.pointList.length - 1)));
        }
        return (
            <View style={{ marginTop: 10 }}>
                <Text style={{ textAlign: 'left', fontSize: 15, color: "#373737", marginBottom: 10, marginLeft: 20 }}>{"Vui lòng chọn số điểm quyên góp:"}</Text>
                <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp) - 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10, flexWrap: 'wrap' }}>
                    {view}
                </View>
                <View style={{ height: 1, backgroundColor: "#8d8d8d", width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: 20 }} />
            </View>
        );
    },

    onPressPoint: function (id) {
        this.setState({
            idPointSelected: id
        });
        switch (id) {
            case 0:

                break;
            case 1:

                break;
            default:
        }
    },

    renderPointItem: function (item, last) {
        var colorBG = "#EBEBEB";
        var colorText = "#6B6B6B";
        if (this.state.idPointSelected == item.id) {
            colorBG = OHConfig.OHColor;
            colorText = "white";
        } else {
            colorBG = "#EBEBEB";
            colorText = "#6B6B6B";
        }
        return (
            <TouchableOpacity onPress={() => this.onPressPoint(item.id)} style={{ flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, height: 40, marginBottom: 10, paddingHorizontal: 15, marginRight: 10 }}>
                <Text style={{ textAlign: 'center', fontSize: 18, color: colorText, fontWeight: 'bold' }}>{item.text}</Text>
            </TouchableOpacity>
        );
    },

    renderMoney: function () {
        var view = [];
        for (var i = 0; i < this.moneyList.length; i++) {
            view.push(this.renderMoneyItem(this.moneyList[i], i == (this.moneyList.length - 1)));
        }
        return (
            <View style={{ marginTop: 10 }}>
                <Text style={{ textAlign: 'left', fontSize: 15, color: "#373737", marginBottom: 10, marginLeft: 20 }}>{"Vui lòng chọn số tiền quyên góp:"}</Text>
                <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp) - 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10, flexWrap: 'wrap' }}>
                    {view}
                </View>
                <View style={{ height: 1, backgroundColor: "#8d8d8d", width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: 20 }} />
            </View>
        );
    },

    onPressMoney: function (id) {
        this.setState({
            idMoneySelected: id
        });
        switch (id) {
            case 0:
                this.setState({
                    textValueMoney: "",
                });
                this.refs.valueMoney.blur()
                break;
            case 1:
                this.setState({
                    textValueMoney: "",
                });
                this.refs.valueMoney.blur()
                break;
            case 2:
                this.setState({
                    textValueMoney: "",
                });
                this.refs.valueMoney.blur()
                break;
            case 3:
                this.setState({
                    textValueMoney: "",
                });
                this.refs.valueMoney.blur()
                break;
            case 4:

                break;
            default:
        }
    },

    onChangeMoney: function (text) {
        var textNumber = OHModel.formatMoneyToNumber(text);
        var textFormat = OHModel.formatNumberToMoney(textNumber);
        this.setState({
            textValueMoney: textFormat
        });
    },

    renderMoneyItem: function (item, last) {
        var colorBG = "#EBEBEB";
        var colorText = "#6B6B6B";
        if (this.state.idMoneySelected == item.id) {
            colorBG = OHConfig.OHColor;
            colorText = "white";
        } else {
            colorBG = "#EBEBEB";
            colorText = "#6B6B6B";
        }
        if (last) {
            return (
                <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss() }}>
                    <TouchableOpacity onPress={() => this.onPressMoney(item.id)} style={{ flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, minHeight: 40, marginBottom: 10, marginRight: 10 }}>
                        <TextInput
                            ref="valueMoney"
                            onPress={() => this.onPressMoney(item.id)}
                            onFocus={() => this.onPressMoney(item.id)}
                            underlineColorAndroid="transparent"
                            placeholder={"Số khác..."}
                            placeholderTextColor={"#6B6B6B"}
                            keyboardType={"numeric"}
                            textAlign={'center'}
                            maxLength={20}
                            style={{ alignItems: 'center', justifyContent: 'center', minHeight: 40, width: 150, fontSize: 18, color: "white" }}
                            onChangeText={(text) => this.onChangeMoney(text)}
                            value={this.state.textValueMoney}
                        />
                    </TouchableOpacity>
                </TouchableWithoutFeedback>
            );
        } else {
            return (
                <TouchableOpacity onPress={() => this.onPressMoney(item.id)} style={{ flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, height: 40, marginBottom: 10, paddingHorizontal: 15, marginRight: 10 }}>
                    <Text style={{ textAlign: 'center', fontSize: 18, color: colorText, fontWeight: 'bold' }}>{item.text}</Text>
                </TouchableOpacity>
            );
        }
    },

    renderPeriodic: function () {
        var view = [];
        for (var i = 0; i < this.periodicList.length; i++) {
            view.push(this.renderPeriodicItem(this.periodicList[i]), i == this.periodicList.length - 1);
        }
        return (
            <View style={{ marginTop: 10 }}>
                <Text style={{ textAlign: 'left', fontSize: 15, color: "#373737", marginBottom: 10, marginLeft: 20 }}>{"Quyên góp định kỳ:"}</Text>
                <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 10, flexWrap: 'wrap' }}>
                    {view}
                </View>
            </View>
        );
    },

    onPressPeriodic: function (id) {

        this.setState({
            idPeriodicSelected: id,
        });

        switch (id) {
            case 0:

                break;
            case 1:

                break;
            default:

        }
    },

    renderPeriodicItem: function (item, last) {
        var colorBG = "#EBEBEB";
        var colorText = "#6B6B6B";
        if (this.state.idPeriodicSelected == item.id) {
            colorBG = "#F7941D";
            colorText = "white";
        } else {
            colorBG = "#EBEBEB";
            colorText = "#6B6B6B";
        }
        return (
            <TouchableOpacity onPress={() => this.onPressPeriodic(item.id)} style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, height: 40, width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginBottom: 5 }}>
                <Text style={{ textAlign: 'center', fontSize: 18, color: colorText, fontWeight: 'bold' }}>{item.text}</Text>
            </TouchableOpacity>
        );
    },

    renderBanner: function () {
        return (
            <View style={{ backgroundColor: OHConfig.OHColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10, paddingVertical: 5 }}>
                <Image style={{ width: 60, height: 60 }} source={require('../../image/foundation/ic_ohf_white.png')} />
                <Text style={{ textAlign: 'left', fontSize: 16, color: "white", marginLeft: 10 }}>{"Nếu bạn muốn quyên góp\ncho chiến dịch đặc biệt"}</Text>
            </View>
        );
    },

    onSelectedProgram: function (id) {
        this.setState({
            idProgramSelected: id,
        });
    },

    renderProgram: function () {
        return (
            <View style={{ marginTop: 10 }}>
                <Text style={{ textAlign: 'left', fontSize: 15, color: "#373737", marginBottom: 10, marginLeft: 20 }}>{"Tôi muốn đóng góp cho chương trình:"}</Text>
                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp }}>
                    <OHSelectFoundation reload={this.getEvents} text={'Chọn chương trình'} list={this.state.programList} valueSelected={this.state.idProgramSelected} navigator={this.props.navigator} onSelected={(v) => this.onSelectedProgram(v)} />
                </View>
            </View>
        );
    },

    renderNickname: function () {
        return (
            <View style={{ marginTop: 10 }}>
                <Text style={{ textAlign: 'left', fontSize: 15, color: "#373737", marginBottom: 10, marginLeft: 20 }}>{"Tôi muốn đóng góp của tôi nhân danh:"}</Text>
                <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, backgroundColor: '#EBEBEB', borderRadius: 15, padding: 5 }}>
                    <TextInput
                        underlineColorAndroid="transparent"
                        style={{ minHeight: 40, marginHorizontal: 15 }}
                        maxLength={100}
                        onChangeText={(text) => this.setState({ nickname: text })}
                        value={this.state.nickname}
                    />
                </View>
            </View>
        );
    },

    onCheckedChange() {
        this.setState({
            checkedConfirm: !this.state.checkedConfirm
        });
    },

    renderCheckboxConfirm: function () {
        return (
            <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center' }}>
                <CheckBox
                    style={{ borderColor: OHConfig.borderColor }}
                    checked={this.state.checkedConfirm}
                    onPress={this.onCheckedChange}
                />
                <Text onPress={this.onCheckedChange} style={{ color: "#6B6B6B", paddingLeft: 10, marginLeft: 10, fontSize: 13 }}>{"Gửi xác nhận cho cá nhân hay tổ chức mà tôi quyên góp"}</Text>
            </View>
        );
    },

    renderButton: function () {
        return (
            <View style={{ marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity onPress={() => this.submitData()} style={{ paddingHorizontal: 30, paddingVertical: 5, backgroundColor: OHConfig.OHColor, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 50, height: 50 }} source={require('../../image/foundation/ic_ohf_white.png')} />
                    <Text style={{ textAlign: 'left', fontSize: 26, color: "white", marginLeft: 10, fontWeight: "bold" }}>{"QUYÊN GÓP"}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    renderBody: function () {
        var pointormoney = this.props.parameters.pointormoney;
        return (
            <View style={{ backgroundColor: "white" }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='handled'>
                    {(pointormoney) ? this.renderPoint() : this.renderMoney()}
                    {this.renderPeriodic()}
                    {this.renderBanner()}
                    {this.renderProgram()}
                    {this.renderNickname()}
                    {/* {this.renderCheckboxConfirm()} */}
                    {this.renderButton()}
                </KeyboardAwareScrollView>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ backgroundColor: "white" }}>
                <ScrollView style={styles.containerRoot} keyboardShouldPersistTaps='handled'>
                    {this.renderBody()}
                </ScrollView>
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white',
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

module.exports = OHFoundationDetails;
AppRegistry.registerComponent('OHFoundationDetails', () => OHFoundationDetails);
