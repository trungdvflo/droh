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
    NativeModules
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSelect = require('../../component/OHSelect');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');

const IS_IOS = Platform.OS === 'ios';
const entryBorderRadius = 8;

import CarouselPager from 'react-native-carousel-pager';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHLixiHistorySend = require('./OHLixiHistorySend');
var OHLixiHistoryRecv = require('./OHLixiHistoryRecv');

var ScrollableTabView   = require('react-native-scrollable-tab-view');

var backgroundTab = '#DE4C4A';
var TabLineStyle = {backgroundColor: 'white', height: 5};
var ColorTextTabSelected = 'white';
var ColorTextTabUnSelected = 'white';

var OHLixiHistory = createReactClass({

    getInitialState: function () {
        return {

        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LI_XI_MH_LICH_SU_LI_XI,{note:FacebookAppEventKeys.MH})
        tracker.trackScreenView('Li xi - Màn hình lịch sử lì xì');
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    renderBaoLixiItem: function (item) {
        return (
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Image style={{ width: widthScreen - 60, height: widthScreen - 60, resizeMode: 'stretch' }} source={item.img} />
            </View>
        );
    },

    renderBaoLixi: function () {

        var view = [];
        for (var i = 0; i < this.baoLixiList.length; i++) {
            view.push(this.renderBaoLixiItem(this.baoLixiList[i]));
        }

        return (
            <View style={{ backgroundColor: "#4DF30909", width: widthScreen, height: widthScreen}}>
                <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: widthScreen, height: widthScreen, resizeMode: 'stretch' }} source={require('../../image/lixi/baomomo/bao1.png')} />
                </View>
            </View>
        );
    },

    renderDetailsAvatar: function () {

        let color = OHConfig.borderColor;
        let uriAvatar = "";

        return (
            <View style={{top: 0, left: 0, position: 'absolute', marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: widthScreen}}>
                <View style={{height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center'}}>
                    <CachedImage style={{height: 48, width: 48, borderRadius: 24}} source={(uriAvatar && uriAvatar != '') ? { uri: (uriAvatar + "?$" + this.idAvatar) } : require('../../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                </View>
            </View>
        );
    },

    renderDetailsInfo: function () {
        return (
            <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', width: widthScreen - 40, marginHorizontal: 20, borderRadius: 5, backgroundColor: 'white', marginTop: 36, marginBottom: 20, paddingBottom: 20}}>
                <View style={{flex: 1, marginTop: 40, width: widthScreen - 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{ fontSize: 20, color: "black", }}>{"Vinh Đặng"}</Text>
                </View>
                <View style={{width: widthScreen - 40, paddingLeft: 20}}>
                    <Text style={{ fontSize: 18, color: "#999999", }}>{"Quà lì xì"}</Text>
                </View>
                <View style={{flex: 1, width: widthScreen - 40, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{ fontSize: 36, color: "red", }}>{"200,000đ"}</Text>
                </View>
                <View style={{flex: 1, width: widthScreen - 40, borderTopWidth: 1, paddingTop: 10, paddingHorizontal: 10, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{ fontSize: 20, color: "#999999", }}>{"Một nụ cười cho lòng thêm ấm áp. Một ánh mắt cho hạnh phúc tràn đầy."}</Text>
                </View>
            </View>
        );
    },

    renderDetails: function () {
        return (
            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', width: widthScreen}}>
                {this.renderDetailsInfo()}
                {this.renderDetailsAvatar()}
            </View>
        );
    },

    renderBody: function () {
        return (
            <View style={{ flex: 1 }}>
                <ScrollableTabView
                      style={styles.container}
                      tabBarUnderlineStyle={TabLineStyle}
                      tabBarBackgroundColor={backgroundTab}
                      tabBarActiveTextColor={ColorTextTabSelected}
                      tabBarInactiveTextColor={ColorTextTabUnSelected}>
                      <View style={{flex:1}} tabLabel="Đã gửi">
                          <OHLixiHistorySend navigator={this.props.navigator}/>
                      </View>
                      <View style={{flex:1}} tabLabel="Đã nhận">
                          <OHLixiHistoryRecv navigator={this.props.navigator}/>
                      </View>
                  </ScrollableTabView>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {this.renderBody()}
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
    slider: {
        marginTop: 15,
        overflow: 'visible' // for custom animations
    },
    sliderContentContainer: {
        paddingVertical: 10 // for custom animation
    },
    image: {
        ...StyleSheet.absoluteFillObject,
        resizeMode: 'cover',
        borderRadius: IS_IOS ? entryBorderRadius : 0,
        borderTopLeftRadius: entryBorderRadius,
        borderTopRightRadius: entryBorderRadius,
        backgroundColor: "red",
        width: widthScreen,
        height: widthScreen
    },
    imageContainer: {
        flex: 1,
        marginBottom: IS_IOS ? 0 : -1, // Prevent a random Android rendering issue
        backgroundColor: 'white',
        borderTopLeftRadius: entryBorderRadius,
        borderTopRightRadius: entryBorderRadius
    },
    imageContainerEven: {
        backgroundColor: "black"
    },
});

module.exports = OHLixiHistory;
AppRegistry.registerComponent('OHLixiHistory', () => OHLixiHistory);
