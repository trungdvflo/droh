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
    ScrollView,
    Dimensions
} from 'react-native';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHView = require('../../../../component/OHView');
var OHConfig = require('../../../../controls/OHConfig');
var OHModel = require('../../../../controls/OHModel');
var OHContext = require('../../../../controls/OHContext');
var TimerMixin = require('react-timer-mixin');
var createReactClass = require('create-react-class');
var OHSocialNetworkTitle = require('../Avatar/OHSocialNetworkTitle');
var OHNullScreen = require('../../../../component/OHNullScreen');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNewsFeedListProfileSearch = createReactClass({

    myId: "",
    mixins: [TimerMixin],
    idAvatar: Math.random(),
    propTypes: {

    },

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (row1, row2) => row1 !== row2 });
        this.myId = this.props.myId;
        return {
            // dataSource: this.ds.cloneWithRows(this.props.dataUser),
            listProfile: this.props.dataUser,
            header: this.props.header,
            listUserType: []
        };
    },

    componentDidMount: function () {

    },

    async componentWillMount() {
        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            let temp = JSON.parse(result);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (newProps.dataUser != this.state.dataSource) {
            let newData = newProps.dataUser;
            if (newData.length > 0 && newData[0].username) { // fix: check data is USER
                this.setState({
                    listProfile: newProps.dataUser
                });
            }
        }
        if (newProps.header != this.state.header) {
            this.setState({
                header: newProps.header
            });
        }
    },

    // getListProfile: function () {
    //     this.setTimeout(() => { // FIX BackEnd not response
    //         this.setState({
    //             isLoading: false
    //         });
    //     }, 10000);
    //
    //     const { creatorId, onPressFlag } = this.state
    //     var listType = onPressFlag // likes || following || tofollow
    //     var uid = (onPressFlag == 'likes') ? this.props.parameters.postId : creatorId
    //     let url = `${OHConfig.ohDomainSocialNetwork}/api/profile/detail/${listType}/${uid}`;
    //     OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedListProfile);
    // },

    onDataReceivedListProfile: function (responseData) {
        var data = [];
        if (responseData.result == "true") {
            this.setState({
                listProfile: responseData.one_health_msg,
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressAvatar: function (profile) {
        if (profile && profile.active === 0) {
            var fullname = OHModel.getFullName(profile);
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thông báo",
                "Tài khoản '" + fullname + "' đã khoá. Bạn không thể xem thông tin người dùng này.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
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
            var listProfileTmp = this.state.listProfile;
            for (var i in listProfileTmp) {
                if (listProfileTmp[i]._id == _id) {
                    var dataReload = {
                        data: { creator: { _id: _id } },
                        type: 'follow',
                        action: responseData.one_health_msg.action
                    }
                    if (responseData && responseData.one_health_msg && responseData.one_health_msg.action) {
                        if (responseData.one_health_msg.action == "follow") {
                            listProfileTmp[i].followed = 1;
                        } else {
                            listProfileTmp[i].followed = 0;
                        }
                    }
                    OHReactToNative.broadcastData("reloadProfile", JSON.stringify(dataReload));
                    OHReactToNative.broadcastData("reloadListProfile", "");
                }

            } /// o day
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

            this.setState({
                listProfile: listProfileTmp,
            })

            // this.getListProfile()
        }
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
                <TouchableOpacity style={styles.avatarSubContainer} onPress={() => this.onPressAvatar(item)}>
                    <View style={{ height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 48, width: 48, borderRadius: 24 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={styles.nameContainer}>
                        <Text style={(item && item.active === 1) ? styles.name : styles.nameBanned} numberOfLines={1}>{fullname}</Text>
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

    renderListData: function () {
        let dataSource = this.ds.cloneWithRows(this.state.listProfile)
        return (
            <ListView
                renderHeader={() => {
                    if (this.state.header != null) {
                        return (this.state.header)
                    }
                }}
                dataSource={dataSource}
                renderRow={this.renderItem}
            />
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {(this.state.listProfile && this.state.listProfile.length > 0) ? this.renderListData() : null}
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

})
module.exports = OHNewsFeedListProfileSearch;
AppRegistry.registerComponent('OHNewsFeedListProfileSearch', () => OHNewsFeedListProfileSearch);
