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
    NativeModules,
    RefreshControl,
    TouchableHighlight,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import OHLoading from '../../../component/OHLoading';
import OHQRcode from '../../../component/QRcode/QRCode';
import OHBarcode from '../../../component/OHBarcode';
import DeviceBrightness from 'react-native-device-brightness';

var moment = require('moment');
var OHView = require('../../../component/OHView');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHAccountPayHisDetails = createReactClass({

    modalCode: '',
    hospital: 'hong_duc',
    lightLevel: 1,

    getInitialState: function () {
        return {
            isLoading: true,
            paymentData: null,
            isShowModalCode: false,
            isShowModalNumber: false,
            numberData: []
        };
    },

    componentWillMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendPaymentHisDetails();
        }, 800);
    },

    componentDidMount() {

    },

    componentWillUnmount: function () {
        if (this.lightLevel != 1) {
            DeviceBrightness.setBrightnessLevel(this.lightLevel);
        }
        if (this.props.parameters && this.props.parameters.fromCollectPaymentInHos) {
            this.props.parameters.fromCollectPaymentInHos();
        }
    },

    sendMsgToBackendPaymentHisDetails: function () {
        var url = "";
        if (this.props.parameters.type == "call_history") {
            url = OHConfig.ohDomain + '/call-history/' + this.props.parameters.id + "?type_user=patient";
        } else {
            url = OHConfig.ohDomain + '/invoices/' + this.props.parameters.id;
        }
        var _body = {};
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPaymentHisDetails);
    },

    onDataReceivedPaymentHisDetails: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg) {
            let tempData = responseData.one_health_msg;
            if (this.props.parameters.type == "call_history" && responseData.one_health_msg.length > 0) {
                if (responseData.one_health_msg[0].invoice) {
                    tempData = responseData.one_health_msg[0].invoice;
                }
            }
            this.setState({
                paymentData: tempData,
                isLoading: false
            }, () => {
                if (tempData.invoiceType == 'his_tamung_noitru' ||
                    tempData.invoiceType == 'his_thuho_ngoaitru' ||
                    tempData.invoiceType == 'his_thuho_toathuoc') {
                    DeviceBrightness.getBrightnessLevel().then((luminous) => {
                        // Get current brightness level : 0 ~ 1
                        this.lightLevel = luminous;
                        DeviceBrightness.setBrightnessLevel(1);
                    });
                }
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    getTitle: function () {
        switch (this.state.paymentData.invoiceType) {
            case "sale_prescription":
                return "HÓA ĐƠN BÁN THUỐC QUA TOA";
            case "prescription":
                return "HÓA ĐƠN TOA THUỐC";
            case "paraclinical":
                return "HÓA ĐƠN CẬN LÂM SÀNG";
            case "service":
                return "HÓA ĐƠN DỊCH VỤ";
            case "promotion":
                return "HÓA ĐƠN MÃ KHUYẾN MÃI";
            case "call_his":
                return "HÓA ĐƠN CUỘC GỌI";
            case "chat":
                return "HÓA ĐƠN CHAT VỚI BÁC SĨ";
            case "appointment":
                return "HÓA ĐƠN ĐẶT KHÁM TẠI NHÀ";
            case "schedule_appointment":
                return "HÓA ĐƠN ĐẶT KHÁM TẠI BỆNH VIỆN";
            case "refund_sale_prescription":
                return "HOÀN TIỀN BÁN THUỐC QUA TOA";
            case "refund_prescription":
                return "HOÀN TIỀN TOA THUỐC";
            case "refund_paraclinical":
                return "HOÀN TIỀN CẬN LÂM SÀNG";
            case "refund_schedule_appointment":
            case "refund_appointment":
                return "HOÀN TIỀN ĐẶT LỊCH KHÁM";
            case "refund_service":
                return "HOÀN TIỀN DỊCH VỤ";
            case "refund_other":
                return "HÓA ĐƠN HOÀN TIỀN";
            case "napas":
                return "HÓA ĐƠN NẠP TIỀN NAPAS";
            case "one_pay":
                return "HÓA ĐƠN NẠP TIỀN THẺ CÀO";
            case "top-up":
                return "HÓA ĐƠN NẠP TIỀN TOP-UP";
            case "oh_card":
                return "HÓA ĐƠN NẠP TIỀN THẺ ONEHEALTH";
            case "epay_bank":
                return "HÓA ĐƠN NẠP TIỀN THẺ ATM";
            case "oh_foundation":
                return "HÓA ĐƠN QUYÊN GÓP";
            case "nganluong":
                return "HÓA ĐƠN NẠP TIỀN VISA/MASTER";
            case "onepay_atm":
                return "HÓA ĐƠN NẠP TIỀN ATM";
            case "onepay_visa":
                return "HÓA ĐƠN NẠP TIỀN THẺ QUỐC TẾ";
            case "debit":
                return "HÓA ĐƠN TRỪ TIỀN";
            case "lixi":
                return "HÓA ĐƠN LÌ XÌ";
            case "his_thuho_ngoaitru":
                return "HÓA ĐƠN THANH TOÁN NGOẠI TRÚ";
            case "his_tamung_noitru":
                return "HÓA ĐƠN TẠM ỨNG NỘI TRÚ";
            case "his_thuho_toathuoc":
                return "HÓA ĐƠN THANH TOÁN TOA THUỐC";
            case "his_thanhtoan_xuatvien":
                return "HÓA ĐƠN THANH TOÁN XUẤT VIỆN";
            case "refund_his_thuho_ngoaitru":
                return "HOÀN TIỀN THANH TOÁN NGOẠI TRÚ";
            case "refund_his_tamung_noitru":
                return "HOÀN TIỀN TẠM ỨNG NỘI TRÚ";
            case "refund_his_thuho_toathuoc":
                return "HOÀN TIỀN THANH TOÁN TOA THUỐC";
            case "refund_from_his":
                return "HOÀN TIỀN THANH TOÁN VIỆN PHÍ";
            case "refund_his_thanhtoan_xuatvien":
                return "HOÀN TIỀN THANH TOÁN XUẤT VIỆN";
            default:
                return "KHÔNG XÁC ĐỊNH";
        }
    },

    getDetails: function (item) {
        switch (item.invoiceType) {
            case "call_his":
                return this.getDetailsCall(item);
            case "chat":
                return this.getDetailsChat(item);
            case "sale_prescription":
                return this.getDetailsPrescription(item, true);
            case "prescription":
                return this.getDetailsPrescription(item, true);
            case "paraclinical":
                return this.getDetailsParaclinical(item);
            case "appointment":
                return this.getDetailsAppointment(item);
            case "refund_schedule_appointment":
            case "schedule_appointment":
                return this.getDetailsApptHospital(item);
            case "service":
                return this.getDetailsService(item);
            case "refund_sale_prescription":
                return this.getDetailsPrescription(item, false);
            case "refund_prescription":
                return this.getDetailsPrescription(item, false);
            case "refund_paraclinical":
                return this.getDetailsParaclinical(item);
            case "refund_appointment":
                return this.getDetailsAppointment(item);
            case "refund_service":
                return this.getDetailsService(item);
            case "refund_other":
                return null;
            case "napas":
                return this.getDetailsNapas(item);
            case "one_pay":
                return this.getDetailsOnePay(item);
            case "promotion":
                return this.getDetailsPromotion(item);
            case "oh_card":
                return this.getDetailsOhCard(item);
            case "top-up":
                return this.getDetailsTopUp(item);
            case "epay_bank":
                return this.getDetailsEpay(item);
            case "oh_foundation":
                return this.getDetailsFoundation(item);
            case "nganluong":
                return this.getDetailsNganLuong(item);
            case "onepay_atm":
                return this.getDetailsOnePayATM(item);
            case "onepay_visa":
                return this.getDetailsOnePayCredit(item);
            case "debit":
                return null;
            case "lixi":
                return this.getDetailsLixi(item);
            case "his_thuho_ngoaitru":
            case "his_tamung_noitru":
            case "his_thuho_toathuoc":
            case "his_thanhtoan_xuatvien":
                return this.getDetailsCollectPayment(item);
            case "refund_his_thuho_ngoaitru":
            case "refund_his_tamung_noitru":
            case "refund_his_thuho_toathuoc":
            case "refund_from_his":
            case "refund_his_thanhtoan_xuatvien":
                return this.getDetailsRefundCollectPayment(item);
            default:
                return null;
        }
    },

    // collect payment -----------------------------------------------------------------------
    getPatientInfo: function (patientInfo) {
        if (patientInfo == null || patientInfo.patient_code == null) {
            return null;
        }

        let code = (patientInfo && patientInfo.patient_code) ? patientInfo.patient_code : '';
        let name = (patientInfo && patientInfo.name) ? patientInfo.name : '';
        let sex = (patientInfo && patientInfo.gender) ? patientInfo.gender : 'male';
        let phone = (patientInfo && patientInfo.phone_number) ? OHModel.hidePhone(patientInfo.phone_number) : '';
        let address = (patientInfo && patientInfo.full_address) ? patientInfo.full_address : '';
        let strBD = (patientInfo && patientInfo.date_of_birth) ? patientInfo.date_of_birth : '';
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
        }

        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN BỆNH NHÂN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã bệnh nhân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14, textAlign: 'right' }}>{code}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Họ tên:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{name}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Giới tính:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{sex == 'male' ? 'Nam' : 'Nữ'}</Text>
                    </View>
                    {
                        (newBD.trim() != "") ? (
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Ngày sinh:'}</Text>
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{newBD}</Text>
                            </View>
                        ) : null
                    }
                    {
                        (phone != '') ? (
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Số điện thoại:'}</Text>
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{phone}</Text>
                            </View>
                        ) : null
                    }
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginRight: 10 }}>{'Điạ chỉ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }} numberOfLines={2} >{address}</Text>
                    </View>
                </View>
            </View>
        );
    },

    onPressCollectPaymentNumber: function (item) {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        let url = OHConfig.ohDomain + '/his_api/collect_pay/get_order_num?inv_code=' + this.state.paymentData.code + '&ticket_item_id=' + item.ticket_item_id;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }

            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let resData = response.one_health_msg;
                this.setState({
                    isShowModalNumber: true,
                    numberData: resData
                });
            } else {
                let message = 'Không kết nối được với hệ thống!';
                if (response && response.error && response.error.message) {
                    message = response.error.message;
                }
                setTimeout(() => {
                    if (this.ohView !== null) {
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
        });
    },

    getOutHos: function (summary) {
        if (summary == null || summary.ticket_id == null) {
            return null;
        }

        let ticketView = [];
        let temp1 = summary;
        let totalPrice = (temp1.total_price) ? OHModel.formatNumberToMoney(temp1.total_price) + 'đ' : '';
        let invoice = (temp1.invoice && temp1.invoice.his_invoice) ? temp1.invoice.his_invoice : '';
        let group = (temp1.group_detail) ? temp1.group_detail : null;
        let ticketItemView = [];

        ticketItemView.push(
            <View style={{ flexDirection: 'row', marginHorizontal: 10, marginVertical: 10 }}>
                <Text style={{ fontSize: 14, fontWeight: 'bold', color: OHConfig.textColor }}>{'Mã hóa đơn:'}</Text>
                <Text style={{ marginLeft: 10, fontSize: 14, color: OHConfig.colorCancel }}>{invoice}</Text>
            </View>
        );

        if (group.length > 0) {
            ticketItemView.push(
                <View style={{ flexDirection: 'row', marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                    <Text style={{ flex: 1, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Nội dung'}</Text>
                    <Text style={{ width: 20, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'SL'}</Text>
                    <Text style={{ width: 80, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'right' }}>{'Đơn giá'}</Text>
                    <Text style={{ width: 80, fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'right' }}>{'Thành tiền'}</Text>
                </View>
            );
        }
        for (let i = 0; i < group.length; i++) {
            let temp2 = group[i];
            let items = temp2.items ? temp2.items : [];
            ticketItemView.push(
                <View style={{ flexDirection: 'row', marginHorizontal: 10, marginTop: 10 }}>
                    <Text style={{ flex: 1, fontSize: 14, fontWeight: 'bold', color: OHConfig.textColor }}>{temp2.name ? temp2.name : ''}</Text>
                    <Text style={{ width: 80, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor, textAlign: 'right' }}>{temp2.total_amount ? OHModel.formatNumberToMoney(temp2.total_amount) + 'đ' : ''}</Text>
                </View>
            );
            for (let j = 0; j < items.length; j++) {
                let temp3 = items[j];
                ticketItemView.push(
                    <View style={{ flexDirection: 'column', marginHorizontal: 10, marginTop: 5 }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Text style={{ paddingRight: 5, fontSize: 12, color: OHConfig.textColor }}>{(j + 1) + '.'}</Text>
                            <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }} numberOfLines={2}>{temp3.vi_name ? temp3.vi_name : ''}</Text>
                            <Text style={{ width: 20, fontSize: 12, color: OHConfig.textColor, textAlign: 'center' }}>{temp3.quantity ? temp3.quantity : ''}</Text>
                            <Text style={{ width: 80, fontSize: 12, color: OHConfig.textColor, textAlign: 'right' }}>{temp3.normal_price ? OHModel.formatNumberToMoney(temp3.normal_price) + 'đ' : ''}</Text>
                            <Text style={{ width: 80, fontSize: 12, color: OHConfig.textColor, textAlign: 'right' }}>{temp3.total_price ? OHModel.formatNumberToMoney(temp3.total_price) + 'đ' : ''}</Text>
                        </View>
                        {
                            (temp3.doctor_name) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                    <Text style={{ marginLeft: 15, fontSize: 12, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                                    <Text style={{ flex: 1, marginLeft: 5, fontSize: 12, color: OHConfig.textColor }}>{temp3.doctor_name}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', paddingHorizontal: 15 }}>
                            {
                                (temp3.seq_no) ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'STT:'}</Text>
                                        <Text style={{ marginLeft: 5, fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{temp3.seq_no}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                (temp3.room_name) ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }}>
                                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'Phòng:'}</Text>
                                        <Text style={{ marginLeft: 5, fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{temp3.room_name}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                        {/* {
                            (temp3.doctor_name) ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                    <Text style={{ marginLeft: 10, fontSize: 12, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                                    <Text style={{ flex: 1, marginLeft: 5, fontSize: 12, color: OHConfig.textColor }}>{temp3.doctor_name}</Text>
                                    <View style={{ marginLeft: 5, alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                                        <TouchableOpacity style={{ backgroundColor: OHConfig.OHColor, borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5 }}
                                            onPress={() => this.onPressCollectPaymentNumber(temp3)}>
                                            <Text style={{ fontSize: 12, color: 'white' }}>{'XEM STT'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ) : (
                                    <View style={{ marginLeft: 5, marginTop: 5, alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                                        <TouchableOpacity style={{ backgroundColor: OHConfig.OHColor, borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5 }}
                                            onPress={() => this.onPressCollectPaymentNumber(temp3)}>
                                            <Text style={{ fontSize: 12, color: 'white' }}>{'XEM STT'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                )
                        } */}
                    </View>
                );
            }
            ticketItemView.push(
                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
            );
        }
        ticketView.push(
            <View style={{ flexDirection: 'column', marginHorizontal: 5, borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                <View style={{ height: 10 }}></View>
                {ticketItemView}
                <View style={{ height: 20 }}></View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 10 }}>
                    <Text style={{ flex: 1, textAlign: 'right', fontSize: 14, fontWeight: 'bold', color: OHConfig.textColor }}>{'Tổng cộng:'}</Text>
                    <Text style={{ marginLeft: 10, fontSize: 14, fontWeight: 'bold', color: OHConfig.colorCancel }}>{totalPrice}</Text>
                </View>
                <View style={{ height: 10 }}></View>
            </View>
        );

        return (
            <View style={{ flex: 1, flexDirection: 'column', width: widthScreen }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, marginBottom: 5 }}>
                    <Text style={styles.titleItem}>{'DANH SÁCH GÓI KHÁM'}</Text>
                </View>
                {ticketView}
            </View>
        );
    },

    getInHos: function (summary) {
        if (summary == null || summary.treatment_item == null) {
            return null;
        }

        let invoice = (summary.invoice && summary.invoice.his_invoice) ? summary.invoice.his_invoice : '';
        let treatment = summary.treatment_item;

        let treatmentView = [];
        let checkin = treatment.check_in_date ? OHModel.convertTime(new Date(treatment.check_in_date).getTime()) : '';
        let description = treatment.introduction_text ? treatment.introduction_text : '';

        treatmentView.push(
            <View style={{ flexDirection: 'column', paddingHorizontal: 20 }}>
                <View style={{ height: 10 }}></View>
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã hóa đơn:'}</Text>
                    <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{invoice}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Ngày vào:'}</Text>
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{checkin}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Ghi chú:'}</Text>
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{description}</Text>
                </View>
                <View style={{ height: 10 }}></View>
            </View>
        );

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN GÓI KHÁM'}</Text>
                </View>
                {treatmentView}
            </View>
        );
    },

    getLeaveHos: function (summary) {
        if (summary == null || summary.invoice == null) {
            return null;
        }
        let invoice = (summary.invoice.his_invoice) ? summary.invoice.his_invoice : '';
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN GÓI KHÁM'}</Text>
                </View>
                <View style={{ flexDirection: 'column', paddingHorizontal: 20 }}>
                    <View style={{ height: 10 }}></View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã hóa đơn:'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{invoice}</Text>
                    </View>
                    <View style={{ height: 10 }}></View>
                </View>
            </View>
        );
    },

    getDrugList: function (presDetail, drugList, invoice) {
        if (presDetail == null) {
            return null;
        }

        // pres
        let presView = [];

        let temp = presDetail;
        let dateCreate = temp.input_date ? OHModel.convertTime(new Date(temp.input_date).getTime()) : '';
        let diagnosis = temp.diagnosis ? temp.diagnosis : '';
        let note = temp.note ? temp.note : '';
        let re_examine = temp.re_examine ? temp.re_examine : '';
        let doctor = temp.doctor_name ? temp.doctor_name : '';
        let totalPrice = OHModel.formatNumberToMoney(Math.round(this.state.paymentData.totalCredit)) + "đ";

        let icd10PrimaryText = (temp.primary_icd10 && temp.primary_icd10.vi_name) ? temp.primary_icd10.vi_name : '';
        let icd10PrimaryCode = (temp.primary_icd10 && temp.primary_icd10.code) ? temp.primary_icd10.code : '';

        let icd10 = (temp.icd10 && temp.icd10) ? temp.icd10 : [];
        let icd10View = [];
        for (let j = 0; j < icd10.length; j++) {
            let temp2 = icd10[j];
            if (temp2.code != '' && temp2.code != icd10PrimaryCode) {
                icd10View.push(
                    <Text style={{ fontSize: 12, color: OHConfig.textColor }}>{temp2.vi_name ? temp2.vi_name : ''}</Text>
                );
            }
        }

        let drugView = [];
        for (let j = 0; j < drugList.length; j++) {
            let temp3 = drugList[j];
            let name1 = temp3.proprietary_name ? temp3.proprietary_name : '';
            let name2 = temp3.original_names ? temp3.original_names : '';
            let name = name1 + ' (' + name2 + ')';

            let quantityNum = temp3.quantity_num ? temp3.quantity_num : '';
            let unit = temp3.enum_unit_import_sell_value ? temp3.enum_unit_import_sell_value : '';
            let quantity = quantityNum + ' ' + unit;
            let price = temp3.price ? OHModel.formatNumberToMoney(Math.round(temp3.price)) + 'đ/' + unit : '';

            drugView.push(
                <View style={{ flexDirection: 'column', marginHorizontal: 5, marginTop: 10 }}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ minWidth: 20, fontSize: 12, color: OHConfig.textColor }}>{(j + 1) + ')'}</Text>
                        <View style={{ flex: 1, flexDirection: 'row', paddingBottom: 2, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                            <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{name}</Text>
                            <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{quantity}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', marginLeft: 20, marginTop: 2 }}>
                        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
                            <Text style={{ marginRight: 5, color: OHConfig.textColor, fontSize: 12 }}>
                                {temp3.usage_title_value ? temp3.usage_title_value : ''}
                            </Text>
                            {
                                (temp3.morning) ? (
                                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                        {"Sáng: "}
                                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.morning + ' '}</Text>
                                    </Text>
                                ) : null
                            }
                            {
                                (temp3.noon) ? (
                                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                        {"Trưa: "}
                                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.noon + ' '}</Text>
                                    </Text>
                                ) : null
                            }
                            {
                                (temp3.afternoon) ? (
                                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                        {"Chiều: "}
                                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.afternoon + ' '}</Text>
                                    </Text>
                                ) : null
                            }
                            {
                                (temp3.evening) ? (
                                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                        {"Tối: "}
                                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{temp3.evening + ' '}</Text>
                                    </Text>
                                ) : null
                            }
                            <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                {(temp3.time ? ('(' + temp3.time) : '(') + ' ngày)'}
                            </Text>
                        </View>
                        <Text style={{ color: OHConfig.colorCancel, fontSize: 12 }}>
                            {price}
                        </Text>
                    </View>
                    <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.colorConfirm, fontSize: 12 }}>
                        {temp3.note ? temp3.note : ''}
                    </Text>
                </View>
            );
        }

        presView.push(
            <View style={{ flexDirection: 'column', paddingHorizontal: 10, backgroundColor: 'white' }}>
                <View style={{ height: 10 }}></View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Mã toa thuốc:'}</Text>
                    <Text style={{ fontSize: 12, color: OHConfig.colorCancel }}>{invoice}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Ngày tạo:'}</Text>
                    <Text style={{ fontSize: 12, color: OHConfig.textColor }}>{dateCreate}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD chính:'}</Text>
                    <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }}>{icd10PrimaryText}</Text>
                </View>
                {
                    (icd10View.length > 0) ? (
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                {icd10View}
                            </View>
                        </View>
                    ) : null
                }
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Chẩn đoán:'}</Text>
                    <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{diagnosis}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Dặn dò:'}</Text>
                    <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.colorConfirm }}>{note}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Tái khám:'}</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.colorCancel }}>{re_examine}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                    <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{doctor}</Text>
                </View>
                {
                    (drugView.length > 0) ? (
                        <View style={{ flexDirection: 'column', marginTop: 10, paddingBottom: 10, borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                            {drugView}
                        </View>
                    ) : null
                }
                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                    <Text style={{ width: 80, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tổng cộng:'}</Text>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', color: OHConfig.colorCancel }}>{totalPrice}</Text>
                </View>
                <View style={{ height: 30 }}></View>
            </View>
        );


        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN TOA THUỐC'}</Text>
                </View>
                {presView}
            </View>
        );
    },

    getQRCodeInfo: function () {
        return (
            <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <TouchableOpacity style={{ width: widthScreen, justifyContent: 'center', alignItems: 'center', paddingVertical: 5, backgroundColor: '#f9f9f9' }}
                    onPress={() => { this.setState({ isShowModalCode: true }); }}>
                    {
                        (this.hospital == 'hong_duc' || this.hospital == 'drkhoa') ? (
                            <OHQRcode size={80} text={''} value={this.modalCode} saveToCameraRoll={true} color='#333' backgroundColor='#f9f9f9' />
                        ) : (
                                <OHBarcode height={80} text={this.modalCode} value={this.modalCode} format="CODE128" background='#f9f9f9' />
                            )
                    }
                </TouchableOpacity>
            </View>
        );
    },

    renderModalCode: function () {
        let codeee = '';
        return (
            <Modal
                animationType="fade"
                transparent={true}
                visible={this.state.isShowModalCode}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <TouchableHighlight style={{ flex: 1 }} underlayColor={'transparent'} activeOpacity={0} onPress={() => { this.setState({ isShowModalCode: false }); }}>
                        <View style={{ flex: 1, marginVertical: 40, marginHorizontal: 20, borderRadius: 10, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}>
                            <TouchableOpacity style={{ position: 'absolute', top: 20, right: 20 }} onPress={() => { this.setState({ isShowModalCode: false }); }}>
                                <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../../image/socialnetwork/ic_close_red.png")} />
                            </TouchableOpacity>
                            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                                {
                                    (this.hospital == 'hong_duc' || this.hospital == 'drkhoa') ? (
                                        <OHQRcode size={200} text={codeee} value={this.modalCode} backgroundColor='#f9f9f9' color='#333' backgroundColor='#f9f9f9' />
                                    ) : (
                                            <OHBarcode height={150} text={this.modalCode} value={this.modalCode} format="CODE128" background='#f9f9f9' />
                                        )
                                }
                            </View>
                        </View>
                    </TouchableHighlight>
                </View>
            </Modal>
        );
    },

    renderModalNumber: function () {
        let data = this.state.numberData;
        let view = [];
        if (data && data.length > 0) {
            for (let i = 0; i < data.length; i++) {
                let item = data[i];
                view.push(
                    <View style={{ flexDirection: 'column', width: widthScreen, paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Dịch vụ:'}</Text>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{item.service_name ? item.service_name : ''}</Text>
                        </View>
                        {
                            item.doctor ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                                    <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{item.doctor ? item.doctor : ''}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                            <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'STT:'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.colorCancel, fontWeight: 'bold' }}>{item.order_num ? item.order_num : ''}</Text>
                        </View>
                        {
                            item.room ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Phòng:'}</Text>
                                    <Text style={{ fontSize: 18, color: OHConfig.colorConfirm }}>{item.room ? item.room : ''}</Text>
                                </View>
                            ) : null
                        }
                        {
                            item.floor ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'Lầu:'}</Text>
                                    <Text style={{ fontSize: 18, color: OHConfig.colorConfirm }}>{item.floor ? item.floor : ''}</Text>
                                </View>
                            ) : null
                        }
                        {
                            item.current_num ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Text style={{ width: 100, fontSize: 14, color: OHConfig.secondTextColor }}>{'STT hiện tại:'}</Text>
                                    <Text style={{ fontSize: 18, color: OHConfig.colorRefund }}>{item.current_num ? item.current_num : ''}</Text>
                                </View>
                            ) : null
                        }
                    </View>
                );
            }
        }
        return (
            <Modal
                animationType={'slide'}
                transparent={true}
                visible={this.state.isShowModalNumber}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, marginTop: (Platform.OS == 'ios' ? 30 : 0), backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingTop: 20, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: 'white' }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 18, color: OHConfig.textColor, textAlign: 'center' }}>{'THÔNG TIN DỊCH VỤ'}</Text>
                            <View style={{ width: widthScreen, marginTop: 20, height: 1, backgroundColor: OHConfig.borderColor }}></View>
                            <ScrollView style={{ width: widthScreen }}>
                                {view}
                            </ScrollView>
                        </View>
                        <TouchableOpacity style={{ position: 'absolute', top: 20, right: 20 }} onPress={() => { this.setState({ isShowModalNumber: false }); }}>
                            <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../../image/socialnetwork/ic_close_red.png")} />
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        );
    },

    getDetailsCollectPayment: function (item) {
        let result = null;
        if (item.invoiceType == 'his_thuho_toathuoc') {
            if (item && item.his_meta && item.his_meta.his_prescription && item.his_meta.his_prescription.pres_detail) {
                this.hospital = item.hospital_source ? item.hospital_source : '';
                let prescription = item.his_meta.his_prescription;
                let patientInfo = prescription.patient ? prescription.patient : null;
                let invoice = prescription.invoice_code ? prescription.invoice_code : '';
                let presDetail = prescription.pres_detail ? prescription.pres_detail : null;
                let drugList = prescription.drug_list ? prescription.drug_list : [];

                let ticketId = (presDetail && presDetail.ticket_id) ? presDetail.ticket_id : '';
                let patientCode = (patientInfo && patientInfo.patient_code) ? patientInfo.patient_code : '';
                let name = (patientInfo && patientInfo.name) ? OHModel.removeDiacritics(patientInfo.name) : '';
                let createTime = moment(new Date(item.created_time)).format("YYYY/MM/DD");

                if (this.hospital == 'hong_duc' || this.hospital == 'drkhoa') {
                    // QRC|ma bn|ten bn|object id|object code|create date|
                    this.modalCode = 'QRC' + '|' + patientCode + '|' + name + '|' + ticketId + '|' + invoice + '|' + createTime + '|';
                    // console.log('collect payment : ' + this.modalCode);
                } else {
                    this.modalCode = invoice;
                }

                result = (
                    <View style={{ flexDirection: 'column' }}>
                        {this.getQRCodeInfo()}
                        {/* {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')} */}
                        {this.getPatientInfo(patientInfo)}
                        {this.getDrugList(presDetail, drugList, invoice)}
                    </View>
                );
            }
        } else {
            if (item && item.his_meta && item.his_meta.summary) {
                this.hospital = item.hospital_source ? item.hospital_source : '';
                let patientInfo = item.his_meta.patient_info ? item.his_meta.patient_info : null;
                let summary = item.his_meta.summary;

                let patientCode = (patientInfo && patientInfo.patient_code) ? patientInfo.patient_code : '';
                let name = (patientInfo && patientInfo.name) ? OHModel.removeDiacritics(patientInfo.name) : '';
                let createTime = moment(new Date(item.created_time)).format("YYYY/MM/DD");
                let ticketId = (summary.ticket_id) ? summary.ticket_id : '';
                let invoice = (summary.invoice && summary.invoice.his_invoice) ? summary.invoice.his_invoice : '';

                if (this.hospital == 'hong_duc' || this.hospital == 'drkhoa') {
                    // QRC|ma bn|ten bn|object id|object code|create date|
                    this.modalCode = 'QRC' + '|' + patientCode + '|' + name + '|' + ticketId + '|' + invoice + '|' + createTime + '|';
                    // console.log('collect payment : ' + this.modalCode);
                } else {
                    this.modalCode = invoice;
                }

                result = (
                    <View style={{ flexDirection: 'column' }}>
                        {this.getQRCodeInfo()}
                        {/* {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')} */}
                        {this.getPatientInfo(patientInfo)}
                        {(summary && item.invoiceType == 'his_thuho_ngoaitru') ? this.getOutHos(summary) : null}
                        {(summary && item.invoiceType == 'his_tamung_noitru') ? this.getInHos(summary) : null}
                        {(summary && item.invoiceType == 'his_thanhtoan_xuatvien') ? this.getLeaveHos(summary) : null}
                    </View>
                );
            }
        }
        return result;
    },

    getDetailsRefundCollectPayment: function (item) {
        let result = null;
        if (item && item.his_meta && item.user) {
            let patientInfo = item.his_meta.patient_info ? item.his_meta.patient_info : null;
            let summary = item.his_meta.summary ? item.his_meta.summary : null;
            let invoice = (summary && summary.invoice && summary.invoice.his_invoice) ? summary.invoice.his_invoice : '';
            if (invoice != '') {
                result = (
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                        {this.getPatientInfo(patientInfo)}
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.titleItem}>{'THÔNG TIN GÓI KHÁM'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10 }}>
                            <View style={{ flexDirection: 'row' }}>
                                <Text style={{ width: 90, fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã hóa đơn:'}</Text>
                                <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{invoice}</Text>
                            </View>
                        </View>
                    </View>
                );
            }
        } else if (item && item.his_prescription && item.user) {
            let patientInfo = item.his_prescription.patient ? item.his_prescription.patient : null;
            let invoice = item.his_prescription.invoice_code ? item.his_prescription.invoice_code : '';
            if (invoice != '') {
                result = (
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                        {this.getPatientInfo(patientInfo)}
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.titleItem}>{'THÔNG TIN TOA THUỐC'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10 }}>
                            <View style={{ flexDirection: 'row' }}>
                                <Text style={{ width: 90, fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã hóa đơn:'}</Text>
                                <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{invoice}</Text>
                            </View>
                        </View>
                    </View>
                );
            }
        }
        return result;
    },
    // end collect payment -----------------------------------------------------------------

    getDetailsLixi: function (item) {
        let result = null;
        if (item && item.lixi_information && item.user) {
            let lixiFullname = OHModel.getFullName(item.lixi_information.toUser);
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN LÌ XÌ'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Người nhận:'}</Text>
                            <Text style={styles.value}>{lixiFullname}</Text>
                        </View>
                    </View>
                </View>
            );
        }
        return result;
    },

    getDetailsFoundation: function (item) {
        let result = null;
        if (item && item.oh_foundation_hist && item.user) {
            let foundData = item.oh_foundation_hist;
            let foundID = foundData.code ? foundData.code : "";
            let foundEvent = (foundData.event && foundData.event.name) ? foundData.event.name : "";
            let foundNickname = (foundData.info && foundData.info.name) ? foundData.info.name : "";
            //let foundConfirm = (foundData.send_confirm && foundData.send_confirm == true) ? "Có" : "Không";
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN QUYÊN GÓP'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã quyên góp:'}</Text>
                            <Text style={styles.value}>{foundID}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Chương trình:'}</Text>
                            <Text style={styles.value}>{foundEvent}</Text>
                        </View>
                        {
                            (foundNickname != "") ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Nhân danh:'}</Text>
                                    <Text style={styles.value}>{foundNickname}</Text>
                                </View>
                            ) : null
                        }
                        {/* <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Gửi xác nhận cho cá nhân \nhay tổ chức muốn quyên góp:'}</Text>
                            <Text style={styles.value}>{foundConfirm}</Text>
                        </View> */}
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsEpay: function (item) {
        let result = null;
        if (item && item.user) {
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'THẺ ATM'}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsNapas: function (item) {
        let result = null;
        if (item && item.user) {
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'NAPAS'}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsNganLuong: function (item) {
        let result = null;
        if (item && item.user) {
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'VISA/MASTER'}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsOnePayATM: function (item) {
        let result = null;
        if (item && item.user) {
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'ATM'}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsOnePayCredit: function (item) {
        let result = null;
        if (item && item.user) {
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'Thẻ quốc tế'}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },


    getDetailsOnePay: function (item) {
        let result = null;
        if (item && item.onePay && item.user) {
            var textName = item.onePay.type.toUpperCase();
            var textPrice = OHModel.formatNumberToMoney(item.onePay.amount) + "đ";
            var textPin = item.onePay.pin;
            var textSeri = item.onePay.serial;
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Thẻ cào:'}</Text>
                            <Text style={styles.value}>{textName}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mệnh giá:'}</Text>
                            <Text style={styles.value}>{textPrice}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã PIN:'}</Text>
                            <Text style={styles.value}>{textPin}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã serial:'}</Text>
                            <Text style={styles.value}>{textSeri}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsPromotion: function (item) {
        let result = null;
        if (item && item.user) {
            var promotionCode = "";
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP MÃ KHUYẾN MÃI')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN MÃ KHUYẾN MÃI'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã khuyến mãi:'}</Text>
                            <Text style={styles.value}>{promotionCode}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsOhCard: function (item) {
        let result = null;
        if (item && item.user) {
            var textSeri = item.ohSerial;
            var textPrice = OHModel.formatNumberToMoney(item.totalCredit) + "đ";
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'THẺ ONEHEALTH'}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mệnh giá:'}</Text>
                            <Text style={styles.value}>{textPrice}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã serial:'}</Text>
                            <Text style={styles.value}>{textSeri}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsTopUp: function (item) {
        let result = null;
        if (item && item.user) {
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI NẠP TIỀN')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NẠP TIỀN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Nguồn tiền:'}</Text>
                            <Text style={styles.value}>{'TOPUP ONEHEALTH'}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsCall: function (item) {
        let result = null;
        if (item.callHistory && item.callHistory.to) {
            let doctor = OHModel.getFullName(item.callHistory.to);
            let start_time = OHModel.convertTime(new Date(item.callHistory.start_time).getTime());
            let duration = OHModel.formatTime(item.callHistory.duration);
            result = (
                <View>
                    {this.getUserInfo(item.callHistory.from, 'THÔNG TIN NGƯỜI GỌI')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN CUỘC GỌI'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Bác sĩ:'}</Text>
                            <Text style={styles.value}>{doctor}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Gọi lúc:'}</Text>
                            <Text style={styles.value}>{start_time}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Thời gian gọi:'}</Text>
                            <Text style={styles.value}>{duration}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsChat: function (item) {
        let result = null;
        if (item.chat && item.chat.to) {
            let doctor = OHModel.getFullName(item.chat.to);
            let createTime = OHModel.convertTime(new Date(item.chat.created_time).getTime());
            let lastMess = OHModel.convertTime(new Date(item.chat.last_message_time).getTime());
            result = (
                <View>
                    {this.getUserInfo(item.chat.from, 'THÔNG TIN NGƯỜI CHAT')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN PHIÊN CHAT'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Bác sĩ:'}</Text>
                            <Text style={styles.value}>{doctor}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Bắt đầu phiên chat:'}</Text>
                            <Text style={styles.value}>{createTime}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Tin nhắn sau cùng:'}</Text>
                            <Text style={styles.value}>{lastMess}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDrug: function (number, name, count, isNormal, usageNormal, usage, usageOrther, note) {
        return (
            <View style={{ flexDirection: 'row', paddingVertical: 5 }}>
                <Text style={{ fontSize: 14 }}>{number}</Text>
                <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'space-between', marginLeft: 5 }}>
                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 5 }}>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: '500' }}>{name}</Text>
                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 14 }}>{count}</Text>
                    </View>
                    {
                        (isNormal) ? (
                            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 5 }}>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Sáng: " + (usageNormal.morning ? usageNormal.morning : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Trưa: " + (usageNormal.afternoon ? usageNormal.afternoon : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Chiều: " + (usageNormal.evening ? usageNormal.evening : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                    {"Tối: " + (usageNormal.night ? usageNormal.night : 0)}
                                </Text>
                                <Text style={{ color: OHConfig.colorConfirm, fontSize: 14 }}>{usage}</Text>
                            </View>
                        ) : (
                                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={{ flex: 1, color: OHConfig.colorConfirm, marginLeft: 5, fontSize: 14 }} numberOfLines={0} >
                                        {usageOrther}
                                    </Text>
                                    <Text style={{ color: OHConfig.colorConfirm, fontSize: 14 }}>
                                        {usage}
                                    </Text>
                                </View>
                            )
                    }
                    {
                        (note && note != "") ? (
                            <View style={{ flex: 1, flexDirection: 'row', marginLeft: 5 }}>
                                <Text style={{ color: OHConfig.colorCancel, fontSize: 14 }}>
                                    {"Chú ý: "}
                                </Text>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>
                                    {note}
                                </Text>
                            </View>
                        ) : null
                    }
                    <View style={{ marginTop: 5, height: 1, backgroundColor: OHConfig.borderColor }} />
                </View>
            </View>
        );
    },

    getAddress: function (dataAddress) {
        let result = "";
        result = dataAddress.address ? (dataAddress.address + " ") : "";
        result += (dataAddress.ward && dataAddress.ward.vi_name) ? (dataAddress.ward.vi_name + " ") : "";
        result += (dataAddress.district && dataAddress.district.vi_name) ? (dataAddress.district.vi_name + " ") : "";
        result += (dataAddress.province && dataAddress.province.vi_name) ? (dataAddress.province.vi_name + " ") : "";
        return result;
    },

    getUserInfo: function (patient, title) {
        let fullname = "";
        let old = "";
        let sex = "";
        let address = "";
        fullname = OHModel.getFullName(patient);
        old = OHModel.getYearOld(patient.birthday);
        sex = OHModel.getNameSex(patient.sex);
        address = this.getAddress(patient);
        return (
            <View>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{title}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={styles.itemDetail}>
                        <Text style={styles.name}>{'Họ tên:'}</Text>
                        <Text style={styles.value}>{fullname}</Text>
                    </View>
                    <View style={styles.itemDetail}>
                        <Text style={styles.name}>{'Tuổi:'}</Text>
                        <Text style={styles.value}>{old}</Text>
                    </View>
                    <View style={styles.itemDetail}>
                        <Text style={styles.name}>{'Giới tính:'}</Text>
                        <Text style={styles.value}>{sex}</Text>
                    </View>
                    <View style={styles.itemDetail}>
                        <Text style={styles.name}>{'Địa chỉ:'}</Text>
                        <Text style={[styles.value, { marginLeft: 10 }]}>{address}</Text>
                    </View>
                </View>
            </View>
        )
    },

    renderItemExtraDrug: function (item, index) {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 10, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{(index + 1)}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{item.name}</Text>
                <Text style={{ width: 80, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{item.quantity}</Text>
            </View>
        );
    },

    renderListExtraDrug: function (textDrug) {
        let view = [];
        let index = 0;
        let data = textDrug;
        if (data && data.length == 0) {
            return null;
        }

        data.forEach(element => {
            view.push(this.renderItemExtraDrug(element, index));
            index++;
        });
        return (
            <View style={{ flexDirection: 'column' }}>
                <Text style={{ marginTop: 20, fontSize: 14, color: OHConfig.secondTextColor }}>{'Thuốc ngoài toa:'}</Text>
                <View style={{ flexDirection: 'column', marginTop: 5, paddingVertical: 10, borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                    <View style={{ flexDirection: 'row', marginHorizontal: 5, paddingVertical: 5, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                        <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'STT'}</Text>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên thuốc'}</Text>
                        <Text style={{ width: 80, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Số lượng'}</Text>
                    </View>
                    {view}
                </View>
            </View>
        );
    },

    getDetailsPrescription: function (item, isDelivery) {
        let result = null;
        if (item && item.prescription && item.prescription._id && item.user) {
            let orderCode = item.prescription.order_code ? item.prescription.order_code : "";
            let pay = item.payment == 'prepay' ? "Thanh toán trả trước" : "Thanh toán khi nhận hàng";
            let reciever = "";
            let phone = "";
            let deliAddress = "";
            if (item.prescription.deliveryInfo) {
                let deli = item.prescription.deliveryInfo;
                reciever = OHModel.getFullName(deli);
                phone = deli.mobile;
                deliAddress = this.getAddress(deli);
            }

            let code = item.prescription.code ? item.prescription.code : "";
            let doctor = OHModel.getFullName(item.prescription.doctor);
            let diagnose = item.prescription.diagnose;
            let note = item.prescription.summary_note;
            let icd10 = "";
            if (item.prescription.icd10 && item.prescription.icd10.length > 0) {
                item.prescription.icd10.forEach(element => {
                    icd10 += element.description + '\n';
                });
            }

            let listDrug = [];
            for (let i = 0; i < item.prescription.prescription.length; i++) {
                let drugItem = item.prescription.prescription[i];
                let number = i + 1;
                let name = drugItem.drug ? drugItem.drug.proprietary_name : "";
                let count = drugItem.total_quantity + " " + drugItem.unit;
                let isNormal = drugItem.other_use ? false : true;
                let usageNormal = drugItem.other_use ? null : { morning: (drugItem.how_use.morning) ? drugItem.how_use.morning.quantity : 0, afternoon: (drugItem.how_use.afternoon) ? drugItem.how_use.afternoon.quantity : 0, evening: (drugItem.how_use.evening) ? drugItem.how_use.evening.quantity : 0, night: (drugItem.how_use.night) ? drugItem.how_use.night.quantity : 0 };
                let usage = drugItem.usage;
                let usageOrther = drugItem.other_use;
                let note = drugItem.other_use ? null : drugItem.note;
                listDrug.push(this.getDrug(number, name, count, isNormal, usageNormal, usage, usageOrther, note));
            }

            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                    {
                        (isDelivery) ? (
                            <View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={styles.titleItem}>{'THÔNG TIN GIAO HÀNG'}</Text>
                                </View>
                                {
                                    (orderCode != '') ? (
                                        <View style={styles.containerItem}>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{'Mã đơn hàng:'}</Text>
                                                <Text style={styles.value}>{orderCode}</Text>
                                            </View>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{'Hình thức thanh toán:'}</Text>
                                                <Text style={[styles.value, { color: 'red' }]}>{pay}</Text>
                                            </View>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{'Người nhận:'}</Text>
                                                <Text style={styles.value}>{reciever}</Text>
                                            </View>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{'Số điện thoại:'}</Text>
                                                <Text style={styles.value}>{phone}</Text>
                                            </View>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{'Địa chỉ:'}</Text>
                                                <Text style={styles.value}>{deliAddress}</Text>
                                            </View>
                                        </View>
                                    ) : (
                                            <View style={styles.containerItem}>
                                                <Text style={styles.name}>{'Đang chờ người dùng xác nhận giao hàng.'}</Text>
                                            </View>
                                        )
                                }
                            </View>
                        ) : null
                    }
                    {
                        (orderCode != '') ? (
                            <View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={styles.titleItem}>{'THÔNG TIN TOA THUỐC'}</Text>
                                </View>
                                {
                                    (item.payment == 'prepay') ? (
                                        <View style={styles.containerItem}>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{"Mã toa thuốc:"}</Text>
                                                <Text style={styles.value}>{code}</Text>
                                            </View>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{"Bác sĩ kê toa:"}</Text>
                                                <Text style={styles.value}>{doctor}</Text>
                                            </View>
                                            {
                                                (icd10 != "") ? (
                                                    <View style={styles.itemDetail}>
                                                        <Text style={styles.name}>{"Chẩn đoán ICD 10:"}</Text>
                                                        <Text style={styles.value}>{icd10}</Text>
                                                    </View>
                                                ) : null
                                            }
                                            {
                                                (diagnose != "") ? (
                                                    <View style={styles.itemDetail}>
                                                        <Text style={styles.name}>{"Chẩn đoán:"}</Text>
                                                        <Text style={styles.value}>{diagnose}</Text>
                                                    </View>
                                                ) : null
                                            }
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{"Đơn thuốc:"}</Text>
                                            </View>
                                            <View style={{ flex: 1, flexDirection: 'column', borderColor: OHConfig.borderColor, borderWidth: 1, padding: 10 }}>
                                                <View style={{ flexDirection: 'row', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"STT"}</Text>
                                                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 20 }}>
                                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>
                                                            {"Tên thuốc\nLiều dùng"}
                                                        </Text>
                                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>
                                                            {"Số lượng\nCách dùng"}
                                                        </Text>
                                                    </View>
                                                </View>
                                                {listDrug}
                                            </View>
                                            <View style={styles.itemDetail}>
                                                <Text style={styles.name}>{"Lời dặn:"}</Text>
                                                <Text style={styles.value}>{note}</Text>
                                            </View>
                                        </View>
                                    ) : (
                                            <View style={styles.containerItem}>
                                                <Text style={styles.name}>{'Do hình thức thanh toán là "Thanh toán khi nhận hàng" nên toa thuốc của bạn sẽ được gửi kèm theo khi giao thuốc.'}</Text>
                                            </View>
                                        )
                                }
                            </View>
                        ) : null
                    }
                </View>);
        } else if (item && item.sale_prescription && item.sale_prescription._id && item.user) {
            let orderCode = "" //item.sale_prescription.code ? item.sale_prescription.code : "";
            let pay = item.payment == 'prepay' ? "Thanh toán trả trước" : "Thanh toán khi nhận hàng";
            let reciever = "";
            let phone = "";
            let deliAddress = item.sale_prescription.subAddress ? item.sale_prescription.subAddress : '';
            if (item.sale_prescription.info) {
                let deli = item.sale_prescription.info;
                reciever = deli.name ? deli.name : '';
                //reciever = OHModel.getFullName(deli);
                //phone = deli.phone;
            }

            let textDrugs = item.sale_prescription.textDrugs ? item.sale_prescription.textDrugs : [];
            let listDrug = [];
            for (let i = 0; i < item.sale_prescription.prescription.length; i++) {
                let drugItem = item.sale_prescription.prescription[i];
                let number = i + 1;
                let name = (drugItem.drug && drugItem.drug.original_name) ? drugItem.drug.original_name : "";
                let count = drugItem.total_quantity + " " + drugItem.unit;
                let isNormal = drugItem.other_use ? false : true;
                let usageNormal = drugItem.other_use ? null : { morning: (drugItem.how_use.morning) ? drugItem.how_use.morning.quantity : 0, afternoon: (drugItem.how_use.afternoon) ? drugItem.how_use.afternoon.quantity : 0, evening: (drugItem.how_use.evening) ? drugItem.how_use.evening.quantity : 0, night: (drugItem.how_use.night) ? drugItem.how_use.night.quantity : 0 };
                let usage = drugItem.usage;
                let usageOrther = drugItem.other_use;
                let note = drugItem.other_use ? null : drugItem.note;
                listDrug.push(this.getDrug(number, name, count, isNormal, usageNormal, usage, usageOrther, note));
            }

            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                    {
                        (isDelivery) ? (
                            <View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={styles.titleItem}>{'THÔNG TIN GIAO HÀNG'}</Text>
                                </View>
                                <View style={styles.containerItem}>
                                    <View style={styles.itemDetail}>
                                        <Text style={styles.name}>{'Hình thức thanh toán:'}</Text>
                                        <Text style={[styles.value, { color: 'red' }]}>{pay}</Text>
                                    </View>
                                    <View style={styles.itemDetail}>
                                        <Text style={styles.name}>{'Người nhận:'}</Text>
                                        <Text style={styles.value}>{reciever}</Text>
                                    </View>
                                    <View style={styles.itemDetail}>
                                        <Text style={styles.name}>{'Địa chỉ:'}</Text>
                                        <Text style={styles.value}>{deliAddress}</Text>
                                    </View>
                                </View>
                            </View>
                        ) : null
                    }
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN TOA THUỐC'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        {
                            (listDrug.length > 0) ? (
                                <View style={{ flexDirection: 'column' }}>
                                    <View style={styles.itemDetail}>
                                        <Text style={styles.name}>{"Đơn thuốc:"}</Text>
                                    </View>
                                    <View style={{ flex: 1, flexDirection: 'column', borderColor: OHConfig.borderColor, borderWidth: 1, padding: 10 }}>
                                        <View style={{ flexDirection: 'row', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"STT"}</Text>
                                            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', marginLeft: 20 }}>
                                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>
                                                    {"Tên thuốc\nLiều dùng"}
                                                </Text>
                                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>
                                                    {"Số lượng\nCách dùng"}
                                                </Text>
                                            </View>
                                        </View>
                                        {listDrug}
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (textDrugs.length > 0) ? this.renderListExtraDrug(textDrugs) : null
                        }
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsParaclinical: function (item) {
        let result = null;
        if (item && item.paraclinical && item.user) {
            let paraId = item.paraclinical.simple_code ? item.paraclinical.simple_code : "";
            let paraNote = item.paraclinical.note ? item.paraclinical.note : "";
            let paraType = "";
            let paraName = "";
            if (item.paraclinical.services && item.paraclinical.services.length > 0) {
                paraType = item.paraclinical.services[0].vi_group_name;
                paraName = item.paraclinical.services[0].vi_name;
            }
            result = (
                <View>
                    {this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG')}
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'CHỈ ĐỊNH CẬN LÂM SÀNG'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã cận lâm sàng:'}</Text>
                            <Text style={styles.value}>{paraId}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Loại:'}</Text>
                            <Text style={styles.value}>{paraType}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Tên:'}</Text>
                            <Text style={styles.value}>{paraName}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Lời dặn:'}</Text>
                            <Text style={styles.value}>{paraNote}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsService: function (item) {
        let result = null;
        if (item && item.order && item.order.code) {
            let address = "";
            let fullname = OHModel.getFullName(item.order);
            let phone = item.order.phone;
            if (item.order.location) {
                let loc = item.order.location;
                address = loc.address ? (loc.address + " ") : "";
                address += (loc.ward && loc.ward.vi_name) ? (loc.ward.vi_name + " ") : "";
                address += (loc.district && loc.district.vi_name) ? (loc.district.vi_name + " ") : "";
                address += (loc.province && loc.province.vi_name) ? (loc.province.vi_name + " ") : "";
            }
            let serID = item.order.code;
            let serName = item.order.service.title;
            let serProvider = item.order.service.provider.name + '\n' + item.order.service.provider.address;
            let serArea = item.order.service.area;
            let serType = "";
            if (item.order.service.type == 1) {
                serType = "Tại nhà";
            } else if (item.order.service.type == 2) {
                serType = "Tại phòng khám";
            }
            result = (
                <View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NGƯỜI ĐẶT'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Họ tên:'}</Text>
                            <Text style={styles.value}>{fullname}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Số điện thoại:'}</Text>
                            <Text style={styles.value}>{phone}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Địa chỉ:'}</Text>
                            <Text style={styles.value}>{address}</Text>
                        </View>
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN DỊCH VỤ'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã đặt dịch vụ:'}</Text>
                            <Text style={styles.value}>{serID}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Tên dịch vụ:'}</Text>
                            <Text style={styles.value}>{serName}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Đơn vị cung cấp:'}</Text>
                            <Text style={styles.value}>{serProvider}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Loại dịch vụ:'}</Text>
                            <Text style={styles.value}>{serType}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Khu vực:'}</Text>
                            <Text style={styles.value}>{serArea}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsAppointment: function (item) {
        let result = null;
        if (item && item.appointment && item.appointment.code) {
            let address = "";
            let fullname = OHModel.getFullName(item.appointment);
            let phone = item.appointment.phone;
            if (item.appointment.location) {
                let loc = item.appointment.location;
                address = this.getAddress(loc);
            }
            let appoID = item.appointment.code;
            let appoDoctor = OHModel.getFullName(item.appointment.doctor);
            let appoTime = OHModel.convertTime(new Date(item.appointment.appointment_time).getTime());
            let appoReason = item.appointment.reason;

            result = (
                <View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN NGƯỜI DÙNG'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Họ tên:'}</Text>
                            <Text style={styles.value}>{fullname}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Số điện thoại:'}</Text>
                            <Text style={styles.value}>{phone}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Địa chỉ khám:'}</Text>
                            <Text style={styles.value}>{address}</Text>
                        </View>
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN LỊCH KHÁM'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã khám bệnh:'}</Text>
                            <Text style={styles.value}>{appoID}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Bác sĩ:'}</Text>
                            <Text style={styles.value}>{appoDoctor}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Thời gian khám:'}</Text>
                            <Text style={styles.value}>{appoTime}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Lý do khám:'}</Text>
                            <Text style={styles.value}>{appoReason}</Text>
                        </View>
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsApptHospital: function (item) {
        let result = [];
        if (item && item.user) {
            result.push(this.getUserInfo(item.user, 'THÔNG TIN NGƯỜI DÙNG'));
        }
        if (item && item.schedule_appointment_info && item.user) {
            let apptData = item.schedule_appointment_info;

            let apptId = apptData.code ? apptData.code : "";
            let apptHospname = (apptData.source && apptData.source.name) ? apptData.source.name : "";
            let apptDate = apptData.appoint_date ? OHModel.convertTime(new Date(apptData.appoint_date).getTime(), 'dd/MM/YYYY') : "";
            let apptReason = apptData.reason ? apptData.reason : "";

            let clinic = (apptData.clinic) ? apptData.clinic : '';
            let numberOrder = (apptData.num_order) ? apptData.num_order : '';
            let doctor = (apptData.doctor && apptData.doctor.name) ? apptData.doctor.name : '';
            let suggestTime = (apptData.suggest_time) ? moment(new Date(apptData.suggest_time)).format("HH:mm") : '';
            let numberInsur = apptData.num_insurance ? apptData.num_insurance : "";
            let fullname = apptData.name ? apptData.name : "";
            let phone = apptData.phone ? apptData.phone : "";
            let sex = (apptData.sex && apptData.sex == 'female') ? "Nữ" : "Nam";
            let birthday = apptData.profile_birthday ? OHModel.getYearOld(apptData.profile_birthday) : "";
            let address = "";
            if (apptData.location) {
                address = this.getAddress(apptData.location);
            }
            result.push(
                <View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN BỆNH NHÂN'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Họ tên:'}</Text>
                            <Text style={styles.value}>{fullname}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Tuổi:'}</Text>
                            <Text style={styles.value}>{birthday}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Giới tính:'}</Text>
                            <Text style={styles.value}>{sex}</Text>
                        </View>
                        {
                            (phone != "") ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Số điện thoại:'}</Text>
                                    <Text style={styles.value}>{phone}</Text>
                                </View>
                            ) : null
                        }
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Địa chỉ:'}</Text>
                            <Text style={styles.value}>{address}</Text>
                        </View>
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'THÔNG TIN ĐẶT KHÁM'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã đặt khám:'}</Text>
                            <Text style={[styles.value, { color: 'red' }]}>{apptId}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Bệnh viện:'}</Text>
                            <Text style={[styles.value, { color: OHConfig.OHColor }]}>{apptHospname}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Ngày khám:'}</Text>
                            <Text style={[styles.value, { color: OHConfig.colorCreate }]}>{apptDate}</Text>
                        </View>
                        {
                            (suggestTime != "") ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Giờ khám:'}</Text>
                                    <Text style={[styles.value, { color: OHConfig.colorCreate }]}>{suggestTime}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (doctor != '') ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Bác sĩ:'}</Text>
                                    <Text style={[styles.value, { color: OHConfig.OHColor }]}>{doctor}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (clinic != '') ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Phòng:'}</Text>
                                    <Text style={[styles.value, { color: OHConfig.colorConfirm }]}>{clinic}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (numberOrder != '') ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Số thứ tự:'}</Text>
                                    <Text style={[styles.value, { color: OHConfig.colorConfirm }]}>{numberOrder}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (numberInsur != "") ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Bảo hiểm y tế:'}</Text>
                                    <Text style={[styles.value, { color: OHConfig.colorRefund }]}>{numberInsur}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (apptReason != "") ? (
                                <View style={styles.itemDetail}>
                                    <Text style={styles.name}>{'Lý do khám:'}</Text>
                                    <Text style={styles.value}>{apptReason}</Text>
                                </View>
                            ) : null
                        }
                    </View>
                </View>);
        }
        return result;
    },

    onPressSubclinical: function (item) {
        this.props.navigator.push({
            title: "Hướng dẫn CLS",
            name: 'OHGuideSubclinicalMain',
            component: require('../../GuideSubclinical/OHGuideSubclinicalMain'),
            passProps: {
                parameters: {
                    code: item.paraclinical.simple_code
                }
            },
        });
    },

    onPressService: function (_id) {
        this.props.navigator.push({
            title: "Chi tiết dịch vụ",
            name: 'OHServicesDetails',
            component: require('../Services/OHServicesDetails'),
            passProps: {
                parameters: {
                    id: _id
                }
            },
        });
    },

    renderButton: function () {
        if (this.state.paymentData) {
            if (this.state.paymentData.invoiceType == "paraclinical" && this.state.paymentData.paraclinical && this.state.paymentData.paraclinical.simple_code) {
                return (<View style={styles.itemButton}>
                    <TouchableOpacity onPress={() => this.onPressSubclinical(this.state.paymentData)} style={styles.containerButton}>
                        <Image style={styles.button} source={require('../../../image/subclinical/ic_guide_gray.png')} />
                        <Text style={{ color: OHConfig.textColor }}>{"Hướng Dẫn Cận Lâm Sàng"}</Text>
                    </TouchableOpacity>
                </View>);
            } else if (this.state.paymentData.invoiceType == "service") {
                let item = this.state.paymentData;
                if (item.order && item.order.service && item.order.service._id) {
                    let id = item.order.service._id;
                    return (
                        <View style={styles.itemButton}>
                            <TouchableOpacity onPress={() => this.onPressService(id)} style={styles.containerButton}>
                                <Image style={[styles.button, { tintColor: OHConfig.textColor }]} source={require('../../../image/payhis/ic_cashout_services.png')} />
                                <Text style={{ color: OHConfig.textColor }}>{"Xem Chi Tiết Dịch Vụ"}</Text>
                            </TouchableOpacity>
                        </View>
                    );
                } else {
                    return (<View style={styles.itemButton}></View>);
                }
            } else {
                return (<View style={styles.itemButton}></View>);
            }
        } else {
            return (<View style={styles.itemButton}></View>);
        }
    },

    renderDetails: function () {
        if (this.state.paymentData) {
            return (
                <View style={styles.containerDetail}>
                    {this.getDetails(this.state.paymentData)}
                </View>
            );
        } else {
            return null;
        }
    },

    renderPromotion: function () {
        if (this.state.paymentData && this.state.paymentData.promotion && this.state.paymentData.promotion.discount) {
            let procode = this.state.paymentData.promotion;
            let discount = "";
            if (procode.discountType == "amount") {
                discount = OHModel.formatNumberToMoney(procode.discount) + "đ";
            } else {
                discount = procode.discount + "%";
            }
            return (
                <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: OHConfig.borderColor }}>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={styles.titleItem}>{'KHUYẾN MÃI'}</Text>
                    </View>
                    <View style={styles.containerItem}>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Mã khuyễn mãi:'}</Text>
                            <Text style={styles.value}>{procode.promotionCode}</Text>
                        </View>
                        <View style={styles.itemDetail}>
                            <Text style={styles.name}>{'Giảm giá:'}</Text>
                            <Text style={[styles.value, { color: 'red' }]}>{discount}</Text>
                        </View>
                    </View>
                </View>
            );
        } else {
            return null;
        }
    },

    renderHead: function () {
        if (this.state.paymentData) {

            let sttColor = OHConfig.textColor;
            let sttText = '';
            let stt = this.state.paymentData.status;
            if (stt == 'new') {
                sttColor = OHConfig.colorRefund;
                sttText = 'Chưa thanh toán';
            } else if (stt == 'paid') {
                sttColor = OHConfig.OHColor;
                sttText = 'Đã thanh toán';
            } else if (stt == 'cancel') {
                sttColor = OHConfig.colorCancel;
                sttText = 'Đã hủy';
            }

            return (
                <View style={styles.containerHead}>
                    <Text style={styles.titleHead}>{this.getTitle()}</Text>
                    <View style={styles.itemHead}>
                        <Text style={styles.name}>{'Mã hóa đơn:'}</Text>
                        <Text style={styles.value}>{this.state.paymentData.code}</Text>
                    </View>
                    <View style={styles.itemHead}>
                        <Text style={styles.name}>{'Trạng thái:'}</Text>
                        <Text style={[styles.value, { color: sttColor }]}>{sttText}</Text>
                    </View>
                    <View style={styles.itemHead}>
                        <Text style={styles.name}>{'Thời gian:'}</Text>
                        <Text style={styles.value}>{OHModel.convertTime(new Date(this.state.paymentData.created_time).getTime())}</Text>
                    </View>
                    {
                        (this.state.paymentData.promotion) ? (
                            <View style={{ flexDirection: 'column' }}>
                                <View style={styles.itemHead}>
                                    <Text style={styles.name}>{'Giá tiền:'}</Text>
                                    <Text style={styles.value}>{OHModel.formatNumberToMoney(this.state.paymentData.originCredit) + "đ"}</Text>
                                </View>
                                <View style={styles.itemHead}>
                                    <Text style={styles.name}>{'Khuyến mãi:'}</Text>
                                    <Text style={styles.value}>{OHModel.formatNumberToMoney(this.state.paymentData.discountCredit) + "đ"}</Text>
                                </View>
                                <View style={styles.itemHead}>
                                    <Text style={styles.name}>{'Thành tiền:'}</Text>
                                    <Text style={[styles.value, { color: 'red' }]}>{OHModel.formatNumberToMoney(Math.round(this.state.paymentData.totalCredit)) + "đ"}</Text>
                                </View>
                            </View>
                        ) : (
                                <View style={styles.itemHead}>
                                    <Text style={styles.name}>{'Thành tiền:'}</Text>
                                    <Text style={[styles.value, { color: 'red' }]}>{OHModel.formatNumberToMoney(Math.round(this.state.paymentData.totalCredit)) + "đ"}</Text>
                                </View>
                            )
                    }
                </View>
            );
        } else {
            return null;
        }
    },

    refresh: function () {
        this.sendMsgToBackendPaymentHisDetails();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    renderRefreshControl() {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderMain: function () {
        return (
            <ScrollView style={styles.containerRoot}>
                {this.renderHead()}
                {this.renderPromotion()}
                {this.renderDetails()}
                {this.renderButton()}
                {this.renderModalCode()}
                {this.renderModalNumber()}
            </ScrollView>
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không kết nối được với hệ thống. Vui lòng thử lại.'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    render() {
        let view = null;
        if (this.state.paymentData != null) {
            view = this.renderMain();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white'
    },
    container: {
        flex: 1,
        backgroundColor: "white",
        justifyContent: 'center',
        alignItems: 'center'
    },
    containerHead: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        paddingBottom: 10
    },
    containerItem: {
        width: widthScreen,
        paddingHorizontal: OHConfig.marginHorizontalApp,
        backgroundColor: 'white',
        paddingVertical: 10
    },
    titleItem: {
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 10,
        color: '#7f7f7f',
        fontSize: 14
    },
    titleHead: {
        color: OHConfig.textColor,
        margin: 20,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontSize: 18
    },
    name: {
        color: OHConfig.secondTextColor,
        fontSize: 14,
        marginRight: 10
    },
    value: {
        flex: 1,
        color: OHConfig.textColor,
        fontSize: 14,
        textAlign: 'right'
    },
    itemHead: {
        width: widthScreen - (OHConfig.marginHorizontalApp * 2),
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 5,
        flexDirection: 'row'
    },
    containerDetail: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 10
    },
    itemDetail: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginVertical: 5
    },
    itemButton: {
        marginVertical: 10,
        marginBottom: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    button: {
        width: 25,
        height: 25,
        margin: 5,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        resizeMode: 'cover'
    },
    containerButton: {
        height: 50,
        backgroundColor: 'white',
        borderWidth: 1,
        paddingHorizontal: 10,
        borderColor: OHConfig.secondTextColor,
        borderRadius: 5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    }
});

module.exports = OHAccountPayHisDetails;
AppRegistry.registerComponent('OHAccountPayHisDetails', () => OHAccountPayHisDetails);
