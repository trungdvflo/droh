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
    ImageBackground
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

var OHLixiReceive = createReactClass({

    baoLixiList: [
        { id: 0, img: require('../../image/lixi/baomomo/bao1.png') },
        { id: 1, img: require('../../image/lixi/baomomo/bao2.png') },
        { id: 3, img: require('../../image/lixi/baomomo/bao4.png') },
        { id: 4, img: require('../../image/lixi/baomomo/bao5.png') },
        { id: 5, img: require('../../image/lixi/baomomo/bao6.png') }
    ],

    getInitialState: function () {
        return {
            wish: "",
            imageLuckyMoney: {},
            fromUser: {}
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LI_XI_MH_NHAN_LI_XI,{note:FacebookAppEventKeys.MH})
        tracker.trackScreenView('Li xi - Màn hình nhận lì xì');
        
    },

    stringToJSON: function(parameters){
        if(typeof parameters === 'string'){
            return JSON.parse(parameters);
        }
        return parameters;
    },

    sendMsgToBackendGetDetailEnvelope: function () {
      let { parameters } = this.props;
      parameters = this.stringToJSON(parameters);
      let { detailLuckyMoney } = parameters;
      const lixiId = detailLuckyMoney && detailLuckyMoney.lixiId ? detailLuckyMoney.lixiId : null;
      let url = OHConfig.ohDomain + '/lucky-money/envelope/' + lixiId;
      if(lixiId !== null){
        OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedDetailEnvelope)
      }
    },

    sendMsgToBackendGetDetailLuckyMoneyHis: function () {
        let { parameters } = this.props;
        parameters = this.stringToJSON(parameters);
        let { detailLuckyMoney } = parameters;
        const _id = detailLuckyMoney && detailLuckyMoney._id ? detailLuckyMoney._id : null;
        let url = OHConfig.ohDomain + '/lucky-money/history/' + _id;
        if(_id !== null){
            OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedDetailLuckyMoneyHis)
        }
      },

      onDataReceivedDetailLuckyMoneyHis: function(responseData){
        if(responseData && responseData.one_health_msg){
            if(responseData.one_health_msg.fromUser){
                this.setState({fromUser: responseData.one_health_msg.fromUser});
            }
        }
      },

      onDataReceivedDetailEnvelope: function(responseData){
        this.setState({
            imageLuckyMoney: {uri: OHConfig.ohDomainNonPort + responseData.one_health_msg.imageUrl}
        });
    },

    componentDidMount: function () {
        this.sendMsgToBackendGetDetailEnvelope();
        this.sendMsgToBackendGetDetailLuckyMoneyHis();
    },

    componentWillUnmount: function () {

    },

    onPressRightButton: function () {
        // this.props.navigator.push({
        //     title: "Lịch sử lì xì",
        //     name: 'OHLixiHistory',
        //     component: require('./OHLixiHistory'),
        //     passProps: {
        //         parameters: {
        //         }
        //     }
        // });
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
        let {parameters} = this.props;
        parameters = this.stringToJSON(parameters);
        var data = parameters.isService;
        return (
            <View style={{ backgroundColor: "#4DF30909", width: widthScreen, height: widthScreen}}>
                <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    {/* <Image style={{ width: widthScreen, height: widthScreen, resizeMode: 'stretch' }} source={data ? require('../../image/lixi/baomomo/bao4.png') : require('../../image/lixi/baomomo/bao1.png')} /> */}
                    <Image style={{ width: widthScreen, height: widthScreen, resizeMode: 'stretch' }} source={this.state.imageLuckyMoney} />
                </View>
            </View>
        );
    },

    renderDetailsAvatar: function () {

        let color = OHConfig.borderColor;
        const {fromUser} = this.state;
        let uriAvatar = fromUser && fromUser.avatar ? fromUser.avatar.url : "";

        return (
            <View style={{top: 0, left: 0, position: 'absolute', marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: widthScreen}}>
                <View style={{height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center'}}>
                    <CachedImage style={{height: 48, width: 48, borderRadius: 24}} source={(uriAvatar && uriAvatar != '') ? { uri: (OHConfig.ohDomainNonPort + "/" + uriAvatar) } : require('../../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                </View>
            </View>
        );
    },

    renderDetailsInfo: function () {
        let {parameters} = this.props;
        parameters = this.stringToJSON(parameters);
        let {detailLuckyMoney} = parameters;
        const {fromUser} = this.state;
        const username = OHModel.getFullName(fromUser);
        const amount = detailLuckyMoney && detailLuckyMoney.amount ? detailLuckyMoney.amount : '';
        const message = detailLuckyMoney && detailLuckyMoney.message ? detailLuckyMoney.message : '';
        return (
            <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', width: widthScreen - 40, marginHorizontal: 20, borderRadius: 5, backgroundColor: 'white', marginTop: 36, marginBottom: 20, paddingBottom: 20}}>
                <View style={{flex: 1, marginTop: 40, width: widthScreen - 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{ fontSize: 20, color: "black", }}>{username}</Text>
                </View>
                <View style={{width: widthScreen - 40, paddingLeft: 20}}>
                    <Text style={{ fontSize: 18, color: "#999999", }}>{"Quà lì xì"}</Text>
                </View>
                <View style={{flex: 1, width: widthScreen - 40, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{ fontSize: 36, color: "red", }}>{OHModel.formatNumberToMoney(amount) + 'đ'}</Text>
                </View>
                <View style={{flex: 1, width: widthScreen - 40, borderTopWidth: 1, paddingTop: 10, paddingHorizontal: 20, borderColor: OHConfig.borderColor, flexDirection: 'row'}}>
                    <Text style={{ fontSize: 20, color: "#999999", }}>{message}</Text>
                </View>
            </View>
        );
    },

    onPressItem: function (item) {
        let {parameters} = this.props;
        parameters = this.stringToJSON(parameters);
        let lixiScreen = parameters && parameters.lixiScreen ? true : false;
        let typeLixiScreen = parameters && parameters.typeLixiScreen;
        let detailLuckyMoney = parameters && parameters.detailLuckyMoney;
        if (item != null && item._id != null) {
            this.props.navigator.push({
                title: "Chi tiết dịch vụ",
                name: 'OHServicesDetails',
                component: require('../Main/Services/OHServicesDetails'),
                passProps: {
                    parameters: {
                        id: item._id,
                        hideButtonRegister: false,
                        hideOHServicesInfoUsed: true,
                        //getConfirmServiceData: parameters.getConfirmServiceData,
                        lixiScreen,
                        typeLixiScreen,
                        detailLuckyMoney
                    }
                },
            });
        }
    },

    renderServiceItems: function(serviceId) {
        //let data = JSON.parse(this.dataService);
        let data = serviceId;
        return (
            <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: widthScreen - 80, paddingVertical: 20, paddingLeft: 20, marginRight: 20}}>
                <TouchableOpacity onPress={() => this.onPressItem(data)}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', borderRadius: 10, width: widthScreen - 80, overflow: 'hidden'}}>
                        <ImageBackground style={{ flex: 2, height: 100 }} source={{ uri: ((data && data.service_img && data.service_img.url) ? (OHConfig.ohDomainNonPort +'/'+ data.service_img.url) : "") }} >
                            <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}></View>
                        </ImageBackground>
                        <View style={{ flex: 1, height: 100, paddingHorizontal: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundColor: OHConfig.OHColor }}>
                            <Text numberOfLines={2} style={{ color: 'white', fontWeight: 'bold', fontSize: 14, textAlign: 'center' }}>{data.title}</Text>
                            <View style={{ flexDirection: 'column', alignItems: 'center', marginTop: 5 }}>
                            <Text numberOfLines={1} style={{ paddingHorizontal: 5, color: 'white', fontSize: 14, fontWeight: 'bold', borderColor: 'white', borderWidth: 1, borderRadius: 10 }}>{OHModel.formatNumberToMoney(data.price) + "đ"}</Text>
                            {
                                data.originPrice ? (
                                    <Text style={{ marginTop: 4, color: 'white', fontSize: 12, textDecorationLine: 'line-through' }}>{OHModel.formatNumberToMoney(data.originPrice) + "đ"}</Text>
                                ) : null
                            }
                        </View>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderDetailsInfoService: function () {
        let {parameters} = this.props;
        parameters = this.stringToJSON(parameters);
        const {detailLuckyMoney} = parameters;
        const {fromUser} = this.state;
        const username = OHModel.getFullName(fromUser);
        const {serviceId} = detailLuckyMoney;
        let {message = ''} = detailLuckyMoney;
        return (
            <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', width: widthScreen - 40, marginHorizontal: 20, borderRadius: 5, backgroundColor: 'white', marginTop: 36, marginBottom: 20, paddingBottom: 20}}>
                <View style={{flex: 1, marginTop: 40, width: widthScreen - 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{ fontSize: 20, color: "black", }}>{username}</Text>
                </View>
                <View style={{width: widthScreen - 40, paddingLeft: 20}}>
                    <Text style={{ fontSize: 18, color: "#999999", }}>{"Quà lì xì"}</Text>
                </View>
                <View style={{marginLeft: 10}}>
                    {this.renderServiceItems(serviceId)}
                </View>
                <View style={{flex: 1, width: widthScreen - 40, borderTopWidth: 1, paddingTop: 10, paddingHorizontal: 20, borderColor: OHConfig.borderColor, flexDirection: 'row'}}>
                    <Text style={{ fontSize: 20, color: "#999999", }}>{`${message}`}</Text>
                </View>
            </View>
        );
    },

    renderDetails: function () {
        let {parameters} = this.props;
        parameters = this.stringToJSON(parameters);
        var data = parameters.isService;

        return (
            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', width: widthScreen}}>
                {data ? this.renderDetailsInfoService() : this.renderDetailsInfo()}
                {this.renderDetailsAvatar()}
            </View>
        );
    },

    renderBody: function () {
        return (
            <View style={{ flex: 1, backgroundColor: "rgba(184, 0, 0, 0.2)" }}>
                {this.renderBaoLixi()}
                {this.renderDetails()}
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ backgroundColor: "rgba(184, 0, 0, 0.2)" }}>
                <ScrollView style={styles.containerRoot} keyboardShouldPersistTaps='always'>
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

module.exports = OHLixiReceive;
AppRegistry.registerComponent('OHLixiReceive', () => OHLixiReceive);
