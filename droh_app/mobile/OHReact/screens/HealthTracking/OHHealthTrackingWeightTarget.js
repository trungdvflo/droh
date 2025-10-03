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
    TextInput,
    Platform
} from 'react-native';

import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import DatePicker from 'react-native-datepicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var moment = require('moment');

export default class OHHealthTrackingWeightTarget extends Component {

    constructor(props) {
        super(props);

        this.state = {
            date: new Date(),
            weight: ''
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_THEM_MUC_TIEU_CAN_NANG,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Thêm mục tiêu cân nặng');
        //---------------------------------------------------------------
    }

    componentDidMount() {
        this.getListStatics();
    }

    componentWillUnmount() {

    }

    getListStatics = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/statistic/weight';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListStatics);
    }

    receivedListStatics = (response) => {
        if (response.result == "true" && response.one_health_msg) {
            let statics = response.one_health_msg;
            let targetWei = (statics && statics.weight) ? statics.weight : '';
            this.setState({
                weight: targetWei + ''
            });
        }
    }

    onPressOpenDatePicker = () => {
        this.datePicker.onPressDate();
    }

    onPressSave = () => {
        this.addWeightTarget();
    }

    addWeightTarget = () => {
        let mess = '';
        if (this.state.weight == '') {
            mess = 'Vui lòng nhập cân nặng!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.weight);
            if (result == false) {
                mess = 'Vui lòng nhập cân nặng là số nguyên!';
            } else {
                let wei = parseInt(this.state.weight);
                if (wei <= 0 || wei > 200) {
                    mess = 'Vui lòng nhập số từ 1 đến 200!';
                }
            }
        }
        if (mess != '') {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", mess, ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
            return;
        }

        var date = new Date(moment(this.state.date, 'DD/MM/YYYY'));
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/weight_target';
        var _body = {
            "weight": this.state.weight,
            "date": date.toISOString()
        };
        OHModel.sendMsgToBackend(url, _body, 'PATCH', this.receivedAddWeightTarget);
    }

    receivedAddWeightTarget = (response) => {
        if (response.result == "true") {
            if (this.props.parameters.detailCallback) {
                this.props.parameters.detailCallback();
            }
            this.props.navigator.pop();
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    }

    renderData = () => {
        const minDate = new Date();
        return (
            <View style={{ flexDirection: 'column', padding: OHConfig.marginHorizontalApp }}>
                <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'NGÀY'}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                    <DatePicker
                        ref={ref => { this.datePicker = ref; }}
                        style={{ flex: 1, width: widthScreen - 140, marginLeft: 5 }}
                        customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
                        date={this.state.date}
                        mode="date"
                        format='DD/MM/YYYY'
                        minDate={minDate}
                        confirmBtnText="Confirm"
                        cancelBtnText="Cancel"
                        onDateChange={(date) => { this.setState({ date: date }); }}
                    />
                    <Text style={{ width: 1, height: 45, backgroundColor: OHConfig.borderColor }}></Text>
                    <Icon name="md-calendar" style={[styles.itemIcon, { marginHorizontal: 15 }]} onPress={() => this.onPressOpenDatePicker()} />
                </View>
                <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginTop: 20, marginBottom: 5 }}>{'CÂN NẶNG'}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45, paddingHorizontal: 10 }}>
                    <TextInput
                        style={{ flex: 1, fontSize: 18, height: 45 }}
                        underlineColorAndroid={'transparent'}
                        maxLength={3}
                        keyboardType={'numeric'}
                        value={this.state.weight}
                        onChangeText={(text) => this.setState({ weight: text })}
                    />
                    <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{'kg'}</Text>
                </View>
                <Button block style={{ marginTop: 40, backgroundColor: OHConfig.OHColor }}
                    onPress={() => this.onPressSave()}>
                    <Text style={{ color: 'white' }}>{'LƯU'}</Text>
                </Button>
            </View>
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen }}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        {this.renderData()}
                    </KeyboardAwareScrollView>
                </ScrollView>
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
    itemIcon: {
        fontSize: 26,
        color: OHConfig.OHColor
    }
});
