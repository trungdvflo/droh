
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
    TouchableHighlight,
    TouchableOpacity,
    Platform,
    Dimensions,
    Text
} from 'react-native';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHContext = require('../../../../controls/OHContext');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
import OHHelper from '../../../../utils/OHHelper';
var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

import PropTypes from 'prop-types';

var OHSocialNetworkStatus = createReactClass({

    mixins: [TimerMixin],
    usernameTagSelected: "",

    propTypes: {
        onPressReadMore: PropTypes.func,
        textSize: PropTypes.number,
        text: PropTypes.string,
        color: PropTypes.string,
        collapse: PropTypes.bool
    },

    getInitialState: function () {
        return {
        };
    },

    componentWillMount: function () {
        
    },

    componentDidMount: function () {
        
    },

    onRightButtonPress: function () {

    },

    onPressHashtag: function (text) {
        let hashtag = text.replace('#', '')
        if (this.props.hashtagRoot && this.props.hashtagRoot === hashtag) {
            console.log('existing filter with this hashtag before')
            OHReactToNative.broadcastData("LayoutAnimation", JSON.stringify({ postId: this.props.postData._id })); // to socialnetworkmain
        } else {
            // check co hashtag
            OHContext.startActivity("OHSocialNetworkHashtagRoot", { hashtag: hashtag });
        }
    },

    onPressTagUser: function (user) {
        console.log('onPress User Tagged ' + user._id);
        this.usernameTagSelected = user.text;
        this.getSocialProfile(user._id);
    },

    getSocialProfile: function (id) {
        this.ohView.showProgressBar();
        this.setTimeout(() => { // FIX BackEnd not response
            this.ohView.hideProgressBar();
        }, 10000);

        let url = OHConfig.ohDomainSocialNetwork + '/api'
        var _body = {
            "query": `{ Profile (_id : \"${id}\") { _id first_name last_name active } }`
        }
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedSocialProfile);
    },

    onDataReceivedSocialProfile: function (responseData) {
        this.ohView.hideProgressBar();
        if (responseData && responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.Profile) {
            let profile = responseData.one_health_msg.Profile;
            if (profile.active === 1) {
                this.props.navigator.push({
                    title: 'Trang cá nhân',
                    name: 'OHSocialNetworkProfileMain',
                    component: require('../Profile/OHSocialNetworkProfileMain'),
                    passProps: {
                        parameters: {
                            profile: {
                                creatorId: profile._id
                            }
                        }
                    },
                });
            } else {
                this.setTimeout(() => {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Tài khoản '" + this.usernameTagSelected + "' đã khoá. Bạn không thể xem thông tin người dùng này.",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );}
                }, 500);
            }
        }
    },

    render() { // hello hashtag
        var { postData, color, collapse } = this.props;
        let tagIds = postData.tagIds ? postData.tagIds : [];
        var content = postData.content;

        var partsCollapse = OHHelper.parseStringToArrayIndex(content.slice());

        var shortText = "";
        if (collapse) {
            if (partsCollapse.length > 67) {
                shortText = partsCollapse.splice(0, 67);
                let last = (shortText[shortText.length - 1].text + '...')
                shortText[shortText.length - 1].text = last;
                content = shortText;
            } else {
                collapse = false;
                content = partsCollapse;
            }
        } else {
            content = partsCollapse;
        }

        let parts = content;
        // highlight hashtags & users tagged
        parts = parts.map((text, i) => {
            if (/^#[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(text.text) && text.text.length > 1) {
                return <Text style={{ color: OHConfig.hashtagColor, fontSize: 16 }} onPress={() => this.onPressHashtag(text.text)}>{text.text}</Text>;
            } else {
                let styleItem = { fontSize: 16, color: OHConfig.textColor};
                if(text.text.includes("\n")){
                    styleItem = { width: widthScreen, height: 0};
                }
                if (tagIds.length > 0) {
                    for (var index in tagIds) {
                        if (tagIds[index].start <= text.indexFrom && tagIds[index].end - 1 >= text.indexTo) {
                            return (<Text style={{ color: OHConfig.usertagColor, fontWeight: 'bold', fontSize: 16 }} onPress={() => this.onPressTagUser(tagIds[index])}>{text.text}</Text>);
                        }
                    }
                    return <Text style={styleItem}>{text.text}</Text>;
                }
                return <Text style={styleItem}>{text.text}</Text>;
            }
        });

        if (collapse) {
            return (
                <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false}>
                    <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: 'white', paddingHorizontal: 20, paddingBottom: 20 }}>
                        {parts}
                        <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{' '}</Text>
                        <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{'Đọc tiếp'}</Text>
                    </View>
                </OHView>
            );
        } else {
            return (
                <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false}>
                    <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: 'white', paddingHorizontal: 20, paddingBottom: 20 }}>
                        {parts}
                    </View>
                </OHView>
            );
        }
    },
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHSocialNetworkStatus;
AppRegistry.registerComponent('OHSocialNetworkStatus', () => OHSocialNetworkStatus);
