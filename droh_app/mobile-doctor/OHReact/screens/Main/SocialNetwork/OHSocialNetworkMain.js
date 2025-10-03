/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React from 'react';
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
    NetInfo,
    Animated
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text } from 'native-base';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHContext = require('../../../controls/OHContext')
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');
import OHSocialNetworkImageSuggest from './Post/OHSocialNetworkImageSuggest';

import Communications from 'react-native-communications';
import { ImageCache } from "react-native-img-cache";
import OHLoading from '../../../component/OHLoading';
var Contacts = require('react-native-contacts');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHSocialNetworkItem = require('./OHSocialNetworkItem');
var OHSocialNetworkFollowSuggest = require('./Follow/OHSocialNetworkFollowSuggest');
var OHNewsFeedListProfileSearch = require('./ListProfile/OHNewsFeedListProfileSearch');

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var page = 1;
var hasSearch = 0;
var meee = null;

var OHSocialNetworkMain = createReactClass({
    indexNewfeed: 0,
    isNetworkConnected: true,
    mixins: [TimerMixin],

    getInitialState: function () {
        this.textSearch = "";
        this.myId = "";
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            isLoading: true,
            isShowHint: false,
            firstName: null,
            lastName: null,
            avatarUrl: '',
            dataNewsFeed: [],
            rerenderListSuggest: false,
            contentSuggest: [],
            leftTabView: new Animated.Value(0),
            tabSelected: 0
        };
    },

    _handleConnectionInfoChange: function (connectionInfo) {
        if (connectionInfo.toUpperCase() == 'NONE') {
            this.isNetworkConnected = false;
        } else {
            this.isNetworkConnected = true;
        }
    },

     componentWillMount: async function () {
        tracker.trackScreenView('Social Network - Màn hình chính');
        //---------------------------------------------------------------------------
        NetInfo.removeEventListener('change', this._handleConnectionInfoChange);

        this.overwriteNavBar();

        // CLEAR SOCIAL CACHE --------------------------------------------------------

        // AsyncStorage.getItem("TIME_CLEAR_SOCIAL_CACHE").then((result) => {
        //     let oldTime = 0;
        //     if (result) {
        //         oldTime = Number(result);
        //     }
        //     var nowTime = new Date().getTime();
        //     if (nowTime - oldTime > 3 * 24 * 60 * 60 * 1000) {        // clear cache every 3 days
        //         AsyncStorage.setItem("TIME_CLEAR_SOCIAL_CACHE", JSON.stringify(nowTime));
        //         ImageCache.get().clear();
        //     }
        // });

        try {
            const result = await AsyncStorage.getItem('TIME_CLEAR_SOCIAL_CACHE')
                // value previously stored
                let oldTime = 0;
                if (result) {
                    oldTime = Number(result);
                }
                var nowTime = new Date().getTime();
                if (nowTime - oldTime > 3 * 24 * 60 * 60 * 1000) {        // clear cache every 3 days
                    AsyncStorage.setItem("TIME_CLEAR_SOCIAL_CACHE", JSON.stringify(nowTime));
                    ImageCache.get().clear();
                }
        } catch(e) {
        // error reading value
        }

        this.getPhoneNumbFromContactList();
        meee = this;
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "scrollToTopSN",
                "broadCastFunc": this.scrollToTopSN
            },
            {
                "broadCastName": "reloadNewsFeed",
                "broadCastFunc": this.reloadNewsFeed
            }
        ]);
    },

    componentDidMount: async function () {
        NetInfo.addEventListener('change', this._handleConnectionInfoChange);
        // NetInfo.fetch().done(
        //     (connectionInfo) => {
        //         this._handleConnectionInfoChange(connectionInfo);
        //         if (this.isNetworkConnected == true) {
        //             this.setTimeout(() => {
        //                 page = 1;
        //                 this.sendMsgToBackendListNewsfeed();
        //             }, 500);
        //         }
        //     }
        // );
        NetInfo.fetch().then((connectionInfo) => {
            this._handleConnectionInfoChange(connectionInfo);
            if (this.isNetworkConnected == true) {
                this.setTimeout(() => {
                    page = 1;
                    this.sendMsgToBackendListNewsfeed();
                }, 500);
            }
        });
        // AsyncStorage.getItem("JSON_SOCIAL_CACHE").then((result) => {
        //     if (result) {
        //         let oldData = JSON.parse(result);
        //         this.setState({
        //             dataNewsFeed: oldData,
        //             isLoading: false
        //         });
        //     }
        // });
        try {
            const result = await AsyncStorage.getItem('JSON_SOCIAL_CACHE')
            if(result !== null){
                let oldData = JSON.parse(result);
                this.setState({
                    dataNewsFeed: oldData,
                    isLoading: false
                });
            }
        } catch(e) {
        // error reading value
        }
        //-----------------------------------------------------------------------------------------
        this.getUserInfo();

        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "scrollToTopSN",
                "broadCastFunc": this.scrollToTopSN
            },
            {
                "broadCastName": "reloadNewsFeed",
                "broadCastFunc": this.reloadNewsFeed
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "scrollToTopSN",
                "onReceivedBroadCast": this.scrollToTopSN
            },
            {
                "broadCastName": "reloadNewsFeed",
                "onReceivedBroadCast": this.reloadNewsFeed
            }
        ]);
    },

    reloadNewsFeed: function (data) {
        var dataJson = JSON.parse(data);
        var type = dataJson.type;
        var dataItem = dataJson.data;
        var dataNewsFeedTmp = this.state.dataNewsFeed;
        if (type == "reload") {
            if (dataJson.deleteID && dataJson.deleteID != "") {
                for (let i = dataNewsFeedTmp.length - 1; i >= 0; i--) {
                    if (dataNewsFeedTmp[i]._id === dataJson.deleteID) {
                        dataNewsFeedTmp.splice(i, 1);
                        break;
                    }
                }
            } else {
                this.setTimeout(() => {
                    this.refresh();
                }, 500);
            }
        } else {
            for (var i in dataNewsFeedTmp) {
                if (type == "follow") {
                    var _idCreator = (dataItem && dataItem.creator && dataItem.creator._id) ? dataItem.creator._id : {};
                    var _idCreatorItem = (dataNewsFeedTmp[i] && dataNewsFeedTmp[i].creator && dataNewsFeedTmp[i].creator._id) ? dataNewsFeedTmp[i].creator._id : "";
                    if (_idCreator == _idCreatorItem) {
                        if (dataJson && (dataJson.action != null) && dataJson.action == "follow") {
                            dataNewsFeedTmp[i].followed = 1;
                        } else {
                            dataNewsFeedTmp[i].followed = 0;
                        }
                    }
                    this.state.contentSuggest.map((suggestitem) => {
                        if (suggestitem._id == _idCreator) {
                            if (dataJson && (dataJson.action != null)) {
                                let index = this.state.contentSuggest.indexOf(suggestitem);
                                if (index > -1) {
                                    if (this.state.contentSuggest.length > 3) {
                                        this.state.contentSuggest.splice(index, 1);
                                    }
                                    suggestitem.isFollow = suggestitem.isFollow ? !suggestitem.isFollow : true;
                                    this.setState({
                                        rerenderListSuggest: !this.state.rerenderListSuggest
                                    });
                                }
                            }
                        }
                    });
                } else {
                    if (dataNewsFeedTmp[i]._id == dataItem._id) {
                        if (type == "like") {
                            var dataLike = dataJson.one_health_msg;
                            if (dataLike && (dataLike.action != null) && dataLike.action == "like") {
                                dataNewsFeedTmp[i].liked = 1;
                                dataNewsFeedTmp[i].like_count = (dataLike && dataLike.count != null) ? dataLike.count : (dataLike.count + 1);
                            } else {
                                dataNewsFeedTmp[i].liked = 0;
                                dataNewsFeedTmp[i].like_count = (dataLike && dataLike.count != null) ? dataLike.count : (dataLike.count + 1);
                            }
                        }
                        if (type == "commentAugment") {
                            dataNewsFeedTmp[i].comment_count = dataNewsFeedTmp[i].comment_count + 1;
                        }
                        if (type == "commentDecrease") {
                            dataNewsFeedTmp[i].comment_count = dataNewsFeedTmp[i].comment_count - 1;
                        }
                    }
                }
            }
        }
        this.setState({
            dataNewsFeed: dataNewsFeedTmp,
        })
    },

    scrollToTopSN: function () {
        if (this.flatList) {
            this.flatList.scrollTo(0);
        }
    },

    getUserInfo: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
            this.setState({
                firstName: firstname,
                lastName: lastname,
                avatarUrl: avatar
            });
        });
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            route.rightButtonIcon = require("../../../image/socialnetwork/newsfeed/ic_post4.png");
            route.onRightButtonPress = this.onRightButtonPress;
            route.onSearchTab = this.onSearchTab;
            route.onFocusTab = this.onFocusTab;
            route.onChangeTextTab = this.onChangeTextTab;
            route.afterDeleteTab = this.afterDeleteTab;
            route.onCancelTab = this.onCancelTab;
            route.searchBoxTitle = true;
            if (Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    sendMsgToBackendListNewsfeed: async function (page = 1) {
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.myId = result
        //     var url = OHConfig.ohDomainSocialNetwork + '/api/post/list?owner=' + result + '&limit=10&page=' + page;
        //     var _body = {};
        //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListNewsfeed)
        // });
        try {
            const result = await AsyncStorage.getItem('ID')
                this.myId = result
                var url = OHConfig.ohDomainSocialNetwork + '/api/post/list?owner=' + result + '&limit=10&page=' + page;
                var _body = {};
                OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListNewsfeed)
        } catch(e) {
        // error reading value
        }
    },

    onDataReceivedListNewsfeed: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = [];
                if (page > 1) {
                    // ------ check dup load more
                    let filterData = responseData.one_health_msg; // important : change filterData => to change responseData.one_health_msg
                    let oldData = this.state.dataNewsFeed;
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
                    newData = this.state.dataNewsFeed.concat(filterData);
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

                AsyncStorage.setItem("JSON_SOCIAL_CACHE", JSON.stringify(newData));

                this.setState({
                    dataNewsFeed: newData,
                    isLoading: false
                });
                this.state.dataNewsFeed.map((item) => {
                    if (item.type == 'contactsuggest') {
                        if (item.suggest.length > 0)
                            this.setState({
                                contentSuggest: item.suggest
                            });
                    }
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

    onRightButtonPress: function () {
        this.gotoPostScreen();
    },

    onFocusTab: function () {
        this.setTimeout(() => {
            this.setState({
                isShowHint: true,
            });
        }, 200);
    },

    onSearchTab: function () {
        page = 1;
        hasSearch = 1;
        this.sendMsgToBackendSearchPosts();
    },

    onChangeTextTab: function (text) {
        page = 1;
        hasSearch = 1;
        this.indexNewfeed = this.indexNewfeed + 1;
        this.textSearch = text;
        if (this.textSearch !== '') {
            if (this._timer) clearTimeout(this._timer)
            this._timer = setTimeout(() => {
                // call search API
                this.sendMsgToBackendSearchPosts();
            }, 800);
        } else {
            this.sendMsgToBackendListNewsfeed();
        }
    },

    afterDeleteTab: function () {
        page = 1;
        this.textSearch = "";
        if (this.textSearch !== '') this.sendMsgToBackendSearchPosts();
    },

    onCancelTab: function () {
        page = 1;
        hasSearch = 0;
        this.setState({
            isShowHint: false,
            isLoading: true,
            dataNewsFeed: []
        });
        this.setTimeout(() => {
            this.textSearch = "";
            this.sendMsgToBackendListNewsfeed();
        }, 200);
    },

    sendMsgToBackendSearchPosts: function (page = 1) {
        if (this.isNetworkConnected) {
            var url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?keyword=' + encodeURIComponent(this.textSearch) + '&limit=20&page=' + page + "&type=post"
            if (this.state.tabSelected == 0) {
                url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?keyword=' + encodeURIComponent(this.textSearch) + '&limit=20&page=' + page + "&type=post"
            } else {
                url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?keyword=' + encodeURIComponent(this.textSearch) + '&limit=50&page=' + page + "&type=user"
            }
            OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedSearchPosts);
        } else {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        }

        if (this._timer_2) clearTimeout(this._timer_2);
        this._timer_2 = setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    onDataReceivedSearchPosts: function (responseData) {
        if (responseData && responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = []
                if (page > 1) {
                    newData = this.state.dataNewsFeed.concat(responseData.one_health_msg)
                } else {
                    newData = responseData.one_health_msg;
                }
                this.setState({
                    dataNewsFeed: newData,
                    isLoading: false,
                });
            } else {
                if (page == 1) {
                    this.setState({
                        isLoading: false,
                        dataNewsFeed: []
                    });
                } else {
                    this.setState({
                        isLoading: false
                    });
                }
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressStatus: function () {
        this.gotoPostScreen();
    },

    gotoPostScreen: function () {
        if (this.isNetworkConnected == false) {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
            return;
        }
        //--------------------------------------------------------------------
        var currentDate = new Date();
        console.log('startActivityBroad currentDate:' + currentDate);

        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                OHContext.startActivity("OHSocialNetworkPostRoot", {});
            } else {
                if (meee.ohView) {
                    meee.ohView.showAlert(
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
            }
        });
    },

    sendPhoneContactToBE: async function (phoneContacts) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/contact/backup_phones';
        let newData = {
            contacts: []
        };

        phoneContacts.forEach(function (element) {
            let user = {
                first_name: '',
                last_name: '',
                company: '',
                emails: [],
                phones: []
            }
            user.first_name = (element.givenName) ? (element.givenName) : '';
            user.last_name = (element.familyName) ? (element.familyName) : '';
            user.company = (element.company) ? (element.company) : '';

            element.emailAddresses.forEach(function (data) {
                user.emails.push(data.email);
            });

            element.phoneNumbers.forEach(function (phone) {
                user.phones.push(phone.number.toString().replace(/\s/g, ''));
            });

            newData.contacts.push(user);
        });

        // 1 check phones = []
        for (let i = newData.contacts.length - 1; i >= 0; i--) {
            if (newData.contacts[i].phones.length == 0) {
                newData.contacts.splice(i, 1);
            }
        }

        // AsyncStorage.getItem('CONTACT_LIST').then((value) => {
        //     try {
        //         let jContact = JSON.stringify(newData.contacts);
        //         AsyncStorage.setItem('CONTACT_LIST', jContact);
        //     } catch (ex) {
        //         console.log('async storage save contact failed: ' + ex);
        //     }

        //     if (value && JSON.parse(value) && JSON.parse(value).length > 0) {
        //         let oldData = JSON.parse(value);
        //         oldData.forEach(function (oldItem) {
        //             newData.contacts.forEach(function (newItem) {
        //                 oldItem.phones.forEach(function (oldPhone) {
        //                     for (let i = newItem.phones.length - 1; i >= 0; i--) {
        //                         if (oldPhone == newItem.phones[i]) {
        //                             newItem.phones.splice(i, 1);
        //                         }
        //                     }
        //                 });
        //             });
        //         });

        //         // 2 check phones = []
        //         for (let i = newData.contacts.length - 1; i >= 0; i--) {
        //             if (newData.contacts[i].phones.length == 0) {
        //                 newData.contacts.splice(i, 1);
        //             }
        //         }
        //     }

        //     // allow send newData = {}
        //     OHModel.sendMsgToBackend(url, newData, 'PUT', (responseData) => {
        //         console.log("Send contacts to BE: " + JSON.stringify(responseData));
        //     });
        // });
        try {
            const value = await AsyncStorage.getItem('CONTACT_LIST')
                try {
                    let jContact = JSON.stringify(newData.contacts);
                    AsyncStorage.setItem('CONTACT_LIST', jContact);
                } catch (ex) {
                    console.log('async storage save contact failed: ' + ex);
                }
    
                if (value && JSON.parse(value) && JSON.parse(value).length > 0) {
                    let oldData = JSON.parse(value);
                    oldData.forEach(function (oldItem) {
                        newData.contacts.forEach(function (newItem) {
                            oldItem.phones.forEach(function (oldPhone) {
                                for (let i = newItem.phones.length - 1; i >= 0; i--) {
                                    if (oldPhone == newItem.phones[i]) {
                                        newItem.phones.splice(i, 1);
                                    }
                                }
                            });
                        });
                    });
    
                    // 2 check phones = []
                    for (let i = newData.contacts.length - 1; i >= 0; i--) {
                        if (newData.contacts[i].phones.length == 0) {
                            newData.contacts.splice(i, 1);
                        }
                    }
                }
    
                // allow send newData = {}
                OHModel.sendMsgToBackend(url, newData, 'PUT', (responseData) => {
                    console.log("Send contacts to BE: " + JSON.stringify(responseData));
                });
        } catch(e) {
            // error reading value
        }
    },

    loadMoreData: function () {
        let { dataNewsFeed = [] } = this.state;
        let {length = 0} = dataNewsFeed;
        if (length >= 10) {
            page = page + 1;
            if (this.textSearch != "") {
                if (hasSearch == 1) {
                    this.sendMsgToBackendSearchPosts(page);
                }
            } else {
                this.sendMsgToBackendListNewsfeed(page);
            }
        }
    },

    getPhoneNumbFromContactList: () => {
        try {
            Contacts.checkPermission((err, permission) => {
                // Contacts.PERMISSION_AUTHORIZED || Contacts.PERMISSION_UNDEFINED || Contacts.PERMISSION_DENIED
                if (permission === 'undefined') {
                    Contacts.requestPermission((err, permission) => {
                        if (permission === 'authorized') {
                            Contacts.getAllWithoutPhotos((err, contacts) => {
                                if (err === 'denied') {
                                    console.log('permissiondenied');
                                    // error
                                } else {
                                    console.log('get contacts');
                                    meee.sendPhoneContactToBE(contacts);
                                }
                            });
                        } else {
                            if (meee.ohView) {
                                meee.ohView.showAlert(
                                    "Thông báo",
                                    "Bạn chưa mở quyền truy cập danh bạ. Hãy vào cài đặt để bật tính năng này.",
                                    ["CÀI ĐẶT", "HỦY"],
                                    (selectedIndex) => {
                                        if (selectedIndex == 0) {
                                            OHReactToNative.gotoSettingPermission();
                                        }
                                    }
                                );
                            }
                        }
                    })
                }
                if (permission === 'authorized') {
                    Contacts.getAllWithoutPhotos((err, contacts) => {
                        if (err === 'denied') {
                            console.log('permissiondenied');
                            // error
                        } else {
                            console.log('get contacts');
                            meee.sendPhoneContactToBE(contacts);
                        }
                    });
                }
                if (permission === 'denied') {
                    Contacts.requestPermission((err, permission) => {
                        console.log(err);
                        console.log(permission);
                        if (permission === 'authorized') {
                            Contacts.getAllWithoutPhotos((err, contacts) => {
                                if (err === 'denied') {
                                    console.log('permissiondenied');
                                    // error
                                } else {
                                    console.log('get contacts');
                                    meee.sendPhoneContactToBE(contacts);
                                }
                            });
                        } else {
                            if (meee.ohView) {
                                meee.ohView.showAlert(
                                    "Thông báo",
                                    "Bạn chưa mở quyền truy cập danh bạ. Hãy vào cài đặt để bật tính năng này.",
                                    ["CÀI ĐẶT", "HỦY"],
                                    (selectedIndex) => {
                                        if (selectedIndex == 0) {
                                            OHReactToNative.gotoSettingPermission();
                                        }
                                    }
                                );
                            }
                        }
                    })
                }
            });
        } catch (ex) {
            console.log('Contacts exception: ' + ex);
        }
    },

    refresh: function () {
        page = 1;
        this.indexNewfeed = this.indexNewfeed + 1;
        if (this.textSearch !== '') {
            this.sendMsgToBackendSearchPosts();
        } else {
            this.sendMsgToBackendListNewsfeed(page);
        }
        this.setState({
            isLoading: true
        });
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

    renderEmpty: function (text) {
        return (
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={text} />
            </ScrollView>
        );
    },

    onPressTabView1: function () {
        page = 1;
        this.setState({
            tabSelected: 0,
            dataNewsFeed: [],
            isLoading: true
        }, () => {
            if (this.textSearch !== '') {
                this.sendMsgToBackendSearchPosts();
            }
        });
        Animated.timing(this.state.leftTabView, {
            toValue: 0,
            duration: 200
        }).start();
    },

    onPressTabView2: function () {
        page = 1;
        this.setState({
            tabSelected: 1,
            dataNewsFeed: [],
            isLoading: true
        }, () => {
            if (this.textSearch !== '') {
                this.sendMsgToBackendSearchPosts();
            }
        });
        Animated.timing(this.state.leftTabView, {
            toValue: widthScreen / 2,
            duration: 200
        }).start();
    },

    renderTabView: function () {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 40, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                        <Text style={{ alignItems: 'center', justifyContent: 'center', color: (this.state.tabSelected == 0) ? OHConfig.textColor : OHConfig.secondTextColor, fontSize: 14 }}>
                            {"BÀI ĐĂNG"}
                        </Text>
                        <View style={{ height: 1, backgroundColor: "black", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }} />
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                        <Text style={{ alignItems: 'center', justifyContent: 'center', color: (this.state.tabSelected == 1) ? OHConfig.textColor : OHConfig.secondTextColor, fontSize: 14 }}>
                            {"NGƯỜI DÙNG"}
                        </Text>
                        <View style={{ height: 1, backgroundColor: "black", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }} />
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 1, backgroundColor: OHConfig.backgroundColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Animated.View style={{ width: widthScreen / 2, height: 1, marginLeft: this.state.leftTabView, backgroundColor: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} />
                </View>
            </View>
        );
    },

    renderHint: function () {
        return (
            <View style={{ width: widthScreen - 40, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, backgroundColor: "white", padding: 20, marginVertical: 20, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.textColor, fontSize: 16, marginBottom: 10 }}>
                    {"Hướng dẫn:"}
                </Text>
                <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 14, marginLeft: 30 }}>
                    {"Nhập thông tin ở thanh tìm kiếm"}
                </Text>
            </View>
        );
    },

    renderTextSearch: function (text) {
        return (
            <View style={{ width: widthScreen - 20, marginVertical: 10, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 16 }}>
                    {'Kết quả tìm kiếm cho "' + text + '"'}
                </Text>
            </View>
        );
    },

    renderFooter: function () {
        if (hasSearch == 1) {
            return null;
        }
        return (
            <OHLoading />
        );
    },

    onPressFollow: function (item) {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                var idUser = (item._id) ? item._id : "";
                var url = OHConfig.ohDomainSocialNetwork + '/api/profile/' + idUser + '/follow_unfollow';
                var _body = {};
                OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => {
                    if (responseData.result == "true") {
                        let index = this.state.contentSuggest.indexOf(item);
                        if (index > -1) {
                            if (this.state.contentSuggest.length > 3) {
                                this.state.contentSuggest.splice(index, 1);
                            }
                            item.isFollow = true;
                            this.setState({
                                rerenderListSuggest: !this.state.rerenderListSuggest
                            });
                            this.state.dataNewsFeed.forEach((itemNewFeed) => {
                                if (itemNewFeed.creator && itemNewFeed.creator._id == idUser) {
                                    itemNewFeed.followed = 1;
                                    this.setState({
                                        rerenderListSuggest: !this.state.rerenderListSuggest
                                    });
                                }
                            });
                        }
                    }
                });
            } else {
                if (meee.ohView) {
                    meee.ohView.showAlert(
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
            }
        });
    },

    onPressGoToListFollowContact: function () {
        this.props.navigator.push({
            title: 'Bạn từ danh bạ',
            name: 'OHSocialNetworkFollowContact',
            component: require('./Follow/OHSocialNetworkFollowContact'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPressInviteViaSMS: function (user) {
        let phone = '';
        if (user.phones.length > 0) {
            phone = user.phones[user.phones.length - 1];
        }
        let body = 'Mời bạn tải DROH Bệnh viện đa khoa bỏ túi: http://onelink.to/5m5g6f';
        Communications.textWithoutEncoding(phone, body);

        //----- - ------------------------------ - - - - - - ----------- - - - - - - ----------- - - - - - - -
        let listSuggest = this.state.contentSuggest;
        for (let i = listSuggest.length - 1; i >= 0; i--) {
            if (listSuggest.length > 3 && listSuggest[i].phones &&
                listSuggest[i].phones.length > 0 && user.phones.length > 0 &&
                listSuggest[i].phones[0] == user.phones[0]) {
                listSuggest.splice(i, 1);
            }
        }
        this.setState({
            contentSuggest: listSuggest
        });
    },

    renderFriendSuggestItem: function (item) {
        let user = {
            avatar: ((item.avatar.url) ? item.avatar.url : ""),
            first_name: item.first_name,
            last_name: item.last_name,
            creatorId: item._id
        };
        return (
            <View style={{ width: 110, height: 160, marginHorizontal: 5, borderRadius: 7, borderColor: '#d3d3d3', borderWidth: 1, backgroundColor: 'white', alignItems: 'center' }}>
                <TouchableOpacity
                    onPress={() => {
                        if (item.suggest) {
                            this.onPressAvatar(user);
                        }
                    }}
                    style={{
                        margin: 10,
                        borderWidth: 1,
                        borderColor: 'rgba(0,0,0,0.2)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 60, height: 60,
                        backgroundColor: '#fff',
                        borderRadius: 64,
                    }}
                >
                    <Image style={{ width: 60, height: 60, borderRadius: 30 }}
                        source={(item.avatar.url && item.avatar.url != '') ? { uri: item.avatar.url } : require('../../../image/avatar/ic_avatar2.jpg')} />
                </TouchableOpacity>
                <Text numberOfLines={1} style={{ fontSize: 13, color: 'black', paddingHorizontal: 5 }}>
                    {OHModel.getFullName(item)}
                </Text>
                <Text numberOfLines={1} style={{ fontSize: 11, color: OHConfig.secondTextColor }}>
                    {'Bạn từ danh bạ'}
                </Text>
                <TouchableOpacity
                    onPress={() => {
                        if (item.suggest) {
                            if (item.isFollow) {

                            } else {
                                this.onPressFollow(item);
                            }
                        } else {
                            this.onPressInviteViaSMS(item);
                        }
                    }}
                    style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderColor: OHConfig.borderColor,
                        borderWidth: 1,
                        borderRadius: 5,
                        marginVertical: 5,
                        padding: 5
                    }}>
                    {
                        (item.suggest) ? (
                            (item.isFollow) ? (
                                <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>
                                    {'Đã theo dõi'}
                                </Text>
                            ) : (
                                    <Text style={{ fontSize: 12, color: "#80BAEA" }}>
                                        {'Theo dõi'}
                                    </Text>
                                )
                        ) : (
                                <Text style={{ fontSize: 12, color: OHConfig.OHColor }}>
                                    {'Mời tải DROH'}
                                </Text>
                            )
                    }
                </TouchableOpacity>
            </View>
        );
    },

    renderFriendSuggestSection: function () {
        var dataSource = this.ds.cloneWithRows(this.state.contentSuggest);
        return (
            this.state.contentSuggest.length > 0 ?
                <View
                    style={{
                        flex: 1,
                        height: 220,
                        backgroundColor: 'white',
                        marginBottom: 10
                    }}
                    isRerender={this.state.rerenderListSuggest}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 5 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>
                            {'Có thể bạn quen'}
                        </Text>
                        <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start' }}
                            onPress={() => this.onPressGoToListFollowContact()}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'Xem thêm'}</Text>
                            <Image style={{ tintColor: OHConfig.OHColor, marginLeft: 5, width: 14, height: 14, marginTop: (Platform.OS === 'android') ? 3 : 1 }}
                                source={require('../../../image/homepage/ic_next_black.png')} />
                        </TouchableOpacity>
                    </View>
                    <ListView
                        horizontal
                        dataSource={dataSource}
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item, index) => index}
                        renderRow={this.renderFriendSuggestItem}
                        style={{ flex: 1, height: 150, marginTop: 5 }}
                    />
                </View>
                : null
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={4} number={4} />
        );
    },

    renderItem: function (content, sectionID, rowID) {
        if (content != null && content.type != null) {
            if (content.type == "profile") {
                return (this.renderPostSection());
            } else if (content.type == "suggest") {
                if (content.total > 0) {
                    return (this.renderFollow(content.suggest, (content.total) ? content.total : 0));
                } else {
                    return null;
                }
            } else if (content.type == "contactsuggest") {
                if (content.suggest && content.suggest.length > 0) {
                    return (this.renderFriendSuggestSection(content.suggest));
                } else {
                    return null;
                }
            } else {
                return (<OHSocialNetworkItem key={this.indexNewfeed} myId={this.myId} data={content} sectionID={sectionID} rowID={rowID} navigator={this.props.navigator} />)
            }
        } else {
            return null;
        }
    },

    renderFollow: function (suggest, total) {
        return (
            <OHSocialNetworkFollowSuggest suggest={suggest} total={total} navigator={this.props.navigator} />
        );
    },

    onPressAvatar: function (userinfo) {
        if (this.isNetworkConnected == false) {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
            return;
        }
        //--------------------------------------------------------------------
        let { avatarUrl } = this.state;
        let creatorId = this.myId;
        if (userinfo) {
            avatarUrl = userinfo.avatar;
            creatorId = userinfo.creatorId;
        }
        var name = OHModel.getFullName(userinfo);
        var profileTmp = {
            avatar: ((avatarUrl && avatarUrl) ? avatarUrl : ""),
            name: name,
            creatorId: creatorId
        };
        this.props.navigator.push({
            title: 'Trang cá nhân',
            name: 'OHSocialNetworkProfileMain',
            component: require('../../Main/SocialNetwork/Profile/OHSocialNetworkProfileMain'),
            passProps: {
                parameters: {
                    profile: profileTmp,
                }
            },
        });
    },

    renderPostSection: function () {
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 70, flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity style={styles.avatarSubContainer} onPress={() => this.onPressAvatar()}>
                        <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center', marginHorizontal: 10 }}>
                            <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: this.state.avatarUrl } : require('../../../image/avatar/ic_avatar2.jpg')} />
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flex: 1, justifyContent: 'space-between' }} onPress={() => this.onPressStatus()}>
                        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 10, paddingBottom: 2, height: 36, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 18 }}>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Bạn đang nghĩ gì?"}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: 10 }}>
                            <Image style={{ width: 30, height: 30, tintColor: OHConfig.secondTextColor }} source={require('../../../image/socialnetwork/ic_picture.png')} />
                        </View>
                    </TouchableOpacity>
                </View>
                <OHSocialNetworkImageSuggest />
            </View>
        );
    },

    onChangeVisibleRows: function (visibleRows, changedRows) {
        if (Platform.OS === "android") {
            console.log("visibleRows:" + JSON.stringify(visibleRows));
            console.log("changedRows:" + JSON.stringify(changedRows));
        } else {
            console.log("visibleRows:" + JSON.stringify(visibleRows));
            console.log("changedRows:" + JSON.stringify(changedRows));
            OHReactToNative.broadcastData("onChangeVisibleRows", JSON.stringify(changedRows));
        }
    },

    renderListItem: function (header) {
        let {dataNewsFeed = []} = this.state;
        var dataSource = this.ds.cloneWithRows(dataNewsFeed);
        return (
            <ListView
                key={this.indexNewfeed}
                ref={ref => this.flatList = ref}
                style={{ flex: 1 }}
                showsVerticalScrollIndicator={false}
                dataSource={dataSource}
                renderHeader={() => {
                    if (header) {
                        return (header)
                    }
                }}
                renderRow={this.renderItem}
                renderFooter={this.renderFooter}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={300}
                onChangeVisibleRows={this.onChangeVisibleRows}
                removeClippedSubviews={false}
            />
        )
    },

    renderListItemUser: function (header) {
        return (
            <OHNewsFeedListProfileSearch navigator={this.props.navigator} myId={this.myId} header={header} dataUser={this.state.dataNewsFeed} />
        )
    },

    render() {
        var view = [];
        if (this.state.isShowHint) {
            view.push(this.renderTabView());
            if (this.textSearch == null || this.textSearch.length == 0) {
                view.push(this.renderHint());
            } else {
                let {dataNewsFeed = []} = this.state;
                let {length = 0} = dataNewsFeed;
                if (length == 0) {
                    view.push(this.renderEmpty('Không có kết quả tìm kiếm cho "' + this.textSearch + '"'));
                } else {
                    let header = this.renderTextSearch(this.textSearch);
                    if (this.state.tabSelected == 0) {
                        view.push(this.renderListItem(header));
                    } else {
                        view.push(this.renderListItemUser(header));
                    }
                }
            }
        } else {
            let { dataNewsFeed = [] } = this.state;
            let { length = 0 } = dataNewsFeed;
            if (length > 0) {
                view.push(this.renderListItem());
            } else if (this.state.isLoading === false) {
                view.push(this.renderEmpty('Chưa có bảng tin'));
            } else {
                view.push(this.renderLoading());
            }
        }
        return (
            <OHView key={this.indexNewfeed} useAlertBar={false} ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'transparent',
        flex: 1,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
    image: {
        width: 100,
        height: 100,
        marginRight: 10,
    },
});

module.exports = OHSocialNetworkMain;
AppRegistry.registerComponent('OHSocialNetworkMain', () => OHSocialNetworkMain);
