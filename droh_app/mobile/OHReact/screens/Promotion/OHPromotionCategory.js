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
    TextInput,
    ListView,
    RefreshControl,
    Modal,
    SafeAreaView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import MultiSlider from '../../component/MultiSlider/MultiSlider';
import CustomMarker from '../../component/MultiSlider/CustomMarker';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHPromotionCategory = createReactClass({

    mixins: [TimerMixin],
    pageCount: 1,
    sortByVie: ['Mới nhất', 'Phổ biến', 'Thấp đến cao', 'Cao đến thấp'],
    sortByEng: ['newest', 'popular', 'lowest', 'highest'],

    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getInitialState: function () {
        return {
            listData: [],
            isLoading: true,
            noData: false,
            point: -1,
            isShowCategory: false,
            isShowFilter: false,
            cateID: this.props.parameters.itemCate ? this.props.parameters.itemCate.typeId : '',
            cateName: this.props.parameters.itemCate ? this.props.parameters.itemCate.typeName : '',
            sortBy: 0,
            multiSliderValue: [0, 10000]
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.KM_MH_PHAN_LOAI_QUA_CUA_TOI,{note:FacebookAppEventKeys.KM + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Khuyến mãi - Màn hình phân loại quà của tôi');

        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "refreshDataPromotion",
                "onReceivedBroadCast": this.refreshDataPromotion
            }
        ]);
    },

    componentWillUnmount: function () {

    },

    componentDidMount: function () {
        setTimeout(() => {
            this.pageCount = 1;
            this.sendMsgToBackendPromotion();
            this.sendMsgToBackendGetPoint();
        }, 800);
    },

    componentWillReceiveProps: function (newProps) {

    },

    refreshDataPromotion: function () {
        this.componentDidMount();
    },

    sendMsgToBackendGetPoint: function () {
        var url = OHConfig.ohDomain + '/api/pointAccount/balance';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedGetPoint);
    },

    onDataReceivedGetPoint: function (responseData) {
        if (responseData.result == "true") {
            this.setState({
                point: responseData.one_health_msg.balance,
            });
        }
    },

    sendMsgToBackendPromotion: function () {
        let url = OHConfig.ohDomain + '/api/voucher/mobile/list?page=' + this.pageCount;
        url += '&point_range=' + this.state.multiSliderValue[0] + ',' + this.state.multiSliderValue[1];
        url += '&category_id=' + this.state.cateID;
        url += '&priority=' + this.sortByEng[this.state.sortBy];
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPromotion);
    },

    onDataReceivedPromotion: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                let dataTemp = [];
                if (this.pageCount > 1) {
                    dataTemp = this.state.listData.concat(responseData.one_health_msg);
                } else {
                    dataTemp = responseData.one_health_msg;
                }
                this.setState({
                    listData: dataTemp,
                    isLoading: false,
                    noData: (responseData.one_health_msg.length < 20)
                });
            } else {
                this.setState({
                    isLoading: false
                });
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressPoint: function () {
        this.props.navigator.push({
            title: "Lịch sử điểm",
            name: 'OHAccountPromotionHis',
            component: require('../Main/Account/OHAccountPromotionHis'),
            passProps: {
                parameters: {

                }
            }
        });
    },

    onPressOpenCategory: function () {
        this.setState({
            isShowCategory: true
        });
    },

    onPressOpenFilter: function () {
        this.setState({
            isShowFilter: true
        });
    },

    onPressCategoryItem: function (data) {
        this.setState({
            cateID: data.typeId,
            cateName: data.typeName,
            isShowCategory: false
        }, () => {
            this.pageCount = 1;
            this.sendMsgToBackendPromotion();
        });
    },

    onPressSortItem: function (id) {
        this.setState({
            sortBy: id
        });
    },

    onPressItem: function (item) {
        this.props.navigator.push({
            title: "Chi tiết quà",
            name: 'OHPromotionDetails',
            component: require('./OHPromotionDetails'),
            passProps: {
                parameters: {
                    item: item,
                    id: item._id,
                    type: 'voucher_store',
                    point: this.state.point
                }
            }
        });
    },

    loadMoreData: function () {
        if (this.state.listData.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.sendMsgToBackendPromotion();
        } else {
            this.setState({
                noData: true
            });
        }
    },

    renderItem: function (item, sectionID, rowID) {
        let paddBottom = 0;
        if (rowID == this.state.listData.length - 1) {
            paddBottom = 40;
        }
        let boxWidth = widthScreen - 40;
        let boxHeight = boxWidth * 2 / 3;
        return (
            <View style={{ paddingTop: 20, paddingBottom: paddBottom, paddingHorizontal: 20 }}>
                <TouchableOpacity style={{ flex: 1, flexDirection: 'column', width: boxWidth, height: boxHeight }} onPress={() => this.onPressItem(item)}>
                    <View style={{ flex: 1 }}>
                        <Image style={{ borderRadius: 10, width: boxWidth, height: boxHeight - 80, resizeMode: 'cover' }} source={{ uri: (item && item.image) ? item.image.url : "" }} />
                    </View>
                    <View style={{ flexDirection: 'column', paddingBottom: 20 }}>
                        <Text numberOfLines={1} style={{ color: OHConfig.textColor, fontSize: 18, fontWeight: 'bold' }}>{item.title}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Image style={{ width: 24, height: 24, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_crown.png')} />
                            <Text numberOfLines={1} style={{ color: OHConfig.secondTextColor, marginLeft: 5, marginTop: 2, fontSize: 14 }}>{item.rewards + " điểm"}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    renderFooter: function () {
        if (this.state.noData) {
            return null;
        }
        return (
            <OHLoading />
        );
    },

    renderListItem: function () {
        let dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.sendMsgToBackendPromotion();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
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
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có quà'} />
            </ScrollView>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderCategoryItem: function (data) {
        return (
            <View style={{ flexDirection: 'column', width: widthScreen, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressCategoryItem(data)}>
                    <Image style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon) ? data.icon : "") }} />
                    <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{data.typeName}</Text>
                    {
                        (this.state.cateID === data.typeId) ? (
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                        ) : null
                    }
                </TouchableOpacity>
            </View>
        );
    },

    renderCategory: function () {
        let dataCate = this.props.parameters.dataCate;
        let view = [];
        if (dataCate && dataCate.length > 0) {
            for (var i in dataCate) {
                view.push(this.renderCategoryItem(dataCate[i]));
            }
        }
        return (
            <ScrollView style={{ flex: 1 }}>
                {view}
            </ScrollView>
        );
    },

    renderModalCategory: function () {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={this.state.isShowCategory}
                onRequestClose={() => { }}>
                <SafeAreaView style={styles.container}>
                    <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <View style={{ width: 20 }}></View>
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Cửa hàng'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.setState({
                                    isShowCategory: false
                                });
                            }}>
                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            {this.renderCategory()}
                        </View>
                    </View>
                </SafeAreaView>
            </Modal>
        );
    },

    enableScroll: function () {
        this.setState({
            scrollEnabled: true
        });
    },

    disableScroll: function () {
        this.setState({
            scrollEnabled: false
        });
    },

    multiSliderValuesChange: function (values) {
        this.setState({
            multiSliderValue: values
        });
    },

    renderModalFilter: function () {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={this.state.isShowFilter}
                onRequestClose={() => { }}>
                <SafeAreaView style={styles.container}>
                    <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <View style={{ width: 20 }}></View>
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Sắp xếp'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.setState({
                                    isShowFilter: false
                                }, () => {
                                    this.pageCount = 1;
                                    this.sendMsgToBackendPromotion();
                                });
                            }}>
                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={{ flex: 1 }} scrollEnabled={this.state.scrollEnabled}>
                            <View style={{ flexDirection: 'column' }}>
                                <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.textColor, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>{'Sắp xếp'}</Text>
                                <View style={{ flexDirection: 'column' }}>
                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressSortItem(0)}>
                                        {/* <Image style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon && data.icon.url) ? data.icon.url : "") }} /> */}
                                        <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{"Mới nhất"}</Text>
                                        {
                                            (this.state.sortBy == 0) ? (
                                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                                            ) : null
                                        }
                                    </TouchableOpacity>
                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressSortItem(1)}>
                                        {/* <Image style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon && data.icon.url) ? data.icon.url : "") }} /> */}
                                        <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{"Phổ biến"}</Text>
                                        {
                                            (this.state.sortBy == 1) ? (
                                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                                            ) : null
                                        }
                                    </TouchableOpacity>
                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressSortItem(2)}>
                                        {/* <Image style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon && data.icon.url) ? data.icon.url : "") }} /> */}
                                        <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{"Số điểm từ thấp đến cao"}</Text>
                                        {
                                            (this.state.sortBy == 2) ? (
                                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                                            ) : null
                                        }
                                    </TouchableOpacity>
                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15 }} onPress={() => this.onPressSortItem(3)}>
                                        {/* <Image style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon && data.icon.url) ? data.icon.url : "") }} /> */}
                                        <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{"Số điểm từ cao đến thấp"}</Text>
                                        {
                                            (this.state.sortBy == 3) ? (
                                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                                            ) : null
                                        }
                                    </TouchableOpacity>
                                </View>
                                <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.textColor, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>{'Lọc theo số điểm'}</Text>
                                <View style={{ flexDirection: 'column', paddingHorizontal: 20 }}>
                                    <Text style={{ marginVertical: 10, fontSize: 16, color: OHConfig.textColor }}>
                                        {this.state.multiSliderValue[0] + ' điểm - ' + this.state.multiSliderValue[1] + ' điểm'}
                                    </Text>
                                    <MultiSlider
                                        values={[
                                            this.state.multiSliderValue[0],
                                            this.state.multiSliderValue[1]
                                        ]}
                                        sliderLength={widthScreen - 60}
                                        onValuesChange={this.multiSliderValuesChange}
                                        min={0}
                                        max={10000}
                                        step={1}
                                        allowOverlap
                                        snapped

                                        selectedStyle={{
                                            backgroundColor: OHConfig.OHColor
                                        }}
                                        containerStyle={{
                                            height: 40,
                                            marginLeft: 10
                                        }}
                                        trackStyle={{
                                            height: 5
                                        }}
                                        customMarker={CustomMarker}
                                    />
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                </SafeAreaView>
            </Modal>
        );
    },

    renderHeader: function () {
        return (
            <View style={{ flexDirection: 'column', width: widthScreen }}>
                <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 45, marginVertical: 10, marginHorizontal: 10, backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressPoint()}>
                    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', height: 45 }}>
                        <Image style={{ width: 30, height: 30, marginLeft: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/promotion/ic_reward.png')} />
                        <Text style={{ marginLeft: 7, color: OHConfig.secondTextColor }}>Bạn đang có <Text style={{ fontWeight: 'bold', color: OHConfig.textColor }}>{(this.state.point != -1) ? this.state.point : ""}</Text> điểm</Text>
                    </View>
                    <Image style={{ width: 16, height: 16, marginHorizontal: 10, resizeMode: 'cover' }} source={require('../../image/myhealthpage/ic_next_oh.png')} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 20, backgroundColor: 'white' }}>
                    <TouchableOpacity style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }} onPress={() => this.onPressOpenCategory()}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Cửa hàng'}</Text>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }} numberOfLines={1}>{this.state.cateName}</Text>
                        </View>
                        <Image style={{ width: 16, height: 16, tintColor: OHConfig.textColor }} source={require('../../image/promotion/ic_down_arrow.png')} />
                    </TouchableOpacity>
                    <View style={{ marginHorizontal: 20, width: 1, height: 40, backgroundColor: OHConfig.borderColor }}></View>
                    <TouchableOpacity style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }} onPress={() => this.onPressOpenFilter()}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Sắp xếp'}</Text>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }} numberOfLines={1}>{this.sortByVie[this.state.sortBy]}</Text>
                        </View>
                        <Image style={{ width: 16, height: 16, tintColor: OHConfig.textColor }} source={require('../../image/promotion/ic_down_arrow.png')} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    render() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ flex: 1, backgroundColor: OHConfig.backgroundColor }}>
                <SafeAreaView style={styles.container}>
                    {this.renderHeader()}
                    {view}
                    {this.renderModalCategory()}
                    {this.renderModalFilter()}
                </SafeAreaView>
            </OHView>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});

module.exports = OHPromotionCategory;
AppRegistry.registerComponent('OHPromotionCategory', () => OHPromotionCategory);
