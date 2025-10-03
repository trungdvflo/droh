import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  View,
  Platform,
  Dimensions,
  RefreshControl,
  ListView,
  ScrollView
} from 'react-native';

import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');
var OHSocialNetworkItem = require('../OHSocialNetworkItem');
var TimerMixin = require('react-timer-mixin');

import OHLoading from '../../../../component/OHLoading';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

var page = 1;
var hasMore = false;

var OHSocialNetworkHashtag = createReactClass({
  mixins: [TimerMixin],

  getInitialState: function () {
    this.myId = ""
    let propsData = JSON.parse(this.props.parameters)
    this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
    return {
      hashtag: propsData.hashtag,
      hashtagData: [],
      isLoading: true
    }
  },

  componentWillMount: function () {
    this.overwriteNavBar();

    AppEventsLogger.logEvent(FacebookAppEventKeys.SN_MH_HASHTAG,{note:FacebookAppEventKeys.SN + FacebookAppEventKeys.MH}) 
    tracker.trackScreenView('Social Network - Màn hình Hashtag');
    //---------------------------------------------------------------------------
    OHReactToNative.broadcastData("StopVideo", "{}");
    // OHModel.removeAllListenerBroadCast([
    //   {
    //       "broadCastName": "reloadNewsFeed",
    //       "broadCastFunc": this.reloadNewsFeed
    //   },
    // ]);
    OHModel.registerListenerBroadCast([
      {
        "broadCastName": "reloadNewsFeed",
        "onReceivedBroadCast": this.reloadNewsFeed
      },
    ]);
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      route.title = '#' + this.state.hashtag
      if (Platform.OS == "ios")
        navigator.replace(route);
    }
  },

  componentDidMount: function () {
    this.setTimeout(() => {
      this.getHashtagData();
    }, 800);
  },

  reloadNewsFeed: function (data) {
    var dataJson = JSON.parse(data);
    var type = dataJson.type;
    var dataItem = dataJson.data;
    var dataNewsFeedTmp = this.state.hashtagData;
    if (type == "reload") {
      this.refresh();
    } else {
      for (var i in dataNewsFeedTmp) {
        if (type == "follow") {
          var _idCreator = (dataItem && dataItem.creator && dataItem.creator._id) ? dataItem.creator._id : {};
          var _idCreatorItem = (dataNewsFeedTmp[i] && dataNewsFeedTmp[i].creator && dataNewsFeedTmp[i].creator._id) ? dataNewsFeedTmp[i].creator._id : "";
          if (_idCreator == _idCreatorItem) {
            if (dataJson && (dataJson.action != null) && dataJson.action == "follow") {
              dataNewsFeedTmp[i].followed = 1;
            } else {
              dataNewsFeedTmp[i].followed = 0;
            }
          }
        } else {
          if (dataNewsFeedTmp[i]._id == dataItem._id) {
            if (type == "like") {
              var dataLike = dataJson.one_health_msg;
              if (dataLike && (dataLike.action != null) && dataLike.action == "like") {
                dataNewsFeedTmp[i].liked = 1;
                dataNewsFeedTmp[i].like_count = (dataLike && dataLike.count != null) ? dataLike.count : (dataLike.count + 1);
              } else {
                dataNewsFeedTmp[i].liked = 0;
                dataNewsFeedTmp[i].like_count = (dataLike && dataLike.count != null) ? dataLike.count : (dataLike.count + 1);
              }
            }
            if (type == "commentAugment") {
              dataNewsFeedTmp[i].comment_count = dataNewsFeedTmp[i].comment_count + 1;
            }
            if (type == "commentDecrease") {
              dataNewsFeedTmp[i].comment_count = dataNewsFeedTmp[i].comment_count - 1;
            }
          }
        }
      }
    }
    this.setState({
      hashtagData: dataNewsFeedTmp,
    })
  },

  async getHashtagData(page = 1) {
    this.setTimeout(() => { // FIX BackEnd not response
      this.setState({
        isLoading: false
      });
    }, 10000);

    let result = await AsyncStorage.getItem('ID');
    if (result) {
      this.myId = result;
      let url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?type=post&hashtag=' + this.state.hashtag + '&limit=10&page=' + page;
      OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedHashtagData);
    }
  },

  onDataReceivedHashtagData: function (responseData) {
    if (responseData.result == "true") {
      this.setState({
        hashtagData: responseData.one_health_msg,
        isLoading: false
      })
    } else {
      this.setState({
        isLoading: false
      });
    }
  },

  loadMoreData: function () {
    console.log("[React] loadMoreData hasMore:" + hasMore);
    if (hasMore) {
      page = page + 1;
      this.getHashtagData(page);
    }
  },

  refresh: function () {
    page = 1;
    hasMore = false;
    this.getHashtagData(page);
    this.setState({
      isLoading: true
    });
    this.setTimeout(() => {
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
        title={"Đang tải dữ liệu"}
        titleColor="#4d4d4d"
        colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
        progressBackgroundColor="#ffffff"
      />
    );
  },

  renderLoading: function () {
    return (
      <OHLoading type={4} number={4} />
    );
  },

  renderEmpty: function () {
    return (
      <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
        <OHNullScreen text={"Không tìm thấy dữ liệu"} />
      </ScrollView>
    );
  },

  renderFooter: function () {
    if (hasMore) {
      return (
        <OHLoading />
      );
    } else {
      return null
    }
  },

  renderItem: function (content) {
    return (<OHSocialNetworkItem hashtag={this.state.hashtag} myId={this.myId} data={content} onPressItem={() => this.onPressItem(content)} navigator={this.props.navigator} />)
  },

  renderListData: function () {
    let dataSource = this.ds.cloneWithRows(this.state.hashtagData);
    return (
      <ListView
        ref={ref => this.flatList = ref}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        dataSource={dataSource}
        renderRow={this.renderItem}
        renderFooter={this.renderFooter}
        refreshControl={this.renderRefreshControl()}
        onEndReached={this.loadMoreData}
        onEndReachedThreshold={100} />

    );
  },

  render() {
    let view = null;
    if (this.state.hashtagData.length > 0) {
      view = this.renderListData();
    } else if (this.state.isLoading == true) {
      view = this.renderLoading();
    } else {
      view = this.renderEmpty();
    }
    return (
      <OHView key={this.indexNewfeed} ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        {view}
      </OHView>
    )
  }
})

const styles = StyleSheet.create({
  containerSub: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: OHConfig.backgroundColor,
  },
})

module.exports = OHSocialNetworkHashtag;
AppRegistry.registerComponent('OHSocialNetworkHashtag', () => OHSocialNetworkHashtag);
