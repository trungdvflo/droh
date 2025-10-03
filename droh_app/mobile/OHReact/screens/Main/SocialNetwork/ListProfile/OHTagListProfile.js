import React, { Component } from 'react';
import {
  AppRegistry,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ListView,
  Keyboard,
  RefreshControl,
  InteractionManager
} from 'react-native';

import PropTypes from 'prop-types';
var OHView = require('../../../../component/OHView');
var OHConfig = require('../../../../controls/OHConfig');
var OHNullScreen = require('../../../../component/OHNullScreen');
import OHModel from '../../../../controls/OHModel';
var TimerMixin = require('react-timer-mixin');
import OHLoading from '../../../../component/OHLoading';

var createReactClass = require('create-react-class');
var OHTagListProfile = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function () {
    this.ds = new ListView.DataSource({ rowHasChanged: (row1, row2) => row1 !== row2 });
    this.page = 1;
    this.hasMore = false;
    return {
      tagIds: this.props.tagIds,
      tagText: this.props.tagText,
      listProfile: [],
      isLoading: true
    };
  },

  componentDidMount: function () {
    this.getTagList();
    this.setTimeout(() => {
      this.setState({
        isLoading: false
      });
    }, 10000);
  },

  componentWillReceiveProps: function (nextProps) {
    this.page = 1;
    // this.hasMore = false;
    if (nextProps.tagText !== '' && (this.props.tagText !== nextProps.tagText || this.props.tagIds !== nextProps.tagIds)) {
      this.setState({
        listProfile: [],
        tagText: nextProps.tagText,
        tagIds: nextProps.tagIds,
        isLoading: true
      }, () => {
        this.setTimeout(() => {
          this.getTagList();
        }, 200);
      });
    }
  },

  componentWillUnmount: function () {
  },

  getTagList: function () {
    let url = `${OHConfig.ohDomainSocialNetwork}/api/profile/tag_name?keyword=${this.state.tagText}` + '&limit=10&page=' + this.page;
    OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedListProfile);
  },

  onDataReceivedListProfile: function (responseData) {
    if (responseData.result == "true") {
      if (responseData && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
        var dataResponseTemp = responseData.one_health_msg.slice()
        var listStateTemp = this.state.listProfile.slice()
        if (this.state.tagIds.length > 0) {
          for (var i in this.state.tagIds) {
            for (var y in dataResponseTemp) {
              if (dataResponseTemp[y]._id == this.state.tagIds[i]._id) {
                dataResponseTemp.splice(y, 1)
              }
            }
          }
        }
        let newData = []
        if (this.hasMore && this.page > 1) {
          newData = listStateTemp.concat(dataResponseTemp)
        } else {
          newData = dataResponseTemp;
        }
        this.setState({
          listProfile: newData,
          isLoading: false,
        })
        if (responseData.one_health_msg.length < 10) {
          this.hasMore = false;
        } else {
          this.hasMore = true;
        }
      } else {
        this.hasMore = false;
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

  loadMoreData: function () {
    console.log("[React] loadMoreData hasMore:" + this.hasMore);
    if (this.hasMore && !this.state.isLoading) {
      this.page = this.page + 1;
      this.setState({
        isLoading: true
      })
      this.setTimeout(() => { this.getTagList() }, 500)
    }
  },

  onRefresh: function () {
    this.page = 1;
    this.hasMore = false;
    this.setTimeout(() => {
      this.getTagList()
    }, 500);
  },

  renderRefreshControl: function () {
    return (
      <RefreshControl
        style={{ backgroundColor: "transparent" }}
        tintColor="#4d4d4d"
        title={"Đang tải dữ liệu..."}
        titleColor="#4d4d4d"
        colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
        progressBackgroundColor="#ffffff"
      />
    );
  },

  onPressItem: function (item) {
    if (this.props.onReplaceTextWithProfileTag) {
      this.props.onReplaceTextWithProfileTag(item)
    }
  },

  renderLoading: function () {
    return (
      <OHLoading type={3} text={'Đang tải dữ liệu ...'} />
    );
  },

  renderEmpty: function (text) {
    return (
      <OHNullScreen key={"ohns"} text={text} />
    );
  },

  renderItem: function (item) {
    var sourceImg = (item.avatar && item.avatar.url != '') ? { uri: item.avatar.url } : require('../../../../image/avatar/ic_avatar2.jpg');
    var fullname = OHModel.getFullName(item);
    return (
      <TouchableOpacity key={"to" + item._id} style={styles.avatarSubContainer} onPress={() => this.onPressItem(item)}>
        <View style={{ height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: OHConfig.borderColor, justifyContent: 'center', alignItems: 'center' }}>
          <Image key={"i" + item._id} style={styles.profile} source={sourceImg} resizeMode={'cover'} />
        </View>
        <View key={"v1" + item._id} style={styles.nameContainer}>
          <Text key={"t1" + item._id} style={styles.name}>{fullname}</Text>
        </View>
      </TouchableOpacity>
    );
  },

  renderListData: function () {
    console.log("render OHTagListProfile");
    var dataSource = this.ds.cloneWithRows(this.state.listProfile)
    return (
      <ListView
        key={"lv"}
        // onScroll={() => Keyboard.dismiss()}
        dataSource={dataSource}
        renderRow={this.renderItem}
        onEndReached={this.loadMoreData}
        onEndReachedThreshold={100}
      />
    );
  },

  render() {
    var view = null;
    if (this.state.listProfile.length > 0) {
      view = this.renderListData();
    } else if (this.state.isLoading == true) {
      view = this.renderLoading();
    } else {
      view = this.renderEmpty('Không có kết quả cho "' + this.state.tagText + '"');
    }
    return (
      <View key={"v1"} ref={ref => { this.ohView = ref; }} style={styles.container}>
        {view}
      </View>
    );
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: OHConfig.backgroundColor,
    flex: 1,
    borderBottomWidth: 1,
    borderColor: OHConfig.borderColor,
  },
  avatarSubContainer: {
    borderTopWidth: 1,
    borderColor: OHConfig.borderColor,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 10,
    paddingHorizontal: 15
  },

  nameContainer: {
    marginLeft: 10,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  name: {
    fontSize: 16,
    color: 'black',
    fontWeight: '600'
  },

  profile: {
    width: 48,
    height: 48,
    borderRadius: 24
  },
})
module.exports = OHTagListProfile;
AppRegistry.registerComponent('OHTagListProfile', () => OHTagListProfile);
