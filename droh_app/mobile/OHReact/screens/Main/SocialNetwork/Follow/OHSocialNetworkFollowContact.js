import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ListView,
    RefreshControl,
    Dimensions,
    ScrollView
} from 'react-native';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Communications from 'react-native-communications';
import OHLoading from '../../../../component/OHLoading';
import SearchBox from 'react-native-search-box';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHView = require('../../../../component/OHView');
var OHConfig = require('../../../../controls/OHConfig');
var OHModel = require('../../../../controls/OHModel');
var OHContext = require('../../../../controls/OHContext');
var createReactClass = require('create-react-class');
var OHSocialNetworkTitle = require('../Avatar/OHSocialNetworkTitle');
var OHNullScreen = require('../../../../component/OHNullScreen');
var TimerMixin = require('react-timer-mixin');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHSocialNetworkFollowContact = createReactClass({

    myId: "",
    mixins: [TimerMixin],
    page: 1,
    isLoadingFooter: false,
    idAvatar: Math.random(),
    textSearch: '',

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (row1, row2) => row1 !== row2 });
        return {
            listData: [],
            isLoading: true,
            listUserType: []
        };
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.SN_MAN_GOI_Y_KET_BAN_TU_DANH_BA,{note:FacebookAppEventKeys.SN + ', ' + FacebookAppEventKeys.DB}) 
        tracker.trackScreenView('Social Network - Màn gợi ý kết bạn từ danh bạ');
        //---------------------------------------------------------------------------
        OHReactToNative.broadcastData("StopVideo", "{}");
        this.page = 1;

        let result1 = await AsyncStorage.getItem('ID');
        if (result1) {
            this.myId = result1;
        }

        let result2 = await AsyncStorage.getItem('CONFIGS');
        if (result2) {
            let temp = JSON.parse(result2);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.getListSuggestContact();
        }, 800);
        this.setTimeout(() => { // FIX BackEnd not response
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    componentWillUnmount: function () {

    },

    getListSuggestContact: function () {
        let ser = '';
        if (this.textSearch != '') {
            ser = '&keyword=' + encodeURIComponent(this.textSearch);
        }
        var _url = OHConfig.ohDomainSocialNetwork + '/api/contact/suggests?limit=20&all=true&page=' + this.page + ser;
        var _body = {};
        OHModel.sendMsgToBackend(_url, _body, 'GET', this.onDataReceivedListSuggestContact);
    },

    onDataReceivedListSuggestContact: function (responseData) {
        this.isLoadingFooter = false;
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let newData = [];
            if (this.page > 1) {
                newData = this.state.listData.concat(responseData.one_health_msg);
            } else {
                newData = responseData.one_health_msg;
            }
            if (responseData.one_health_msg.length == 20) {
                this.isLoadingFooter = true;
            }

            // create _id for item
            for (let i = 0; i < newData.length; i++) {
                if (newData[i]._id === undefined) {
                    newData[i]._id = i;
                }
            }
            //------------------------------------------
            this.setState({
                listData: newData,
                isLoading: false
            });
        } else if (responseData.result == "true" && responseData.one_health_msg &&
            responseData.one_health_msg.length == 0 && this.page == 1) {
            this.setState({
                listData: [],
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onFocusTab: function () {

    },

    onSearchTab: function () {

    },

    onChangeTextTab: function (text) {
        this.page = 1;
        this.textSearch = text;
        if (this._timer) clearTimeout(this._timer)
        this._timer = setTimeout(() => {
            // call search API
            this.getListSuggestContact();
        }, 600);
    },

    afterDeleteTab: function () {
        this.page = 1;
        this.textSearch = "";
        this.getListSuggestContact();
    },

    onCancelTab: function () {
        this.page = 1;
        this.textSearch = "";
        this.getListSuggestContact();
    },

    loadMoreData: function () {
        if (this.state.listData.length >= 20 && this.isLoadingFooter) {
            this.page = this.page + 1;
            this.getListSuggestContact();
            this.setState({
                isLoading: false
            });
        }
    },

    callbackFromProfile: function (_id) {
        this.updateFollow(_id);
    },

    onPressAvatar: function (profile) {
        var profileTmp = {
            avatar: "",
            name: "",
            creatorId: profile._id,
            from: "FollowContact",
            callbackFromProfile: this.callbackFromProfile
        };

        this.props.navigator.push({
            title: 'Trang cá nhân',
            name: 'OHSocialNetworkProfileMain',
            component: require('../Profile/OHSocialNetworkProfileMain'),
            passProps: {
                parameters: {
                    profile: profileTmp
                }
            },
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

        // let listSuggest = this.state.listData;
        // for(let i = listSuggest.length - 1; i >= 0; i-- ){
        //     if(listSuggest[i]._id == user._id){
        //         listSuggest.splice(i, 1);
        //     }
        // }
        // this.setState({
        //     listData: listSuggest
        // });
    },

    onPressFollow: function (_id) {
        var Me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                Me.sendMsgToBackendFollow(_id);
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
    },

    sendMsgToBackendFollow: function (_id) {
        var idUser = (_id) ? _id : "";
        var url = `${OHConfig.ohDomainSocialNetwork}/api/profile/${idUser}/follow_unfollow`;
        OHModel.sendMsgToBackend(url, {}, 'POST', (r) => this.onDataReceivedFollow(r, _id))
    },

    onDataReceivedFollow: function (responseData, _id) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            var dataReload = {
                data: {
                    creator: {
                        _id: _id
                    }
                },
                type: 'follow',
                action: responseData.one_health_msg.action
            }
            OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));

            // reload data after follow/unfollow
            this.updateFollow(_id);
        }
    },

    updateFollow: function (_id) {
        let newData = this.state.listData;
        for (let i = 0; i < newData.length; i++) {
            if (newData[i]._id === _id) {
                newData[i].isFollow = newData[i].isFollow ? !newData[i].isFollow : true;
            }
        }
        this.setState({
            listData: newData
        });
    },

    renderItem: function (item) {
        var sourceImg = (item.avatar && item.avatar.url != '') ? { uri: (item.avatar.url + "?$" + this.idAvatar) } : require('../../../../image/avatar/ic_avatar2.jpg');
        var fullname = OHModel.getFullName(item);

        //------------ ---------------------------- ---------
        let userType = "3";
        if (item && item.type) {
            userType = item.type.toString();
        }
        let color = OHConfig.borderColor;
        let title = '';
        let icon = '';
        let textColor = 'white';
        let listUser = this.state.listUserType;
        listUser.forEach(element => {
            if (userType != "3" && element.type.toString() == userType) {
                color = element.color ? element.color : OHConfig.borderColor;
                title = element.text ? element.text : '';
                icon = element.icon ? element.icon : '';
                textColor = element.text_color ? element.text_color : 'white'
            }
        });

        return (
            <View id={item._id} style={styles.containerSub}>
                <TouchableOpacity style={styles.avatarSubContainer} onPress={() => {
                    if (item.suggest) {
                        this.onPressAvatar(item);
                    }
                }}>
                    <View style={{ height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 48, width: 48, borderRadius: 24 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={styles.nameContainer}>
                        <Text style={styles.name} numberOfLines={1}>{fullname}</Text>
                        <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                    </View>
                </TouchableOpacity>
                <View style={styles.commentSubContainer}>
                    {
                        (this.myId != item._id) ? (
                            (item.suggest) ? (
                                (item.isFollow) ? (
                                    <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressFollow(item._id)}>
                                        <Text style={{ fontSize: 14, color: OHConfig.borderColor }}>{'Bỏ theo dõi'}</Text>
                                    </TouchableOpacity>
                                ) : (
                                        <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: '#80BAEA', padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressFollow(item._id)}>
                                            <Text style={{ fontSize: 14, color: '#80BAEA' }}>{'Theo dõi'}</Text>
                                        </TouchableOpacity>
                                    )
                            ) : (
                                    <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: OHConfig.OHColor, padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressInviteViaSMS(item)}>
                                        <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'Mời tải DR.OH'}</Text>
                                    </TouchableOpacity>
                                )
                        ) : null
                    }
                </View>
            </View>
        );
    },

    refresh: function () {
        this.page = 1;
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        });
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
        this.getListSuggestContact();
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
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={"Không tìm thấy dữ liệu"} backgroundColor={"white"} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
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

    renderListData: function () {
        let datasource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1, paddingBottom: 10 }}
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

    renderSearch: function () {
        return (
            <View style={{ width: widthScreen, borderRadius: 7, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: 'white' }}>
                <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <SearchBox
                        ref={ref => this.refTextSearch = ref}
                        placeholder="Tìm kiếm"
                        cancelTitle="Hủy"
                        marginLeftNon={true}
                        onSearch={this.onSearchTab}
                        onChangeText={this.onChangeTextTab}
                        afterDelete={this.afterDeleteTab}
                        onCancel={this.onCancelTab}
                        onFocus={this.onFocusTab}
                        backgroundColorInput={OHConfig.backgroundColor}
                        backgroundColor={"transparent"}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.textColor}
                        tintColorDelete={OHConfig.textColor}
                        titleCancelColor={OHConfig.textColor}
                    />
                </View>
            </View>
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
                {this.renderSearch()}
                {view}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    containerSub: {
        flexDirection: 'row',
        backgroundColor: 'white',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    avatarContainer: {
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 15,
        flexDirection: 'row',
        backgroundColor: "white"
    },

    avatarSubContainer: {
        flexDirection: 'row',
        backgroundColor: "white"
    },

    nameContainer: {
        marginLeft: 10,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
    },

    name: {
        fontSize: 16,
        color: 'black',
        fontWeight: '600',
        width: widthScreen / 2
    },

    nameBanned: {
        fontSize: 16,
        color: 'gray',
        fontWeight: '600',
        width: widthScreen / 2
    },

    follow: {
        fontSize: 14,
        color: '#80BAEA',
    }

});

module.exports = OHSocialNetworkFollowContact;
AppRegistry.registerComponent('OHSocialNetworkFollowContact', () => OHSocialNetworkFollowContact);
