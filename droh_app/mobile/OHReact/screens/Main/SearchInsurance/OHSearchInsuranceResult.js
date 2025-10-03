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
import { Button, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import OHSearchInsuranceHistory from './OHSearchInsuranceHistory';

var OHContext = require('../../../controls/OHContext');
var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHModel = require('../../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHSearchInsuranceResult extends Component {
    constructor(props) {
        super(props);

        this.data = (props.parameters && props.parameters.data ? props.parameters.data : null);
        this.state = {

        }
    }

    componentWillMount() {
        
        AppEventsLogger.logEvent(FacebookAppEventKeys.TCBH_MH_KET_QUA_TRA_CUU,{note:FacebookAppEventKeys.TCBH + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Tra cứu BHYT - Màn hình kết quả tra cứu');
        //------------------------------------------------------------------
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    onPressHistory = (dsLichSuKCB) => {
        this.props.navigator.push({
            title: "Lịch sử bệnh án",
            name: 'OHSearchInsuranceHistory',
            component: OHSearchInsuranceHistory,
            passProps: {
                parameters: {
                    data: dsLichSuKCB
                }
            }
        });
    }

    render() {
        let sex = 'Nữ';
        if (this.data && this.data.gioiTinh && this.data.gioiTinh == 'Nam') {
            sex = 'Nam';
        }

        let dsLichSuKCB = [];
        for (let key in this.data) {
            if (key.indexOf('dsLichSuKCB') > -1) {
                dsLichSuKCB = this.data[key] ? this.data[key] : [];
                break;
            }
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ flexDirection: 'column', backgroundColor: 'white', paddingBottom: 10 }}>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-barcode" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Mã thẻ BHYT:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 16 }}>{(this.data && this.data.maThe ? this.data.maThe : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Họ tên:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.hoTen ? this.data.hoTen : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-calendar" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Ngày sinh:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.ngaySinh ? this.data.ngaySinh : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Giới tính:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.gioiTinh ? this.data.gioiTinh : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-barcode" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Mã KCB BĐ:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 16 }}>{(this.data && this.data.maDKBD ? this.data.maDKBD : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Image style={{ width: 18, height: 18, marginRight: 12, tintColor: OHConfig.secondTextColor }} source={require('../../../image/appthospital/ic_hospital.png')} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Nơi ĐK KCB BĐ:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.tenDKBDMoi ? this.data.tenDKBDMoi : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-calendar" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Hạn sử dụng:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.gtTheTu ? this.data.gtTheTu : '') + ' - ' + (this.data && this.data.gtTheDen ? this.data.gtTheDen : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-calendar" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Ngày đủ 5 năm:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.ngayDu5Nam ? this.data.ngayDu5Nam : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-barcode" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Mã sổ BHXH:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 16 }}>{(this.data && this.data.maSoBHXH ? this.data.maSoBHXH : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-home" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Cơ quan BHXH:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.OHColor, fontSize: 16 }}>{(this.data && this.data.cqBHXH ? this.data.cqBHXH : '')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5 }}>
                            <Icon name="md-list-box" style={styles.icon} />
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, width: 110 }}>{"Ghi chú:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.colorRefund, fontSize: 16 }}>{(this.data && this.data.ghiChu ? this.data.ghiChu : '')}</Text>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                {
                    (dsLichSuKCB && dsLichSuKCB.length > 0) ? (
                        <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressHistory(dsLichSuKCB)}>
                            <Text style={{ color: 'white' }}>{'LỊCH SỬ BỆNH ÁN'}</Text>
                        </Button>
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
        paddingHorizontal: 20,
        backgroundColor: 'white'
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    }
});