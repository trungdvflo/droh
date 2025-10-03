import React, { Component } from "react";
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    ListView,
    Keyboard,
    Platform,
    TextInput,
    Modal,
    Animated,
    Alert
} from "react-native";

import Icon from "react-native-vector-icons/Ionicons";
import { Item, Input, Button } from "native-base";
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";
import AsyncStorage from '@react-native-community/async-storage';

var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHModel = require("../../controls/OHModel");
var OHReactToNative = require('../../native/OHReactToNative');
var OHNullScreen = require('../../component/OHNullScreen');
import OHLoading from '../../component/OHLoading';

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHCollectPaymentInHos extends Component {
    constructor(props) {
        super(props);

        this.lastTime = 0;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            money: '',
            payReceipt: null,
            listData: [],
            isLoading: true
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TH_MH_IN_HOS, { note: FacebookAppEventKeys.TH + ', ' + FacebookAppEventKeys.MH });
        tracker.trackScreenView("Thu hộ - Màn hình tạm ứng - xuất viện");
        //--------------------------------------------------------------------------

    }

    componentDidMount() {
        let { dataType } = this.props.parameters;
        if (dataType && dataType == 2) {
            this.getDetail();
        }
    }

    componentWillUnmount() {

    }

    getDetail = () => {
        let { dataItem, dataInHos, hospital} = this.props.parameters;
        let url = OHConfig.ohDomain + '/his_api/collect_pay/payment_service/find_treatment_service' + '?hospital_source=' + hospital.key;;
        let _body = {
            patientId: dataInHos.patient_info.patient_id,
            checkInOutRecordId: dataItem.check_in_out_hospital_record_id
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', (response) => {
            if (response.result == "true" && response.one_health_msg) {
                let resData = response.one_health_msg;
                this.setState({
                    payReceipt: resData.pay_receipt ? resData.pay_receipt : null,
                    listData: resData.invoice ? resData.invoice : [],
                    isLoading: false
                });
            } else {
                this.setState({
                    isLoading: false
                });
            }
        });
    }

    sendMsgToBackendBalance = async () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.creatorId = result;
            var url = OHConfig.ohDomain + '/accounts/get-balance';
            var _body = {
                user: {
                    id: result
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance);
        }
    }

    onDataReceivedBalance = (responseData) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let resData = responseData.one_health_msg[0];
            let credit = resData.balance ? resData.balance : 0;
            this.checkBalance(credit);
        } else {
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                message = responseData.error.message;
            }
            setTimeout(() => {
                Alert.alert('Thông Báo', message,
                    [
                        { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                    ], { cancelable: false }
                );
            }, 200);
        }
    }

    closeScreen = () => {
        this.props.navigator.pop();
    }

    onPressCashIn = () => {
        Alert.alert('Thông Báo', 'Tài khoản của bạn không đủ để thanh toán!',
            [
                { text: 'HỦY', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                {
                    text: 'NẠP TÀI KHOẢN', onPress: () => {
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
                }
            ], { cancelable: false }
        );
    }

    onChangeTextMoney = (text) => {
        let newText = this.convertNumberToMoney(text);
        this.setState({
            money: newText
        });
    }

    convertNumberToMoney = (text) => {
        let money = text.replace(/\./g, '');
        money = money.replace(/\,/g, '');
        money = money.replace(/\-/g, '');
        money = money.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return money;
    }

    checkMoney() {
        let money = this.state.money;
        money = money.replace(/\s/g, '');
        // Chưa nhập dữ liệu
        if (money == '') {
            return -2;
        }
        let numberMoney = parseInt(money.trim());
        // Nhập giá trị 0
        if (numberMoney == 0) {
            return 0;
        }
        // Nhập số âm
        if (numberMoney < 0) {
            return -1;
        }
        // Giá trị NaN
        if (isNaN(numberMoney)) {
            return -3;
        }
        return 1;
    }

    checkValid = () => {
        let mess = '';
        if (this.checkMoney() == -2) {
            mess = 'Vui lòng nhập số tiền!';
        } else if (this.checkMoney() <= 0) {
            mess = 'Số tiền không hợp lệ. Vui lòng kiểm tra lại!';
        }
        if (mess != '') {
            setTimeout(() => {
                Alert.alert('Thông Báo', mess,
                    [
                        { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                    ], { cancelable: false }
                );
            }, 200);
            return false;
        }
        return true;
    }

    checkBalance = (credit) => {
        let money = OHModel.formatMoneyToNumber(this.state.money);
        if (credit < money) {
            setTimeout(() => {
                this.onPressCashIn();
            }, 200);
        } else {
            this.confirmChargeInHos();
        }
    }

    onPressChargeLeaveHos = () => {
        Alert.alert('Xác Nhận', 'Bạn có chắc chắn muốn thanh toán?',
            [
                { text: 'HỦY', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                {
                    text: 'ĐỒNG Ý', onPress: () => {
                        // check double
                        let d = new Date();
                        if (d.getTime() - this.lastTime < 2000) {
                            return;
                        }
                        this.lastTime = d.getTime();
                        // end check double

                        this.postChargeLeaveHos();
                    }
                }
            ], { cancelable: false }
        );
    }

    postChargeLeaveHos = () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        let { dataItem, dataInHos, hospital } = this.props.parameters;
        let url = OHConfig.ohDomain + '/his_api/collect_pay/payment_service/pay_for_treatment_service' + '?hospital_source=' + hospital.key;

        let _body = {
            'patient_info': dataInHos.patient_info,
            'patient_id': dataInHos.patient_info.patient_id,
            'check_in_out_hospital_record_id': dataItem.check_in_out_hospital_record_id,
            'hospital_source': hospital.key,
            'note': 'Dr.OH Thu hộ',
            'pay_receipt': this.state.payReceipt
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response && response.result == 'true') {
                setTimeout(() => {
                    let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
                    Alert.alert('Thông Báo', 'Thanh toán thành công!',
                        [
                            {
                                text: 'ĐÓNG', style: 'destructive', onPress: () => {
                                    this.props.navigator.pop();
                                }
                            },
                            {
                                text: 'XEM HÓA ĐƠN', onPress: () => {
                                    this.props.navigator.push({
                                        title: "Chi tiết giao dịch",
                                        name: 'OHAccountPayHisDetails',
                                        component: require('../Main/Account/OHAccountPayHisDetails'),
                                        passProps: {
                                            parameters: {
                                                id: invoiceId,
                                                fromCollectPaymentInHos: this.closeScreen
                                            }
                                        }
                                    });
                                }
                            }
                        ], { cancelable: false }
                    );
                }, 200);

                let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
                var dataCollectPaymentDetail = {
                    type: "CollectPayment",
                    data: {
                        id: invoiceId
                    }
                };
                var date = new Date().getTime();
                AsyncStorage.setItem("SHORTCUT_HOME_TIME", date.toString());
                AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "true");
                AsyncStorage.setItem("SHORTCUT_HOME_DATA", JSON.stringify(dataCollectPaymentDetail));
                OHReactToNative.broadcastData("reloadOverwriteNavBar", JSON.stringify(dataCollectPaymentDetail));

            } else if (response && response.error) {
                if (response.error.code == 'A005') {
                    setTimeout(() => {
                        this.onPressCashIn();
                    }, 200);
                } else {
                    let message = 'Không kết nối được với hệ thống!';
                    if (response.error.description) {
                        message = response.error.description;
                    }
                    setTimeout(() => {
                        Alert.alert('Thông Báo', message,
                            [
                                { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                            ], { cancelable: false }
                        );
                    }, 200);
                }
            }
        });
    }

    onPressChargeInHos = () => {
        Keyboard.dismiss();

        if (this.checkValid() == true) {
            // this.sendMsgToBackendBalance();
            this.confirmChargeInHos();
        }
    }

    confirmChargeInHos = () => {
        Alert.alert('Xác Nhận', 'Bạn có chắc chắn muốn thanh toán?',
            [
                { text: 'HỦY', style: 'destructive', onPress: () => console.log('Cancel Pressed') },
                {
                    text: 'ĐỒNG Ý', onPress: () => {
                        // check double
                        let d = new Date();
                        if (d.getTime() - this.lastTime < 2000) {
                            return;
                        }
                        this.lastTime = d.getTime();
                        // end check double

                        this.postChargeInHos();
                    }
                }
            ], { cancelable: false }
        );
    }

    postChargeInHos = () => {
        this.ohView.showProgressBar();

        let { dataItem, dataInHos, hospital } = this.props.parameters;
        let recordId = dataItem.check_in_out_hospital_record_id ? dataItem.check_in_out_hospital_record_id : '';
        let money = OHModel.formatMoneyToNumber(this.state.money);
        let patientInfo = dataInHos.patient_info;
        let patientCode = (patientInfo && patientInfo.patient_code) ? patientInfo.patient_code : '';

        var url = OHConfig.ohDomain + '/his_api/collect_pay/treatment_info/payment_tamung' + '?hospital_source=' + hospital.key;
        var body = {
            "hospital_source": hospital.key,
            "patient_code": patientCode,
            "check_in_out_hospital_record_id": recordId,
            "amount": money
        };
        OHModel.sendMsgToBackend(url, body, 'POST', this.receivedChargeInHos);
    }

    receivedChargeInHos = (response) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }

        if (response && response.result == 'true') {
            setTimeout(() => {
                this.setState({
                    money: ''
                }, () => {
                    let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
                    Alert.alert('Thông Báo', 'Thanh toán thành công!',
                        [
                            {
                                text: 'ĐÓNG', style: 'destructive', onPress: () => {
                                    this.props.navigator.pop();
                                }
                            },
                            {
                                text: 'XEM HÓA ĐƠN', onPress: () => {
                                    this.props.navigator.push({
                                        title: "Chi tiết giao dịch",
                                        name: 'OHAccountPayHisDetails',
                                        component: require('../Main/Account/OHAccountPayHisDetails'),
                                        passProps: {
                                            parameters: {
                                                id: invoiceId,
                                                fromCollectPaymentInHos: this.closeScreen
                                            }
                                        }
                                    });
                                }
                            }
                        ], { cancelable: false }
                    );
                });
            }, 200);

            let invoiceId = (response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '';
            var dataCollectPaymentDetail = {
                type: "CollectPayment",
                data: {
                    id: invoiceId
                }
            };
            var date = new Date().getTime();
            AsyncStorage.setItem("SHORTCUT_HOME_TIME", date.toString());
            AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "true");
            AsyncStorage.setItem("SHORTCUT_HOME_DATA", JSON.stringify(dataCollectPaymentDetail));
            OHReactToNative.broadcastData("reloadOverwriteNavBar", JSON.stringify(dataCollectPaymentDetail));

        } else if (response && response.error) {
            if (response.error.code == 'A005') {
                setTimeout(() => {
                    this.onPressCashIn();
                }, 200);
            } else {
                let message = 'Không kết nối được với hệ thống!';
                if (response.error.message) {
                    message = response.error.message;
                }
                setTimeout(() => {
                    Alert.alert('Thông Báo', message,
                        [
                            { text: 'ĐÓNG', onPress: () => console.log('Closed Pressed') }
                        ], { cancelable: false }
                    );
                }, 200);
            }
        }
    }

    renderInHos = () => {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 20, paddingHorizontal: 20 }}>
                <TextInput
                    onSubmitEditing={Keyboard.dismiss}
                    style={{ flex: 1, height: 40, marginVertical: 10, paddingHorizontal: 10, borderColor: OHConfig.borderColor, borderWidth: 1, color: 'black' }}
                    underlineColorAndroid={'transparent'}
                    keyboardType={'number-pad'}
                    maxLength={100}
                    placeholder={'Nhập số tiền'}
                    onChangeText={(t) => this.onChangeTextMoney(t)}
                    value={this.state.money}
                />
                <TouchableOpacity style={{ marginLeft: 10, alignItems: 'center', justifyContent: 'center', height: 40, paddingHorizontal: 10, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}
                    onPress={() => this.onPressChargeInHos()}>
                    <Text style={{ fontSize: 16, color: 'white' }}>{'TẠM ỨNG'}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    renderHeader = () => {
        return (
            <Text style={{ width: widthScreen, fontSize: 14, color: OHConfig.secondTextColor, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                {'LỊCH SỬ THANH TOÁN'}
            </Text>
        );
    }

    renderLeaveHos = () => {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListView();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }

        let nowFree = '';
        let payFee = '';
        let refundFee = '';
        if (this.state.payReceipt) {
            let payReceipt = this.state.payReceipt;
            payFee = payReceipt.phai_thu ? OHModel.formatNumberToMoney(Math.round(payReceipt.phai_thu)) + 'đ' : '0đ';
            refundFee = payReceipt.phai_tra ? OHModel.formatNumberToMoney(Math.round(payReceipt.phai_tra)) + 'đ' : '0đ';
            nowFree = payReceipt.vien_phi_ky_nay ? OHModel.formatNumberToMoney(Math.round(payReceipt.vien_phi_ky_nay)) + 'đ' : '0đ';
        }

        let isShowPayFee = (payFee != '0đ' || (payFee == '0đ' && refundFee == '0đ'));
        let isShowRefundFee = (refundFee != '0đ');

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ flex: 1 }}>
                    {view}
                </View>
                {
                    this.state.payReceipt ? (
                        <View style={{ flexDirection: 'column', padding: 20, borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth, backgroundColor: 'white' }}>
                            <View style={{ flexDirection: 'column', paddingBottom: 10 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Viện phí kỳ này:'}</Text>
                                    <Text style={{ marginLeft: 10, color: OHConfig.colorCancel, fontSize: 14 }}>{nowFree}</Text>
                                </View>
                                {
                                    isShowRefundFee ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Hoàn trả cho bệnh nhân:'}</Text>
                                            <Text style={{ marginLeft: 10, color: OHConfig.colorCancel, fontSize: 14 }}>{refundFee}</Text>
                                        </View>
                                    ) : null
                                }
                                {
                                    isShowPayFee ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Viện phí còn lại cần thanh toán:'}</Text>
                                            <Text style={{ marginLeft: 10, color: OHConfig.colorCancel, fontSize: 14 }}>{payFee}</Text>
                                        </View>
                                    ) : null
                                }
                            </View>
                            <Button block style={{ backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressChargeLeaveHos()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'THANH TOÁN'}</Text>
                            </Button>
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderListView = () => {
        let dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderHeader={this.renderHeader}
                renderRow={this.renderItem}
                removeClippedSubviews={false}
            />
        );
    }

    renderItem = (item) => {
        let code = item.invoice_code ? item.invoice_code : '';
        let dateCreate = item.created_time ? OHModel.convertTime(new Date(item.created_time).getTime()) : '';
        let amount = item.amount ? OHModel.formatNumberToMoney(Math.round(item.amount)) + 'đ' : '0đ';
        let cashier = item.cashier_name ? item.cashier_name : '';
        let note = item.note ? item.note : '';

        return (
            <View style={{ flexDirection: 'column', width: widthScreen, paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp, borderBottomWidth: 1, borderColor: OHConfig.borderColor, backgroundColor: 'white' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 5 }}>
                    <Text style={{ minWidth: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ngày tạo:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{dateCreate}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                    <Text style={{ minWidth: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Mã hóa đơn:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }}>{code}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                    <Text style={{ minWidth: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Thu ngân:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 14 }}>{cashier}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                    <Text style={{ minWidth: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Số tiền:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }}>{amount}</Text>
                </View>
                {
                    note != '' ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                            <Text style={{ minWidth: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ghi chú:'}</Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{note}</Text>
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderEmpty = () => {
        return (
            <View style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                {this.renderHeader()}
                <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <Icon name="md-list-box" style={{ fontSize: 80, color: OHConfig.secondTextColor }} />
                    <Text style={{ marginTop: 10, fontSize: 18, color: OHConfig.secondTextColor }}>{'Chưa có lịch sử thanh toán'}</Text>
                </View>
            </View >
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    render() {
        let view = null;
        let { dataType } = this.props.parameters;
        if (dataType && dataType == 1) {
            view = this.renderInHos();
        } else {
            view = this.renderLeaveHos();
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    }
});
