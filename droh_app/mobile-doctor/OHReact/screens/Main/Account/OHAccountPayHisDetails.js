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
    RefreshControl
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import Moment from 'moment';

import OHLoading from '../../../component/OHLoading';

var OHView = require('../../../component/OHView');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHAccountPayHisDetails = createReactClass({

    getInitialState: function () {
        return {
            isLoading: true,
            paymentData: null
        };
    },

    componentWillMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendPaymentHisDetails();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    sendMsgToBackendPaymentHisDetails: function () {
        var url = "";
        if (this.props.parameters.type == "call_history") {
            url = OHConfig.ohDomain + '/invoices/callHistory/' + this.props.parameters.id;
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
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    getTitle: function () {
        switch (this.state.paymentData.invoiceType) {
            case "prescription":
                return "HÓA ĐƠN TOA THUỐC"
                break;
            case "paraclinical":
                return "HÓA ĐƠN CẬN LÂM SÀNG"
                break;
            case "service":
                return "HOÁ ĐƠN DỊCH VỤ"
                break;
            case "promotion":
                return "HÓA ĐƠN MÃ KHUYẾN MÃI"
                break;
            case "call_his":
                return "HÓA ĐƠN CUỘC GỌI"
                break;
            case "chat":
                return "HÓA ĐƠN PHIÊN CHAT"
                break;
            case "appointment":
                return "HÓA ĐƠN KHÁM TẠI NHÀ"
                break;
            case "refund_prescription":
                return "HÓA ĐƠN HOÀN TIỀN TOA THUỐC"
                break;
            case "refund_paraclinical":
                return "HÓA ĐƠN HOÀN TIỀN CẬN LÂM SÀNG"
                break;
            case "refund_appointment":
                return "HÓA ĐƠN HOÀN TIỀN ĐẶT LỊCH KHÁM"
                break;
            case "refund_service":
                return "HÓA ĐƠN HOÀN TIỀN DỊCH VỤ"
                break;
            case "refund_other":
                return "HÓA ĐƠN HOÀN TIỀN"
                break;
            case "napas":
                return "HÓA ĐƠN NẠP TIỀN NAPAS"
                break;
            case "one_pay":
                return "HÓA ĐƠN NẠP TIỀN THẺ CÀO"
                break;
            case "top-up":
                return "HÓA ĐƠN NẠP TIỀN TOP-UP"
                break;
            case "oh_card":
                return "HÓA ĐƠN NẠP TIỀN THẺ ONEHEALTH"
                break;
            default:
                return "KHÔNG XÁC ĐỊNH"
                break;
        }
    },

    getDetails: function (item) {
        switch (item.invoiceType) {
            case "call_his":
                return this.getDetailsCall(item);
                break;
            case "chat":
                return this.getDetailsChat(item);
                break;
            case "prescription":
                return null;
                break;
            case "paraclinical":
                return null;
                break;
            case "appointment":
                return this.getDetailsAppointment(item);
                break;
            case "service":
                return null;
                break;
            case "refund_prescription":
                return null;
                break;
            case "refund_paraclinical":
                return null;
                break;
            case "refund_appointment":
                return this.getDetailsAppointment(item);
                break;
            case "refund_service":
                return null;
                break;
            case "refund_other":
                return null;
                break;
            case "napas":
                return null;
                break;
            case "one_pay":
                return null;
                break;
            case "promotion":
                return null;
                break;
            case "oh_card":
                return null;
                break;
            case "top-up":
                return null;
                break;
            default:
                return null;
                break;
        }
    },

    getDetailsCall: function (item) {
        let result = null;
        if (item.callHistory && item.callHistory.to) {
            let doctor = OHModel.getFullName(item.callHistory.to);
            let start_time = OHModel.convertTime(new Date(item.callHistory.start_time).getTime());
            let duration = OHModel.formatTime(item.callHistory.duration);
            result = (
                <View>
                    {this.getPatientInfo(item.callHistory.from, 'THÔNG TIN NGƯỜI GỌI')}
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
            result = (
                <View>
                    {this.getPatientInfo(item.chat.from, 'THÔNG TIN NGƯỜI CHAT')}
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
                    </View>
                </View>);
        }
        return result;
    },

    getDetailsAppointment: function (item) {
        let result = null;
        if (item && item.appointment) {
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

    getAddress: function (dataAddress) {
        let result = "";
        result = dataAddress.address ? (dataAddress.address + " ") : "";
        result += (dataAddress.ward && dataAddress.ward.vi_name) ? (dataAddress.ward.vi_name + " ") : "";
        result += (dataAddress.district && dataAddress.district.vi_name) ? (dataAddress.district.vi_name + " ") : "";
        result += (dataAddress.province && dataAddress.province.vi_name) ? (dataAddress.province.vi_name + " ") : "";
        return result;
    },

    getPatientInfo: function (patient, title) {
        let fullname = "";
        let old = "";
        let sex = "";
        let address = "";
        fullname = patient ? OHModel.getFullName(patient) : '';
        old = patient ? OHModel.getYearOld(patient.birthday) : '';
        sex = patient ? OHModel.getNameSex(patient.sex) : '';
        address = patient ? this.getAddress(patient) : '';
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
                        <Text style={styles.value}>{address}</Text>
                    </View>
                </View>
            </View>
        )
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
            return (
                <View style={styles.containerHead}>
                    <Text style={styles.titleHead}>{this.getTitle()}</Text>
                    <View style={styles.itemHead}>
                        <Text style={styles.name}>{'Mã hóa đơn:'}</Text>
                        <Text style={styles.value}>{this.state.paymentData.code}</Text>
                    </View>
                    <View style={styles.itemHead}>
                        <Text style={styles.name}>{'Trạng thái:'}</Text>
                        <Text style={[styles.value, {
                            color: (this.state.paymentData.status == "paid") ? OHConfig.OHColor : 'red'
                        }]}>{(this.state.paymentData.status == "paid" ? "Đã thanh toán" : "Chưa thanh toán")}</Text>
                    </View>
                    <View style={styles.itemHead}>
                        <Text style={styles.name}>{'Thời gian:'}</Text>
                        <Text style={styles.value}>{OHModel.convertTime(new Date(this.state.paymentData.modified_time).getTime())}</Text>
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
                                    <Text style={[styles.value, { color: 'red' }]}>{OHModel.formatNumberToMoney(this.state.paymentData.totalCredit) + "đ"}</Text>
                                </View>
                            </View>
                        ) : (
                                <View style={styles.itemHead}>
                                    <Text style={styles.name}>{'Thành tiền:'}</Text>
                                    <Text style={[styles.value, { color: 'red' }]}>{OHModel.formatNumberToMoney(this.state.paymentData.totalCredit) + "đ"}</Text>
                                </View>
                            )
                    }
                </View>
            );
        } else {
            return null;
        }
    },

    onPressPrescription: function () {
        let itemData = this.state.paymentData;
        let id = '';
        let callorchat = 0;
        if (itemData.invoiceType == 'call_his') {
            id = itemData.callHistory._id;
            callorchat = 1;
        } else if (itemData.invoiceType == 'chat') {
            id = itemData.chat._id;
            callorchat = 2;
        }
        this.checkHavePres(id, callorchat);
    },

    onPressSubclinical: function () {
        let itemData = this.state.paymentData;
        let id = '';
        let callorchat = 0;
        if (itemData.invoiceType == 'call_his') {
            id = itemData.callHistory._id;
            callorchat = 1;
        } else if (itemData.invoiceType == 'chat') {
            id = itemData.chat._id;
            callorchat = 2;
        }
        this.checkHaveSub(id, callorchat);
    },

    checkHaveSub: function (id, type) {
        var url = OHConfig.ohDomain + '/prescriptions/find/callOrChat?page=1';
        var _body = {
            "data": {
                "id": id,
                "type": type
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => this.resultHaveSub(responseData, id, type));
    },

    resultHaveSub: function (responseData, id, type) {
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            this.props.navigator.push({
                title: "Chỉ định cận lâm sàng",
                name: 'OHSubclinicalHis',
                component: require('../../Medical/Subclinical/OHSubclinicalHis'),
                passProps: {
                    parameters: {
                        type: 2,
                        roomid: id,
                        callorchat: type
                    }
                },
            });
        } else {
            setTimeout(() => {
                this.ohView.showAlertView("Thông báo", "Chưa có chỉ định cận lâm sàng.", ["ĐÓNG"], (indexSelected) => {
                    if (indexSelected == 0) { }
                }, false, null, true);
            }, 200);
        }
    },

    checkHavePres: function (id, type) {
        var url = OHConfig.ohDomain + '/prescriptions/find/callOrChat?page=1';
        var _body = {
            "data": {
                "id": id,
                "type": type
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => this.resultHavePres(responseData, id, type));
    },

    resultHavePres: function (responseData, id, type) {
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            this.props.navigator.push({
                title: "Toa thuốc",
                name: 'OHPrescriptionHis',
                component: require('../../Medical/Prescription/OHPrescriptionHis'),
                passProps: {
                    parameters: {
                        type: 2,
                        roomid: id,
                        callorchat: type
                    }
                },
            });
        } else {
            setTimeout(() => {
                this.ohView.showAlertView("Thông báo", "Chưa có toa thuốc.", ["ĐÓNG"], (indexSelected) => {
                    if (indexSelected == 0) { }
                }, false, null, true);
            }, 200);
        }
    },

    renderButtonSubPres: function () {
        return (
            <View style={{ marginHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <TouchableOpacity onPress={() => this.onPressPrescription()} style={{ flex: 1, height: 50, backgroundColor: 'white', borderWidth: 1, marginRight: 3, marginVertical: 10, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/chat/ic_visit_doctor_gray.png')} />
                    <Text style={{ color: OHConfig.textColor }}>{"Toa Thuốc"}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.onPressSubclinical()} style={{ flex: 1, height: 50, backgroundColor: 'white', borderWidth: 1, marginLeft: 3, marginVertical: 10, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/chat/ic_meste.png')} />
                    <Text style={{ color: OHConfig.textColor }}>{"Cận Lâm Sàng"}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    renderButton: function () {
        var call = false;
        if (this.state.paymentData && this.state.paymentData.invoiceType && this.state.paymentData.invoiceType == 'call_his') {
            call = true;
        }

        var chat = false;
        if (this.state.paymentData && this.state.paymentData.invoiceType && this.state.paymentData.invoiceType == 'chat') {
            chat = true;
        }

        return (
            (call) ?
                (<View style={{ marginVertical: 10, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => this.onPressCallAdd(this.state.paymentData)}
                        style={{ height: 50, width: widthScreen - 30, marginHorizontal: 15, backgroundColor: 'white', borderWidth: 1, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: OHConfig.textColor }}>{"Thêm chỉ định khám bệnh"}</Text>
                    </TouchableOpacity>
                </View>) : (
                    (chat) ? (
                        <View style={{ marginVertical: 10, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                            <TouchableOpacity onPress={() => this.onPressChatAdd(this.state.paymentData)}
                                style={{ height: 50, width: widthScreen - 30, marginHorizontal: 15, backgroundColor: 'white', borderWidth: 1, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ color: OHConfig.textColor }}>{"Thêm chỉ định khám bệnh"}</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null
                )
        );
    },

    onPressCallAdd: function (item) {
        var data = {
            roomId: item.callHistory.room,
            userId: item.callHistory.from._id,
            type: 1
        };
        OHContext.startActivity("OHMedicalRoot", data);
    },

    onPressChatAdd: function (item) {
        var data = {
            roomId: item.chat.room,
            userId: item.chat.from._id,
            type: 2
        };
        OHContext.startActivity("OHMedicalRoot", data);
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

    renderEmpty: function () {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không kết nối được với hệ thống. Vui lòng thử lại.'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderMain: function () {
        return (
            <ScrollView style={styles.containerRoot}>
                {this.renderHead()}
                {this.renderPromotion()}
                {this.renderDetails()}
                {this.renderButtonSubPres()}
                {this.renderButton()}
            </ScrollView>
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
        backgroundColor: OHConfig.backgroundColor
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
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor
    },
    containerItem: {
        width: widthScreen,
        paddingHorizontal: OHConfig.marginHorizontalApp,
        backgroundColor: 'white',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor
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
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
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
        paddingBottom: 10,
        borderColor: OHConfig.borderColor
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
