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
    FlatList,
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

import PropTypes from 'prop-types';
import StarRating from 'react-native-star-rating';
import OHLoading from '../../component/OHLoading';

var OHApptsMain = createReactClass({

    propTypes: {
        onSelectedDoctorSchedule: PropTypes.func,
        code: PropTypes.number
    },

    getInitialState: function () {
        return {
            textSearch: "",
            listDoctor: [],
            isNull: false,
            date: this.props.date
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Đặt lịch khám - Danh sách bác sĩ');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_DANH_SACH_BAC_SI,{note: FacebookAppEventKeys.DLK});
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.sendMsgToBackendListDoctor(this.state.date);
            this.pingStatusOnline();
        }, 500);
    },
    componentWillReceiveProps: function (props) {
        if (props.date != this.state.date) {
            setTimeout(() => {
                this.setState({
                    textSearch: "",
                    listDoctor: [],
                    isNull: false,
                    date: props.date
                }, () => {
                    if (this.ohView) {
                        this.ohView.showProgressBar();
                    }
                    this.sendMsgToBackendListDoctor(props.date);
                });
            }, 200);
        }
    },

    componentWillUnmount: function () {
        clearInterval(this.tid);
    },

    pingStatusOnline: function () {
        clearInterval(this.tid);
        this.tid = setInterval(this.sendMsgToBackendListStatusDoctor, OHConfig.timeOutStatusOnline);
    },

    sendMsgToBackendListDoctor: function (date) {
        var url = OHConfig.ohDomain + '/schedules';
        var specialityId = this.props.specialityId;
        if (specialityId && specialityId != "") {
            url = url + '?speciality=' + specialityId;
        } else {
            if (url.indexOf("?") > 0) {
                url = url + '&family_doctor=1';
            } else {
                url = url + '?family_doctor=1';
            }
        }
        var district = this.props.district;
        if (district && district != "") {
            if (url.indexOf("?") > 0) {
                url = url + '&district=' + district;
            } else {
                url = url + '?district=' + district;
            }
        }

        //-------------------------------
        if (url.indexOf("?") > 0) {
            url = url + '&';
        } else {
            url = url + '?';
        }
        if (date && date != "") {
            url = url + 'date=' + date.date + '&time_set=' + date.from + "," + date.to;
        } else {
            let now = new Date();
            url = url + 'begin_date=' + now.toISOString();
        }
        //-------------------------------

        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListDoctor)
    },

    onDataReceivedListDoctor: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                listDoctor: responseData.one_health_msg,
            });
            this.sendMsgToBackendListStatusDoctor();
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    sendMsgToBackendListStatusDoctor: function () {
        var url = OHConfig.ohDomain + '/online/get-doctor-online';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListStatusDoctor)
    },

    onDataReceivedListStatusDoctor: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            var listStatusDoctor = responseData.one_health_msg;
            var listDoctorTmp = this.state.listDoctor;
            for (var i in listDoctorTmp) {
                var flag = false;
                for (var j in listStatusDoctor) {
                    if (listStatusDoctor[j]._id == listDoctorTmp[i]._id) {
                        flag = true;
                    }
                }
                listDoctorTmp[i].status_online = flag;
            }
            if (listDoctorTmp && listDoctorTmp.length == 0) {
                this.setState({
                    isNull: true,
                })
            } else {
                this.setState({
                    listDoctor: listDoctorTmp,
                    isNull: false,
                })
            }

        }
    },
    getSpecialist: function (item) {
        var specialisties = "Chưa cập nhật";
        if (item.doctor_profile && item.doctor_profile.specialities) {
            var specialist = "";
            for (var i in item.doctor_profile.specialities) {
                if (specialist == "") {
                    specialist = specialist + item.doctor_profile.specialities[i].name;
                } else {
                    specialist = specialist + ", " + item.doctor_profile.specialities[i].name;
                }
            }
            specialisties = specialist
        }
        return specialisties;
    },

    onChangeTextSearch: function (text) {
        this.setState({
            textSearch: text,
        })
    },

    onPressDoctor: function (item) {
        this.props.onSelectedDoctorSchedule(item);
    },

    onPressDoctorAvatar: function (item) {
        var doctorName = OHModel.getDisplayName(item);
        this.props.navigator.push({
            title: doctorName,
            name: 'OHDoctorDetail',
            component: require('../Main/Home/OHDoctorDetail'),
            passProps: {
                parameters: {
                    doctor: item
                }
            },
        });
    },
    renderStatusOnline: function (online, index) {
        var colorStatus = "";
        if (online == "online") {
            colorStatus = OHConfig.OHColor;
        } else if (online == "idel") {
            colorStatus = "#FFD03B";
        } else {
            colorStatus = "#B2B3B2";
        }

        return (<View key={"v7" + index} style={{ position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: "white", backgroundColor: colorStatus }}>
        </View>)
    },
    getSchedule: function (item) {
        const scheduleDays = {};
        var schedules = item.schedule;
        for (var i = 0; i < schedules.length; i++) {
            scheduleDays[schedules[i].day_of_week] = styles.dayVisiable;
        }
        return (
            <Text style={[styles.dayInvisible, scheduleDays[0]]}>CN
        <Text style={[styles.dayInvisible, scheduleDays[1]]}> 2</Text>
                <Text style={[styles.dayInvisible, scheduleDays[2]]}> 3</Text>
                <Text style={[styles.dayInvisible, scheduleDays[3]]}> 4</Text>
                <Text style={[styles.dayInvisible, scheduleDays[4]]}> 5</Text>
                <Text style={[styles.dayInvisible, scheduleDays[5]]}> 6</Text>
                <Text style={[styles.dayInvisible, scheduleDays[6]]}> 7</Text>
            </Text>
        );
    },
    renderDoctor: function (item, index) {
        var doctor = item.doctor;
        var name = "";
        if (!doctor.first_name && !doctor.last_name) {
            name = "Chưa cập nhật";
        } else {
            name = OHModel.getDisplayName(doctor);
        }
        var urlAvatar = OHModel.getAvatar(doctor);
        var statusOnline = (doctor && doctor.status_online);
        var amount = OHModel.formatNumberToMoney(item.amount) + 'đ';
        var starAvg = 4;
        var starCount = 0;
        if (doctor.rate) {
            starAvg = doctor.rate.rate;
            starCount = doctor.rate.count;
        }
        return (
            <TouchableOpacity key={"to" + index} onPress={() => this.onPressDoctor(item)}>
                <View key={"v1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, paddingVertical: 10, borderWidth: 1, borderRadius: 5, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => this.onPressDoctorAvatar(doctor)}>
                        <View key={"v6" + index} style={{ width: 50, height: 50, borderRadius: 25, marginHorizontal: 10, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Image key={"i1" + index} style={{ width: 50 - 2, height: 50 - 2, borderRadius: 25, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={urlAvatar} />
                            {this.renderStatusOnline(statusOnline, index)}
                        </View>
                    </TouchableOpacity>
                    <View key={"v2" + index} style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text key={"t1" + index} style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{name}</Text>
                        <View key={"v8" + index} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <StarRating
                                key={"s1" + index}
                                disabled={true}
                                maxStars={5}
                                rating={starAvg}
                                starColor={OHConfig.OHColor}
                                emptyStarColor={OHConfig.OHColor}
                                starSize={14}
                                starStyle={{ marginRight: 5 }}
                            />
                            <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>{'('}</Text>
                            <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>{starCount}</Text>
                            <Image style={{ width: 10, height: 10 }} source={require('../../image/avatar/ic_avatar1.png')} />
                            <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>{')'}</Text>
                        </View>
                        <Text key={"t2" + index} style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{this.getSpecialist(doctor) + (doctor.doctor_profile.work_at ? ("\n" + doctor.doctor_profile.work_at) : "")}</Text>
                        <View key={"v7" + index} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            {this.getSchedule(item)}
                            <Text key={"t3" + index} style={{ flex: 1, color: OHConfig.OHColor, fontSize: 14, fontWeight: 'bold', textAlign: 'right' }}>{amount}</Text>
                        </View>
                    </View>
                    <View key={"v3" + index} style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <View key={"v4" + index} style={{ marginHorizontal: 10 }}>
                            <Image key={"i2" + index} style={{ width: 30, height: 30, resizeMode: 'cover' }} source={require('../../image/home/ic_video.png')} />
                        </View>
                        <View key={"v5" + index} style={{ marginHorizontal: 10 }}>
                            <Image key={"i3" + index} style={{ width: 30, height: 30, resizeMode: 'cover' }} source={require('../../image/home/ic_chat.png')} />
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    },

    renderListDoctor: function () {
        var arrDoctor = [];
        for (var i in this.state.listDoctor) {

            var textSearchNonAlias = OHModel.removeAliasString(this.state.textSearch);
            var first_nameNonAlias = "";
            if (this.state.listDoctor[i].doctor.first_name) {
                first_nameNonAlias = OHModel.removeAliasString(this.state.listDoctor[i].doctor.first_name);
            }
            var last_nameNonAlias = "";
            if (this.state.listDoctor[i].doctor.last_name) {
                last_nameNonAlias = OHModel.removeAliasString(this.state.listDoctor[i].doctor.last_name);
            }

            var nameNonAlias = OHModel.getFullName_2(first_nameNonAlias, last_nameNonAlias);

            if (textSearchNonAlias == "" || (textSearchNonAlias != "" && (nameNonAlias.toLowerCase().indexOf(textSearchNonAlias.toLowerCase()) !== -1))) {
                arrDoctor.push(this.state.listDoctor[i]);
            }
        }
        return (
            <FlatList
                ref={(c) => this.list = c}
                data={arrDoctor}
                renderItem={({ item, index }) => this.renderDoctor(item, index)}
            />
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        )
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {(this.state.listDoctor.length > 5) ? (
                    <View style={{ backgroundColor: 'white' }}>
                        <Item style={{ paddingHorizontal: OHConfig.marginHorizontalApp }}>
                            <Icon active name="search" />
                            <Input placeholder="Tìm kiếm bác sĩ" onChangeText={(t) => this.onChangeTextSearch(t)} />
                        </Item>
                    </View>
                ) : null}
                <View style={styles.container}>
                    {
                        (this.state.isNull) ? (
                            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 50 }}>
                                <Image style={{ width: 150, height: 150, marginHorizontal: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/screennull/icon_empty9.png')} />
                                <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{'Chưa có bác sĩ'}</Text>
                            </View>
                        ) : (
                                this.renderListDoctor()
                            )
                    }
                </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: "white",
    },

    dayVisiable: {
        color: OHConfig.OHColor,
        fontSize: 14
    },

    dayInvisible: {
        color: OHConfig.secondTextColor,
        fontSize: 14
    },
});

module.exports = OHApptsMain;
AppRegistry.registerComponent('OHApptsMain', () => OHApptsMain);
