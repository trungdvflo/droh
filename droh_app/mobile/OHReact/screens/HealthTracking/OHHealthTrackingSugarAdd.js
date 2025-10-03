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

import { Button, Spinner, Switch } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import DatePicker from 'react-native-datepicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import OHPickerView from '../../component/OHPickerView';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var moment = require('moment');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingSugarAdd extends Component {

    constructor(props) {
        super(props);

        this.typesList = [
            'Không',
            'Apidra',
            'Glulisine',
            'Humalog',
            'Humulin',
            'Lispro',
            'Novolin',
            'Novolog',
            'Velosulin'
        ];
        this.state = {
            itemData: null,
            date: new Date(),
            glucose: '',
            unit: '',
            eat: false,
            note: '',
            typePickerVisible: false,
            typeSelected: 'Không'
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_THEM_DUONG_HUYET,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Thêm đường huyết');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        if (this.props.parameters.itemData) {
            let temp = this.props.parameters.itemData;
            let typeee = '';
            if (temp.type == 'none') {
                typeee = 'Không';
            } else {
                var index = -1;
                this.typesList.some(function (element, i) {
                    if (temp.type.toLowerCase() === element.toLowerCase()) {
                        index = i;
                        return true;
                    }
                });
                typeee = this.typesList[index];
            }
            this.setState({
                itemData: temp,
                date: new Date(temp.createdAt),
                glucose: temp.bloodSugar + '',
                unit: (temp.unit && temp.unit != 'null') ? (temp.unit + '') : '',
                eat: temp.meal == 'after' ? true : false,
                note: temp.note,
                typeSelected: typeee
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
        if (this.state.glucose == '') {
            mess = 'Vui lòng nhập đường huyết!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.glucose);
            if (result == false) {
                mess = 'Vui lòng nhập đường huyết là số nguyên!';
            } else {
                let glu = parseInt(this.state.glucose);
                if (glu <= 0) {
                    mess = 'Vui lòng nhập đường huyết là số dương!';
                }
            }
        }
        if (this.state.unit != '') {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.unit);
            if (result == false) {
                mess = 'Vui lòng nhập đơn vị là số nguyên!';
            } else {
                let uni = parseInt(this.state.unit);
                if (uni <= 0) {
                    mess = 'Vui lòng nhập đơn vị là số dương!';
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


        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/blood_sugar';
        var method = 'POST';
        if (this.state.itemData) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/edit/blood_sugar/' + this.state.itemData._id;
            method = 'PUT';
        }
        var datetime = new Date(moment(this.state.date, 'DD/MM/YYYY, hh:mm A'));
        var _body = {
            "bloodSugar": this.state.glucose,
            "unit": this.state.unit,
            "type": this.state.typeSelected == 'Không' ? 'none' : this.state.typeSelected.toLowerCase(),
            "meal": this.state.eat ? "after" : "before",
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
                    this.ohView.showAlert("Thông báo", 'Đã thêm đường huyết!', ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) { }
                    }
                );}
                this.setState({
                    date: new Date(),
                    glucose: '',
                    unit: '',
                    eat: false,
                    note: '',
                    typePickerVisible: false,
                    typeSelected: 'Không'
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
                <View style={{ flexDirection: 'row', marginTop: 20 }} >
                    <View style={{ flex: 1, flexDirection: 'column' }} >
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'ĐƯỜNG HUYẾT'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                            <TextInput
                                style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                                underlineColorAndroid={'transparent'}
                                maxLength={3}
                                keyboardType={'numeric'}
                                value={this.state.glucose}
                                onChangeText={(text) => this.setState({ glucose: text })}
                            />
                            <Text style={{ marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'mg/dL'}</Text>
                        </View>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }} >
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{this.state.eat ? 'SAU ĂN' : 'TRƯỚC ĂN'}</Text>
                        <View style={Platform.OS == 'ios' ? { flexDirection: 'row', alignItems: 'center', height: 45} : { flexDirection: 'row', height: 45 }}>
                            <Switch
                                style={{ marginLeft: 10 }}
                                value={this.state.eat}
                                tintColor="#ccc"
                                onValueChange={(value) => {
                                    this.setState({ eat: value })
                                }}
                            />
                        </View>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 20 }} >
                    <View style={{ flex: 1, flexDirection: 'column' }} >
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'LOẠI INSULIN'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                            <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 45 }} onPress={() => { this.setState({ typePickerVisible: true }) }}>
                                <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{this.state.typeSelected}</Text>
                            </TouchableOpacity>
                            <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.setState({ typePickerVisible: true }) }} />
                        </View>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }} >
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'ĐƠN VỊ'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                            <TextInput
                                style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                                underlineColorAndroid={'transparent'}
                                maxLength={3}
                                keyboardType={'numeric'}
                                value={this.state.unit}
                                onChangeText={(text) => this.setState({ unit: text })}
                            />
                            <Text style={{ marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'U'}</Text>
                        </View>
                    </View>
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
                <OHPickerView
                    visible={this.state.typePickerVisible}
                    data={this.typesList}
                    onClose={() => {
                        this.setState({ typePickerVisible: false })
                    }}
                    onSelect={(index) => {
                        const typeSelected = this.typesList[index];
                        this.setState({
                            typeSelected: typeSelected,
                            typePickerVisible: false
                        })
                    }}
                />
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
