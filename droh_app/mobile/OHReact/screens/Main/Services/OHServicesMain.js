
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
    TouchableWithoutFeedback,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    RefreshControl,
    ListView,
    ImageBackground
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var OHNullScreen = require('../../../component/OHNullScreen');

var OHView = require('../../../component/OHView');

var OHServicesBanner = require('./OHServicesBanner');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

const WIDTH_CATA = 90;
const HEIGHT_CATA = 65;

var OHServicesMain = createReactClass({

    lBadge: false,
    mixins: [TimerMixin],
    pageCount: 1,
    hasMore: false,
    textSearch: "",

    getInitialState: function () {
        var ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            cataSelected: "59c7614285e41690d99d9e68", // default noi bat
            listData: [],
            isLoading: true,
            isShowHint: false,
            dataCataJson: []
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DICH_VU) 
        tracker.trackScreenView('Dịch vụ');
        //-----------------------------------------------------------------------
        this.getCataJson();

        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "scrollToTopServices",
                "broadCastFunc": this.scrollToTopServices
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "scrollToTopServices",
                "onReceivedBroadCast": this.scrollToTopServices
            },
            {
                "broadCastName": "leftBadge",
                "onReceivedBroadCast": this.leftBadge
            }
        ]);
        this.overwriteNavBar();
    },

    async componentDidMount() {
        let result = await AsyncStorage.getItem('LEFT_BADGE');
        if (result && result != "") {
            this.leftBadge(result);
        }
        //-----------------------------------------------------------------------------------------
        this.sendMsgToBackendListService();
    },

    componentWillUnmount: function () {
        OHModel.removeAllListenerBroadCast([
            {
                "broadCastName": "scrollToTopServices",
                "broadCastFunc": this.scrollToTopServices
            }
        ]);
    },

    async getCataJson() {
        let result = await AsyncStorage.getItem('SERVICESCATAJSON');
        if (result) {
            var dataCataJson = JSON.parse(result);
            this.setState({
                dataCataJson: dataCataJson,
                cataSelected: (dataCataJson.length > 0) ? dataCataJson[0]._id : ""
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
                <ScrollView
                    ref={ref => this.scrollViewCata = ref}
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    style={{ height: HEIGHT_CATA, backgroundColor: 'white' }}>
                    {view}
                </ScrollView>
            );
        }
    },

    onPressCataItem: function (data) {
        var index = this.state.dataCataJson.indexOf(data) + 1;
        var max = (this.state.dataCataJson.length * WIDTH_CATA) - (widthScreen);
        var xTmp = (WIDTH_CATA * (index - 1) + WIDTH_CATA / 2) - (widthScreen / 2);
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
            isShowHint: false,
            listData: []
        }, () => {
            this.scrollToTopServices();
            this.pageCount = 1;
            this.sendMsgToBackendListService();
        });
    },

    renderCataItem: function (data) {
        return (
            <View key={"v1" + data._id} style={{ flexDirection: 'column', height: HEIGHT_CATA, width: WIDTH_CATA }}>
                <TouchableOpacity key={"to1" + data._id} style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 7 }} onPress={() => this.onPressCataItem(data)}>
                    <Image key={"i1" + data._id} style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon && data.icon.url) ? data.icon.url : "") }} />
                    <Text key={"t1" + data._id} numberOfLines={1} style={{ width: 90, height: 25, color: OHConfig.OHColor, textAlign: 'center', fontSize: 14 }}>{data.name}</Text>
                </TouchableOpacity>
                <View key={"v2" + data._id} style={{ width: WIDTH_CATA, height: 3, backgroundColor: (this.state.cataSelected === data._id) ? OHConfig.OHColor : "transparent" }} />
            </View>
        );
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

    scrollToTopServices: function () {
        if (this.refs.scrollViewForServices && this.props.navigator.getCurrentRoutes().length == 1) {
            this.refs.scrollViewForServices.scrollTo({ x: 0, y: 0, animated: true });
        }
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            // route.overrideRightElement = this.renderRightElement();
            // iOS need replace current route
            route.leftBadge = this.lBadge;
            route.leftButtonTitle = "menu";
            route.leftButtonIcon = require("../../../image/home/ic_menu.png");
            route.onLeftButtonPress = this.onLeftButtonPress;
            route.rightButtonIcon = require("../../../image/servicepage/ic_bag.png");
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

    onRightButtonPress: function () {
        this.props.navigator.push({
            title: "Dịch vụ đã đặt",
            name: 'OHServicesBag',
            component: require('./OHServicesBag'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onLeftButtonPress: function () {
        OHReactToNative.broadcastData("openDrawer", "{}");
    },

    onFocusTab: function () {
        this.setTimeout(() => {
            this.setState({
                isShowHint: true
            });
        }, 200);
    },

    onSearchTab: function () {
        this.pageCount = 1;
        this.setState({
            isShowHint: false
        }, () => {
            this.sendMsgToBackendListService();
        });
    },

    onChangeTextTab: function (text) {
        this.pageCount = 1;
        this.textSearch = text;

        clearTimeout(this.searchTimeout);
        this.searchTimeout = this.setTimeout(() => {
            this.setState({
                isShowHint: false,
                listData: []
            }, () => {
                this.sendMsgToBackendListService();
            });
        }, 500);
    },

    afterDeleteTab: function () {
        this.pageCount = 1;
        this.textSearch = "";
        this.sendMsgToBackendListService();
    },

    onCancelTab: function () {
        this.pageCount = 1;
        this.textSearch = "";
        this.setState({
            isShowHint: false,
            isLoading: true,
            listData: []
        }, () => {
            this.sendMsgToBackendListService();
        });
    },

    sendMsgToBackendListService: function () {
        clearTimeout(this.getDataTimeout);
        this.getDataTimeout = this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);

        var url = "";
        if (this.textSearch == "") {
            url = OHConfig.ohDomain + '/healthService?categorytype=' + this.state.cataSelected + '&page=' + this.pageCount + '&limit=20';
        } else {
            url = OHConfig.ohDomain + '/healthService?categorytype=' + this.state.cataSelected + '&search=' + this.textSearch + '&page=' + this.pageCount + '&limit=20';
        }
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

            this.hasMore = true;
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

    onPressItem: function (item) {
        if (item != null && item._id != null) {
            this.props.navigator.push({
                title: "Chi tiết dịch vụ",
                name: 'OHServicesDetails',
                component: require('./OHServicesDetails'),
                passProps: {
                    parameters: {
                        id: item._id
                    }
                },
            });
        }
    },

    onPressBanner: function (_id) {
        this.props.navigator.push({
            title: "Chi tiết dịch vụ",
            name: 'OHServicesDetails',
            component: require('./OHServicesDetails'),
            passProps: {
                parameters: {
                    id: _id
                }
            },
        });
    },

    renderFooter: function () {
        if (this.hasMore == false || this.state.listData.length < 20) {
            return null;
        }
        return (
            <OHLoading />
        );
    },

    renderListItem: function (listData) {
        return (
            <ListView
                ref="scrollViewForServices"
                dataSource={listData}
                renderRow={this.renderItem}
                renderFooter={this.renderFooter}
                enableEmptySections={false}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    renderItem: function (data, sectionID, rowID) {
        let styleItem = { marginTop: 10, marginHorizontal: 20 };
        if (rowID == this.state.listData.length - 1) {
            styleItem = { marginVertical: 10, marginHorizontal: 20 };
        }
        return (
            <View key={"v1" + rowID} style={styleItem}>
                <TouchableWithoutFeedback key={"to1" + rowID} onPress={() => this.onPressItem(data)}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', borderRadius: 10, overflow: 'hidden' }}>
                        <ImageBackground key={"i1" + data.id} style={{ flex: 2, height: 100, resizeMode: 'cover' }} source={{ uri: ((data && data.service_img && data.service_img.url) ? data.service_img.url : "") }} >
                            <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}></View>
                        </ImageBackground>
                        <View key={"v2" + rowID} style={{ flex: 1, height: 100, paddingHorizontal: 5, flexDirection: 'column', justifyContent: 'center', backgroundColor: OHConfig.OHColor }}>
                            <Text key={"t1" + rowID} numberOfLines={2} style={{ color: 'white', fontWeight: 'bold', fontSize: 14, textAlign: 'center' }}>{data.title}</Text>
                            <View style={{ flexDirection: 'column', alignItems: 'center', marginTop: 5 }}>
                                <Text key={"t3" + rowID} numberOfLines={1} style={{ paddingHorizontal: 5, color: 'white', fontSize: 14, fontWeight: 'bold', borderColor: 'white', borderWidth: 1, borderRadius: 10 }}>{OHModel.formatNumberToMoney(data.price) + "đ"}</Text>
                                {
                                    data.originPrice ? (
                                        <Text key={"t4" + rowID} style={{ marginTop: 4, color: 'white', fontSize: 12, textDecorationLine: 'line-through' }}>{OHModel.formatNumberToMoney(data.originPrice) + "đ"}</Text>
                                    ) : null
                                }
                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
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

    refresh: function () {
        this.pageCount = 1;
        this.sendMsgToBackendListService();
        this.setState({
            isLoading: true
        });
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
            <ScrollView style={styles.containerEmtry} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={text} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={6} number={6} />
        );
    },

    renderHint: function () {
        return (
            <View style={{ width: widthScreen - 40, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, backgroundColor: "white", padding: 20, margin: 20, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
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
            <View style={{ width: widthScreen - 20, marginVertical: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 16 }}>
                    {'Kết quả tìm kiếm cho "' + text + '"'}
                </Text>
            </View>
        );
    },

    renderBanner: function () {
        return (
            <OHServicesBanner onPressBanner={this.onPressBanner} />
        );
    },

    render() {
        var view = [];
        var ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        var arrDataShow = ds.cloneWithRows([]);

        if (this.state.isShowHint) {
            if (this.textSearch.length == 0) {
                view.push(this.renderHint());
            } else {
                if (this.state.listData.length == 0) {
                    view.push(this.renderEmpty('Không có kết quả tìm kiếm cho "' + this.textSearch + '"'));
                } else {
                    view.push(this.renderTextSearch(this.textSearch));
                    arrDataShow = arrDataShow.cloneWithRows(this.state.listData)
                    view.push(this.renderListItem(arrDataShow));
                }
            }
        } else {
            if (this.state.listData.length > 0) {
                view.push(this.renderBanner());
            }
            if (this.state.listData.length > 0) {
                arrDataShow = arrDataShow.cloneWithRows(this.state.listData)
                view.push(this.renderListItem(arrDataShow));
            } else if (this.state.isLoading == false) {
                view.push(this.renderEmpty('Chưa có dịch vụ'));
            } else {
                view.push(this.renderLoading());
            }
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{ height: HEIGHT_CATA, width: widthScreen }}>
                    {this.renderCata()}
                </View>
                {view}
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerEmtry: {
        flex: 1,
        backgroundColor: "transparent",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHServicesMain;
AppRegistry.registerComponent('OHServicesMain', () => OHServicesMain);
