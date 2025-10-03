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
    TouchableHighlight,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    Keyboard,
    ListView,
    RefreshControl,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import OHLoading from '../../../component/OHLoading';
import OHQRcode from '../../../component/QRcode/QRCode';
import OHBarcode from '../../../component/OHBarcode';
import DeviceBrightness from 'react-native-device-brightness';

var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHNullScreen = require('../../../component/OHNullScreen');

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { SwipeListView } from 'react-native-swipe-list-view';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var OHAccountRelativeList = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {

        this.lightLevel = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });

        return {
            isLoading: true,
            listData: [],
            isShowModalCode: false,
            patCode: '',
            hospital: 'hong_duc'
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.HSNT_DS_HO_SO, { note: FacebookAppEventKeys.HSNT + ', ' + FacebookAppEventKeys.DS })
        tracker.trackScreenView('Hồ sơ người thân - Danh sách hồ sơ');
        //--------------------------------------------------------------------------------------------

        this.overwriteNavBar();
    },

    componentDidMount: function () {
        this.ohView.showProgressBar();
        setTimeout(() => {
            this.getListData();
        }, 800);
    },

    overwriteNavBar: function () {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../../image/healthtracking/ic_add_2.png");
            route.onRightButtonPress = this.onPressRightButton;
            navigator.replace(route);
        }
    },

    onPressRightButton: function () {
        this.props.navigator.push({
            title: "Thêm hồ sơ",
            name: 'OHAccountRelativeAdd',
            component: require('./OHAccountRelativeAdd'),
            passProps: {
                parameters: {
                    mainCallback: this.getListData,
                }
            }
        });
    },

    getListData: function () {
        var url = OHConfig.ohDomain + '/profiles';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListData);
    },

    receivedListData: function (response) {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg &&
            response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrData = response.one_health_msg.list;
            this.setState({
                isLoading: false,
                listData: arrData
            });
        } else {
            this.setState({
                isLoading: false,
                listData: []
            });
        }
    },

    confirmDeleteItem: function (item) {
        let name = OHModel.getFullName(item);
        if(item.relationship == 'owner'){
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thông báo",
                "Hồ sơ '" + name + "' là thông tin cá nhân của tài khoản. Bạn không thể xóa hồ sơ này!",
                ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thông báo",
                "Bạn có chắc muốn xoá hồ sơ '" + name + "'?",
                ["ĐỒNG Ý", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.deleteItem(item);
                    }
                }
            );}
        }
    },

    deleteItem: function (item) {
        var url = OHConfig.ohDomain + '/profiles/' + item._id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'DELETE', this.receivedDeleteData);
    },

    receivedDeleteData: function (response) {
        if (response.result == "true") {
            this.getListData();
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    },

    onPressNext: function (itemData) {
        this.props.navigator.push({
            title: "Cập nhật hồ sơ",
            name: 'OHAccountRelativeAdd',
            component: require('./OHAccountRelativeAdd'),
            passProps: {
                parameters: {
                    mainCallback: this.getListData,
                    item: itemData
                }
            }
        });
    },

    onPressQRCode: function (hos, code) {
        DeviceBrightness.getBrightnessLevel().then((luminous) => {
            // Get current brightness level : 0 ~ 1
            this.lightLevel = luminous;
            DeviceBrightness.setBrightnessLevel(1);
        });
        this.setState({
            isShowModalCode: true,
            patCode: code,
            hospital: hos
        });
    },

    onPressCloseQRCode: function () {
        DeviceBrightness.setBrightnessLevel(this.lightLevel);
        this.setState({
            isShowModalCode: false
        });
    },

    renderItemData: function (item) {
        let name = OHModel.getFullName(item);
        let relationship = OHModel.getRelationshipName(item.relationship);
        let phone = (item.phone && item.phone != 'false') ? item.phone : '';
        if (phone == '') {
            phone = (item.phones && item.phones.length > 0) ? item.phones[0] : '';
        }

        let codeHongDuc = (item.his_profile && item.his_profile.patient_code) ? (item.his_profile.patient_code) : '';
        let codeDrKhoa = (item.drkhoa && item.drkhoa.patient_code) ? (item.drkhoa.patient_code) : '';
        let codeNhiDong = (item.nhi_dong && item.nhi_dong.patient_code) ? (item.nhi_dong.patient_code) : '';
        let codeUngBuou = (item.ung_buou && item.ung_buou.patient_code) ? (item.ung_buou.patient_code) : '';

        return (
            <View style={{ backgroundColor: 'white' }}>
                <TouchableOpacity onPress={() => { this.onPressNext(item) }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <View style={{ flexDirection: 'row' }}>
                                <Icon name="md-person" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }} numberOfLines={1}>{name}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Icon name="md-people" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{relationship}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Icon name="md-call" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                            </View>
                            {
                                (codeHongDuc != '') ? (
                                    <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center' }}>
                                        <Icon name="md-barcode" style={styles.icon} />
                                        <Text style={{ width: 80, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Hồng Đức:'}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }} numberOfLines={1} >{codeHongDuc}</Text>
                                        <TouchableOpacity style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, borderColor: OHConfig.OHColor, borderWidth: 1 }}
                                            onPress={() => this.onPressQRCode('hong_duc', codeHongDuc)}>
                                            <Text style={{ minWidth: 60, textAlign: 'center', color: OHConfig.OHColor, fontSize: 12 }}>{'MÃ QR'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : null
                            }
                            {
                                (codeDrKhoa != '') ? (
                                    <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center' }}>
                                        <Icon name="md-barcode" style={styles.icon} />
                                        <Text style={{ width: 80, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Dr.Khoa:'}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }} numberOfLines={1} >{codeDrKhoa}</Text>
                                        <TouchableOpacity style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, borderColor: OHConfig.OHColor, borderWidth: 1 }}
                                            onPress={() => this.onPressQRCode('drkhoa', codeDrKhoa)}>
                                            <Text style={{ minWidth: 60, textAlign: 'center', color: OHConfig.OHColor, fontSize: 12 }}>{'MÃ QR'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : null
                            }
                            {
                                (codeNhiDong != '') ? (
                                    <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center' }}>
                                        <Icon name="md-barcode" style={styles.icon} />
                                        <Text style={{ width: 80, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Nhi Đồng 2:'}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }} numberOfLines={1}>{codeNhiDong}</Text>
                                        <TouchableOpacity style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, borderColor: OHConfig.OHColor, borderWidth: 1 }}
                                            onPress={() => this.onPressQRCode('nhi_dong', codeNhiDong)}>
                                            <Text style={{ minWidth: 60, textAlign: 'center', color: OHConfig.OHColor, fontSize: 12 }}>{'MÃ VẠCH'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : null
                            }
                            {
                                (codeUngBuou != '') ? (
                                    <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center' }}>
                                        <Icon name="md-barcode" style={styles.icon} />
                                        <Text style={{ width: 80, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Ung Bướu:'}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 14 }} numberOfLines={1}>{codeUngBuou}</Text>
                                        <TouchableOpacity style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, borderColor: OHConfig.OHColor, borderWidth: 1 }}
                                            onPress={() => this.onPressQRCode('ung_buou', codeUngBuou)}>
                                            <Text style={{ minWidth: 60, textAlign: 'center', color: OHConfig.OHColor, fontSize: 12 }}>{'MÃ VẠCH'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : null
                            }
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderHiddenItem: function (data, secId, rowId, rowMap) {
        return (
            <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'red' }}
                onPress={() => {
                    rowMap[`${secId}${rowId}`].closeRow();
                    this.confirmDeleteItem(data)
                }}>
                <Icon name="md-trash" style={{ fontSize: 24, color: 'white', marginRight: 20 }} />
            </TouchableOpacity>
        );
    },

    refresh: function () {
        this.setState({
            isLoading: true
        });
        this.getListData();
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
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có hồ sơ'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderModalCode: function () {
        let hos = this.state.hospital;
        let codeText = '';
        let codeData = '';
        if (hos == 'hong_duc') {
            codeText = 'Hồng Đức: ' + this.state.patCode;
            // QRC|Ma_BN||Ma_SV|create_date|
            codeData = 'QRC' + '|' + this.state.patCode + '||||';
        } else if (hos == 'drkhoa') {
            codeText = 'Dr.Khoa: ' + this.state.patCode;
            // QRC|Ma_BN||Ma_SV|create_date|
            codeData = 'QRC' + '|' + this.state.patCode + '||||';
        } else if (hos == 'nhi_dong') {
            codeText = 'Nhi Đồng 2: ' + this.state.patCode;
        } else if (hos == 'ung_buou') {
            codeText = 'Ung Bướu: ' + this.state.patCode;
        }
        return (
            <Modal
                animationType="fade"
                transparent={true}
                visible={this.state.isShowModalCode}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <TouchableHighlight style={{ flex: 1 }} underlayColor={'transparent'} activeOpacity={0} onPress={() => this.onPressCloseQRCode()}>
                        <View style={{ flex: 1, marginVertical: 40, marginHorizontal: 20, borderRadius: 10, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}>
                            <TouchableOpacity style={{ position: 'absolute', top: 20, right: 20 }} onPress={() => this.onPressCloseQRCode()}>
                                <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../../image/socialnetwork/ic_close_red.png")} />
                            </TouchableOpacity>
                            {
                                (hos == 'hong_duc' || hos == 'drkhoa') ? (
                                    <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                                        <OHQRcode size={200} text={codeText} value={codeData} backgroundColor='#f9f9f9' color='#333' backgroundColor='#f9f9f9' />
                                    </View>
                                ) : (
                                        <View style={{ flex: 1, flexDirection: 'row', transform: [{ rotate: '90deg' }], justifyContent: 'center', alignItems: 'center' }}>
                                            <OHBarcode height={150} text={codeText} value={this.state.patCode} format="CODE128" background='#f9f9f9' />
                                        </View>
                                    )
                            }
                        </View>
                    </TouchableHighlight>
                </View>
            </Modal>
        );
    },

    renderListData: function () {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <SwipeListView
                disableRightSwipe={true}
                disableLeftSwipe={false}
                dataSource={dataSource}
                renderRow={this.renderItemData}
                renderHiddenRow={this.renderHiddenItem}
                refreshControl={this.renderRefreshControl()}
                keyExtractor={(item, index) => `${index}`}
                rightOpenValue={-64}
                enableEmptySections={true}
                removeClippedSubviews={false}
            />
        );
    },

    render() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListData();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
                {this.renderModalCode()}
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: widthScreen,
        flexDirection: 'column',
        backgroundColor: OHConfig.backgroundColor
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
});

module.exports = OHAccountRelativeList;
AppRegistry.registerComponent('OHAccountRelativeList', () => OHAccountRelativeList);
