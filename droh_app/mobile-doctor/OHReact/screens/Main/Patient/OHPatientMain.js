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
    ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { HealthTrackingAction } from '../../../redux/action/index';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var OHView = require('../../../component/OHView');
var TimerMixin = require('react-timer-mixin');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHPatientMain = createReactClass({

    mixins: [TimerMixin],
    listMyHealth: [
        {
            id: 0,
            text: "Toa thuốc",
            icon: require('../../../image/patientpage/ic_appt.png'),
        },
        {
            id: 1,
            text: "Chỉ định cận lâm sàng",
            icon: require('../../../image/patientpage/ic_meste.png'),
        },
        {
            id: 2,
            text: "Danh sách khám tại nhà",
            icon: require('../../../image/patientpage/ic_appointment_doctor.png'),
        },
        {
            id: 3,
            text: "Danh sách cuộc gọi video",
            icon: require('../../../image/patientpage/ic_video_call.png'),
        },
        {
            id: 4,
            text: "Sinh hiệu người dùng",
            icon: require('../../../image/patientpage/ic_bmi.png'),
        }
    ],

    getInitialState: function () {
        this.badgeNoti = 0;
        this.statusOnline = false;
        this.statusText = 'Tắt trực tuyến';
        this.statusColor = 'white';
        return {
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Bệnh nhân');
        //--------------------------------------------------------------------------

        this.overwriteNavBar();

        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateNotiPatient",
                "broadCastFunc": this.updateNotiPatient
            },
            {
                "broadCastName": "updateConfigs",
                "broadCastFunc": this.updateConfigs
            },
            {
                "broadCastName": "updateStatusOnline",
                "broadCastFunc": this.updateStatusOnline
            },
            {
                "broadCastName": "onClickNotificationInfo",
                "broadCastFunc": this.onClickNotificationInfo
            },
            {
                "broadCastName": "updateHealthTrackingBadge",
                "broadCastFunc": this.updateHealthTrackingBadge
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateNotiPatient",
                "onReceivedBroadCast": this.updateNotiPatient
            },
            {
                "broadCastName": "updateConfigs",
                "onReceivedBroadCast": this.updateConfigs
            },
            {
                "broadCastName": "updateStatusOnline",
                "onReceivedBroadCast": this.updateStatusOnline
            },
            {
                "broadCastName": "onClickNotificationInfo",
                "onReceivedBroadCast": this.onClickNotificationInfo
            },
            {
                "broadCastName": "updateHealthTrackingBadge",
                "onReceivedBroadCast": this.updateHealthTrackingBadge
            }
        ]);

        
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.updateNotiPatient('getdata');
            this.getHealthTrackingBadge();
        }, 1000);
    },

    updateHealthTrackingBadge: function (){
        console.log('========== updateHealthTrackingBadge ==========');
        this.getHealthTrackingBadge();
    },

    updateStatusOnline: async function () {
        var Me = this;
        // AsyncStorage.getItem("STATUSONLINE").then((result) => {
        //     if (result == "TRUE") {
        //         this.statusText = "Trực tuyến";
        //         this.statusOnline = true;
        //         Me.overwriteNavBar();
        //     } else {
        //         this.statusText = "Tắt trực tuyến";
        //         this.statusOnline = false;
        //         Me.overwriteNavBar();
        //     }
        // }).done();
        try {
            const result = await AsyncStorage.getItem('STATUSONLINE')
                if (result == "TRUE") {
                    this.statusText = "Trực tuyến";
                    this.statusOnline = true;
                    Me.overwriteNavBar();
                } else {
                    this.statusText = "Tắt trực tuyến";
                    this.statusOnline = false;
                    Me.overwriteNavBar();
                }
          } catch(e) {
            // error reading value
          }
    },

    updateConfigs: async function () {
        var Me = this;
        // AsyncStorage.getItem("CONFIGS").then((result) => {
        //     try {
        //         var configs = JSON.parse(result);
        //         if (configs.idel) {
        //             var idel = configs.idel;
        //             var value = (idel == 2);
        //             this.statusOnline = value;
        //             this.statusColor = "white";
        //             if (value) {
        //                 this.statusText = "Trực tuyến";
        //                 Me.overwriteNavBar();
        //                 AsyncStorage.setItem("STATUSONLINE", "TRUE");
        //                 OHReactToNative.broadcastData("statusOnline", "{}");
        //             } else {
        //                 this.statusText = "Tắt trực tuyến";
        //                 Me.overwriteNavBar();
        //                 AsyncStorage.setItem("STATUSONLINE", "FALSE");
        //             }
        //         }
        //     } catch (ex) {

        //     }
        // }).done();
        try {
            const result = await AsyncStorage.getItem('CONFIGS')
                try {
                    var configs = JSON.parse(result);
                    if (configs.idel) {
                        var idel = configs.idel;
                        var value = (idel == 2);
                        this.statusOnline = value;
                        this.statusColor = "white";
                        if (value) {
                            this.statusText = "Trực tuyến";
                            Me.overwriteNavBar();
                            AsyncStorage.setItem("STATUSONLINE", "TRUE");
                            OHReactToNative.broadcastData("statusOnline", "{}");
                        } else {
                            this.statusText = "Tắt trực tuyến";
                            Me.overwriteNavBar();
                            AsyncStorage.setItem("STATUSONLINE", "FALSE");
                        }
                    }
                } catch (ex) {
    
                }
          } catch(e) {
            // error reading value
          }
    },

    updateNotiPatient: function (result) {
        this.getBadgeNotiBE();
    },

    getHealthTrackingBadge: function () {
        let url = OHConfig.ohDomainHealthTracking + '/health_tracking/missed-comment';
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            console.log('getHealthTrackingBadge : ' + JSON.stringify(response));
            if (response && response.one_health_msg) {
                let temp = response.one_health_msg;
                this.props.HealthTrackingAction.setStateSaga({
                    messClient: temp.messFromClient ? temp.messFromClient : []
                });
            }
        });
    },

    onClickNotificationInfo: function (result) {
        console.log("onClickNotificationInfoSub:" + result);
        this.pushNotiPage();
        this.setTimeout(
            () => {
                OHReactToNative.broadcastData("onClickNotificationInfoSub", result);
            },
            1000
        );
    },

    onPressItemSub: function (item) {
        switch (item.id) {
            case 0:
                this.onPushPrescriptionHis();
                break;
            case 1:
                this.onPushSubclinicalHis();
                break;
            case 2:
                this.onPushAppointmentList();
                break;
            case 3:
                this.onPushVideoCall();
                break;
            case 4:
                this.onPushHealthTracking();
                break;
            default:
                break;
        }
    },

    onPushPrescriptionHis: function () {
        this.props.navigator.push({
            title: "Toa thuốc",
            name: 'OHPrescriptionHis',
            component: require('../../Medical/Prescription/OHPrescriptionHis'),
            passProps: {
                parameters: {
                    type: 1
                }
            },
        });
    },

    onPushSubclinicalHis: function () {
        this.props.navigator.push({
            title: "Chỉ định cần lâm sàng",
            name: 'OHSubclinicalHis',
            component: require('../../Medical/Subclinical/OHSubclinicalHis'),
            passProps: {
                parameters: {
                    type: 1
                }
            },
        });
    },

    onPushAppointmentList: function () {
        this.props.navigator.push({
            title: "Danh sách khám tại nhà",
            name: 'OHAppointmentList',
            component: require('../../Medical/Appointment/OHAppointmentList'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPushVideoCall: function () {
        this.props.navigator.push({
            title: "Cuộc gọi video",
            name: 'OHVideoCallTabMain',
            component: require('../OHVideoCallTab/OHVideoCallTabMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPushHealthTracking: function () {
        OHContext.startActivity("OHHealthTrackingUsersRoot", {});
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            route.rightButtonIcon = require("../../../image/notipage/ic_bell.png");
            route.onRightButtonPress = this.onRightButtonPress;
            route.rightBadge = this.badgeNoti;
            route.centerSwitchTitle = this.statusText;
            route.centerSwitchTitleColor = this.statusColor;
            route.centerSwitchValue = this.statusOnline;
            route.onCenterSwitchPress = this.onCenterSwitchPress;
            //if(Platform.OS == "ios")
            navigator.replace(route);
        }
    },

    onCenterSwitchPress: function (value) {
        this.statusOnline = value;
        this.statusColor = 'white';
        if (value) {
            this.statusText = 'Trực tuyến';
            this.overwriteNavBar();
            OHReactToNative.broadcastData("statusOnline", "{}");
            AsyncStorage.setItem("STATUSONLINE", "TRUE");
        } else {
            this.statusText = 'Tắt trực tuyến';
            this.overwriteNavBar();
            AsyncStorage.setItem("STATUSONLINE", "FALSE");
        }
        this.sendMsgToBackendChangeStatusOnline(value);
    },

    sendMsgToBackendChangeStatusOnline: async function (value) {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/users/' + result + '/ChangeIdel';
        //     var idel = ((value) ? 2 : 1);
        //     var _body = {
        //         "idel": idel
        //     }
        //     OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedChangeStatusOnline)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/users/' + result + '/ChangeIdel';
                var idel = ((value) ? 2 : 1);
                var _body = {
                    "idel": idel
                }
                OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedChangeStatusOnline)
          } catch(e) {
            // error reading value
          }
    },

    onDataReceivedChangeStatusOnline: function (responseData) {
        if (responseData.result == "true") {

        }
    },

    onRightButtonPress: function () {
        this.pushNotiPage();
    },

    syncBadgeNotiBE: function () {
        if (Platform.OS == "ios") {
            OHReactToNative.updateBadge(this.badgeNoti.toString());
        } else {
            OHReactToNative.updateBadge(this.badgeNoti);
        }
    },

    pushNotiPage: function () {
        this.badgeNoti = 0;
        this.overwriteNavBar();
        this.syncBadgeNotiBE();
        this.props.navigator.push({
            title: "Thông báo",
            name: 'OHNotiMain',
            component: require('../Noti/OHNotiMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    getBadgeNotiBE: function () {
        var url = OHConfig.ohDomainSocialNetwork + '/api/notification/count_click';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedNotiBadge)
    },

    onDataReceivedNotiBadge: function (responseData) {
        var badgeNotiTemp = 0;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg) {
                badgeNotiTemp = responseData.one_health_msg;
            }
        }
        this.badgeNoti = badgeNotiTemp;
        this.overwriteNavBar();
        this.syncBadgeNotiBE();
    },

    renderListItem: function () {
        var arrItem = [];
        var index = 0;
        for (var i in this.listMyHealth) {
            arrItem.push(this.renderItem(this.listMyHealth[i], index));
            index++;
        }
        return (
            <ScrollView style={styles.container}>
                <View style={{ marginVertical: 10, paddingBottom: 20 }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    },

    renderItem: function (item, index) {
        let badge = 0;
        if (item.id == 4) { // BMI
            badge = this.props.HealthTrackingReducer.messClient.length;
        }
        return (
            <TouchableOpacity key={"to1" + index} onPress={() => this.onPressItemSub(item)}>
                <View key={"v3" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 15, marginTop: 8, borderWidth: 1, borderRadius: 7, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View key={"v1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View key={"v2" + index} style={{ marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                            <Image key={"i1" + index} style={{ width: 28, height: 28, marginHorizontal: 10, marginLeft: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={item.icon} />
                            <Text key={"t1" + index} style={{ color: 'gray', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{item.text}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                            {
                                (badge > 0) ? (
                                    <View key={"v3" + index} style={styles.badgeWithNumber}>
                                        <Text key={"t2" + index} style={{ fontSize: 11, color: 'white' }}>{badge}</Text>
                                    </View>
                                ) : null
                            }
                            <Image key={"i1" + index} style={{ width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/homepage/ic_next_red.png')} />
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    },

    rederBanner: function () {
        return (
            <View style={{ width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Image style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover' }} source={require('../../../image/patientpage/img_patien.png')} />
                <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                    <Text style={{ color: OHConfig.OHColor, backgroundColor: "transparent", flexDirection: 'column', marginLeft: 15, marginBottom: 10, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 24 }}>{'Thông tin bệnh nhân'}</Text>
                </View>
            </View>
        );
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {this.rederBanner()}
                {this.renderListItem()}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white"
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: "white"
    },
    badgeWithNumber: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ffffff',
        backgroundColor: '#ff0000',
    }
});

// reducer
const mapStateToProps = state => ({
    HealthTrackingReducer: state.HealthTrackingReducer
});
// action
const mapDispatchToProps = dispatch => ({
    HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch)
});

const OHPatientMainSaga = connect(mapStateToProps, mapDispatchToProps)(OHPatientMain);

module.exports = OHPatientMainSaga;
AppRegistry.registerComponent('OHPatientMain', () => OHPatientMainSaga);
