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
  NativeModules,
  ListView,
  RefreshControl
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHAccountPromotionHis = createReactClass({

  listAllData: [],
  pageCount: 1,
  ds: new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2}),
  getInitialState: function() {
      return {
          listPromotionHis: this.ds.cloneWithRows([]),
          isLoading: true,
      };
  },

  componentWillMount: function(){
      AppEventsLogger.logEvent(FacebookAppEventKeys.LICH_SU_DIEM)
      tracker.trackScreenView('Lịch sử điểm');
  },

  componentDidMount: function() {
      setTimeout(() => {
          this.sendMsgToBackendPromotionHis();
      }, 800);
  },

  sendMsgToBackendPromotionHis: function() {
      var url = OHConfig.ohDomain + '/api/pointAccount/history?page=' + this.pageCount;
      var _body = {};
      console.log("[React] _body: "+ JSON.stringify(_body));
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedPromotionHis)
  },

  onDataReceivedPromotionHis: function(responseData) {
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
                  listPromotionHis: this.ds.cloneWithRows(arrTemp),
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
    console.log("OHAccountPromotionHis - loadMoreData");
    this.pageCount = this.pageCount + 1;
    this.sendMsgToBackendPromotionHis();
  },

  renderListItem: function() {
      var arrItem = [];
      var index = 0;
      for(var i in this.state.listPromotionHis) {
          arrItem.push(this.renderItem(this.state.listPromotionHis[i], index));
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
          icon = require('../../../image/pointhis/icon_gift.png');
          break;
        case "voucher":
          icon = require('../../../image/pointhis/icon_gift_unbox.png');
          break;
        case "refund_service":
        case 'refund_prescription':
        case 'refund_appointment':
        case 'refund_paraclinical':
        case 'refund_other':
          icon = require('../../../image/pointhis/icon_gift_x.png');
          break;
        default:
          icon = require('../../../image/pointhis/icon_gift.png');
          break;
      }

      return (
          <View key = {"v6" + index} style={{width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <Image key = {"i3" + index} style={{width: 30, height: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={icon}/>
          </View>
      )
  },

  renderItem: function(item, index) {

      var type = "-1";
      var title = "";
      var date = null;
      var point = "";
      var color = OHConfig.OHColor;
      var icon = null;

      title = item.type_des ? item.type_des : '';
      date = OHModel.convertTime(new Date(item.created_time).getTime());

      if(item.withdraw != null) {
          point = OHModel.formatNumberToMoney(item.withdraw);
          color = OHConfig.textColor;
      }
      if(item.deposit != null) {
          point = "+" + OHModel.formatNumberToMoney(item.deposit);
          color = OHConfig.OHColor;
      }

      icon = this.renderIcon(item.type, index);

      return (
          <View key = {"v3" + index} style={{width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <View key = {"to1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                  <View key = {"v1" + index} style={{flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                      <View key = {"v4" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 4) - 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start'}}>
                          <View key = {"v2" + index} style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                              {icon}
                          </View>
                          <View key = {"v2" + index} style={{marginLeft: 10, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                              <Text key = {"t1" + index} style={{color: OHConfig.textColor, marginBottom: 5, fontSize: 16}}>{title}</Text>
                              <Text key = {"t2" + index} style={{color: OHConfig.secondTextColor, fontSize: 12}}>{date}</Text>
                          </View>
                      </View>
                      <View key = {"v3" + index} style={{width: 100, marginLeft: 10, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center'}}>
                          <Text key = {"t3" + index} style={{color: color, fontSize: 16}} numberOfLines={1}>{point + "điểm"}</Text>
                      </View>
                  </View>
              </View>
          </View>
      );
  },

  renderListItem: function() {
      return (
          <ListView
              style={{flex: 1}}
              dataSource={this.state.listPromotionHis}
              renderRow={this.renderItem}
              refreshControl={this.renderRefreshControl()}
              onEndReached={this.loadMoreData}
              onEndReachedThreshold={100}
          />
      );
  },

  refresh: function () {
      this.pageCount = 1;
      this.sendMsgToBackendPromotionHis();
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
      if(this.state.listPromotionHis.getRowCount() != 0){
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

module.exports = OHAccountPromotionHis;
AppRegistry.registerComponent('OHAccountPromotionHis', () => OHAccountPromotionHis);
