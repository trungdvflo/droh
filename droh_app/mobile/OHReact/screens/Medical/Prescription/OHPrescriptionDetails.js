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
import { Button } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
var OHInputText = require('../../../component/OHInputText');

var createReactClass = require('create-react-class');

var OHPrescriptionDetails = createReactClass({
    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            listPhysic: [],
            name: '',
            old: 0,
            sex: -1,
            address: ''
        };
    },

    componentWillMount: function () {
        this.sendMsgToBackendPrescriptionDetails();
    },

    sendMsgToBackendPrescriptionDetails: function () {
        var url = OHConfig.ohDomain + '/prescriptions/' + this.props.parameters.id + "?checkinvoice=true";
        var _body = {};
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPrescriptionDetails);
    },

    onDataReceivedPrescriptionDetails: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg[0]) {
                this.setState({
                    itemPrescriptionDetails: responseData.one_health_msg[0],
                    listPhysic: responseData.one_health_msg[0].prescription
                });
                this.getInfoPatient(responseData.one_health_msg[0].patient._id);
            }
        }
    },

    sendMsgToBackendPrescriptionPay: function (item, status) {
        var url = OHConfig.ohDomain + '/prescriptions/change-status';
        var _body = {
            "confrim_info": {
                "patient": {
                    "id": item.patient._id,
                },
                "prescription": {
                    "id": item._id,
                },
                "status": status
            }
        };
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedPrescriptionPay);
    },

    onDataReceivedPrescriptionPay: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            var msg = "Xác nhận toa thuốc thành công";
            if (this.ohView) {
                    this.ohView.showAlert("Thành công", msg, ["ĐỒNG Ý"], (indexSelected) => {

            });}
            this.sendMsgToBackendPrescriptionDetails();
        } else {
            var msg = (responseData && responseData.error && responseData.error.description) ? responseData.error.description : "";
            if (this.ohView) {
                    this.ohView.showAlert("Thất bại", msg, ["HỦY"], (indexSelected) => {

            });}
        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    getInfoPatient(_id) {
        try {
            OHModel.sendMsgToBackend(OHConfig.ohDomain + '/users/' + _id, null, "GET", this.onReceiveResponseInfoPatient);
        } catch (ex) {
            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-getInfoPatient-ex: " + JSON.stringify(ex), true);
        }
    },

    onReceiveResponseInfoPatient(responseData) {
        let { one_health_msg, result } = responseData;
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-onReceiveResponseInfoPatient-typeof: " + (typeof one_health_msg));
        if (result == 'true') {
            let item = one_health_msg.length > 0 ? one_health_msg[0] : one_health_msg;

            let olds = "";
            let durationTime = OHModel.durationDate(OHModel.getTimeFormServer(item.birthday ? item.birthday : null).getTime(), OHModel.getCurrentTotalMiliSeconds());
            if (durationTime.year > 0) {
                olds = durationTime.year + " tuổi";
            } else if (durationTime.month > 0) {
                olds = durationTime.month + " tháng tuổi";
            } else {
                olds = durationTime.day + " ngày tuổi";
            }

            this.setState({
                name: OHModel.getFullName(item),
                old: olds,
                sex: item.sex,
                address: item.address
            });
        }
    },

    showAlertError(msg, callBack = null) {
        if (this.ohView) {
            if (this.ohView) {
                    this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-showAlertError-indexSelected: " + indexSelected);
                if (callBack) {
                    callBack(indexSelected);
                }
            })}
        } else {

        }
    },

    onReturnPrescription(prescription) {
        let listPhysic = this.state.listPhysic;
        listPhysic.push(prescription);
        this.setState({
            listPhysic: listPhysic
        });
    },

    onPressDelivery(item) {
        this.props.navigator.push({
            title: "Xác nhận đơn hàng",
            name: 'OHDeliveryStep1',
            component: require('../../Delivery/OHDeliveryStep1'),
            passProps: {
                parameters: {
                    total_credit: item.total_credit,
                    total: item.total,
                    delivery_fee: item.delivery_fee,
                    prescriptionId: item._id,
                    dataDetail: item
                }
            },
        });
    },

    onPressDeliveryDetails(item) {
        this.props.navigator.push({
            title: "Thông tin đơn hàng",
            name: 'OHDeliveryInfo',
            component: require('../../Delivery/OHDeliveryInfo'),
            passProps: {
                parameters: {
                    id: this.props.parameters.id,
                    order_code: item.order_code,
                    payment_type: item.payment_type,
                    dataDetail: item
                }
            },
        });
    },

    renderInfoPatient() {
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderInfoPatient");
        return (
            <View >
                <TexboxKeyValue
                    listTextBox={[
                        { title: "Họ Tên: ", value: this.state.name },
                        { title: "Tuổi: ", value: this.state.old },
                        { title: "Giới Tính: ", value: OHModel.getNameSex(this.state.sex) },
                        { title: "Địa Chỉ: ", value: this.state.address }
                    ]}
                />
            </View>
        );
    },

    onResponseSendPrescription(responseData) {
        let { error, one_health_msg, result } = responseData;
        if (result == 'true') {
            this.showAlertError("Tạo đơn thuốc thành công", (index) => {
                this.props.navigator.pop();
            });
        } else {
            this.showAlertError(error.description);
        }
    },

    renderPrescrip() {
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderPrescrip");
        let view = [];
        let i = 1;
        for (const item of this.state.listPhysic) {
            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderPrescrip-item: " + JSON.stringify(item));
            view.push(<PrescriptionItem
                key={i}
                no={i}
                namePrescription={(item.drug) ? item.drug.proprietary_name : ""}
                count={item.total_quantity + " " + item.unit}
                usageOrther={item.other_use}
                usage={item.usage}
                usageNormal={item.other_use ? null : { morning: (item.how_use.morning) ? item.how_use.morning.quantity : 0, afternoon: (item.how_use.afternoon) ? item.how_use.afternoon.quantity : 0, evening: (item.how_use.evening) ? item.how_use.evening.quantity : 0, night: (item.how_use.night) ? item.how_use.night.quantity : 0 }}
                isNormal={item.other_use ? false : true}
                note={item.other_use ? null : item.note}
            />)
            i++;
        }

        return view;
    },

    renderStatus: function () {
        let numberSTT = (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status) ? (this.state.itemPrescriptionDetails.status) : -1;

        var status = "";
        var colorStatus = OHConfig.colorCreate;
        if (numberSTT == 1) {
            status = "Mới tạo";
            colorStatus = OHConfig.colorCreate;
        } else if (numberSTT == 2) {
            status = "Mới tạo";
            colorStatus = OHConfig.colorCreate;
        } else if (numberSTT == 3) {
            status = 'Toa thuốc đã được xác nhận';
            colorStatus = OHConfig.colorConfirm;
        } else if (numberSTT == 4) {
            status = 'Toa thuốc đã được xác nhận';
            colorStatus = OHConfig.colorConfirm;
        } else if (numberSTT == 5) {
            status = 'Chờ giao hàng';
            colorStatus = OHConfig.colorWait;
        } else if (numberSTT == 6) {
            status = 'Toa thuốc đã được giao thành công';
            colorStatus = OHConfig.colorFinish;
        } else if (numberSTT == 7) {
            status = 'Hủy giao hàng';
            colorStatus = OHConfig.colorCancel;
        } else if (numberSTT == 8) {
            status = 'Đã hoàn tiền';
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

        if (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status && this.state.itemPrescriptionDetails.status == 2) {
            return (<View style={{ marginVertical: 10, marginBottom: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#7f7f7f', marginBottom: 10, marginHorizontal: OHConfig.marginHorizontalApp }}>{'Hệ thống sẽ hiển thị toa thuốc ngay sau khi quý khách hàng thực hiện mua thuốc qua Ứng dụng DR.OH.'}</Text>
                <TouchableOpacity onPress={() => this.onPressDelivery(this.state.itemPrescriptionDetails)} style={{ height: 60, width: 250, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/prescription/ic_postpaid_gray.png')} />
                    <Text style={{ color: OHConfig.textColor, backgroundColor: 'transparent' }}>{"Xác nhận giao hàng"}</Text>
                </TouchableOpacity>
            </View>);
        } else if (this.state.itemPrescriptionDetails &&
            this.state.itemPrescriptionDetails.status &&
            (this.state.itemPrescriptionDetails.status == 4 || this.state.itemPrescriptionDetails.status == 5)) {
            return (<View style={{ marginVertical: 10, marginBottom: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#7f7f7f', marginBottom: 10, marginHorizontal: OHConfig.marginHorizontalApp }}>{'Toa thuốc của bạn sẽ được gửi kèm theo khi giao thuốc.'}</Text>
                <TouchableOpacity onPress={() => this.onPressDeliveryDetails(this.state.itemPrescriptionDetails)} style={{ height: 60, width: 250, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/prescription/ic_info.png')} />
                    <Text style={{ color: OHConfig.textColor, backgroundColor: 'transparent' }}>{"Thông tin chi tiết"}</Text>
                </TouchableOpacity>
            </View>);
        } else if (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status && this.state.itemPrescriptionDetails.status == 7) {
            return (<View style={{ marginVertical: 10, marginBottom: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#7f7f7f', marginBottom: 10, marginHorizontal: OHConfig.marginHorizontalApp }}>
                    {'Toa thuốc đã hủy'}
                </Text>
            </View>);
        } else if (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status && this.state.itemPrescriptionDetails.status == 8) {
            return (<View style={{ marginVertical: 10, marginBottom: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#7f7f7f', marginBottom: 10, marginHorizontal: OHConfig.marginHorizontalApp }}>
                    {'Đã hoàn tiền toa thuốc'}
                </Text>
            </View>);
        }

        // if(this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status && this.state.itemPrescriptionDetails.status == 2) {
        //     return(<View style={{marginVertical: 10, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
        //               <TouchableOpacity onPress={() => this.onPressPostpaid(this.state.itemPrescriptionDetails)} style={{height: 60, width: 150, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
        //                   <Image style={{width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/prescription/ic_prepay_gray.png')} />
        //                   <Text style={{color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Giao hàng\ntrả trước"}</Text>
        //               </TouchableOpacity>
        //               <TouchableOpacity onPress={() => this.onPressPrepay(this.state.itemPrescriptionDetails)} style={{height: 60, width: 150, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
        //                   <Image style={{width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/prescription/ic_postpaid_gray.png')} />
        //                   <Text style={{color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Giao hàng\ntrả sau"}</Text>
        //               </TouchableOpacity>
        //           </View>);
        // } else if (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status && this.state.itemPrescriptionDetails.status == 3) {
        //     return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
        //               <Text style={{color: "#770000", textAlign: 'center', marginHorizontal: OHConfig.marginHorizontalApp, fontSize: 18, marginBottom: 10}}>
        //                   {'Toa thuốc đã được thanh toán và đã giao hàng'}
        //               </Text>
        //           </View>);
        // } else if (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.status && this.state.itemPrescriptionDetails.status == 4) {
        //     return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
        //               <Text style={{color: "#770000", textAlign: 'center', marginHorizontal: OHConfig.marginHorizontalApp, fontSize: 18, marginBottom: 10}}>
        //                   {'Xác nhận giao toa thuốc và thanh toán sau'}
        //               </Text>
        //           </View>);
        // }
    },

    renderListIcd10Item: function (item, index) {
        return (
            <View key={index + 'v1'} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), paddingHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5 }}>
                <Text key={index + 't1'} style={{ width: 70, color: OHConfig.secondTextColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 16 }}>{item.code}</Text>
                <Text key={index + 't2'} style={{ flex: 1, color: OHConfig.textColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 16 }}>{item.description}</Text>
            </View>
        )
    },

    renderListIcd10(listIcd10) {
        var view = [];
        var index = 0;
        for (var i in listIcd10) {
            view.push(this.renderListIcd10Item(listIcd10[i], index));
            index++;
        }
        return (
            <View style={{ backgroundColor: 'white' }}>
                {view}
            </View>
        )
    },

    renderAllInfo: function () {

        let itemData = this.state.itemPrescriptionDetails;
        var originPrice = "";
        var discountPrice = "";
        var totalPrice = "";
        totalPrice = OHModel.formatNumberToMoney(itemData.total_credit) + "đ";

        if (itemData.payment_type == 1) { // 1 cash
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

        return (<View>
            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN BỆNH NHÂN</Text>
            </View>
            <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10 }}>
                <TexboxKeyValue
                    listTextBox={[
                        { title: "Họ Tên: ", value: this.state.name },
                        { title: "Tuổi: ", value: this.state.old },
                        { title: "Giới Tính: ", value: OHModel.getNameSex(this.state.sex) },
                        { title: "Địa Chỉ: ", value: this.state.address }
                    ]}
                />
            </View>
            {
                (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.icd10 && this.state.itemPrescriptionDetails.icd10.length > 0) ? (
                    <View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CHẨN ĐOÁN ICD 10</Text>
                        </View>
                        <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                            {this.renderListIcd10(this.state.itemPrescriptionDetails.icd10)}
                        </View>
                    </View>
                ) : null
            }
            {
                (this.state.itemPrescriptionDetails && this.state.itemPrescriptionDetails.diagnose) ? (
                    <View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CHẨN ĐOÁN</Text>
                        </View>
                        <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{this.state.itemPrescriptionDetails.diagnose}</Text>
                        </View>
                    </View>
                ) : null
            }
            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>ĐƠN THUỐC</Text>
            </View>
            <View style={{ backgroundColor: 'white', paddingVertical: 5 }}>
                <View
                    style={{
                        flexDirection: 'row',
                        paddingHorizontal: OHConfig.marginHorizontalApp,
                        paddingVertical: 5,
                        borderBottomWidth: 1,
                        borderColor: OHConfig.borderColor
                    }}>
                    <Text
                        style={{ color: OHConfig.textColor }}
                    >
                        {"STT"}
                    </Text>
                    <View
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            marginLeft: 5
                        }}>
                        <Text style={{ flex: 1, color: OHConfig.textColor }}>
                            {"Tên thuốc\nLiều dùng"}
                        </Text>
                        <Text style={{ color: OHConfig.textColor }}>
                            {"Số lượng\nCách dùng"}
                        </Text>
                    </View>
                </View>
                <View
                    style={{
                        flex: 1
                    }}
                >
                    {this.renderPrescrip()}
                </View>
            </View>
            {
                (discountPrice != "") ? (
                    <View style={{ flexDirection: 'column' }}>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>GIÁ TIỀN</Text>
                        </View>
                        <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                            <View style={{ backgroundColor: 'white' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{originPrice}</Text>
                            </View>
                        </View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>KHUYẾN MÃI</Text>
                        </View>
                        <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                            <View style={{ backgroundColor: 'white' }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{discountPrice}</Text>
                            </View>
                        </View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÀNH TIỀN</Text>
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
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÀNH TIỀN</Text>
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
                <View style={{ backgroundColor: 'white' }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{(this.state.itemPrescriptionDetails) ? this.state.itemPrescriptionDetails.summary_note : ""}</Text>
                </View>
            </View>
            {this.renderStatus()}
        </View>);
    },

    render() {
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-render");

        var isShowInfo = false;
        if (this.state.itemPrescriptionDetails &&
            this.state.itemPrescriptionDetails.payment_type &&
            (this.state.itemPrescriptionDetails.payment_type == 1 || this.state.itemPrescriptionDetails.status == 6)) { // patient charged with payment credit OR delivery successfully.
            isShowInfo = true;
        }

        return (
            <OHView ref={ref => {
                this.ohView = ref;
            }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    {isShowInfo ? this.renderAllInfo() : null}
                    <View style={{ height: 10, width: widthScreen }} />
                    {this.renderButton()}
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

var PrescriptionItem = createReactClass({

    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {
            no: 1,
            namePrescription: "",
            count: 0,
            usageOrther: "Uống sau ăn",
            usageNormal: { morning: "0", afternoon: 0, evening: 0, night: 0 },
            isNormal: true,
            note: "",
            usage: "",
        };
    },

    getInitialState: function () {
        return {
            no: this.props.no,
            namePrescription: this.props.namePrescription,
            count: this.props.count,
            usageOrther: this.props.usageOrther,
            usageNormal: this.props.usageNormal,
            isNormal: this.props.isNormal,
            note: this.props.note,
            usage: this.props.usage
        };
    },

    componentWillMount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (newProps.value && newProps.value != this.props.value) {
            this.setState({
                value: newProps.value
            });
        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    renderUsage() {
        let view = null;
        if (this.state.isNormal) {
            view = (
                <View
                    style={{
                        flex: 1,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginLeft: 5
                    }}>
                    <Text style={{ color: OHConfig.textColor }}>
                        {"Sáng: " + (this.state.usageNormal.morning ? this.state.usageNormal.morning : 0)}
                    </Text>
                    <Text style={{ color: OHConfig.textColor }}>
                        {"Trưa: " + (this.state.usageNormal.afternoon ? this.state.usageNormal.afternoon : 0)}
                    </Text>
                    <Text style={{ color: OHConfig.textColor }}>
                        {"Chiều: " + (this.state.usageNormal.evening ? this.state.usageNormal.evening : 0)}
                    </Text>
                    <Text style={{ color: OHConfig.textColor }}>
                        {"Tối: " + (this.state.usageNormal.night ? this.state.usageNormal.night : 0)}
                    </Text>
                    <Text style={{ color: OHConfig.textColor }}>
                        {this.state.usage}
                    </Text>
                </View>
            );
        } else {
            view = (
                <View
                    style={{
                        flex: 1,
                        flexDirection: 'row',
                        justifyContent: 'space-between'
                    }}
                >
                    <Text
                        style={{
                            flex: 1,
                            color: OHConfig.textColor,
                            marginLeft: 5
                        }}
                        numberOfLines={0}
                    >
                        {this.state.usageOrther}
                    </Text>
                    <Text style={{ color: OHConfig.textColor }}>
                        {this.state.usage}
                    </Text>
                </View>
            );
        }
        return view;
    },

    render() {

        return (
            <View
                style={{
                    flexDirection: 'row',
                    paddingHorizontal: OHConfig.marginHorizontalApp,
                    paddingVertical: 5,
                }}>
                <Text>
                    {this.state.no}
                </Text>
                <View
                    style={{
                        flex: 1,
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        marginLeft: 5
                    }}>
                    <View
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            marginLeft: 5
                        }}>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: '500' }}>
                            {this.state.namePrescription}
                        </Text>
                        <Text style={{ color: OHConfig.textColor }}>
                            {this.state.count}
                        </Text>
                    </View>
                    {this.renderUsage()}
                    {
                        this.state.note ? (
                            <View
                                style={{
                                    flex: 1,
                                    flexDirection: 'row',
                                    marginLeft: 5
                                }}>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14, fontWeight: '500' }}>
                                    {"Chú ý: "}
                                </Text>
                                <Text style={{ color: OHConfig.textColor }}>
                                    {this.state.note}
                                </Text>
                            </View>

                        ) : null
                    }
                    <View style={{ marginTop: 5, height: 1, backgroundColor: OHConfig.borderColor }} />
                </View>
            </View>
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
                title: 'OHPrescriptionDetails',
                name: 'OHPrescriptionDetails',
                component: OHPrescriptionDetails,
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
            return <OHPrescriptionDetails navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHPrescriptionDetails;
AppRegistry.registerComponent('OHPrescriptionDetails', () => OHPrescriptionDetails);
