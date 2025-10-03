import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ListView,
    BackHandler,
    Platform,
    RefreshControl,
    ScrollView,
    Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

import Icon from 'react-native-vector-icons/EvilIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHView = require('../../../../component/OHView');
var OHConfig = require('../../../../controls/OHConfig');
var OHModel = require('../../../../controls/OHModel');
var OHContext = require('../../../../controls/OHContext');
var TimerMixin = require('react-timer-mixin');
var createReactClass = require('create-react-class');
var OHSocialNetworkTitle = require('../Avatar/OHSocialNetworkTitle');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

import OHLoading from '../../../../component/OHLoading';
var OHNullScreen = require('../../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNewsFeedListProfileMain = createReactClass({

    myId: "",
    mixins: [TimerMixin],
    pageCount: 1,
    isLoadingFooter: false,

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (row1, row2) => row1 !== row2 });
        return {
            creatorId: this.props.parameters.creatorId,
            listProfile: [],
            onPressFlag: this.props.parameters.onPressFlag,
            isLoading: true,
            listUserType: []
        };
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.getListProfile();
        }, (Platform.OS == "android" ? 1000 : 500));
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "reloadListProfile",
                "onReceivedBroadCast": this.reloadListProfile
            },
        ]);
    },

    componentWillMount: async function () {

        tracker.trackScreenView('Social Network - Màn hình danh sách Like');
        //---------------------------------------------------------------------------
        OHReactToNative.broadcastData("StopVideo", "{}");
        
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.myId = result;
        // }).done()

        try {
            const result = await AsyncStorage.getItem('ID')
                this.myId = result;
          } catch(e) {
            // error reading value
          }

        // AsyncStorage.getItem("CONFIGS").then((result) => {
        //     if (result) {
        //         let temp = JSON.parse(result);
        //         this.setState({
        //             listUserType: (temp.user_conf ? temp.user_conf : [])
        //         });
        //     }
        // }).done();
        
        try {
            const result = await AsyncStorage.getItem('CONFIGS')
                let temp = JSON.parse(result);
                this.setState({
                    listUserType: (temp.user_conf ? temp.user_conf : [])
                });
          } catch(e) {
            // error reading value
          }
    },

    componentWillUnmount: function () {
        // if (Platform.OS === 'android') {
        //     BackHandler.removeEventListener('backPressListProfile', () => {});
        // }
    },

    reloadListProfile: function () {
        if (this.state.creatorId == this.myId) {
            this.getListProfile()
        }
    },

    getListProfile: function () {
        const { creatorId, onPressFlag } = this.state
        var listType = onPressFlag // likes || following || tofollow
        var uid = (onPressFlag == 'likes') ? this.props.parameters.postId : creatorId
        let url = `${OHConfig.ohDomainSocialNetwork}/api/profile/detail/${listType}/${uid}?page=${this.pageCount}`;
        OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedListProfile);
    },

    onDataReceivedListProfile: function (responseData) {
        var data = [];
        if (responseData.result == "true") {
            let temp = responseData.one_health_msg;
            let arrData = [];
            if (this.pageCount > 1) {
                arrData = this.state.listProfile.concat(temp);
            } else {
                arrData = temp;
            }
            this.setState({
                listProfile: arrData,
                isLoading: false
            });
            if(temp.length == 20){
                this.isLoadingFooter = true;
            } else {
                this.isLoadingFooter = false;
            }
        } else {
            this.isLoadingFooter = false;
            this.setState({
                isLoading: false
            });
        }
    },

    onPressAvatar: function (profile) {
        if (profile && profile.active === 0) {
            var fullname = OHModel.getFullName(profile);
            this.ohView.showAlert(
                "Thông báo",
                "Tài khoản '" + fullname + "' đã khoá. Bạn không thể xem thông tin người dùng này.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );
        } else {
            var profileTmp = {
                avatar: ((profile && profile.avatar) ? profile.avatar.url : ""),
                name: ((profile && profile.name) ? profile.name : ""),
                creatorId: profile._id,
                from: "ListProfile",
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
        }
    },

    callbackFromProfile: function () {
        this.setTimeout(() => {
            this.getListProfile();
        }, 500);
    },

    onPressFollow: function (_id) {
        var Me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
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
            var listProfileTmp = this.state.listProfile;
            for (var i in listProfileTmp) {
                if (listProfileTmp[i]._id == _id) {
                    // if (this.myId == this.state.creatorId && this.state.onPressFlag == 'following') {
                    //     listProfileTmp.splice(i, 1)
                    // } else {
                    //     if(responseData && responseData.one_health_msg && (responseData.one_health_msg.action != null) && responseData.one_health_msg.action == "follow") {
                    //         listProfileTmp[i].followed = 1
                    //     } else {
                    //         listProfileTmp[i].followed = 0
                    //     }
                    // }
                    var dataReload = {
                        data: { creator: { _id: _id } },
                        type: 'follow',
                        action: responseData.one_health_msg.action
                    }
                    OHReactToNative.broadcastData("reloadProfile", JSON.stringify(dataReload));
                    OHReactToNative.broadcastData("reloadListProfile", "");
                }

            } /// o day
            // if(this.props.parameters.handleFollowing) {
            //     let value = (responseData.one_health_msg.action == 'follow')? 1 : 0
            //     this.props.parameters.handleFollowing(value)
            // }
            // this.setState({
            //     listProfile: listProfileTmp
            // })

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

            this.getListProfile()
        }
    },

    renderItem: function (item) {
        var sourceImg = (item.avatar && item.avatar.url != '') ? { uri: item.avatar.url } : require('../../../../image/avatar/ic_avatar2.jpg');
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
                <TouchableOpacity style={styles.avatarSubContainer} onPress={() => this.onPressAvatar(item)}>
                    <View style={{ height: 52, width: 52, borderColor: color, borderWidth: 1, borderRadius: 26, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 48, width: 48, borderRadius: 24 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={styles.nameContainer}>
                        <Text style={(item && item.active === 1) ? styles.name : styles.nameBanned}>{fullname}</Text>
                        <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                    </View>
                </TouchableOpacity>
                <View style={styles.commentSubContainer}>
                    {
                        (this.myId != item._id) ? (
                            (item && (typeof item.followed == 'undefined' || item.followed == 0)) ? (
                                (item.active === 1) ? (
                                    <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: '#80BAEA', padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressFollow(item._id)}>
                                        <Text style={{ fontSize: 14, color: '#80BAEA' }}>{'Theo dõi'}</Text>
                                    </TouchableOpacity>
                                ) : null
                            ) : (
                                    <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressFollow(item._id)}>
                                        <Text style={{ fontSize: 14, color: OHConfig.borderColor }}>{'Bỏ theo dõi'}</Text>
                                    </TouchableOpacity>
                                )
                        ) : null
                    }
                </View>
            </View>
        );
    },

    renderListView: function () {
        let dataSource = this.ds.cloneWithRows(this.state.listProfile);
        return (
            <ListView
                keyboardShouldPersistTaps='always'
                dataSource={dataSource}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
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
        this.getListProfile();
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    loadMoreData: function () {
        if (this.state.listProfile.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getListProfile();
        }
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
                <OHNullScreen text={'Chưa có dữ liệu'} />
            </ScrollView>
        );
    },

    renderFooter: function () {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <View style={{ width: widthScreen, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white' }}>
                <OHLoading />
            </View>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={7} number={10} />
        );
    },

    render() {
        let view = [];
        if (this.state.listProfile.length > 0) {
            view.push(this.renderListView());
        } else if (this.state.isLoading == true) {
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    }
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
        paddingVertical: 10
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
        backgroundColor: "white",
        justifyContent: 'flex-start',
        alignItems: 'center'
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
        fontWeight: '600'
    },

    nameBanned: {
        fontSize: 16,
        color: 'gray',
        fontWeight: '600'
    },

    follow: {
        fontSize: 14,
        color: '#80BAEA',
    }

})
module.exports = OHNewsFeedListProfileMain;
AppRegistry.registerComponent('OHNewsFeedListProfileMain', () => OHNewsFeedListProfileMain);
