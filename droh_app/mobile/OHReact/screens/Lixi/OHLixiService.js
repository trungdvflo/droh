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
    ListView,
    ImageBackground
} from 'react-native';
var TimerMixin = require('react-timer-mixin');

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHSelect = require('../../component/OHSelect');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');

var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';

const IS_IOS = Platform.OS === 'ios';
const entryBorderRadius = 8;

import CarouselPager from 'react-native-carousel-pager';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
const BOX_HEIGHT = (widthScreen - 40) / 3;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

const WIDTH_CATA = 90;
const HEIGHT_CATA = 60;

var OHLixiService = createReactClass({

    mixins: [TimerMixin],
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    textSearch: '',

    getInitialState: function () {
        return {
            dataCataJson: [],
            cataSelected: "59c7614285e41690d99d9e68", // default dich vu noi bat
            listData: [],
            isLoading: true,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LI_XI_MH_SERVICE_LI_XI,{note:FacebookAppEventKeys.MH})
        tracker.trackScreenView('Li xi - Màn hình service lì xì');

        // this.setTimeout(() => {
        //     this.getCataJson();
        // }, 1500);
        this.getCataJson();
    },

    componentDidMount: function () {
        let { parameters = {} } = this.props;
        let { cataSelectedDeepLink } = parameters;
        this.setTimeout(() => {
            this.sendMsgToBackendListService();
            this.scrollViewCata.scrollTo({ x: WIDTH_CATA * cataSelectedDeepLink, y: 0, animated: true });
        }, 800);
        console.log('scrollVieCata__', this.scrollViewCata);
    },

    componentWillUnmount: function () {

    },

    async getCataJson() {
        let { parameters = {} } = this.props;
        let { cataSelectedDeepLink } = parameters;
        
        let result = await AsyncStorage.getItem('SERVICESCATAJSON');
        if (result) {
            var dataCataJson = JSON.parse(result);
            let selected = cataSelectedDeepLink ? dataCataJson[cataSelectedDeepLink]._id : dataCataJson[0]._id;
            this.setState({
                dataCataJson: dataCataJson,
                cataSelected: (dataCataJson.length > 0) ? selected : "",
            });
        }
    },

    onPressCataItem: function (data) {
        var index = this.state.dataCataJson.indexOf(data) + 1;
        var max = (this.state.dataCataJson.length * WIDTH_CATA) - (widthScreen - 20);
        var xTmp = (WIDTH_CATA * (index - 1) + WIDTH_CATA / 2) - ((widthScreen - 20) / 2);
        var x = 0;
        if (xTmp < 0) {
            x = 0;
        } else if (xTmp > max) {
            x = max;
        } else {
            x = xTmp;
        }
        this.scrollViewCata.scrollTo({ x: x, y: 0, animated: true });
        this.setState({
            cataSelected: data._id,
            isLoading: true,
            listData: []
        }, () => {
            this.scrollToTopServices();
            this.pageCount = 1;
            this.sendMsgToBackendListService();
        });
    },

    scrollToTopServices: function () {
        if (this.refs.scrollViewForServices) {
            this.refs.scrollViewForServices.scrollTo({ x: 0, y: 0, animated: true });
        }
    },

    sendMsgToBackendListService: function () {
        var url = "";
        if (this.textSearch == "") {
            url = OHConfig.ohDomain + '/healthService?categorytype=' + this.state.cataSelected + '&page=' + this.pageCount + '&limit=20';
        } else {
            url = OHConfig.ohDomain + '/healthService?categorytype=' + this.state.cataSelected + '&search=' + this.textSearch + '&page=' + this.pageCount + '&limit=20';
        }
        //url = OHConfig.ohDomain + '/lucky-money/service?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListService);
    },

    onDataReceivedListService: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let arrResponse = responseData.one_health_msg;
            let arrTemp = [];
            if (this.pageCount > 1) {
                // ------ check dup load more
                let filterData = arrResponse; // important : change filterData => to change responseData.one_health_msg
                let oldData = this.state.listData;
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
                arrTemp = this.state.listData.concat(filterData);
            } else {
                arrTemp = arrResponse;
            }

            if (arrResponse.length == 20) {
                this.hasMore = true;
            } else {
                this.hasMore = false;
            }

            this.setState({
                listData: arrTemp,
                isLoading: false
            });
        } else {
            this.hasMore = false;
            this.setState({
                isLoading: false
            });
        }
    },

    renderCata: function () {
        var view = [];
        if (this.state.dataCataJson) {
            for (var i in this.state.dataCataJson) {
                view.push(this.renderCataItem(this.state.dataCataJson[i]));
            }
            return (
                <View style={{ flexDirection: 'row', height: HEIGHT_CATA, width: widthScreen, backgroundColor: 'white', marginVertical: 7 }}>
                    <ScrollView
                        ref={ref => this.scrollViewCata = ref}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        style={{ height: HEIGHT_CATA, backgroundColor: 'white' }}>
                        {view}
                    </ScrollView>
                </View>
            );
        }
    },

    renderCataItem: function (data) {
        return (
            <View style={{ flexDirection: 'column', height: HEIGHT_CATA, width: WIDTH_CATA }}>
                <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 7 }} onPress={() => this.onPressCataItem(data)}>
                    <Image style={{ width: 25, height: 25, resizeMode: 'cover', tintColor: (this.state.cataSelected === data._id) ? OHConfig.OHColor : OHConfig.secondTextColor }} source={{ uri: ((data && data.icon && data.icon.url) ? data.icon.url : "") }} />
                    <Text numberOfLines={1} style={{ width: 90, height: 25, marginTop: 2, color: (this.state.cataSelected === data._id) ? OHConfig.OHColor : OHConfig.secondTextColor, textAlign: 'center', fontSize: 14 }}>{data.name}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    // onPressServiceItem: function (item) {
    //     if (item != null && item._id != null) {
    //         this.props.navigator.pop();
    //         this.props.parameters.serviceSelected(item);
    //     }
    // },

    onPressServiceItem: function (item) {
        console.log('onPressServiceItem____', item);

        let { parameters } = this.props;
        let lixiScreen = parameters && parameters.lixiScreen ? true : false;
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
                        getConfirmServiceData: parameters.getConfirmServiceData,
                        lixiScreen
                    }
                },
            });
        }
    },

    renderServiceItem: function (data, sectionID, rowID) {
        if (data.isLoading) {
            return this.renderLoading();
        } else if (data.isEmpty) {
            return this.renderEmpty();
        }
        let marginBot = 10;
        if (rowID == this.state.listData.length - 1) {
            marginBot = 30;
        }
        return (
            <View style={{ marginBottom: marginBot, marginHorizontal: 20 }}>
                <TouchableOpacity onPress={() => this.onPressServiceItem(data)}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', borderRadius: 10, overflow: 'hidden' }}>
                        <ImageBackground style={{ flex: 2, height: BOX_HEIGHT }} source={{ uri: ((data && data.service_img && data.service_img.url) ? (data.service_img.url) : "") }} >
                            <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}></View>
                        </ImageBackground>
                        <View style={{ flex: 1, height: BOX_HEIGHT, paddingHorizontal: 5, flexDirection: 'column', justifyContent: 'center', backgroundColor: OHConfig.OHColor }}>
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

    renderService() {
        let arrData = [];
        let dataSource = null;
        if (this.state.listData.length > 0) {
            dataSource = this.ds.cloneWithRows(this.state.listData);
        } else if (this.state.isLoading) {
            arrData.push({ isLoading: true });
            dataSource = this.ds.cloneWithRows(arrData);
        } else {
            arrData.push({ isEmpty: true });
            dataSource = this.ds.cloneWithRows(arrData);
        }
        return (
            <View style={{ flex: 1, backgroundColor: 'white' }}>
                <ListView
                    ref="ListView"
                    initialListSize={200} // important
                    style={styles.container}
                    dataSource={dataSource}
                    renderRow={(rowData, sectionID, rowID) => this.renderServiceItem(rowData, sectionID, rowID)}
                />
            </View>
        );
    },

    loadMoreData: function () {
        console.log('loadMoreData');
        if (this.state.listData.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendListService();
        }
    },

    renderEmpty: function () {
        return (
            <View style={{ flex: 1 }}>
                <OHNullScreen text={'Chưa có dịch vụ'} backgroundColor={'white'} />
            </View>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={6} number={6} />
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {this.renderCata()}
                {this.renderService()}
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: "white"
    },
    container: {
        flex: 1,
        width: widthScreen,
        paddingTop: 20,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "white"
    },
});

module.exports = OHLixiService;
AppRegistry.registerComponent('OHLixiService', () => OHLixiService);
