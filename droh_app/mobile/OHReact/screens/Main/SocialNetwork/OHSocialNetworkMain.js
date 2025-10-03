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
    Animated
} from 'react-native';
import { RecyclerListView, DataProvider, LayoutProvider } from "recyclerlistview";
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { dataAction, SocialNetworkAction, GlobalAction } from '../../../redux/action/index';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner, List } from 'native-base';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-community/async-storage";

var OHReactToNative = require('../../../native/OHReactToNative');
var OHContext = require('../../../controls/OHContext')
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

import OHLoading from '../../../component/OHLoading';
import OHSocialNetworkImageSuggest from './Post/OHSocialNetworkImageSuggest';
import Communications from 'react-native-communications';

var Contacts = require('react-native-contacts');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHSocialNetworkItem = require('./OHSocialNetworkItem');
var OHSocialNetworkFollowSuggest = require('./Follow/OHSocialNetworkFollowSuggest');
var OHNewsFeedListProfileSearch = require('./ListProfile/OHNewsFeedListProfileSearch');

var OHStoriesMain = require('../Stories/OHStoriesMain');

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var page = 1;
var hasSearch = 0;
var meee = null;

const ViewTypes = {
    FULL: 0,
    HALF_LEFT: 1,
    HALF_RIGHT: 2
};

let containerCount = 0;

class CellContainer extends React.Component {
    constructor(args) {
        super(args);
        this._containerId = containerCount++;
    }
    render() {
        return <View {...this.props}>{this.props.children}<Text>Cell Id: {this._containerId}</Text></View>;
    }
}


var OHSocialNetworkMain = createReactClass({
    indexNewfeed: 0,
    isNetworkConnected: true,
    mixins: [TimerMixin],
    lBadge: false,
    idAvatar: Math.random(),
    newsfeedBuffer: [],
    photoEnabled: true,
    unsubscribe: null,

    getInitialState: function () {
        this.textSearch = "";
        this.myId = "";
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.existingEmoji = true;

        let { width } = Dimensions.get("window");

        let dataProvider = new DataProvider((r1, r2) => {
            return r1 !== r2;
        });

        this._layoutProvider = new LayoutProvider(
            index => {
                // if (index % 3 === 0) {
                //     return ViewTypes.FULL;
                // } else if (index % 3 === 1) {
                //     return ViewTypes.HALF_LEFT;
                // } else {
                //     return ViewTypes.HALF_RIGHT;
                // }

                return ViewTypes.FULL;
            },
            (type, dim) => {
                switch (type) {
                    case ViewTypes.HALF_LEFT:
                        dim.width = width / 2;
                        dim.height = 160;
                        break;
                    case ViewTypes.HALF_RIGHT:
                        dim.width = width / 2;
                        dim.height = 160;
                        break;
                    case ViewTypes.FULL:
                        dim.width = widthScreen;
                        dim.height = 400;
                        break;
                    default:
                        dim.width = 0;
                        dim.height = 0;
                }
            }
        );

        this._rowRenderer = this._rowRenderer.bind(this);

        return {
            firstName: null,
            lastName: null,
            avatarUrl: '',
            rerenderListSuggest: false,
            contentSuggest: [],
            leftTabView: new Animated.Value(0),
            scrollEnabled: true,
            delImageSuggest: false,
            dataProvider: dataProvider.cloneWithRows(this._generateArray()),
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.SN_MH_CHINH, { note: FacebookAppEventKeys.SN + ', ' + FacebookAppEventKeys.MH })
        tracker.trackScreenView('Social Network - Màn hình chính');
        //---------------------------------------------------------------------------
        this.overwriteNavBar();

        this.getPhoneNumbFromContactList();
        meee = this;
        OHReactToNative.checkPhotoEnabled((resultPhoto) => {
            console.log("checkPhotoEnabled___", resultPhoto);
            this.photoEnabled = resultPhoto;
        })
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

        // remove check network
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    },

    componentDidMount: async function () {
        const { SocialNetworkAction } = this.props;

        // listen network
        this.unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                this.isNetworkConnected = true;
            } else {
                this.isNetworkConnected = false;
            }
        });

        // first check network and call api
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                this.setTimeout(() => {
                    SocialNetworkAction.setStateSaga({ isLoading: false })
                }, 10000);
                this.setTimeout(() => {
                    page = 1;
                    this.sendMsgToBackendListNewsfeed();
                }, 800);
            }
        });

        let resultCache = await AsyncStorage.getItem('JSON_SOCIAL_CACHE');
        if (resultCache) {
            let oldData = JSON.parse(resultCache);
            SocialNetworkAction.setStateSaga({ dataNewsFeed: oldData, isLoading: false });
        }

        let resultBadge = await AsyncStorage.getItem('LEFT_BADGE');
        if (resultBadge && resultBadge != "") {
            this.leftBadge(resultBadge);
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
            },
            {
                "broadCastName": "updateProfile",
                "onReceivedBroadCast": this.updateProfile
            },
            {
                "broadCastName": "leftBadge",
                "onReceivedBroadCast": this.leftBadge
            }
        ]);
    },

    updateProfile: function () {
        this.idAvatar = Math.random();
        this.getUserInfo();
    },

    leftBadge: function (result) {
        let data = JSON.parse(result);
        if (data && data.count && data.count > 0) {
            this.lBadge = true;
        } else {
            this.lBadge = false;
        }
        this.overwriteNavBar();
    },

    reloadNewsFeed: function (data) {
        const { SocialNetworkReducer, SocialNetworkAction } = this.props;
        var dataJson = JSON.parse(data);
        var type = dataJson.type;
        var dataItem = dataJson.data;
        var dataNewsFeedTmp = SocialNetworkReducer.dataNewsFeed;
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
                    // check search user
                    if (_idCreatorItem == "" && dataNewsFeedTmp[i]._id) {
                        _idCreatorItem = dataNewsFeedTmp[i]._id;
                    }
                    //----------------------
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
        SocialNetworkAction.setStateSaga({ dataNewsFeed: dataNewsFeedTmp });
    },

    scrollToTopSN: function () {
        if (this._recyclerRef && this.props.navigator.getCurrentRoutes().length == 1) {
            this._recyclerRef.scrollToOffset(0, 0, true);
        }
    },

    getUserInfo: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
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
            route.leftBadge = this.lBadge;
            route.leftButtonTitle = "menu";
            route.leftButtonIcon = require("../../../image/home/ic_menu.png");
            route.onLeftButtonPress = this.onLeftButtonPress;
            route.rightButtonIcon = require("../../../image/socialnetwork/ic_chat.png");
            route.onRightButtonPress = this.onRightButtonPress;
            route.onSearchTab = this.onSearchTab;
            route.onFocusTab = this.onFocusTab;
            route.onChangeTextTab = this.onChangeTextTab;
            route.afterDeleteTab = this.afterDeleteTab;
            route.onCancelTab = this.onCancelTab;
            route.searchBoxTitle = true;
            //if (Platform.OS == "ios")
            navigator.replace(route);
        }
    },

    onLeftButtonPress: function () {
        OHReactToNative.broadcastData("openDrawer", "{}");
    },

    sendMsgToBackendListNewsfeed: async function (page = 1) {
        const { GlobalAction } = this.props;
        if (this.isNetworkConnected) {
            let resultID = await AsyncStorage.getItem('ID');
            this.myId = resultID;
            var url = OHConfig.ohDomainSocialNetwork + '/api/post/list?owner=' + resultID + '&limit=10&page=' + page;
            var _body = {};
            GlobalAction.sendMsgToBackendSaga({ url: url, ohmsg: _body, type: 'GET' }, (response) => this.onDataReceivedListNewsfeed(response));
        } else {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        }
    },

    onDataReceivedListNewsfeed: function (responseData) {
        const { SocialNetworkAction, SocialNetworkReducer } = this.props;
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = [];
                if (page > 1) {
                    // ------ check dup load more
                    let filterData = responseData.one_health_msg; // important : change filterData => to change responseData.one_health_msg
                    let oldData = SocialNetworkReducer.dataNewsFeed;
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
                    newData = SocialNetworkReducer.dataNewsFeed.concat(filterData);
                } else {
                    newData = responseData.one_health_msg;
                }
                AsyncStorage.setItem('JSON_SOCIAL_CACHE', JSON.stringify(newData));
                SocialNetworkAction.setStateSaga({ dataNewsFeed: newData }, () => {
                    SocialNetworkAction.setStateSaga({ isLoading: false });
                })
                SocialNetworkReducer.dataNewsFeed.map((item) => {
                    if (item.type == 'contactsuggest') {
                        if (item.suggest.length > 0)
                            this.setState({
                                contentSuggest: item.suggest
                            });
                    }
                });
            } else {
                SocialNetworkAction.setStateSaga({ isLoading: false });
            }
        } else {
            SocialNetworkAction.setStateSaga({ isLoading: false });
        }
    },

    onRightButtonPress: function () {
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                var data = { showContent: true };
                OHReactToNative.broadcastData("showChatHeads", JSON.stringify(data));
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

    onFocusTab: function () {
        const { SocialNetworkAction } = this.props;
        this.setTimeout(() => {
            SocialNetworkAction.setStateSaga({ isShowHint: true });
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
            this._timer = this.setTimeout(() => {
                // call search API
                this.sendMsgToBackendSearchPosts();
            }, 600);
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
        const { SocialNetworkAction } = this.props;
        page = 1;
        hasSearch = 0;
        this.textSearch = "";
        SocialNetworkAction.setStateSaga({ dataNewsFeed: [], isShowHint: false, isLoading: true }, async () => {
            if (this.isNetworkConnected == true) {
                this.sendMsgToBackendListNewsfeed();
            } else {
                let resultCache = await AsyncStorage.getItem('JSON_SOCIAL_CACHE');
                if (resultCache) {
                    let oldData = JSON.parse(resultCache);
                    SocialNetworkAction.setStateSaga({ dataNewsFeed: oldData, isLoading: false })
                } else {
                    SocialNetworkAction.setStateSaga({ isLoading: false })
                }
            }
        })
    },

    sendMsgToBackendSearchPosts: function (page = 1) {
        const { SocialNetworkReducer, SocialNetworkAction, GlobalAction } = this.props;
        if (this.isNetworkConnected) {
            var url = null;
            if (SocialNetworkReducer.tabSelected === 0) {
                url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?keyword=' + encodeURIComponent(this.textSearch) + '&limit=10&page=' + page + "&type=post"
            } else {
                url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?keyword=' + encodeURIComponent(this.textSearch) + '&limit=50&page=' + page + "&type=user"
            }
            if (url !== null) {
                GlobalAction.sendMsgToBackendSaga({ url: url, ohmsg: {}, type: 'GET' }, (response) => this.onDataReceivedSearchPosts(response));
            }
        } else {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        }

        if (this._timer_2) clearTimeout(this._timer_2);
        this._timer_2 = this.setTimeout(() => {
            SocialNetworkAction.setStateSaga({ isLoading: false });
        }, 10000);
    },

    onDataReceivedSearchPosts: function (responseData) {
        const { SocialNetworkAction, SocialNetworkReducer } = this.props;
        if (responseData && responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = []
                if (page > 1) {
                    newData = SocialNetworkReducer.dataNewsFeed.concat(responseData.one_health_msg)
                } else {
                    newData = responseData.one_health_msg;
                }
                SocialNetworkAction.setStateSaga({ dataNewsFeed: newData, isLoading: false });
            } else {
                if (page == 1) {
                    SocialNetworkAction.setStateSaga({ dataNewsFeed: [], isLoading: false });
                } else {
                    SocialNetworkAction.setStateSaga({ isLoading: false });
                }
            }
        } else {
            SocialNetworkAction.setStateSaga({ isLoading: false });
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

        var currentDate = new Date();
        console.log('startActivityBroad currentDate:' + currentDate);
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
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
        const { GlobalAction } = this.props;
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

        let resultContact = await AsyncStorage.getItem('CONTACT_LIST');
        try {
            let jContact = JSON.stringify(newData.contacts);
            AsyncStorage.setItem('CONTACT_LIST', jContact);
        } catch (ex) {
            console.log('async storage save contact failed: ' + ex);
        }
        if (resultContact && JSON.parse(resultContact) && JSON.parse(resultContact).length > 0) {
            let oldData = JSON.parse(resultContact);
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
        GlobalAction.sendMsgToBackendSaga({ url: url, ohmsg: newData, type: 'PUT' }, (responseData) => {
            console.log("Send contacts to BE: " + JSON.stringify(responseData));
        });
    },

    throttle: function (func, limit) {
        let inThrottle;
        return function () {
            const args = arguments
            const context = this
            if (!inThrottle) {
                func.apply(context, args)
                inThrottle = true
                setTimeout(() => inThrottle = false, limit)
            }
        }
    },

    loadMoreData: function () {
        page = page + 1;
        console.log('loadMoreData__page', page);
        if (this.textSearch != "") {
            if (hasSearch == 1) {
                this.sendMsgToBackendSearchPosts(page);
            }
        } else {
            this.sendMsgToBackendListNewsfeed(page);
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
                            if (this.ohView) {
                                if (this.ohView) {
                                    this.ohView.showAlert(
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
            })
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
        const { SocialNetworkAction } = this.props;
        SocialNetworkAction.setStateSaga({ isLoading: true });
        this.setTimeout(() => {
            SocialNetworkAction.setStateSaga({ isLoading: false });
        }, 10000);
    },

    renderRefreshControl() {
        const { SocialNetworkReducer } = this.props;
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={SocialNetworkReducer.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderNotResponse: function () {
        return (
            <View style={{ flex: 1, width: widthScreen, flexDirection: 'column', alignItems: 'center' }}>
                <Image style={{ width: 150, height: 150, margin: 30, marginLeft: 60, resizeMode: 'cover' }} source={require('../../../image/screennull/icon_empty9.png')} />
                <Text style={{ marginHorizontal: 20, color: OHConfig.secondTextColor, fontSize: 18, textAlign: 'center' }}>{'Có sự cố về đường truyền, vui lòng thử lại!'}</Text>
                <TouchableOpacity style={{ marginTop: 20 }} onPress={() => this.refresh()}>
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, backgroundColor: OHConfig.OHColor, borderRadius: 15, height: 30 }}>
                        <Text style={{ color: 'white', fontSize: 16 }}>{'THỬ LẠI'}</Text>
                    </View>
                </TouchableOpacity>
            </View>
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
        const { SocialNetworkAction } = this.props;
        page = 1;
        SocialNetworkAction.setStateSaga({ tabSelected: 0, dataNewsFeed: [], isLoading: true }, () => {
            if (this.textSearch !== '') {
                this.setTimeout(() => {
                    this.sendMsgToBackendSearchPosts();
                }, 500);
            }
        });
        Animated.timing(this.state.leftTabView, {
            toValue: 0,
            duration: 200
        }).start();
    },

    onPressTabView2: function () {
        const { SocialNetworkAction } = this.props;
        page = 1;
        SocialNetworkAction.setStateSaga({ tabSelected: 1, dataNewsFeed: [], isLoading: true }, () => {
            if (this.textSearch !== '') {
                this.setTimeout(() => {
                    this.sendMsgToBackendSearchPosts();
                }, 500);
            }
        });
        Animated.timing(this.state.leftTabView, {
            toValue: widthScreen / 2,
            duration: 200
        }).start();
    },

    renderTabView: function () {
        const { SocialNetworkReducer } = this.props;
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 40, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                        <Text style={{ alignItems: 'center', justifyContent: 'center', color: (SocialNetworkReducer.tabSelected == 0) ? OHConfig.textColor : OHConfig.secondTextColor, fontSize: 14 }}>
                            {"BÀI ĐĂNG"}
                        </Text>
                        <View style={{ height: 1, backgroundColor: "black", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }} />
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                        <Text style={{ alignItems: 'center', justifyContent: 'center', color: (SocialNetworkReducer.tabSelected == 1) ? OHConfig.textColor : OHConfig.secondTextColor, fontSize: 14 }}>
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
            <View style={{ width: widthScreen, backgroundColor: OHConfig.backgroundColor, paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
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
        const { SocialNetworkReducer, SocialNetworkAction, GlobalAction } = this.props;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                var idUser = (item._id) ? item._id : "";
                var url = OHConfig.ohDomainSocialNetwork + '/api/profile/' + idUser + '/follow_unfollow';
                var _body = {};
                GlobalAction.sendMsgToBackendSaga({ url: url, ohmsg: _body, type: 'POST' }, (responseData) => {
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
                            SocialNetworkAction.setStateSaga({ dataNewsFeed: SocialNetworkReducer.dataNewsFeed });
                            SocialNetworkReducer.dataNewsFeed.forEach((itemNewFeed) => {
                                if (itemNewFeed.creator && itemNewFeed.creator._id == idUser) {
                                    itemNewFeed.followed = 1;
                                    this.setState({
                                        rerenderListSuggest: !this.state.rerenderListSuggest
                                    });
                                }
                            });
                        }
                    }
                })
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

    onPressInviteViaSMS: function (user) {
        let phone = '';
        if (user.phones.length > 0) {
            phone = user.phones[user.phones.length - 1];
        }
        let body = 'Mời bạn tải DR.OH Bệnh viện đa khoa bỏ túi: http://onelink.to/5m5g6f';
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

    renderFriendSuggestItem: function (item) {
        let user = {
            avatar: ((item.avatar.url) ? item.avatar.url : ""),
            first_name: item.first_name,
            last_name: item.last_name,
            creatorId: item._id
        };
        let fullname = OHModel.getFullName(item);
        return (
            <View style={{ width: 110, height: 160, marginHorizontal: 5, borderRadius: 7, borderColor: '#d3d3d3', borderWidth: 1, backgroundColor: 'white', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => {
                    if (item.suggest) {
                        this.onPressAvatar(user);
                    }
                }}
                    style={{ margin: 15, alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderWidth: 1, borderColor: OHConfig.borderColor, borderRadius: 26 }}
                >
                    <Image style={{ width: 48, height: 48, borderRadius: 24 }} source={(item.avatar.url && item.avatar.url != '') ? { uri: item.avatar.url } : require('../../../image/avatar/ic_avatar2.jpg')} />
                </TouchableOpacity>
                <Text numberOfLines={1} style={{ fontSize: 13, color: 'black', paddingHorizontal: 5 }}>
                    {fullname}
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
                                    {'Mời tải DR.OH'}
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
                        <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}
                            onPress={() => this.onPressGoToListFollowContact()}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'Xem thêm'}</Text>
                            <Image style={{ marginLeft: 5, width: 14, height: 14 }} source={require('../../../image/homepage/ic_next_oh.png')} />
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

    renderItem: function (type, data, index) {
        let content = data;
        let sectionID = 0;
        let rowID = 0;
        let whichIconUserChoose = 0;
        // if(index === 1){
        //     whichIconUserChoose = 2
        // }else if(index === 2){
        //     whichIconUserChoose = 3
        // }else if(index === 3){
        //     whichIconUserChoose = 4
        // }else if(index === 4){
        //     whichIconUserChoose = 5
        // }
        if (content != null && content.type != null) {
            switch (content.type) {
                case "profile":
                    return (
                        this.renderPostSection("profile")
                    );
                case "profile_hidePictures":
                    return (
                        this.renderPostSection("profile_hidePictures")
                    );
                case "suggest":
                    if (content.total > 0) {
                        return (
                            this.renderFollow(content.suggest, (content.total) ? content.total : 0)
                        );
                    } else {
                        return null;
                    }
                case "contactsuggest":
                    if (content.suggest && content.suggest.length > 0) {
                        return (
                            this.renderFriendSuggestSection(content.suggest)
                        );
                    } else {
                        return null;
                    }
                default:
                    return (
                        // <OHSocialNetworkWrapper
                        //     whichIconUserChoose = {whichIconUserChoose}
                        // >
                        <OHSocialNetworkItem
                            key={this.indexNewfeed}
                            myId={this.myId}
                            data={content}
                            sectionID={sectionID}
                            rowID={rowID}
                            onPressItem={() => this.onPressItem(content)}
                            navigator={this.props.navigator}
                            enableScrollListView={(value) => {
                                this.setState({ scrollEnabled: value });
                            }}
                            existingEmoji={this.existingEmoji}
                            changeEmojiState={(value) => {
                                this.existingEmoji = value;
                            }}
                        />
                        // </OHSocialNetworkWrapper>
                    )
            }
        } else {
            return null;
        }
    },

    renderFollow: function (suggest, total) {
        return (
            <View style={{ width: widthScreen, height: 180 }}>
                <OHSocialNetworkFollowSuggest suggest={suggest} total={total} navigator={this.props.navigator} />
            </View>
        );
    },

    onPressAvatar: function (userinfo) {
        if (this.isNetworkConnected == false) {
            if (this.ohView) {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
            return;
        }

        let { avatarUrl, firstName, lastName } = this.state;
        let creatorId = this.myId;
        if (userinfo) {
            avatarUrl = userinfo.avatar;
            firstName = userinfo.first_name;
            lastName = userinfo.last_name;
            creatorId = userinfo.creatorId;
        }
        var name = OHModel.getFullName_2(firstName, lastName);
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

    renderPostSection: function (sectionType) {
        return (
            <View style={{ flexDirection: 'column', width: widthScreen, height: (!(sectionType == "profile_hidePictures") && this.photoEnabled) ? 200 : 70 }}>
                <View style={{ width: widthScreen, backgroundColor: 'white', height: 70, flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                    <TouchableOpacity onPress={() => this.onPressAvatar()}>
                        <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center', marginHorizontal: 10 }}>
                            <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: (this.state.avatarUrl + "?$" + this.idAvatar) } : require('../../../image/avatar/ic_avatar2.jpg')} />
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', justifyContent: 'space-between' }} onPress={() => this.onPressStatus()}>
                        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 10, paddingBottom: 2, height: 36, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 18 }}>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{'Bạn đang nghĩ gì?'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: 10 }}>
                            <Image style={{ width: 30, height: 30, tintColor: OHConfig.secondTextColor }} source={require('../../../image/socialnetwork/ic_picture.png')} />
                        </View>
                    </TouchableOpacity>
                </View>
                {
                    (!(sectionType == "profile_hidePictures") && this.photoEnabled) ? <OHSocialNetworkImageSuggest /> : null
                }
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

    _setRef: function (recycler) {
        this._recyclerRef = recycler;
    },

    renderListItem: function (header) {
        const { SocialNetworkReducer } = this.props;
        let dataProvider = new DataProvider((r1, r2) => {
            return r1 !== r2;
        });
        dataProvider = dataProvider.cloneWithRows(this._generateArray());
        if (SocialNetworkReducer.dataNewsFeed.length > 0) {
            return (
                <RecyclerListView
                    ref={this._setRef}
                    style={{ flex: 1 }}
                    forceNonDeterministicRendering={true}
                    refreshControl={this.renderRefreshControl()}
                    //renderAheadDistance={500}
                    layoutProvider={this._layoutProvider}
                    dataProvider={dataProvider}
                    rowRenderer={this.renderItem}
                    onEndReachedThreshold={300}
                    onEndReached={this.throttle(this.loadMoreData, 2000)}
                    renderFooter={this.renderFooter}
                    onVisibleIndexesChanged={this.onChangeVisibleRows}
                />
            )
        } else {
            return null;
        }
    },

    _generateArray: function () {
        // let arr = new Array(n);
        // for (let i = 0; i < n; i++) {
        //     arr[i] = i;
        // }
        // return arr;
        const { SocialNetworkReducer } = this.props;
        return SocialNetworkReducer.dataNewsFeed;
    },

    //Given type and data return the view component
    _rowRenderer: function (type, data) {
        //You can return any view here, CellContainer has no special significance
        // switch (type) {
        //     case ViewTypes.HALF_LEFT:
        //         return (
        //             <CellContainer style={styles.containerGridLeft}>
        //                 <Text>Data: {data}</Text>
        //             </CellContainer>
        //         );
        //     case ViewTypes.HALF_RIGHT:
        //         return (
        //             <CellContainer style={styles.containerGridRight}>
        //                 <Text>Data: {data}</Text>
        //             </CellContainer>
        //         );
        //     case ViewTypes.FULL:
        //         return (
        //             <CellContainer style={styles.containerRecycle}>
        //                 <Text>Data: {data}</Text>
        //             </CellContainer>
        //         );
        //     default:
        //         return null;
        // }
        return <Text>Welcome !</Text>
    },

    renderListItemUser: function (header) {
        const { SocialNetworkReducer } = this.props;
        return (
            <OHNewsFeedListProfileSearch navigator={this.props.navigator} myId={this.myId} header={header} dataUser={SocialNetworkReducer.dataNewsFeed} />
        )
    },

    render() {
        var view = [];
        const { SocialNetworkReducer } = this.props;
        if (SocialNetworkReducer.isShowHint) {
            view.push(this.renderTabView());
            if (this.textSearch == null || this.textSearch.length == 0) {
                view.push(this.renderHint());
            } else {
                if (SocialNetworkReducer.dataNewsFeed.length == 0 && SocialNetworkReducer.isLoading === false) {
                    view.push(this.renderEmpty('Không có kết quả tìm kiếm cho "' + this.textSearch + '"'));
                } else if (SocialNetworkReducer.isLoading === true) {
                    view.push(this.renderHint());
                } else {
                    let header = this.renderTextSearch(this.textSearch);
                    if (SocialNetworkReducer.tabSelected == 0) {
                        view.push(this.renderListItem(header));
                    } else {
                        view.push(this.renderListItemUser(header));
                    }
                }
            }
        } else {
            if (SocialNetworkReducer.dataNewsFeed.length > 0) {
                view.push(this.renderListItem());
            } else if (SocialNetworkReducer.isLoading === false) {
                view.push(this.renderNotResponse());
            } else {
                view.push(this.renderLoading());
            }
        }
        return (
            <OHView key={this.indexNewfeed} useAlertBar={false} ref={ref => { this.ohView = ref; }} style={[styles.containerSub]}>
                {view}
            </OHView>
        )
    },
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
    containerRecycle: {
        justifyContent: "space-around",
        alignItems: "center",
        flex: 1,
        backgroundColor: "#00a1f1"
    },
    containerGridLeft: {
        justifyContent: "space-around",
        alignItems: "center",
        flex: 1,
        backgroundColor: "#ffbb00"
    },
    containerGridRight: {
        justifyContent: "space-around",
        alignItems: "center",
        flex: 1,
        backgroundColor: "#7cbb00"
    }
});

// reducer
const mapStateToProps = state => ({
    SocialNetworkReducer: state.SocialNetworkReducer,
    GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
    SocialNetworkAction: bindActionCreators(SocialNetworkAction, dispatch),
    GlobalAction: bindActionCreators(GlobalAction, dispatch),
});

const OHSocialNetworkMainSaga = connect(mapStateToProps, mapDispatchToProps)(OHSocialNetworkMain);

module.exports = OHSocialNetworkMainSaga;
AppRegistry.registerComponent('OHSocialNetworkMain', () => OHSocialNetworkMainSaga);
