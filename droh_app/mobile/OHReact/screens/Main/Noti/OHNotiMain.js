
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
    RefreshControl,
    ListView,
    Keyboard,
    DeviceEventEmitter
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';
import OHApptHospitalHistoryDetail from '../../ApptHospital/OHApptHospitalHistoryDetail';
import OHApptHomeHistoryDetail from '../../ApptHome/OHApptHomeHistoryDetail';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHContext = require('../../../controls/OHContext');
var OHView = require('../../../component/OHView');

var OHNullScreen = require('../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var timeFlag = -1;
var page = 1;

var OHNotiMain = createReactClass({

    mixins: [TimerMixin],
    isLoadingFooter: false,
    idAvatar: Math.random(),

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            arrayListNoti: [],
            isLoading: true,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DS_NOTIFICATION, { note: FacebookAppEventKeys.DS })
        tracker.trackScreenView('Danh sách Notification');
        //-------------------------------------------------------------------------------------
        Keyboard.dismiss();

        page = 1;
        this.overwriteNavBar();
        timeFlag = -1;

        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "updateNoti",
                "broadCastFunc": this.updateNoti
            },
            {
                "broadCastName": "toNotiScreen",
                "broadCastFunc": this.toNotiScreen
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateNoti",
                "onReceivedBroadCast": this.updateNoti
            },
            {
                "broadCastName": "toNotiScreen",
                "onReceivedBroadCast": this.toNotiScreen
            },
        ]);
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.sendMsgToBackendListNoti();
        }, 800);
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    updateNoti: function (result) {
        if (result == 'getdata' || !result) {
            this.sendMsgToBackendListNoti();
        } else {
            console.log("All notification is seen")
        }
    },

    toNotiScreen: function (result) {
        var dateNow = new Date();
        var dateTime = dateNow.getTime();
        if ((timeFlag == -1) || (timeFlag < (dateTime - 2000))) {
            var dataNoti = JSON.parse(result);
            this.onPressItem(dataNoti);
        }
        timeFlag = dateTime;
    },

    sendMsgToBackendListNoti: function (page = 1) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/notification/list?limit=10&page=' + page;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListNoti)
    },

    onDataReceivedListNoti: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        this.isLoadingFooter = false;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = [];
                if (page > 1) {
                    // ------ check dup load more
                    let filterData = responseData.one_health_msg; // important : change filterData => to change responseData.one_health_msg
                    let oldData = this.state.arrayListNoti;
                    if (oldData.length > 0) {
                        for (let i = filterData.length - 1; i >= 0; i--) {
                            for (let j = 0; j < oldData.length; j++) {
                                if (filterData[i]._id === oldData[j]._id) {
                                    filterData.splice(i, 1);
                                    break;
                                }
                            }
                        }
                    }
                    // ------ end check dup load more
                    newData = this.state.arrayListNoti.concat(filterData);
                } else {
                    newData = responseData.one_health_msg;
                }
                // newData.sort(function(a, b) {
                //     if (a.created_time > b.created_time)
                //         return -1;
                //     if (a.created_time < b.created_time)
                //         return 1;
                //     return 0;
                // });

                if (responseData.one_health_msg.length == 10) {
                    this.isLoadingFooter = true;
                }

                this.setState({
                    arrayListNoti: newData,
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

    loadMoreData: function () {
        if (this.state.arrayListNoti.length >= 10) {
            this.isLoadingFooter = true;
            page = page + 1;
            this.sendMsgToBackendListNoti(page);
            this.setState({
                isLoading: false
            });
        }
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "updateNoti",
                "broadCastFunc": this.updateNoti
            },
            {
                "broadCastName": "toNotiScreen",
                "broadCastFunc": this.toNotiScreen
            }
        ]);
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require('../../../image/notipage/ic_markasread.png');
            route.onRightButtonPress = this.onRightButtonPress;
        }
    },

    onRightButtonPress: function () {
        this.checkAllNotiReaded();
    },

    checkAllNotiReaded: function () {
        if (this.state.arrayListNoti.length > 0) {
            if (this.ohView) {
                this.ohView.showProgressBar();
                this.setTimeout(() => {
                    this.ohView.hideProgressBar();
                }, 10000);
            }
            let url = OHConfig.ohDomainSocialNetwork + '/api/notification/readAll/';
            let _body = {};
            OHModel.sendMsgToBackend(url, _body, 'PUT', (response) => {
                if (response.result == "true") {
                    console.log("Da thay doi trang thai Da Doc thanh cong")
                    // update lai arrayListNoti state
                    this.sendMsgToBackendListNoti()
                } else {
                    console.log("co van de ve mang hoac khong co du lieu thong bao")
                }
            });
        }
    },

    sendMsgToBackendGetDetailLuckyMoneyHis: function (_id = '') {
        let url = OHConfig.ohDomain + '/lucky-money/history/' + _id;
        if (_id !== null) {
            OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedDetailLuckyMoneyHis)
        }
    },

    onDataReceivedDetailLuckyMoneyHis: function (responseData) {
        if (responseData && responseData.one_health_msg) {
            let item = responseData.one_health_msg;
            let isService = item.serviceType === 'money' ? false : true;
            // this.props.navigator.push({
            //     title: "Chi tiết lì xì",
            //     name: 'OHLixiReceive',
            //     component: require('../../Lixi/OHLixiReceive'),
            //     passProps: {
            //         parameters: {
            //             isService,
            //             detailLuckyMoney: item,
            //             lixiScreen: true,
            //             typeLixiScreen: 'OHLixiHistoryRecv',
            //         }
            //     }
            // });
            var data = {
                isService,
                detailLuckyMoney: item,
                lixiScreen: true,
                typeLixiScreen: 'OHLixiHistoryRecv'
            }
            OHContext.startActivity("OHLixiRootReceive", data);
        }
    },

    onPressItem: function (item) {
        if (item.clicked == 0 || item.clicked == undefined) {
            let url = OHConfig.ohDomainSocialNetwork + '/api/notification/isClick/' + item._id;
            let _body = {};
            OHModel.sendMsgToBackend(url, _body, 'PUT', (response) => {
                if (response.result == "true") {
                    console.log("update successful")
                    var notiArrClone = this.state.arrayListNoti.slice()
                    for (const i of notiArrClone) {
                        if (i.created_time == item.created_time) {
                            item.clicked = 1
                        }
                    }
                    this.setState({
                        arrayListNoti: notiArrClone
                    })
                } else {
                    console.log("update isReaded failed")
                }
            });

        }

        switch (item.type + '') {
            case "1":
                if (item.extra && item.extra != null && item.extra != "") {
                    var extra = item.extra;
                    if (extra && extra.url) {
                        this.props.navigator.push({
                            title: "Bài viết",
                            name: 'OHNotiWebview',
                            component: require('./OHNotiWebview'),
                            passProps: {
                                parameters: {
                                    url: extra.url
                                }
                            },
                        });
                    } else if (extra && extra.data) {
                        this.props.navigator.push({
                            title: "Nội dung thông báo",
                            name: 'OHNotiDetails',
                            component: require('./OHNotiDetails'),
                            passProps: {
                                parameters: {
                                    item: item
                                }
                            },
                        });
                    }
                }
                break;
            case "2":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.url) {
                        this.props.navigator.push({
                            title: "Chi tiết cuộc gọi",
                            name: 'OHAccountPayHisDetails',
                            component: require('../Account/OHAccountPayHisDetails'),
                            passProps: {
                                parameters: {
                                    url: extra.url
                                }
                            },
                        });
                    }
                }
                break;
            case "5":   // case này duplicate vs case 13
            case "13":  // case này duplicate vs case 5
            case "37":  // Nhà thuốc Hủy giao thuốc
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.prescription && extra.prescription.id) {
                        this.props.navigator.push({
                            title: "Chi tiết toa thuốc",
                            name: 'OHPrescriptionDetails',
                            component: require('../../Medical/Prescription/OHPrescriptionDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.prescription.id
                                }
                            },
                        });
                    }
                }
                break;
            case "6":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.payment_his && extra.payment_his.id) {
                        this.props.navigator.push({
                            title: "Chi tiết giao dịch",
                            name: 'OHAccountPayHisDetails',
                            component: require('../Account/OHAccountPayHisDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.payment_his.id
                                }
                            },
                        });
                    }
                }
                break;
            case "8":
            case "14":
            case "16": // KQ CLS
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.paraclinical && extra.paraclinical.id) {
                        this.props.navigator.push({
                            title: "Chỉ định cận lâm sàng",
                            name: 'OHSubclinicalDetails',
                            component: require('../../Medical/Subclinical/OHSubclinicalDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.paraclinical.id
                                }
                            },
                        });
                    }
                }
                break;
            case "11":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.question) {
                        this.props.navigator.push({
                            title: "Câu hỏi",
                            name: 'OHNewFeedDetails',
                            component: require('../NewFeed/OHNewFeedDetails'),
                            passProps: {
                                parameters: {
                                    fromScreen: 'NotiMain',
                                    item: {
                                        _id: extra.question
                                    }
                                }
                            },
                        });
                    }
                }
                break;
            case "17":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.payment_his && extra.payment_his.id) {
                        this.props.navigator.push({
                            title: "Chi tiết giao dịch",
                            name: 'OHAccountPayHisDetails',
                            component: require('../Account/OHAccountPayHisDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.payment_his.id
                                }
                            },
                        });
                    }
                }
                break;
            case "20": //Notification of SubClinicalResult
                var doctorName = OHModel.getDisplayName(item);
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.doctor && extra.doctor.id) {
                        this.props.navigator.push({
                            title: doctorName,
                            name: 'OHDoctorDetail',
                            component: require('../Home/OHDoctorDetail'),
                            passProps: {
                                parameters: {
                                    id: extra.doctor.id
                                }
                            },
                        });
                    }
                }
                break;
            case "21":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.payment_his && extra.payment_his.id) {
                        this.props.navigator.push({
                            title: "Chi tiết giao dịch",
                            name: 'OHAccountPayHisDetails',
                            component: require('../Account/OHAccountPayHisDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.payment_his.id
                                }
                            },
                        });
                    }
                }
                break;
            case "22":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.payment_his && extra.payment_his.id) {
                        this.props.navigator.push({
                            title: "Chi tiết giao dịch",
                            name: 'OHAccountPayHisDetails',
                            component: require('../Account/OHAccountPayHisDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.payment_his.id
                                }
                            },
                        });
                    }
                }
                break;
            case "23":
            case "24":
            case "25":
            case "26":
            case "27":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.appointment && extra.appointment.id) {
                        this.props.navigator.push({
                            title: "Chi tiết đặt khám",
                            name: 'OHAppointmentDetail',
                            component: require('../../Appointments/OHAppointmentDetail'),
                            passProps: {
                                parameters: {
                                    id: extra.appointment.id
                                }
                            },
                        });
                    }
                }
                break;
            case "36":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.speciality) {
                        this.setTimeout(() => {
                            var url = OHConfig.ohDomain + "/appointments/" + extra.appointment.id;
                            var _body = {};
                            OHModel.sendMsgToBackend(url, _body, 'GET', (responseData) => {
                                if (responseData.result == 'true' && responseData.one_health_msg) {
                                    var param = {
                                        reason: responseData.one_health_msg[0].reason,
                                        specialityId: extra.speciality,
                                        refer: true
                                    };
                                    OHContext.startActivity("OHAppointmentsRoot", param);
                                }
                            });
                        }, 500);
                    }
                }
                break;
            case "30":
            case "31":
            case "32":
            case "33":
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.order) {
                        this.props.navigator.push({
                            title: "Chi tiết đặt dịch vụ",
                            name: 'OHServicesBagDetails',
                            component: require('../Services/OHServicesBagDetails'),
                            passProps: {
                                parameters: {
                                    item: {
                                        _id: extra.order
                                    }
                                }
                            },
                        });
                    }
                }
                break;
            case "38":  // Đăng ký khám tại bệnh viện - Đã đăng ký
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.schedule) {
                        this.props.navigator.push({
                            title: "Chi tiết đặt khám",
                            name: 'OHApptHospitalHistoryDetail',
                            component: OHApptHospitalHistoryDetail,
                            passProps: {
                                parameters: {
                                    item: {
                                        _id: extra.schedule
                                    }
                                }
                            }
                        });
                    }
                }
                break;

            //SOCIAL NETWORK

            case "100": //Post
            case "101": //Like
            case "102": //Comment
            case "104": //mention(tag) user
                if (item.extra) {
                    if (item.extra && item.extra.postId) {
                        var data = {
                            _id: item.extra.postId,
                        }
                        OHContext.startActivity("OHNewsFeedDetailsRoot", data);
                    }
                }
                break;
            case "103": //Follow
                {
                    if (item.extra) {
                        if (item.extra && item.extra.profileId) {
                            var profileTmp = {
                                avatar: '',
                                name: '',
                                creatorId: item.extra.profileId
                            };
                            this.props.navigator.push({
                                title: "Trang cá nhân",
                                name: 'OHSocialNetworkProfileMain',
                                component: require('../SocialNetwork/Profile/OHSocialNetworkProfileMain'),
                                passProps: {
                                    parameters: {
                                        profile: profileTmp,
                                        avatarUrl: ''
                                    }
                                },
                            });
                        }
                    }
                    break;
                }
            case "110": //Birthday
                {
                    if (item.extra) {
                        var extra = item.extra;

                        let fullname = OHModel.getFullName(extra);
                        let usernameTo = extra.username;
                        let avatarUrl = (extra.urlAvatar) ? extra.urlAvatar : "";
                        let userType = extra.type + '';
                        if (userType && userType.trim() != '') {
                            if (userType == "2") { // doctor
                                var profileTmp = {
                                    avatar: '',
                                    name: '',
                                    creatorId: extra.profileId
                                };
                                this.props.navigator.push({
                                    title: "Trang cá nhân",
                                    name: 'OHSocialNetworkProfileMain',
                                    component: require('../SocialNetwork/Profile/OHSocialNetworkProfileMain'),
                                    passProps: {
                                        parameters: {
                                            profile: profileTmp,
                                            avatarUrl: ''
                                        }
                                    }
                                });
                            } else { // patient, nurse, pt, admin, moderator
                                OHModel.getDatabaseUserInfo(async (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                                    if (firstname && firstname != "" && lastname && lastname != "") {
                                        let result = await AsyncStorage.getItem('USERNAME');
                                        if (result != usernameTo) {
                                            var _extra = {
                                                name: fullname,
                                                to: usernameTo,
                                                from: result,
                                                avatar: avatarUrl
                                            };
                                            var data = {
                                                type: userType,
                                                extra: JSON.stringify(_extra)
                                            };
                                            var dataChatHeads = {
                                                showContent: true,
                                                data: JSON.stringify(data)
                                            };
                                            OHReactToNative.broadcastData("showChatHeads", JSON.stringify(dataChatHeads));
                                        }
                                    } else {

                                    }
                                });
                            }
                        }
                    }
                    break;
                }
            case "200": // Apply Promotion
                if (item.extra) {
                    this.props.navigator.push({
                        title: "Ưu đãi",
                        name: 'OHPromotionMain',
                        component: require('../../Promotion/OHPromotionMain'),
                        passProps: {
                            parameters: {}
                        }
                    });
                }
                break;
            case "201": // Point History
                if (item.extra) {
                    this.props.navigator.push({
                        title: "Lịch sử điểm",
                        name: 'OHAccountPromotionHis',
                        component: require('../Account/OHAccountPromotionHis'),
                        passProps: {
                            parameters: {}
                        },
                    });
                }
                break;
            case "300": // BMI PT
                if (item.extra) {
                    let notiData = item.extra;
                    if (notiData.profileId) {     // type 300
                        OHContext.startActivity("OHHealthTrackingUsersMainRoot", notiData);
                    }
                }
                break;
            case "700": // Drug Order
            case "701":
            case "702":
            case "703":
            case "704":
                if (item.extra) {
                    OHContext.startActivity("OHDrugOrderDetailRoot", item.extra);
                }
                break;
            case "705":
                {
                    let extra = item && item.extra;
                    this.sendMsgToBackendGetDetailLuckyMoneyHis(extra.luckyID);
                    break;
                }
            case "1001":
            case "1002":
            case "1003": {
                // Collect Payment
                if (item.extra) {
                    var extra = item.extra;
                    if (extra && extra.invoiceId) {
                        this.props.navigator.push({
                            title: "Chi tiết giao dịch",
                            name: 'OHAccountPayHisDetails',
                            component: require('../Account/OHAccountPayHisDetails'),
                            passProps: {
                                parameters: {
                                    id: extra.invoiceId
                                }
                            }
                        });
                    }
                }
                break;
            }
            case "400": {
                // take blood
                if (item.extra) {
                    var extra = item.extra;
                    if (extra) {
                        let newData = {
                            _id: extra.order
                        };
                        this.props.navigator.push({
                            title: "Chi tiết lịch hẹn",
                            name: 'OHApptHomeHistoryDetail',
                            component: OHApptHomeHistoryDetail,
                            passProps: {
                                parameters: {
                                    item: newData
                                }
                            }
                        });
                    }
                }
                break;
            }
            default:

        }
    },

    renderListItem: function () {
        let datasource = this.ds.cloneWithRows(this.state.arrayListNoti);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={datasource}
                renderRow={this.renderItem}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={300}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
                removeClippedSubviews={false}
            />
        );
    },

    renderIcon: function (item, index) {
        var icon = null;
        switch (item.type + '') {
            case "1":
                icon = require('../../../image/notipage/ic_info.png');
                break;
            case "705":
                icon = require('../../../image/lixi/icon_lixi.png');
                break;
            case "2":
                icon = require('../../../image/notipage/ic_video_call_textcolor.png');
                break;
            case "3":
            case "29":
                icon = require('../../../image/notipage/ic_chat_textcolor.png');
                break;
            case "5":
            case "13":
            case "37": // Nhà thuốc Hủy giao thuốc
                icon = require('../../../image/notipage/ic_visit_doctor_gray.png');
                break;
            case "6":
            case "7":
            case "17":
            case "21":
            case "27":
            case "1003": // collect payment
                icon = require('../../../image/notipage/ic_cashin_textcolor.png');
                break;
            case "1001": // collect payment
            case "1002":
                if (item.title && item.title.includes('Hoàn tiền')) {
                    icon = require('../../../image/notipage/ic_cashin_textcolor.png');
                } else {
                    icon = require('../../../image/notipage/ic_cashout_textcolor.png');
                }
                break;
            case "8":
            case "14":
            case "16": // KQ CLS
                icon = require('../../../image/notipage/ic_meste.png');
                break;
            case "11":
                icon = require('../../../image/notipage/ic_question_gray.png');
                break;
            case "20":
                icon = require('../../../image/notipage/ic_recall.png');
                break;
            case "23":
            case "24":
            case "25":
            case "26":
            case "400": // TAKE BLOOD
                icon = require('../../../image/notipage/ic_noti_appointment.png');
                break;
            case "30":
            case "31":
            case "32":
            case "33":
                icon = require('../../../image/notipage/ic_noti_services.png');
                break;
            case "36":
                icon = require('../../../image/notipage/forward.png');
                break;
            case "38":
                icon = require('../../../image/notipage/ic_hospital.png');
                break;

            //SOCIAL NETWORK

            case "100": //Post
            case "101": //Like
            case "102": //Comment
            case "103": //Follow
            case "104":// mention(tag) user
                {
                    if (item.extra && item.extra.urlAvatar) {
                        let uriAvatar = OHModel.getSocialAvatar(item.extra.urlAvatar);
                        return (
                            <View style={{ width: 52, height: 52, marginRight: 10, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, justifyContent: 'center', alignItems: 'center' }}>
                                <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(uriAvatar && uriAvatar != '') ? { uri: (uriAvatar + "?$" + this.idAvatar) } : require('../../../image/avatar/ic_avatar2.jpg')} />
                            </View>
                        );
                    } else {
                        return (
                            <View style={{ width: 52, height: 52, marginRight: 10, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, justifyContent: 'center', alignItems: 'center' }}>
                                <Image key={"i2" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={require('../../../image/avatar/ic_avatar2.jpg')} />
                            </View>
                        );
                    }
                }
            case "110": // birthday
                icon = require('../../../image/socialnetwork/confetti.png');
                break;
            case "200": // Apply Promotion
                icon = require('../../../image/promotion/ic_percent.png');
                break;
            case "201": // Point History
                icon = require('../../../image/pointhis/icon_gift.png');
                break;

            // Health Tracking
            case "300": // BMI PT
            case "301": // BMI COMMENT
                icon = require('../../../image/notipage/ic_bmi.png');
                break;

            case "700": // DRUG
            case "701": // DRUG
            case "702": // DRUG
            case "703": // DRUG
            case "704": // DRUG
                icon = require('../../../image/homepage/ic_drug.png');
                break;

            default:
                icon = require('../../../image/notipage/ic_info.png');
                break;
        }

        return (
            <View key={"v4" + index} style={{ width: 50, height: 50, marginRight: 10, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                {
                    item.type !== '705' ? (
                        <Image key={"i1" + index} style={{ width: 30, height: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={icon} />
                    ) : (
                            <Image key={"i1" + index} style={{ width: 50, height: 50, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={icon} />
                        )
                }

            </View>
        )
    },

    renderItem: function (data, sectionID, rowID) {
        var date = "";
        if (data.created_time) {
            date = OHModel.formatPastTimeVn(data.created_time);
        }
        return (
            <View key={"v3" + rowID} style={{ width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, backgroundColor: (data.clicked == 0 || data.clicked == undefined) ? '#e6fff2' : 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <TouchableOpacity key={"to1" + rowID} style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }} onPress={() => this.onPressItem(data)}>
                    {this.renderIcon(data, rowID)}
                    <View key={"v1" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text key={"t1" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 60, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 'bold' }}>{data.title}</Text>
                        {
                            (data.body != null && data.body != "") ?
                                (<Text key={"t2" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 60, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14, paddingVertical: 4 }}>{data.body}</Text>) : null
                        }
                        <Text key={"t3" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 60, color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{date}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    refresh: function () {
        page = 1;
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        });
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
        this.sendMsgToBackendListNoti();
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

    renderFooter: function () {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={7} number={7} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có thông báo'} />
            </ScrollView>
        );
    },

    render() {
        let view = null;
        if (this.state.arrayListNoti.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
            </OHView>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerEmpty: {
        flex: 1,
        backgroundColor: "transparent",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHNotiMain;
AppRegistry.registerComponent('OHNotiMain', () => OHNotiMain);
