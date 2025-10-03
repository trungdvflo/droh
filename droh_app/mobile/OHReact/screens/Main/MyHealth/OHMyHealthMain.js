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

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
import OHApptHospitalHistoryList from '../../ApptHospital/OHApptHospitalHistoryList';
import OHApptHomeHistoryList from "../../ApptHome/OHApptHomeHistoryList";

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHContext = require('../../../controls/OHContext');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHMyHealthMain = createReactClass({

    listMyHealth: [
        {
            id: 0,
            text: "Thông tin hỏi đáp",
            icon: require('../../../image/homepage/ic_question_oh.png'),
        },
        {
            id: 1,
            text: "Cuộc gọi video",
            icon: require('../../../image/videocall/ic_video_call_textcolor.png'),
        },
        {
            id: 2,
            text: "Trò chuyện",
            icon: require('../../../image/chat/ic_chat_textcolor.png'),
        },
        {
            id: 3,
            text: "Toa thuốc",
            icon: require('../../../image/homepage/ic_visit_doctor_gray.png'),
        },
        {
            id: 4,
            text: "Kết quả khám bệnh",
            icon: require('../../../image/chat/ic_meste.png'),
        },
        {
            id: 5,
            text: "Đặt khám tại bệnh viện",
            icon: require('../../../image/myappointmentspage/ic_appointment.png'),
        },
        {
            id: 6,
            text: "Xét nghiệm tại nhà",
            icon: require('../../../image/myappointmentspage/ic_appointment.png'),
        },
        {
            id: 7,
            text: "Danh sách dịch vụ",
            icon: require('../../../image/myhealthpage/ic_services.png'),
        }
    ],

    getInitialState: function () {
        return {
            badgeMess: 0,
        };
    },

    componentWillMount: function () {
        // this.overwriteNavBar();
        //this.getMessagesGroupBadge();
        this.sendMsgToBackendMessagesBadge();
        var Me = this;
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "broadCastFunc": this.updateBadeMess
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "onReceivedBroadCast": this.updateBadeMess
            }
        ]);

    },

    updateBadeMess: function (result) {
        if (result == 'getdata' || !result) {
            this.sendMsgToBackendMessagesBadge();
        } else {
            this.setState({
                badgeMess: result,
            });
        }
    },

    componentWillUnmount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateBadeMess",
                "broadCastFunc": this.updateBadeMess
            }
        ]);
    },

    async sendMsgToBackendMessagesBadge() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/messenger/count-unread';
            var _body = {
                "data": {
                    "user": {
                        "id": result
                    },
                }
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedMessagesBadge)
        }
    },

    onDataReceivedMessagesBadge: function (responseData) {
        var countBadge = 0;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg[0] && responseData.one_health_msg[0].count_unread) {
                countBadge = responseData.one_health_msg[0].count_unread;
            }
        }
        this.setState({
            badgeMess: countBadge,
        });
    },

    onPressItemSub: function (item) {
        switch (item.id) {
            case 0:
                this.onPushQuestionHis()
                break;
            case 1:
                this.onVideoCallHis()
                break;
            case 2:
                this.onChatHis()
                break;
            case 3:
                this.onPushPrescriptionHis();
                break;
            case 4:
                this.onPushSubclinicalHis();
                break;
            case 5:
                this.onPushApptHospital();
                break;
            case 6:
                this.onPushAppointments();
                break;
            case 7:
                this.onPushServices();
                break;
            default:
                break;
        }
    },

    onVideoCallHis: function () {
        this.props.navigator.push({
            title: "Cuộc gọi Video",
            name: 'OHMyHealthVideoCallHis',
            component: require('./OHMyHealthVideoCallHis'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onChatHis: function () {

        var Me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                var data = { showContent: true };
                OHReactToNative.broadcastData("showChatHeads", JSON.stringify(data));
            } else {
                Me.ohView.showAlert(
                    "Thông báo",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
                    ["ĐỒNG Ý", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHContext.startActivity("OHAccountUserInfoRoot", {});
                        } else {

                        }
                    }
                );
            }
        });


        // this.props.navigator.push({
        //     title: "Trò chuyện",
        //     name: 'OHMyHealthChatHis',
        //     component: require('./OHMyHealthChatHis'),
        //     passProps:{
        //         parameters:{
        //         }
        //     },
        // });
    },

    onPushQuestionHis: function () {
        this.props.navigator.push({
            title: "Danh sách câu hỏi",
            name: 'OHMyHealthPushQuestionHis',
            component: require('./OHMyHealthPushQuestionHis'),
            passProps: {
                parameters: {
                }
            },
        });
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
            title: "Chỉ định cận lâm sàng",
            name: 'OHSubclinicalHis',
            component: require('../../Medical/Subclinical/OHSubclinicalHis'),
            passProps: {
                parameters: {
                    type: 1
                }
            },
        });
    },

    onPushApptHospital: function () {
        this.props.navigator.push({
            title: "Đặt khám tại bệnh viện",
            name: 'OHApptHospitalHistoryList',
            component: OHApptHospitalHistoryList,
            passProps: {
                parameters: {
                }
            },
        });
    },

    onPushAppointments: function () {
        this.props.navigator.push({
            title: "Lịch sử lấy máu",
            name: "OHApptHomeHistoryList",
            component: OHApptHomeHistoryList,
            passProps: {
                parameters: {}
            }
        });
    },

    onPushServices: function () {
        this.props.navigator.push({
            title: "Dịch vụ đã đặt",
            name: 'OHServicesBag',
            component: require('../Services/OHServicesBag'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    // overwriteNavBar: function(){
    //     let {navigator, parameters} = this.props;
    //     if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
    //         var route = navigator.navigationContext.currentRoute;
    //         // route.overrideRightElement = this.renderRightElement();
    //         // iOS need replace current route
    //         // route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
    //         // route.leftButtonIcon = null;
    //         if(Platform.OS == "ios")
    //             navigator.replace(route);
    //     }
    // },

    renderListItem: function () {
        var arrItem = [];
        var index = 0;
        for (var i in this.listMyHealth) {
            if (i == 2 && this.state.badgeMess != 0) {
                arrItem.push(this.renderItem(this.listMyHealth[i], this.state.badgeMess, index));
            } else {
                arrItem.push(this.renderItem(this.listMyHealth[i], false, index));
            }
            index++;
        }
        return (
            <ScrollView style={styles.container}>
                <View style={{ marginTop: 10, marginBottom: 50 }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    },

    renderItem: function (item, badge, index) {

        var badgeShow = "";

        if (badge > 9) {
            badgeShow = "9+";
        } else {
            badgeShow = badge;
        }

        return (
            <TouchableOpacity key={"to1" + index} onPress={() => this.onPressItemSub(item)}>
                <View key={"v3" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 15, marginTop: 8, borderWidth: 1, borderRadius: 10, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View key={"v1" + index} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View key={"v2" + index} style={{ marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                            <Image key={"i1" + index} style={{ width: 28, height: 28, marginHorizontal: 10, marginLeft: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={item.icon} />
                            <Text key={"t1" + index} style={{ color: 'gray', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{item.text}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                            {
                                (badge) ? (
                                    <View key={"v3" + index} style={styles.badgeWithNumber}>
                                        <Text key={"t2" + index} style={{ fontSize: 11, color: 'white', backgroundColor: 'transparent' }}>{badgeShow}</Text>
                                    </View>
                                ) : null
                            }
                            <Image key={"i1" + index} style={{ width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/myhealthpage/ic_next_oh.png')} />
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    },

    rederBanner: function () {
        return (
            <View style={{ width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Image style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover' }} source={require('../../../image/myhealthpage/img_myhealth.png')} />
                <View style={{ position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                    <Text style={{ color: OHConfig.OHColor, backgroundColor: "transparent", flexDirection: 'column', marginLeft: 15, marginBottom: 10, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 22 }}>{'Sức Khoẻ Của Tôi'}</Text>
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
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: "white",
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

module.exports = OHMyHealthMain;
AppRegistry.registerComponent('OHMyHealthMain', () => OHMyHealthMain);
