import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text
} from 'react-native';

import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';
import OHApptHomeHistoryDetail from './OHApptHomeHistoryDetail';
import moment from 'moment';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHReactToNative = require('../../native/OHReactToNative');
var OHSelect = require('../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHomeConfirm extends Component {

    constructor(props) {
        super(props);

        this.creatorId = '';
        this.paymentList = OHConfig.paymentServices;
        this.state = {
            payment: 1,          // 1 cash , 2 credit
            serviceData: props.parameters.service ? props.parameters.service : null
        }
    }

    async componentWillMount() {
        tracker.trackScreenView('Lấy máu tại nhà - Xác nhận');
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_XAC_NHAN, { note: FacebookAppEventKeys.LMTN })
        //-----------------------------------------------------------------------

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.creatorId = result;
        }
    }

    componentDidMount() {
        
    }

    componentWillUnmount() {

    }

    sendMsgToBackendBalance = async () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }

        var url = OHConfig.ohDomain + '/accounts/get-balance';
        var _body = {
            user: {
                id: this.creatorId
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedBalance);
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
    }

    sendMsgToBackendConfirm = () => {
        this.ohView.showProgressBar();
        let { profile, apptDate, timeText, address, latlng } = this.props.parameters;
        let profileId = profile._id ? profile._id : (profile.profileId ? profile.profileId : '');
        var url = OHConfig.ohDomainTakeBlood + '/take_blood/order';
        var _body = {
            "service": this.state.serviceData._id,
            "user": this.creatorId,
            "payment_type": this.state.payment,
            "profile": profileId,
            "takeblood_info": {
                "lat": latlng.latitude,
                "lng": latlng.longitude,
                "date_appointment": apptDate,
                "time_appointment": timeText,
                "address": address
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedConfirm);
    }

    onDataReceivedConfirm = (responseData) => {
        tracker.trackEvent('Lấy máu tại nhà', 'Đăng ký lấy máu tại nhà');
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_DANG_KY_LMTN, { note: FacebookAppEventKeys.LMTN })
        this.ohView.hideProgressBar();
        //------------------------------------------------------------------------
        if (responseData.result == "true" && responseData.one_health_msg) {
            let res = responseData.one_health_msg;
            setTimeout(() => {
                this.ohView.showAlertView(
                    "Thông báo",
                    "Bạn đã đặt lịch hẹn lấy máu thành công!",
                    ["XEM CHI TIẾT", "ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            //this.onPressDetail(res);
                            OHContext.startActivity("OHApptHomeHistoryDetailRoot", res);
                        } else if (selectedIndex == 1) {

                        }
                        this.props.navigator.popToTop();
                    },
                    false,
                    null,
                    true
                );
            }, 500);
        } else {
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message && (typeof responseData.error.message === 'string')) {
                message = responseData.error.message;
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
                        false,
                        null,
                        true
                    );
                }
            }, 500);
        }
    }

    closeForm = () => {
        this.props.navigator.popToTop();
    }

    onPressDetail = (itemData) => {
        this.props.navigator.push({
            title: 'Chi tiết đặt lịch',
            name: 'OHApptHomeHistoryDetail',
            component: OHApptHomeHistoryDetail,
            passProps: {
                parameters: {
                    item: itemData,
                    callbackApptHome: this.closeForm
                }
            }
        });
    }

    onPressCashIn = () => {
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

    onPressNext = () => {
        if (this.state.serviceData.totalCredit == 0) {
            this.confirmRegister();
        } else {
            this.sendMsgToBackendBalance();
        }
    }

    checkBalance = (credit) => {
        if (this.state.payment == 2 && credit < this.state.serviceData.totalCredit) {
            setTimeout(() => {
                if (this.ohView !== null) {
                    this.ohView.showAlertView(
                        "Thông báo",
                        "Tài khoản của bạn không đủ để đăng ký lấy máu!",
                        ["NẠP TÀI KHOẢN", "HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.onPressCashIn();
                            }
                        },
                        false,
                        null,
                        true
                    );
                }
            }, 500);
        } else {
            this.confirmRegister();
        }
    }

    confirmRegister = () => {
        setTimeout(() => {
            if (this.ohView !== null) {
                this.ohView.showAlertView(
                    "Xác nhận",
                    'Bạn có chắc muốn đặt lịch hẹn?',
                    ["ĐẶT LỊCH HẸN", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            this.sendMsgToBackendConfirm();
                        }
                    },
                    false,
                    null,
                    true
                );
            }
        }, 500);
    }

    onSelectedPayment = (value) => {
        this.setState({
            payment: value
        });
    }

    render() {
        let { profile, apptDate, timeText, address } = this.props.parameters;
        let fullname = OHModel.getFullName(profile);
        let sex = profile.sex ? OHModel.getNameSex(profile.sex) : "";
        let yearold = profile.birthday ? OHModel.getYearOld(profile.birthday) : "";
        let phone = (profile.phone && profile.phone != 'false') ? profile.phone : '';
        if (phone == '') {
            phone = (profile.phones && profile.phones.length > 0) ? profile.phones[0] : '';
        }

        let serviceName = (this.state.serviceData && this.state.serviceData.title) ? this.state.serviceData.title : '';
        let originPrice = (this.state.serviceData && this.state.serviceData.originCredit) ? OHModel.formatNumberToMoney(this.state.serviceData.originCredit) + 'đ' : '0đ';
        let discountPrice = (this.state.serviceData && this.state.serviceData.discountCredit) ? OHModel.formatNumberToMoney(this.state.serviceData.discountCredit) + 'đ' : '0đ';
        let paymentPrice = (this.state.serviceData && this.state.serviceData.totalCredit) ? OHModel.formatNumberToMoney(this.state.serviceData.totalCredit) + 'đ' : '0đ';

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingBottom: 20 }}>
                        <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'THÔNG TIN BỆNH NHÂN'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14, fontWeight: 'bold' }} numberOfLines={1}>{fullname}</Text>
                        </View>
                        {
                            (sex.trim() != "") ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                                    <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (yearold.trim() != "") ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                                    <Icon name="md-calendar" style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{yearold}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 5 }}>
                            <Icon name="md-call" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                        </View>
                        <Text style={{ paddingVertical: 10, paddingHorizontal: 20, marginTop: 10, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'THÔNG TIN LỊCH HẸN'}</Text>
                        {
                            (serviceName != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                                    <Icon name="md-medkit" style={styles.icon} />
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14, }}>{serviceName}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 20 }}>
                            <Icon name="md-calendar" style={styles.icon} />
                            <Text style={{ color: OHConfig.OHColor, fontSize: 14, }}>{timeText + ', ' + moment(apptDate).format('DD/MM/YYYY')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 10 }}>
                            <Icon name="md-pin" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={2} >{address}</Text>
                        </View>

                        <Text style={{ paddingVertical: 10, paddingHorizontal: 20, marginTop: 10, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'HÌNH THỨC THANH TOÁN'}</Text>
                        <View style={{ marginTop: 10, paddingHorizontal: 20 }}>
                            <OHSelect text={'Thanh Toán'} list={this.paymentList} isTouch={(this.paymentList.length > 1) ? true : false} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                        </View>
                    </View>
                </ScrollView>
                {
                    (this.state.serviceData) ? (
                        <View style={{ flexDirection: 'column', paddingHorizontal: 20, backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                            <View style={{ flexDirection: 'column', paddingTop: 10 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{'Giá tiền:'}</Text>
                                    <Text style={{ color: OHConfig.textColor, textAlign: "right", fontSize: 14 }}>{originPrice}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', marginVertical: 5, alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{'Khuyến mãi:'}</Text>
                                    <Text style={{ color: OHConfig.textColor, textAlign: "right", fontSize: 14 }}>{discountPrice}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{'Thành tiền:'}</Text>
                                    <Text style={{ color: 'red', fontWeight: 'bold', textAlign: "right", fontSize: 14 }}>{paymentPrice}</Text>
                                </View>
                            </View>
                            <Button block style={{ marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'ĐẶT LỊCH HẸN'}</Text>
                            </Button>
                        </View>
                    ) : null
                }
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    }
});
