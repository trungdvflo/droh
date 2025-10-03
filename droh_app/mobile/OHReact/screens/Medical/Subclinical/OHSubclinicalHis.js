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
    ListView,
    RefreshControl,
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import { Icon, Text } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Moment from 'moment';
import OHLoading from '../../../component/OHLoading';
import OHPickerView from '../../../component/OHPickerView';
import OHCheckBox from '../../../component/OHCheckBox';
import DatePicker from 'react-native-datepicker';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHSubclinicalHis = createReactClass({

    listStatus: ['Tất cả', 'Chờ xác nhận', 'Thanh toán trả trước', 'Thanh toán tại bệnh viện', 'Đã đăng ký tại bệnh viện', 'Đã có kết quả', 'Đã hủy', 'Đã hoàn tiền'],
    listStatusCode: ['', '1', '2', '3', '4', '5', '6', '7'],
    mixins: [TimerMixin],
    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    getInitialState: function () {
        return {
            dataSource: [],
            isLoading: true,
            pickerVisible: false,
            fromDate: '01/01/2018',
            toDate: (new Date().getUTCDate() + '/' + (new Date().getUTCMonth() + 1) + '/' + new Date().getUTCFullYear()),
            statusSelected: 'Tất cả',
            statusCode: ''
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.SUC_KHOE_CHI_DINH_CAN_LAM_SANG,{note: FacebookAppEventKeys.CLS}) 
        tracker.trackScreenView('Sức khoẻ - Chỉ định cận lâm sàng');
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.loadSubclinical();
        }, 800);
    },

    loadSubclinical: function () {
        if (this.props.parameters.type == 1) {
            this.sendMsgToBackendListSubclinical();
        } else if (this.props.parameters.type == 2) {
            if (this.props.parameters.roomid) {
                this.sendMsgToBackendListSubclinicalId(this.props.parameters.roomid, this.props.parameters.callorchat);
            }
        } else if (this.props.parameters.type == 3) { // from Services Bag Details
            let orderId = this.props.parameters.orderId;
            this.sendMsgToBackendListSubclinicalOfService(orderId);
        }
    },

    async sendMsgToBackendListSubclinicalOfService(orderId) {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/paraclinical/find?order=' + orderId + '&page=' + this.pageCount;
            var _body = {
                "search": {
                    "patient": {
                        "id": result
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListSubclinical);
        }
    },

    async sendMsgToBackendListSubclinical() {
        let param = '';
        if (this.state.statusCode != '') {
            param += '&status=' + this.state.statusCode;
        }
        if (this.state.fromDate != '') {
            param += '&from=' + this.state.fromDate;
        }
        if (this.state.toDate != '') {
            param += '&to=' + this.state.toDate;
        }

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/paraclinical/find?page=' + this.pageCount + param;
            var _body = {
                "search": {
                    "patient": {
                        "id": result
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListSubclinical);
        }
    },

    onDataReceivedListSubclinical: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let arrData = responseData.one_health_msg;
            let arrTemp = [];
            if (this.pageCount > 1) {
                arrTemp = this.state.dataSource.concat(arrData);
            } else {
                arrTemp = arrData;
            }
            this.setState({
                dataSource: arrTemp,
                isLoading: false
            });
        } else if (responseData.result == "true" && responseData.one_health_msg &&
            responseData.one_health_msg.length == 0 && this.pageCount == 1) {
            this.setState({
                dataSource: [],
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    sendMsgToBackendListSubclinicalId: function (roomid, callorchat) {
        var url = OHConfig.ohDomain + '/paraclinical/find/callOrChat?page=' + this.pageCount;
        var _body = {
            "data": {
                "id": roomid,
                "type": callorchat
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListSubclinicalId)
    },

    onDataReceivedListSubclinicalId: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg) {
                let arrData = responseData.one_health_msg;
                let arrTemp = [];
                if (this.pageCount > 1) {
                    arrTemp = this.state.dataSource.concat(arrData);
                } else {
                    arrTemp = arrData;
                }
                this.setState({
                    dataSource: arrTemp,
                    isLoading: false
                });
            } else {
                this.setState({
                    isLoading: false
                });
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Chỉ định cận lâm sàng",
            name: 'OHSubclinicalDetails',
            component: require('./OHSubclinicalDetails'),
            passProps: {
                parameters: {
                    id: (item && item._id) ? item._id : "",
                    userId: (item && item.patient && item.patient._id) ? item.patient._id : "",
                    reloadSubclinicalHis: this.sendMsgToBackendListSubclinical
                }
            },
        });
    },

    onPressPicker: function (index) {
        this.pageCount = 1;
        this.setState({
            statusSelected: this.listStatus[index],
            statusCode: this.listStatusCode[index],
            pickerVisible: false,
            isLoading: true
        }, () => {
            this.sendMsgToBackendListSubclinical();
        });
    },

    onPressDate: function (type, date) {
        this.pageCount = 1;
        if (type == 0) {
            this.setState({
                fromDate: date,
                isLoading: true
            }, () => {
                this.sendMsgToBackendListSubclinical();
            });
        } else {
            this.setState({
                toDate: date,
                isLoading: true
            }, () => {
                this.sendMsgToBackendListSubclinical();
            });
        }
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.loadSubclinical();
        }
    },

    renderItem: function (item, index) {

        var headerTime = (item.created_time) ? OHModel.getCountDateToNow((new Date(item.created_time)).getTime()) : "";
        var nameDoctor = OHModel.getFullName((item && item.doctor) ? item.doctor : "");

        var nameSubclinical = "";
        if (item.services && item.services[0]) {
            if (item.services[0].vi_name) {
                nameSubclinical = item.services[0].vi_name.trim();
            } else if (item.services[0].en_name) {
                nameSubclinical = item.services[0].en_name.trim();
            } else if (item.services[0].insurance_name) {
                nameSubclinical = item.services[0].insurance_name.trim();
            }
        }

        var status = "";
        var colorStatus = OHConfig.colorCreate;
        if (item && item.status) {
            if (item.status == 1) {
                status = "Chờ xác nhận";
                colorStatus = OHConfig.colorCreate;
            } else if (item.status == 2) {
                status = "Thanh toán trả trước";
                colorStatus = OHConfig.colorCancel;
            } else if (item.status == 3) {
                status = "Thanh toán tại bệnh viện";
                colorStatus = OHConfig.colorCancel;
            } else if (item.status == 4) {
                status = "Đã đăng ký tại bệnh viện";
                colorStatus = OHConfig.colorConfirm;
            } else if (item.status == 5) {
                status = "Đã có kết quả";
                colorStatus = OHConfig.colorFinish;
            } else if (item.status == 6) {
                status = "Hủy";
                colorStatus = OHConfig.colorCancel;
            } else if (item.status == 7) {
                status = "Đã hoàn tiền";
                colorStatus = OHConfig.colorRefund;
            }
        }

        return (
            <View key={"v3" + index} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity key={"to1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                    <View key={"v1" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <View key={"v2" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginBottom: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} numberOfLines={3} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16, fontWeight: '500' }}>{nameSubclinical}</Text>
                        </View>
                        <View key={"v4" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - (50 + 10), marginBottom: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                            <Text key={"t4" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 14 }}>
                                {"Trạng thái: "}
                            </Text>
                            <Text key={"t5" + index} style={{ color: colorStatus, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 14 }}>
                                {status}
                            </Text>
                        </View>
                        <View key={"v3" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t3" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{(nameDoctor.trim() != "") ? ('Bác sĩ: ' + nameDoctor) : 'Được đăng ký từ dịch vụ'}</Text>
                            <Text key={"t2" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', fontSize: 14 }}>{headerTime}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderListItem: function () {
        let data = this.ds.cloneWithRows(this.state.dataSource);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={data}
                renderHeader={this.renderHeader}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.setState({
            isLoading: true
        });
        this.loadSubclinical();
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

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen, flexDirection: 'column' }} refreshControl={this.renderRefreshControl()}>
                {this.renderHeader()}
                <OHNullScreen backgroundColor={'white'} text={'Không tìm thấy dữ liệu'} />
            </ScrollView>
        );
    },

    renderFilter: function () {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: 'white', paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}>
                <View style={{ flexDirection: 'row' }}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Từ ngày'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                            <DatePicker
                                ref={ref => { this.fromDatePicker = ref; }}
                                style={{ flex: 1, marginLeft: 5 }}
                                customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
                                date={this.state.fromDate}
                                mode="date"
                                format='DD/MM/YYYY'
                                confirmBtnText="Confirm"
                                cancelBtnText="Cancel"
                                onDateChange={(date) => this.onPressDate(0, date)}
                            />
                            <Text style={{ width: 1, height: 45, backgroundColor: OHConfig.borderColor }}></Text>
                            <Icon name="md-calendar" style={[styles.itemIcon, { marginHorizontal: 15 }]} onPress={() => this.fromDatePicker.onPressDate()} />
                        </View>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 20 }}>
                        <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Đến ngày'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                            <DatePicker
                                ref={ref => { this.toDatePicker = ref; }}
                                style={{ flex: 1, marginLeft: 5 }}
                                customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
                                date={this.state.toDate}
                                mode="date"
                                format='DD/MM/YYYY'
                                confirmBtnText="Confirm"
                                cancelBtnText="Cancel"
                                onDateChange={(date) => this.onPressDate(1, date)}
                            />
                            <Text style={{ width: 1, height: 45, backgroundColor: OHConfig.borderColor }}></Text>
                            <Icon name="md-calendar" style={[styles.itemIcon, { marginHorizontal: 15 }]} onPress={() => this.toDatePicker.onPressDate()} />
                        </View>
                    </View>
                </View>
                <View style={{ flexDirection: 'column', marginTop: 10 }}>
                    <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Trạng thái'}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderWidth: 1, borderColor: OHConfig.borderColor }}>
                        <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 40 }} onPress={() => { this.setState({ pickerVisible: true }) }}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }} numberOfLines={1}>{this.state.statusSelected}</Text>
                        </TouchableOpacity>
                        <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.setState({ pickerVisible: true }) }} />
                    </View>
                </View>
            </View>
        );
    },

    renderHeader: function () {
        if (this.props.parameters && this.props.parameters.type == 1) {
            return (
                <View style={{ flexDirection: 'column' }}>
                    <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>
                        {'BỘ LỌC'}
                    </Text>
                    {this.renderFilter()}
                    <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>
                        {'DANH SÁCH XÉT NGHIỆM'}
                    </Text>
                </View>
            );
        } else {
            return null;
        }
    },

    render() {
        let view = [];
        if (this.state.dataSource.length > 0) {
            view.push(this.renderListItem());
        } else if (this.state.isLoading == true) {
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
                <OHPickerView
                    visible={this.state.pickerVisible}
                    data={this.listStatus}
                    onClose={() => {
                        this.setState({ pickerVisible: false })
                    }}
                    onSelect={(index) => this.onPressPicker(index)}
                />
            </OHView>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: widthScreen,
        height: heightScreen
    },
    containerSub: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white'
    },
    itemIcon: {
        fontSize: 26,
        color: OHConfig.OHColor
    }
});

module.exports = OHSubclinicalHis;
AppRegistry.registerComponent('OHSubclinicalHis', () => OHSubclinicalHis);
