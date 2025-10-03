import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Platform,
    Dimensions,
    RefreshControl,
    ListView,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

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
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var page = 1;
var hasMore = false;

var OHSocialNetworkHashtag = createReactClass({
  mixins: [TimerMixin],

  getInitialState: function() {
    this.myId = ""
    let propsData = JSON.parse(this.props.parameters)
    this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
    return {
      hashtag: propsData.hashtag,
      hashtagData: [],
      isLoading: false,
    }
  },

  componentWillMount: function() {
    this.overwriteNavBar();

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

  overwriteNavBar: function(){
    let {navigator, parameters} = this.props;
    if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
      var route = navigator.navigationContext.currentRoute;
      route.title = '#' + this.state.hashtag
      if(Platform.OS == "ios")
          navigator.replace(route);
    }
  },

  componentDidMount: function() {
      if(this.ohView && this.state.isLoading) {
        this.ohView.showProgressBar();
      }
      this.setTimeout(() => {
          this.getHashtagData();
      }, 600);
  },

  reloadNewsFeed: function(data){
    var dataJson = JSON.parse(data);
    var type = dataJson.type;
    var dataItem = dataJson.data;
    var dataNewsFeedTmp = this.state.hashtagData;
    if(type == "reload") {
        this.refresh();
    } else {
        for(var i in dataNewsFeedTmp) {
            if(type == "follow") {
                var _idCreator = (dataItem && dataItem.creator && dataItem.creator._id) ? dataItem.creator._id : {};
                var _idCreatorItem = (dataNewsFeedTmp[i] && dataNewsFeedTmp[i].creator && dataNewsFeedTmp[i].creator._id) ? dataNewsFeedTmp[i].creator._id : "";
                if(_idCreator == _idCreatorItem) {
                    if(dataJson && (dataJson.action != null) && dataJson.action == "follow") {
                        dataNewsFeedTmp[i].followed = 1;
                    } else {
                        dataNewsFeedTmp[i].followed = 0;
                    }
                }
            } else {
                if(dataNewsFeedTmp[i]._id == dataItem._id) {
                    if(type == "like") {
                        var dataLike = dataJson.one_health_msg;
                        if(dataLike && (dataLike.action != null) && dataLike.action == "like") {
                            dataNewsFeedTmp[i].liked = 1;
                            dataNewsFeedTmp[i].like_count = (dataLike && dataLike.count != null) ? dataLike.count : (dataLike.count + 1);
                        } else {
                            dataNewsFeedTmp[i].liked = 0;
                            dataNewsFeedTmp[i].like_count = (dataLike && dataLike.count != null) ? dataLike.count : (dataLike.count + 1);
                        }
                    }
                    if(type == "commentAugment") {
                        dataNewsFeedTmp[i].comment_count = dataNewsFeedTmp[i].comment_count + 1;
                    }
                    if(type == "commentDecrease") {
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

  getHashtagData: async function(page = 1) {
      if(this.ohView) {
          this.ohView.showProgressBar();
      }
      // AsyncStorage.getItem("ID").then((result) => {
      //   this.myId = result
      //   let url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?hashtag=' + this.state.hashtag + '&limit=10&page=' + page
      //   OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedHashtagData)
      // }).done();
      try {
        const result = await AsyncStorage.getItem('ID')
          this.myId = result
          let url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?hashtag=' + this.state.hashtag + '&limit=10&page=' + page
          OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedHashtagData)
      } catch(e) {
        // error reading value
      }
      this.setTimeout(() => {
          if(this.ohView) {
              this.ohView.hideProgressBar();
          }
      },10000);
  },

  onDataReceivedHashtagData: function(responseData) {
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
      if(this.ohView && !this.state.isLoading) {
        this.ohView.hideProgressBar();
      }
  },

  loadMoreData: function() {
		console.log("[React] loadMoreData hasMore:" + hasMore);
		if(hasMore) {
			page = page + 1;
      this.getHashtagData(page);
		}
  },

  refresh: function () {
    this.setState({
      isLoading: true
    });
    page = 1;
    hasMore = false;
    this.getHashtagData(page);
},

  renderRefreshControl(){
    return (
      <RefreshControl
        style={{ backgroundColor:"transparent"}}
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

  renderEmpty: function(text) {
    return (
      <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
        <OHNullScreen text={text}/>
      </ScrollView>
    );
  },

  renderFooter: function() {
    if(hasMore) {
      return (
        <View style={{width: widthScreen, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <OHLoading />
        </View>
      );
    } else {
      return null
    }
  },

  renderItem: function(content) {
    return(<OHSocialNetworkItem hashtag={this.state.hashtag} myId={this.myId} data={content} onPressItem={()=>this.onPressItem(content)} navigator = {this.props.navigator}/>)
  },

  render() {
    let dataSource = this.ds.cloneWithRows(this.state.hashtagData);
    return(
      <OHView key = {this.indexNewfeed} ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        <ListView
          ref={ref => this.flatList = ref}
          style={{flex: 1}}
          showsVerticalScrollIndicator={false}
          dataSource={dataSource}
          renderRow={this.renderItem}
          renderFooter={this.renderFooter}
          refreshControl={this.renderRefreshControl()}
          onEndReached={this.loadMoreData}
          onEndReachedThreshold={100}/>
      </OHView>
    )
  },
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
