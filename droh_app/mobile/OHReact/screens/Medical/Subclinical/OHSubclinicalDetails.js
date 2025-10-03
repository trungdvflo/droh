/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:45 AM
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
    Text,
    Image,
    ViewPropTypes
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');

var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
var OHInputText = require('../../../component/OHInputText');
var OHSelect = require('../../../component/OHSelect');

var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');

var OHSubclinicalDetails = createReactClass({
    doctorID: 0,
    popupTotal: 0,
    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            patient: null,
            itemSubclinicalDetails: null,
            listPhysic: [],
            payment: 2      // 2 credit
        };
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillMount: function () {
        this.sendMsgToBackendSubclinicalDetails();
    },

    sendMsgToBackendSubclinicalDetails: function () {
        var id = "";
        if (this.props.parameters && this.props.parameters.id) {
            id = this.props.parameters.id;
        }
        var url = OHConfig.ohDomain + '/paraclinical/' + id + "?checkinvoice=true";
        var _body = {};
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSubclinicalDetails);
    },

    onDataReceivedSubclinicalDetails: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg[0]) {
                this.setState({
                    itemSubclinicalDetails: responseData.one_health_msg[0],
                    listPhysic: responseData.one_health_msg[0].Subclinical,
                    payment: (responseData.one_health_msg[0].payment_type ? responseData.one_health_msg[0].payment_type : 2),
                    patient: responseData.one_health_msg[0].patient
                });
            }
        }
    },

    sendMsgToBackendSubclinicalPay: function (item, status) {
        var url = OHConfig.ohDomain + '/paraclinical/change-status';
        var _body = {
            "paraclinical": {
                "patient": {
                    "id": item.patient._id,
                },
                "paraclinical": {
                    "id": item._id,
                },
                "status": status
            }
        };
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedSubclinicalPay);
    },

    onDataReceivedSubclinicalPay: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {

            OHReactToNative.broadcastData("updateBalance", "{}"); // Reload Update Credit Number In Account Tabs
            OHReactToNative.broadcastData("refreshDataPromotion", "{}");

            var msg = "Xác nhận Cận Lâm Sàng thành công";
            // if (this.ohView) {
             //       this.ohView.showAlert("Thành công", msg, ["ĐỒNG Ý"], (indexSelected) => {
            //
            // });}
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thành công",
                msg,
                ["XEM HƯỚNG DẪN", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        var code = "";
                        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.simple_code) {
                            code = this.state.itemSubclinicalDetails.simple_code;
                        }
                        this.props.navigator.push({
                            title: "Hướng dẫn CLS",
                            name: 'OHGuideSubclinicalMain',
                            component: require('../../GuideSubclinical/OHGuideSubclinicalMain'),
                            passProps: {
                                parameters: {
                                    code: code,
                                }
                            },
                        });
                    } else if (selectedIndex == 1) {

                    }
                }
            );}
            this.sendMsgToBackendSubclinicalDetails();
            if (this.props.parameters.reloadSubclinicalHis) {
                this.props.parameters.reloadSubclinicalHis();
            }
        } else {
            var button = [];
            if (responseData.error && "A005" === responseData.error.code) {
                button.push("Nạp tiền");
                this.needCashIn = true;
            } else {
                this.needCashIn = false;
            }
            button.push("HỦY");
            setTimeout(
                () => {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thất bại",
                        responseData.error.description,
                        button,
                        (selectedIndex) => {
                            if (selectedIndex == 0 && this.needCashIn) {
                                this.onPressCashIn();
                            }
                        }
                    );}
                }, 500
            );
        }
    },

    onPressCashIn: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../../Payment/OHPaymentMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    showAlertError(msg, callBack = null) {
        if (this.ohView) {
            if (this.ohView) {
                    this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-showAlertError-indexSelected: " + indexSelected);
                if (callBack) {
                    callBack(indexSelected);
                }
            })}
        } else {

        }
    },

    onPressPostpaid(item) {
        var msg = "Bạn thanh toán chỉ định cận lâm sàng với giá " + this.popupTotal + "."
        if (this.ohView) {
                    this.ohView.showAlert("Thanh toán trả sau", msg, ["ĐỒNG Ý", "HỦY"], (indexSelected) => {
            if (indexSelected == 0) {
                this.sendMsgToBackendSubclinicalPay(item, 3);
            }
        })}
    },

    onPressPrepay(item) {
        var msg = "Bạn thanh toán chỉ định cận lâm sàng với giá " + this.popupTotal + "."
        if (this.ohView) {
                    this.ohView.showAlert("Thanh toán trả trước", msg, ["ĐỒNG Ý", "HỦY"], (indexSelected) => {
            if (indexSelected == 0) {
                this.sendMsgToBackendSubclinicalPay(item, 2);
            }
        })}
    },

    onPressConfirm: function () {
        if (this.state.payment == 1) { // 1 cash
            this.onPressPostpaid(this.state.itemSubclinicalDetails);
        } else { // 2 credit
            this.onPressPrepay(this.state.itemSubclinicalDetails);
        }
    },

    onPressGuideSubclinical(item) {
        var code = "";
        if (item && item.simple_code) {
            code = item.simple_code;
        } else if (item && item.order && item.order.code) {
            code = item.order.code;
        }
        this.props.navigator.push({
            title: "Hướng dẫn CLS",
            name: 'OHGuideSubclinicalMain',
            component: require('../../GuideSubclinical/OHGuideSubclinicalMain'),
            passProps: {
                parameters: {
                    code: code
                }
            },
        });
    },

    onPressResult(item) {
        if (this.props.navigator) {
            this.props.navigator.push({
                title: "Kết quả CLS",
                name: 'OHSubclinicalResult',
                component: require('./OHSubclinicalResult'),
                passProps: {
                    parameters: {
                        id: item._id
                    }
                },
            });
        }
    },

    onResponseSubclinicalName(responseData) {
        let { error, one_health_msg, result } = responseData;
        if (result == 'true') {
            this.showAlertError("Chỉ định cận lâm sàng thành công", (index) => {
                this.props.navigator.popToTop();
            });
        } else {
            this.showAlertError(error.description);
        }
    },

    onSelectedPayment: function (value) {
        this.setState({
            payment: value
        });
    },

    renderStatus: function () {
        let numberSTT = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status) ? (this.state.itemSubclinicalDetails.status) : -1;
        var status = "";
        var colorStatus = OHConfig.colorCreate;

        if (numberSTT == 1) {
            status = "Chờ xác nhận";
            colorStatus = OHConfig.colorCreate;
        } else if (numberSTT == 2) {
            status = "Thanh toán trả trước";
            colorStatus = OHConfig.colorCancel;
        } else if (numberSTT == 3) {
            status = "Thanh toán tại bệnh viện";
            colorStatus = OHConfig.colorCancel;
        } else if (numberSTT == 4) {
            status = "Đã đăng ký tại bệnh viện";
            colorStatus = OHConfig.colorConfirm;
        } else if (numberSTT == 5) {
            status = "Đã có kết quả";
            colorStatus = OHConfig.colorFinish;
        } else if (numberSTT == 6) {
            status = "Hủy";
            colorStatus = OHConfig.colorCancel;
        } else if (numberSTT == 7) {
            status = "Đã hoàn tiền";
            colorStatus = OHConfig.colorRefund;
        }

        return (<View>
            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>TRẠNG THÁI</Text>
            </View>
            <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                <View style={{ backgroundColor: 'white' }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: colorStatus }}>{status}</Text>
                </View>
            </View>
        </View>);
    },

    renderButton: function () {
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status && this.state.itemSubclinicalDetails.status == 1) {
            return (<Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressConfirm()}>
                <Text style={{ color: 'white' }}>{'XÁC NHẬN'}</Text>
            </Button>);
        } else if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status && this.state.itemSubclinicalDetails.status == 2) {
            return (<View style={{ marginBottom: 20, marginTop: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity onPress={() => this.onPressGuideSubclinical(this.state.itemSubclinicalDetails)} style={{ height: 60, width: 250, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/subclinical/ic_guide_gray.png')} />
                    <Text style={{ color: OHConfig.textColor, backgroundColor: 'transparent' }}>{"Hướng dẫn CLS"}</Text>
                </TouchableOpacity>
            </View>);
        } else if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status && this.state.itemSubclinicalDetails.status == 3) {
            return (<View style={{ marginBottom: 20, marginTop: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity onPress={() => this.onPressGuideSubclinical(this.state.itemSubclinicalDetails)} style={{ height: 60, width: 250, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/subclinical/ic_guide_gray.png')} />
                    <Text style={{ color: OHConfig.textColor, backgroundColor: 'transparent' }}>{"Hướng dẫn CLS"}</Text>
                </TouchableOpacity>
            </View>);
        } else if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status && this.state.itemSubclinicalDetails.status == 5 && this.state.itemSubclinicalDetails.send_patient) {
            return (<View style={{ marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity onPress={() => this.onPressResult(this.state.itemSubclinicalDetails)} style={{ height: 50, width: 200, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/subclinical/ic_result.png')} />
                    <Text style={{ color: OHConfig.textColor, backgroundColor: 'transparent' }}>{"Xem kết quả"}</Text>
                </TouchableOpacity>
            </View>);
        }
    },

    render() {

        let itemData = this.state.itemSubclinicalDetails;
        var originPrice = "";
        var discountPrice = "";
        var totalPrice = "";
        let payType = this.state.payment;
        if (itemData) {
            totalPrice = OHModel.formatNumberToMoney(itemData.total_credit) + "đ";
            if(itemData.categoryType && itemData.categoryType == 'examination'){
                // nothing
            } else {
                if (payType == 1) { // 1 cash
                    if (itemData.invoicePostPaid && itemData.invoicePostPaid.promotion) {
                        originPrice = OHModel.formatNumberToMoney(itemData.invoicePostPaid.originCredit) + "đ";
                        discountPrice = OHModel.formatNumberToMoney(itemData.invoicePostPaid.discountCredit) + "đ";
                        totalPrice = OHModel.formatNumberToMoney(itemData.invoicePostPaid.totalCredit) + "đ";
                    }
                } else { // 2 credit
                    if (itemData.invoice && itemData.invoice.promotion) {
                        originPrice = OHModel.formatNumberToMoney(itemData.invoice.originCredit) + "đ";
                        discountPrice = OHModel.formatNumberToMoney(itemData.invoice.discountCredit) + "đ";
                        totalPrice = OHModel.formatNumberToMoney(itemData.invoice.totalCredit) + "đ";
                    }
                }
            }
        }

        this.popupTotal = totalPrice;

        OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-render");
        var nameSubclinical = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0]) {
            if (this.state.itemSubclinicalDetails.services[0].vi_name) {
                nameSubclinical = this.state.itemSubclinicalDetails.services[0].vi_name.trim();
            } else if (this.state.itemSubclinicalDetails.services[0].en_name) {
                nameSubclinical = this.state.itemSubclinicalDetails.services[0].en_name.trim();
            } else if (this.state.itemSubclinicalDetails.services[0].insurance_name) {
                nameSubclinical = this.state.itemSubclinicalDetails.services[0].insurance_name.trim();
            }
        }

        var nameSubclinicalGroup = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0].vi_group_name) {
            nameSubclinicalGroup = this.state.itemSubclinicalDetails.services[0].vi_group_name;
        }

        var note = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.note) {
            note = this.state.itemSubclinicalDetails.note;
        }

        var code = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.simple_code) {
            code = this.state.itemSubclinicalDetails.simple_code;
        }

        //--- profile patient ----
        let boxInfo = [];
        let { patient } = this.state;
        if(patient && patient.first_name && patient.last_name){
            boxInfo.push({ title: "Họ Tên: ", value: OHModel.getFullName(patient) });
        }
        if(patient && patient.birthday){
            let olds = "";
            let durationTime = OHModel.durationDate(OHModel.getTimeFormServer(patient.birthday).getTime(), OHModel.getCurrentTotalMiliSeconds());
            if (durationTime.year > 0) {
                olds = durationTime.year + " tuổi";
            } else if (durationTime.month > 0) {
                olds = durationTime.month + " tháng tuổi";
            } else {
                olds = durationTime.day + " ngày tuổi";
            }
            boxInfo.push({ title: "Tuổi: ", value: olds });
        }
        if(patient && patient.sex){
            boxInfo.push({ title: "Giới Tính: ", value: OHModel.getNameSex(patient.sex) });
        }
        if(patient && patient.location){
            let loc = patient.location;
            let sAddress = loc.address ? loc.address : "";
            sAddress += (( loc.ward && loc.ward.vi_name) ? (", " + loc.ward.vi_name) : "");
            sAddress += (( loc.district && loc.district.vi_name) ? (", " + loc.district.vi_name) : "");
            sAddress += (( loc.province && loc.province.vi_name) ? (", " + loc.province.vi_name) : "");
            boxInfo.push({ title: "Địa Chỉ: ", value: sAddress });
        }

        return (
            <OHView ref={ref => {
                this.ohView = ref;
            }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN BỆNH NHÂN</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10 }}>
                        <TexboxKeyValue
                            listTextBox={boxInfo}
                        />
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CHỈ ĐỊNH CẬN LÂM SÀNG</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', paddingVertical: 5 }}>
                        <View style={{
                            flexDirection: 'row',
                            paddingHorizontal: OHConfig.marginHorizontalApp,
                            paddingVertical: 5,
                            justifyContent: 'space-between'
                        }}>
                            <Text style={{ color: OHConfig.secondTextColor }}>
                                {"Loại:"}
                            </Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, textAlign: 'right' }}>
                                {nameSubclinicalGroup}
                            </Text>
                        </View>
                        <View style={{
                            flexDirection: 'row',
                            paddingHorizontal: OHConfig.marginHorizontalApp,
                            paddingVertical: 5,
                            justifyContent: 'space-between'
                        }}>
                            <Text style={{ color: OHConfig.secondTextColor }} >
                                {"Tên:"}
                            </Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, textAlign: 'right' }}>
                                {nameSubclinical}
                            </Text>
                        </View>
                    </View>
                    {
                        (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status && this.state.itemSubclinicalDetails.status == 1) ? (
                            <View style={{ flexDirection: 'column' }}>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>HÌNH THỨC THANH TOÁN</Text>
                                </View>
                                <View style={{ backgroundColor: 'white', paddingBottom: 10 }}>
                                    <View style={{ flex: 1, backgroundColor: 'white', marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10 }}>
                                        <OHSelect text={'Thanh Toán'} list={OHConfig.paymentServices} valueSelected={payType} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                                    </View>
                                </View>
                            </View>
                        ) : null
                    }
                    {
                        (discountPrice != "") ? (
                            <View style={{ flexDirection: 'column' }}>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>GIÁ TIỀN</Text>
                                </View>
                                <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                    <View style={{ backgroundColor: 'white' }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{originPrice}</Text>
                                    </View>
                                </View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>KHUYẾN MÃI</Text>
                                </View>
                                <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                    <View style={{ backgroundColor: 'white' }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{discountPrice}</Text>
                                    </View>
                                </View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>THÀNH TIỀN</Text>
                                </View>
                                <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                    <View style={{ backgroundColor: 'white' }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: 'red' }}>{totalPrice}</Text>
                                    </View>
                                </View>
                            </View>
                        ) : (
                                <View style={{ flexDirection: 'column' }}>
                                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>THÀNH TIỀN</Text>
                                    </View>
                                    <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                        <View style={{ backgroundColor: 'white' }}>
                                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: 'red' }}>{totalPrice}</Text>
                                        </View>
                                    </View>
                                </View>
                            )
                    }
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>DẶN DÒ</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{note}</Text>
                    </View>
                    {
                        code != "" ? (
                            <View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>MÃ CẬN LÂM SÀNG</Text>
                                </View>
                                <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{code}</Text>
                                </View>
                            </View>
                        ) : null
                    }
                    {this.renderStatus()}
                    <View style={{ height: 10, width: widthScreen }} />
                    {this.renderButton()}
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerView: {
        flex: 1,
        backgroundColor: 'white',
        alignItems: 'stretch',
        flexDirection: 'column'
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let { parameters, navigator, REACT_DEFAULT } = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHSubclinicalDetails',
                name: 'OHSubclinicalDetails',
                component: OHSubclinicalDetails,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor} />
            );
        } else if (navigator) {
            return <OHSubclinicalDetails navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
