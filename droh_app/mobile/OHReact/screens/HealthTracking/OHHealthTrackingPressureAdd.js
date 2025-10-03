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

export default class OHHealthTrackingPressureAdd extends Component {

    constructor(props) {
        super(props);

        this.state = {
            itemData: null,
            date: new Date(),
            systolic: '',       // tam thu
            diastolic: '',      // tam truong
            note: ''
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_THEM_HUYET_AP,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Thêm huyết áp');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        if (this.props.parameters.itemData) {
            let temp = this.props.parameters.itemData;
            this.setState({
                itemData: temp,
                date: new Date(temp.createdAt),
                systolic: temp.systolic + '',            // tam thu
                diastolic: temp.diastole + '',           // tam truong
                note: temp.note
            });
        }
    }

    componentWillUnmount() {

    }

    onPressOpenDatePicker = () => {
        this.datePicker.onPressDate();
    }

    onPressSave = () => {
        this.addData('add');
    }

    onPressSaveAndAddMore = () => {
        this.addData('addMore');
    }

    addData = (type) => {
        let mess = '';
        if (this.state.systolic == '') {
            mess = 'Vui lòng nhập tâm thu!';
        } else if (this.state.diastolic == '') {
            mess = 'Vui lòng nhập tâm trương!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.systolic);
            if (result == false) {
                mess = 'Vui lòng nhập tâm thu là số nguyên!';
            } else {
                result = reg.test(this.state.diastolic);
                if (result == false) {
                    mess = 'Vui lòng nhập tâm trương là số nguyên!';
                } else {
                    let sys = parseInt(this.state.systolic);
                    let dia = parseInt(this.state.diastolic);
                    if (sys <= 0 || sys >= 300 || dia <= 0 || dia >= 300) {
                        mess = 'Vui lòng nhập số dương nhỏ hơn 300!';
                    } else if (sys <= dia) {
                        mess = 'Huyết áp tâm thu phải lớn hơn huyết áp tâm trương!';
                    }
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

        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/blood_pressure';
        var method = 'POST';
        if (this.state.itemData) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/edit/blood_pressure/' + this.state.itemData._id;
            method = 'PUT';
        }
        var datetime = new Date(moment(this.state.date, 'DD/MM/YYYY, hh:mm A'));
        var _body = {
            "systolic": this.state.systolic,
            "diastole": this.state.diastolic,
            "createdAt": datetime.toISOString(),
            "note": this.state.note
        };
        OHModel.sendMsgToBackend(url, _body, method, (response) => this.receivedAddData(response, type));
    }

    receivedAddData = (response, type) => {
        if (response.result == "true") {
            if (type == 'add') {
                if (this.props.parameters.mainCallback) {
                    this.props.parameters.mainCallback();
                }
                if (this.props.parameters.detailCallback) {
                    this.props.parameters.detailCallback();
                }
                this.props.navigator.pop();
            } else {
                if (this.props.parameters.mainCallback) {
                    this.props.parameters.mainCallback();
                }
                if (this.props.parameters.detailCallback) {
                    this.props.parameters.detailCallback();
                }
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Đã thêm huyết áp!', ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) { }
                    }
                );}
                this.setState({
                    date: new Date(),
                    systolic: '',
                    diastolic: '',
                    note: ''
                });
            }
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
        const maxDate = new Date();
        return (
            <View style={{ flexDirection: 'column', padding: OHConfig.marginHorizontalApp }}>
                <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'NGÀY GIỜ'}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                    <DatePicker
                        ref={ref => { this.datePicker = ref; }}
                        style={{ flex: 1, width: widthScreen - 140, marginLeft: 5 }}
                        customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
                        date={this.state.date}
                        mode="datetime"
                        format='DD/MM/YYYY, hh:mm A'
                        maxDate={maxDate}
                        confirmBtnText="Confirm"
                        cancelBtnText="Cancel"
                        onDateChange={(date) => { this.setState({ date: date }); }}
                    />
                    <Text style={{ width: 1, height: 45, backgroundColor: OHConfig.borderColor }}></Text>
                    <Icon name="md-calendar" style={[styles.itemIcon, { marginHorizontal: 15 }]} onPress={() => this.onPressOpenDatePicker()} />
                </View>
                <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginTop: 20, marginBottom: 5 }}>{'HUYẾT ÁP'}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                    <TextInput
                        style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                        underlineColorAndroid={'transparent'}
                        maxLength={3}
                        keyboardType={'numeric'}
                        value={this.state.systolic}
                        onChangeText={(text) => this.setState({ systolic: text })}
                    />
                    <Text style={{ marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'Tâm thu\n(mmHg)'}</Text>
                    <Text style={{ width: 1, height: 45, backgroundColor: OHConfig.borderColor }}></Text>
                    <TextInput
                        style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                        underlineColorAndroid={'transparent'}
                        maxLength={3}
                        keyboardType={'numeric'}
                        value={this.state.diastolic}
                        onChangeText={(text) => this.setState({ diastolic: text })}
                    />
                    <Text style={{ textAlign: 'right', marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'Tâm trương\n(mmHg)'}</Text>
                </View>
                <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginTop: 20, marginBottom: 5 }}>{'GHI CHÚ'}</Text>
                <TextInput
                    style={{ height: 100, fontSize: 16, borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, textAlignVertical: 'top', paddingHorizontal: 10 }}
                    underlineColorAndroid={'transparent'}
                    maxLength={500}
                    multiline={true}
                    numberOfLines={4}
                    value={this.state.note}
                    onChangeText={(text) => this.setState({ note: text })}
                />
                <Button block style={{ marginTop: 40, backgroundColor: OHConfig.OHColor }}
                    onPress={() => this.onPressSave()}>
                    <Text style={{ color: 'white' }}>{'LƯU'}</Text>
                </Button>
                {
                    (this.state.itemData) ? null : (
                        <Button block style={{ marginVertical: 20, backgroundColor: '#1BB9EF' }}
                            onPress={() => this.onPressSaveAndAddMore()}>
                            <Text style={{ color: 'white' }}>{'LƯU VÀ NHẬP THÊM'}</Text>
                        </Button>
                    )
                }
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
