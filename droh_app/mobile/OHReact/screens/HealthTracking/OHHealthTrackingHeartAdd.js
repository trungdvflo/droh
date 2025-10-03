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

export default class OHHealthTrackingHeartAdd extends Component {

    constructor(props) {
        super(props);

        this.state = {
            itemData: null,
            date: new Date(),
            rate: '',
            note: ''
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_THEM_NHIP_TIM,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Thêm nhịp tim');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        if (this.props.parameters.itemData) {
            let temp = this.props.parameters.itemData;
            this.setState({
                itemData: temp,
                date: new Date(temp.createdAt),
                rate: temp.heartBeat + '',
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
        if (this.state.rate == '') {
            mess = 'Vui lòng nhập nhịp tim!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.rate);
            if (result == false) {
                mess = 'Vui lòng nhập nhịp tim là số nguyên!';
            } else {
                let rate = parseInt(this.state.rate);
                if (rate <= 0 || rate > 200) {
                    mess = 'Vui lòng nhập nhịp tim là số dương nhỏ hơn 200!';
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


        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/heartbeat';
        var method = 'POST';
        if (this.state.itemData) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/edit/heartbeat/' + this.state.itemData._id;
            method = 'PUT';
        }
        var datetime = new Date(moment(this.state.date, 'DD/MM/YYYY, hh:mm A'));
        var _body = {
            "heartBeat": this.state.rate,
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
                    this.ohView.showAlert("Thông báo", 'Đã thêm nhịp tim!', ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) { }
                    }
                );}
                this.setState({
                    date: new Date(),
                    rate: '',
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
                <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginTop: 20, marginBottom: 5 }}>{'NHỊP TIM'}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45, paddingHorizontal: 10 }}>
                    <TextInput
                        style={{ flex: 1, fontSize: 18, height: 45 }}
                        underlineColorAndroid={'transparent'}
                        maxLength={3}
                        keyboardType={'numeric'}
                        value={this.state.rate}
                        onChangeText={(text) => this.setState({ rate: text })}
                    />
                    <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{'bpm'}</Text>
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
