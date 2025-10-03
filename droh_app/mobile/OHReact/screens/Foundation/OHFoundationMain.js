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
    Image,
    Dimensions,
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');

import VideoPlayer from 'react-native-video-player';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

const HEIGHT_VIDEO = (widthScreen / 1.78);

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHFoundationMain = createReactClass({

    idImage: 0,
    typeList: [
        { id: 0, text: 'Tài khoản DR.OH' },
        { id: 1, text: 'Điểm tích lũy' }
        // ,{ id: 2, text: 'Thẻ ATM' },{ id: 3, text: 'Thẻ CREDIT' },
    ],

    getInitialState: function () {
        return {

        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.NTOHF_MH_CHINH,{note:FacebookAppEventKeys.NTOHF})
        tracker.trackScreenView('Nạp tền vào quỹ OHF - Màn hình chính');
        // -------- ------------ ------------- -------------- --------------- ----------------------
        this.overwriteNavBar();
        this.idImage = Math.random();
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {
        this.stopVideo();
    },

    overwriteNavBar: function () {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/foundation/ic_history.png");
            route.onRightButtonPress = this.onPressRightButton;
            // navigator.replace(route);
        }
    },

    onPressRightButton: function () {
        this.stopVideo();
        this.props.navigator.push({
            title: "Lịch sử quyên góp",
            name: 'OHFoundationHistory',
            component: require('./OHFoundationHistory'),
            passProps: {
                parameters: {
                }
            }
        });
    },

    stopVideo: function () {
        if (this.player) {
            this.player.onStopPress();
        }
    },

    onPressWebView: function () {
        this.stopVideo();
        this.props.navigator.push({
            title: "dieuuoc.org",
            name: 'OHFoundationWebView',
            component: require('./OHFoundationWebView'),
            passProps: {
                parameters: {

                }
            }
        });
    },

    goToDetail: function(id){
        switch (id) {
            case 0:
                this.props.navigator.push({
                    title: 'Quyên góp với tài khoản DR.OH',
                    name: 'OHFoundationDetails',
                    component: require('./OHFoundationDetails'),
                    passProps: {
                        parameters: {
                            pointormoney: false
                        }
                    }
                });
                break;
            case 1:
                this.props.navigator.push({
                    title: 'Quyên góp với điểm tích lũy',
                    name: 'OHFoundationDetails',
                    component: require('./OHFoundationDetails'),
                    passProps: {
                        parameters: {
                            pointormoney: true
                        }
                    }
                });
                break;
            default:
        }
    },

    onPressType: function (id) {
        this.stopVideo();
        var meee = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                meee.goToDetail(id);
            } else {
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
        });
    },

    renderVideo: function () {
        return (
            <VideoPlayer
                ref={(ref) => { this.player = ref }}
                thumbnail={{ uri: (OHConfig.ohDomainData + "/foundation/default.png" + "?$" + this.idImage) }}
                resizeMode={'cover'}
                video={{ uri: (OHConfig.ohDomainData + "/foundation/intro.mp4") }}
                loop={false}
                endWithThumbnail={true}
                videoWidth={widthScreen}
                videoHeight={HEIGHT_VIDEO}
            />
        );
    },

    renderHeader: function () {
        return (
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 30, marginBottom: 20, paddingHorizontal: 20 }}>
                <TouchableOpacity onPress={() => this.onPressWebView()}>
                    <Image style={{ width: 200, height: 60, resizeMode: 'cover' }} source={require('../../image/foundation/ic_ohf_full.png')} />
                </TouchableOpacity>
                <Text style={{ textAlign: 'center', fontSize: 16, color: OHConfig.textColor, marginTop: 10 }}>{"CÙNG ONE HEALTH FOUNDATION"}</Text>
                <Text style={{ textAlign: 'center', fontSize: 14, color: OHConfig.secondTextColor, fontStyle: "italic" }}>{"THẮP SÁNG ƯỚC MƠ CỦA HÀNG TRIỆU GIA ĐÌNH VIỆT"}</Text>
                <View style={{ height: 1, backgroundColor: OHConfig.secondTextColor, width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginTop: 20 }} />
            </View>
        );
    },

    renderType: function () {
        var view = [];
        for (var i = 0; i < this.typeList.length; i++) {
            view.push(this.renderItem(this.typeList[i]));
        }
        return (
            <View style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 20, flexWrap: 'wrap' }}>
                {view}
            </View>
        );
    },

    renderItem: function (item) {
        return (
            <TouchableOpacity onPress={() => this.onPressType(item.id)} style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: "#1fc8a9", borderRadius: 5, width: (widthScreen - (OHConfig.marginHorizontalApp * 2) - 10) / 2, height: 60, marginBottom: 10 }}>
                <Text style={{ textAlign: 'center', fontSize: 18, color: "white", fontWeight: 'bold' }}>{item.text}</Text>
            </TouchableOpacity>
        );
    },

    renderBody: function () {
        return (
            <View style={{ backgroundColor: "white" }}>
                {this.renderHeader()}
                <Text style={{ textAlign: 'left', fontSize: 13, color: "#373737", marginBottom: 10, marginLeft: 20 }}>{"Chọn hình thức quyên góp phù hợp với bạn"}</Text>
                {this.renderType()}
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ backgroundColor: "white" }}>
                <ScrollView style={styles.containerRoot} keyboardShouldPersistTaps='always'>
                    {this.renderVideo()}
                    {this.renderBody()}
                </ScrollView>
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white',
    },
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHFoundationMain;
AppRegistry.registerComponent('OHFoundationMain', () => OHFoundationMain);
