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
    RefreshControl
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

var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');
import OHLoading from '../../component/OHLoading';

const IS_IOS = Platform.OS === 'ios';
const entryBorderRadius = 8;

import CarouselPager from 'react-native-carousel-pager';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHLixiHistorySend = createReactClass({

    listAllData: [],
    pageCount: 1,
    ds: new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2}),

    getInitialState: function () {
        return {
            listLixiHis: this.ds.cloneWithRows([]),
            isLoading: true,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LI_XI_MH_LICH_SU_GUI_LI_XI,{note:FacebookAppEventKeys.MH})
        tracker.trackScreenView('Li xi - Màn hình lịch sử gửi lì xì');
    },

    componentDidMount: function () {
        setTimeout(() => {
            this.sendMsgToBackendLixiHis();
            //this.setData(this.dataJson);
        }, 800);
    },

    componentWillUnmount: function () {

    },

    setData: function(dataJson) {
        var dataJsonTmp = JSON.parse(dataJson);
        this.onDataReceivedLixiHis(dataJsonTmp);
    },

    sendMsgToBackendLixiHis: function() {
        //var url = OHConfig.ohDomain + '/api/pointAccount/history?page=' + this.pageCount;
        var url = OHConfig.ohDomain + '/lucky-money/history/owner-list?page=' + this.pageCount;
        var _body = {};
        console.log("[React] _body: "+ JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedLixiHis)
    },

    onDataReceivedLixiHis: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg) {

                let arrTemp = [];
                if(this.pageCount > 1){
                    arrTemp = this.listAllData.concat(responseData.one_health_msg);
                } else {
                    arrTemp = responseData.one_health_msg;
                }

                this.listAllData = arrTemp;

                this.setState({
                    listLixiHis: this.ds.cloneWithRows(arrTemp),
                    isLoading: false
                });

                arrTemp = [];

                this.setState({
                    isLoading: false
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

    loadMoreData: function() {
      this.pageCount = this.pageCount + 1;
      this.sendMsgToBackendLixiHis();
    },

    renderListItem: function() {
        var arrItem = [];
        var index = 0;
        for(var i in this.state.listLixiHis) {
            arrItem.push(this.renderItem(this.state.listLixiHis[i], index));
            index++;
        }
        return (
            <View style={{backgroundColor: 'white'}}>
                {arrItem}
            </View>
        );
    },

    renderIcon: function(type, index) {
        var icon = null;
        switch (type) {
          case "prescription":
          case "paraclinical":
          case "service":
          case "promotion":
          case "appointment":
          case "napas":
          case "one_pay":
          case "top-up":
          case "oh_card":
          case "call_his":
          case "chat":
            icon = require('../../image/lixi/his/icon_lixi.png');
            break;
          case "voucher":
            icon = require('../../image/lixi/his/icon_lixi.png');
            break;
          case "refund_service":
          case 'refund_prescription':
          case 'refund_appointment':
          case 'refund_paraclinical':
          case 'refund_other':
            icon = require('../../image/lixi/his/icon_lixi.png');
            break;
          default:
            icon = require('../../image/lixi/his/icon_lixi.png');
            break;
        }

        return (
            <View key = {"v6" + index} style={{width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <Image key = {"i3" + index} style={{width: 30, height: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={icon}/>
            </View>
        )
    },

    onPressItem: function(item) {
        let isService = item.serviceType === 'money' ? false : true;
        this.props.navigator.push({
            title: "Chi tiết lì xì",
            name: 'OHLixiReceive',
            component: require('./OHLixiReceive'),
            passProps: {
                parameters: {
                    isService,
                    detailLuckyMoney: item,
                    lixiScreen: true,
                    typeLixiScreen: 'OHLixiHistorySend',
                }
            }
        });
    },

    renderItem: function(item, index) {

        var type = "-1";
        var title = "";
        var date = null;
        var point = "";
        var color = OHConfig.OHColor;
        var icon = null;
        const {toUser = []} = item;
        var itemView = [];
        

        title = item.type_des ? item.type_des : '';
        date = OHModel.convertTime(new Date(item.createdDate).getTime());

        if(item.amount != null) {
            if(item.serviceType == 'service') {
                point = "Dịch vụ";
            } else {
                point = OHModel.formatNumberToMoney(item.amount) + "đ";
            }
            color = OHConfig.OHColor;
        }
        if(item.deposit != null) {
            point = OHModel.formatNumberToMoney(item.deposit) + "đ";
            color = OHConfig.OHColor;
        }

        //icon = this.renderIcon(item.type, index);
        

        toUser.map((rowData,index)=>{
            const toName = OHModel.getFullName(rowData);
            const toAvatar = rowData.avatar && rowData.avatar.url;
            itemView.push(
                <TouchableOpacity key = {"to1" + index} onPress={() => this.onPressItem(item) } style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10}}>
                    <View key = {"v1" + index} style={{flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                        <View key = {"v4" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 4) - 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start'}}>
                            <View key = {"v2" + index} style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                                {/* {icon} */}
                                <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: OHConfig.ohDomainNonPort +'/'+ toAvatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                            </View>
                            <View key = {"v2" + index} style={{marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                                <Text key = {"t1" + index} style={{color: OHConfig.textColor, marginBottom: 5, fontSize: 16}}>{toName}</Text>
                                <Text key = {"t2" + index} style={{color: OHConfig.secondTextColor, fontSize: 12}}>{date}</Text>
                            </View>
                        </View>
                        <View key = {"v3" + index} style={{width: 100, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center'}}>
                            <Text key = {"t3" + index} style={{color: color, fontSize: 16}} numberOfLines={1}>{point}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            );
        })
        return (
            <View key = {"v3" + index} style={{width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                {itemView}
            </View>
        );
    },

    renderListItem: function() {
        return (
            <ListView
                style={{flex: 1}}
                dataSource={this.state.listLixiHis}
                renderRow={this.renderItem}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    refresh: function () {
        this.pageCount = 1;
        this.sendMsgToBackendLixiHis();
        this.setState({
          isLoading: true
        });
        setTimeout(() => {
          this.setState({
              isLoading: false
          });
        }, 10000);
    },

    renderRefreshControl(){
        return (
            <RefreshControl
                style={{ backgroundColor:"transparent"}}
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

    renderEmpty: function() {
        return (
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có lịch sử'}/>
            </ScrollView>
        );
    },

    renderLoading: function () {
      return (
          <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
      );
    },

    render() {
        let view = null;
        if(this.state.listLixiHis.getRowCount() != 0){
          view = this.renderListItem();
        } else if (this.state.isLoading == true){
          view = this.renderLoading();
        } else {
          view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                { view }
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor
    },
    container: {
        flex: 1,
        width: widthScreen,
        height: heightScreen
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor
    },
});

module.exports = OHLixiHistorySend;
AppRegistry.registerComponent('OHLixiHistorySend', () => OHLixiHistorySend);
