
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
    ImageBackground,
    ScrollView,
    RefreshControl,
    ListView,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext')

var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import SmartImageBackground from '../../../../component/SmartImageBackground';

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkFollowSuggest = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            suggest: this.props.suggest
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    onPressFollow: function (userID) {
        var Me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                OHContext.startActivity("OHSocialNetworkFollowRoot", { userID });
            } else {
                Me.ohView.showAlert(
                    "Thông báo",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Vui lòng cập nhật để tiếp tục.",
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

    renderItem: function () {
        let data = this.state.suggest;

        let id1 = (data[0] && data[0]._id) ? data[0]._id : "";
        let url1 = (data[0] && data[0].avatar && data[0].avatar.url) ? data[0].avatar.url : '';
        let name1 = (data[0]) ? OHModel.getFullName(data[0]) : '';

        let id2 = (data[1] && data[1]._id) ? data[1]._id : "";
        let url2 = (data[1] && data[1].avatar && data[1].avatar.url) ? data[1].avatar.url : '';
        let name2 = (data[1]) ? OHModel.getFullName(data[1]) : '';

        let id3 = (data[2] && data[2]._id) ? data[2]._id : "";
        let url3 = (data[2] && data[2].avatar && data[2].avatar.url) ? data[2].avatar.url : '';
        let name3 = (data[2]) ? OHModel.getFullName(data[2]) : '';

        let id4 = (data[3] && data[3]._id) ? data[3]._id : "";
        let url4 = (data[3] && data[3].avatar && data[3].avatar.url) ? data[3].avatar.url : '';
        let name4 = (data[3]) ? OHModel.getFullName(data[3]) : '';

        let widthhh = ((widthScreen - 40) / 4);
        if (widthhh > 100) {
            widthhh = 100;
        }

        return (
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: widthScreen, paddingBottom: 10 }}>
                <SmartImageBackground style={{ marginRight: 10, width: widthhh, height: 120, justifyContent: 'center', alignItems: 'center' }} borderRadius={5} source={(url1 != '') ? { uri: url1 } : require('../../../../image/socialnetwork/bg_suggest_1.jpg')} blurRadius={(Platform.OS === 'android') ? 7 : 20}>
                    <TouchableOpacity style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.borderColor, justifyContent: 'center', alignItems: 'center' }} onPress={() => { this.onPressFollow(id1) }}>
                        <Image style={styles.profile} source={(url1 != '') ? { uri: url1 } : require('../../../../image/avatar/ic_avatar2.jpg')} />
                    </TouchableOpacity>
                    <Text style={{ position: 'absolute', top: 90, fontSize: 12, color: 'white', textAlign: 'center', paddingHorizontal: 4 }} numberOfLines={1}>{name1}</Text>
                </SmartImageBackground>
                <SmartImageBackground style={{ marginRight: 10, width: widthhh, height: 120, justifyContent: 'center', alignItems: 'center' }} borderRadius={5} source={(url2 != '') ? { uri: url2 } : require('../../../../image/socialnetwork/bg_suggest_2.jpg')} blurRadius={(Platform.OS === 'android') ? 7 : 20}>
                    <TouchableOpacity style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.borderColor, justifyContent: 'center', alignItems: 'center' }} onPress={() => { this.onPressFollow(id2) }}>
                        <Image style={styles.profile} source={(url2 != '') ? { uri: url2 } : require('../../../../image/avatar/ic_avatar2.jpg')} />
                    </TouchableOpacity>
                    <Text style={{ position: 'absolute', top: 90, fontSize: 12, color: 'white', textAlign: 'center', paddingHorizontal: 4 }} numberOfLines={1}>{name2}</Text>
                </SmartImageBackground>
                <SmartImageBackground style={{ marginRight: 10, width: widthhh, height: 120, justifyContent: 'center', alignItems: 'center' }} borderRadius={5} source={(url3 != '') ? { uri: url3 } : require('../../../../image/socialnetwork/bg_suggest_1.jpg')} blurRadius={(Platform.OS === 'android') ? 7 : 20}>
                    <TouchableOpacity style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.borderColor, justifyContent: 'center', alignItems: 'center' }} onPress={() => { this.onPressFollow(id3) }}>
                        <Image style={styles.profile} source={(url3 != '') ? { uri: url3 } : require('../../../../image/avatar/ic_avatar2.jpg')} />
                    </TouchableOpacity>
                    <Text style={{ position: 'absolute', top: 90, fontSize: 12, color: 'white', textAlign: 'center', paddingHorizontal: 4 }} numberOfLines={1}>{name3}</Text>
                </SmartImageBackground>
                <SmartImageBackground style={{ width: widthhh, height: 120, justifyContent: 'center', alignItems: 'center' }} borderRadius={5} source={(url4 != '') ? { uri: url4 } : require('../../../../image/socialnetwork/bg_suggest_2.jpg')} blurRadius={(Platform.OS === 'android') ? 7 : 20}>
                    <TouchableOpacity style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: OHConfig.borderColor, justifyContent: 'center', alignItems: 'center' }} onPress={() => { this.onPressFollow(id4) }}>
                        <Image style={styles.profile} source={(url4 != '') ? { uri: url4 } : require('../../../../image/avatar/ic_avatar2.jpg')} />
                    </TouchableOpacity>
                    <Text style={{ position: 'absolute', top: 90, fontSize: 12, color: 'white', textAlign: 'center', paddingHorizontal: 4 }} numberOfLines={1}>{name4}</Text>
                </SmartImageBackground>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false}>
                <View style={{ flexDirection: 'column', marginBottom: 10, backgroundColor: 'white' }}>
                    <View style={{ flexDirection: 'row', width: widthScreen, height: 20, marginVertical: 10 }}>
                        <Text style={{ flex: 1, marginLeft: 10, color: OHConfig.secondTextColor, fontSize: 14 }}>{'Gợi ý theo dõi'}</Text>
                        <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginRight: 10 }} onPress={() => this.onPressFollow()}>
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'Xem thêm'}</Text>
                            <Image style={{ marginLeft: 5, width: 14, height: 14 }} source={require('../../../../image/homepage/ic_next_oh.png')} />
                        </TouchableOpacity>
                    </View>
                    {this.renderItem()}
                </View>
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        marginBottom: 10,
    },
    profile: {
        height: 48,
        width: 48,
        borderRadius: 24
    }
});

module.exports = OHSocialNetworkFollowSuggest;
AppRegistry.registerComponent('OHSocialNetworkFollowSuggest', () => OHSocialNetworkFollowSuggest);
