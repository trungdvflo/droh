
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
    Keyboard,
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHContext = require('../../../controls/OHContext');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

import OHLoading from '../../../component/OHLoading';
import OHHelper from '../../../utils/OHHelper';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var timeFlag = -1;
var page = 1;

var OHNotiMain = createReactClass({

    mixins: [TimerMixin],
    isLoadingFooter: false,
    isOnClickNoti: false,

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            arrayListNoti: [],
            isLoading: true
        };
    },

    componentWillMount: function () {
        Keyboard.dismiss();

        page = 1;
        //this.overwriteNavBar();
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "onClickNotificationInfoSub",
                "broadCastFunc": this.onClickNotificationInfoSub
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "onClickNotificationInfoSub",
                "onReceivedBroadCast": this.onClickNotificationInfoSub
            }
        ]);
        timeFlag = -1;
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.sendMsgToBackendListNoti();
        }, (Platform.OS == "android" ? 1000 : 500));
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
        this.overwriteNavBar();
    },

    onClickNotificationInfoSub: function (result) {
        this.isOnClickNoti = true;

        var dateNow = new Date();
        var dateTime = dateNow.getTime();

        console.log("NOTI onClickNotificationInfoSub")
        console.log("NOTI timeFlag: " + (timeFlag - dateTime));

        if ((timeFlag == -1) || (timeFlag < (dateTime - 2000))) {
            var dataNoti = JSON.parse(result);
            this.onPressItem(dataNoti);
            console.log("NOTI onPressItem");
        }
        timeFlag = dateTime;
    },

    // onClickNotificationInfoSub: function(result) {
    //     console.log("onClickNotificationInfoSub:" + result);
    //     var dataNoti = JSON.parse(result);
    //     this.onPressItem(dataNoti);
    // },

    componentWillUnmount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "onClickNotificationInfoSub",
                "broadCastFunc": this.onClickNotificationInfoSub
            }
        ]);
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require('../../../image/notipage/ic_markasread.png');
            route.onRightButtonPress = this.onRightButtonPress;
            navigator.replaceAtIndex(route, navigator.getCurrentRoutes() - 1);
        }
    },

    onRightButtonPress: function () {
        this.checkAllNotiReaded();
    },

    checkAllNotiReaded: function () {
        if (this.state.arrayListNoti.length > 0) {
            let url = OHConfig.ohDomainSocialNetwork + '/api/notification/readAll/';
            let _body = {};
            OHModel.sendMsgToBackend(url, _body, 'PUT', (response) => {
                if (response.result == "true") {
                    console.log("Da thay doi trang thai Da Doc thanh cong")
                    // update lai arrayListNoti state
                    if (this.ohView) {
                        this.ohView.showProgressBar();
                        this.setTimeout(() => {
                            this.ohView.hideProgressBar();
                        }, 10000);
                    }
                    this.sendMsgToBackendListNoti()
                } else {
                    console.log("co van de ve mang hoac khong co du lieu thong bao")
                }
            });
        }
    },

    sendMsgToBackendListNoti: function (page = 1) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/notification/list?limit=10&page=' + page;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListNoti)
    },

    onDataReceivedListNoti: function (responseData) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        this.isLoadingFooter = false;
        console.log("[React] Received result: " + JSON.stringify(responseData));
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

        console.log("item_notification",item);

        switch (item.type + '') {
            case "1":
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.url) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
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
                    }
                }
                break;
            case "2":
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.url) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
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
            case "5":
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.prescription && extra.prescription.id) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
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
            case "10":
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.question) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
                        this.props.navigator.push({
                            title: "Trả lời câu hỏi",
                            name: 'OHAnswersQuestion',
                            component: require('../Answers/OHAnswersQuestion'),
                            passProps: {
                                parameters: {
                                    data: {
                                        _id: extra.question
                                    }
                                }
                            },
                        });
                    }
                }
                break;
            case "16":
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.paraclinical) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
                        this.props.navigator.push({
                            title: "Chỉ định cận lâm sàng",
                            name: 'OHSubclinicalDetails',
                            component: require('../../Medical/Subclinical/OHSubclinicalDetails'),
                            passProps: {
                                parameters: {
                                    id: (extra.paraclinical && extra.paraclinical.id) ? extra.paraclinical.id : "",
                                    userId: (extra && extra.patient && extra.patient.id) ? extra.patient.id : ""
                                }
                            },
                        });
                    }
                }
                break;
            case "18": // Rating List
                console.log("NOTI 18 : ");
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.rate) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
                        console.log("NOTI OHRatingRoot");
                        OHContext.startActivity("OHRatingRoot", {});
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
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.appointment && extra.appointment.id) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
                        if (this.ohView) {
                            this.ohView.showProgressBar();
                        }
                        this.setTimeout(() => {
                            var url = OHConfig.ohDomain + "/appointments/" + extra.appointment.id;
                            var _body = {};
                            OHModel.sendMsgToBackend(url, _body, 'GET', (responseData) => {
                                if (this.ohView) {
                                    this.ohView.hideProgressBar();
                                }
                                if (responseData.result == 'true' && responseData.one_health_msg) {
                                    this.props.navigator.push({
                                        title: "Chi tiết đặt khám",
                                        name: 'OHAppointmentDetail',
                                        component: require('../../Medical/Appointment/OHAppointmentDetail'),
                                        passProps: {
                                            parameters: {
                                                data: responseData.one_health_msg[0]
                                            }
                                        },
                                    });
                                }
                            });
                        }, 500);
                    }
                }
                break;
            case "28":
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.schedule) {
                        OHReactToNative.broadcastData("StopVideo", "{}");
                        this.props.navigator.push({
                            title: "Đăng ký khám tại nhà",
                            name: 'OHRegisterAppointmentsStep1',
                            component: require('../../RegisterAppointments/OHRegisterAppointmentsStep1'),
                            passProps: {
                                parameters: {}
                            }
                        });
                    }
                }
                break;
            case "35": // Goi nho
                this.props.navigator.push({
                    title: "Cuộc gọi video",
                    name: 'OHVideoCallTabMain',
                    component: require('../OHVideoCallTab/OHVideoCallTabMain'),
                    passProps: {
                        parameters: {
                        }
                    },
                });
                break;

            //SOCIAL NETWORK
            case "100": //Post
            case "101": //Like
            case "102": //Comment
            case "104": //mention(tag) user
                if (item.extra) {
                    var extra = item.extra;
                    if (typeof extra === "string") {
                        extra = extra.replaceAll("'", "\"");
                        extra = JSON.parse(extra);
                    }
                    if (extra && extra.postId) {
                        var data = {
                            _id: extra.postId,
                        }
                        OHContext.startActivity("OHNewsFeedDetailsRoot", data);
                    }
                }
                break;
            case "103": //Follow
            case "110": //Birthday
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
            case "300": // BMI PT
                if (item.extra) {
                    let notiData = item.extra;
                    if(notiData.profileId){     // type 300
                        OHContext.startActivity("OHHealthTrackingUsersMainRoot", notiData);
                    }
                }
                break;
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
                onEndReachedThreshold={100}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
            />
        );
    },

    renderIcon: function (item, index) {
        var icon = null;
        switch (item.type + '') {
            case "1":
                icon = require('../../../image/notipage/ic_info.png');
                break;
            case "2":
            case "3":
            case "35":
                icon = require('../../../image/notipage/ic_video_call_textcolor.png');
                break;
            case "10":
                icon = require('../../../image/notipage/ic_question_gray.png');
                break;
            case "16":
                icon = require('../../../image/notipage/ic_meste.png');
                break;
            case "18": // Rating Detail
                icon = require('../../../image/notipage/ic_star.png');
                break;
            case "23":
            case "24":
            case "25":
            case "26":
            case "27":
            case "28":
                icon = require('../../../image/notipage/ic_noti_appointment.png');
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
                            <View style={{ marginRight: 10, width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                                <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24 }} resizeMode={'cover'} source={(uriAvatar && uriAvatar != '') ? { uri: (uriAvatar + "?$" + this.idAvatar) } : require('../../../image/avatar/ic_avatar2.jpg')} />
                            </View>
                        );
                    } else {
                        return (
                            <View style={{ marginRight: 10, width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                                <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24 }} resizeMode={'cover'} source={require('../../../image/avatar/ic_avatar2.jpg')} />
                            </View>
                        );
                    }
                }
            case "110": // birthday
                icon = require('../../../image/socialnetwork/confetti.png');
                break;

            // Health Tracking
            case "300": // BMI PT
            case "301": // BMI COMMENT
            icon = require('../../../image/notipage/ic_bmi.png');
            break;

            default:
                icon = require('../../../image/notipage/ic_info.png');
                break;
        }

        return (
            <View key={"v4" + index} style={{ width: 50, height: 50, marginRight: 10, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.borderColor, alignItems: 'center', justifyContent: 'center' }}>
                <Image key={"i1" + index} style={{ width: 30, height: 30, resizeMode: 'cover' }} source={icon} />
            </View>
        );
    },

    renderItem: function (data, sectionID, rowID) {
        var date = OHHelper.getDistanceTimeFormat(data.created_time);

        return (
            <View key={"v3" + rowID} style={{ width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, backgroundColor: ((data.clicked == 0 || data.clicked == undefined) ? OHConfig.backgroundColor : 'white'), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <TouchableOpacity key={"to1" + rowID} style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }} onPress={() => this.onPressItem(data)}>
                    {this.renderIcon(data, rowID)}
                    <View key={"v1" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <Text key={"t1" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 60, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{data.title}</Text>
                        {
                            (data.body != null && data.body != "") ? (
                                <Text key={"t2" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 60, color: OHConfig.secondTextColor, fontSize: 14 }}>{data.body}</Text>
                            ) : null
                        }
                        <Text key={"t3" + rowID} style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) - 60, color: OHConfig.secondTextColor, fontSize: 14 }}>{date}</Text>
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
        this.sendMsgToBackendListNoti();
        this.setTimeout(() => {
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

    renderFooter: function () {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <View style={{ width: widthScreen, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <OHLoading />
            </View>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={7} number={10} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={styles.container}>
                <OHNullScreen text={'Chưa có thông báo'} />
            </ScrollView>
        );
    },

    render() {
        var view;
        if (this.state.arrayListNoti.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading === false) {
            view = this.renderEmpty();
        } else {
            view = this.renderLoading();
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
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
