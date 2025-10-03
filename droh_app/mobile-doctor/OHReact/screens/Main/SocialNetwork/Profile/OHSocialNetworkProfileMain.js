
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
  RefreshControl,
  ListView,
  ActivityIndicator,
  BackHandler
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text } from 'native-base';

var OHReactToNative = require('../../../../native/OHReactToNative');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHNavigation = require('../../../../controls/OHNavigation');
var OHContext = require('../../../../controls/OHContext');

var OHNullScreen = require('../../../../component/OHNullScreen');
var OHView = require('../../../../component/OHView');
var OHSocialNetworkViewPhoto = require('../Photo/OHSocialNetworkViewPhoto');
var OHSocialNetworkTitle = require('../Avatar/OHSocialNetworkTitle');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import Share from 'react-native-share';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../../component/OHLoading';

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSocialNetworkItem = require('../OHSocialNetworkItem');

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHSocialNetworkProfileMain = createReactClass({

  mixins: [TimerMixin],
  urlAvatar: "",

  getInitialState: function () {
    var { profile } = this.props.parameters
    this.myIdTemp = null;
    this.ds = new ListView.DataSource({ rowHasChanged: (row1, row2) => row1 !== row2 });
    this.hasMore = false;
    this.loadingFooter = true;
    this.page = 1
    return {
      creatorId: profile.creatorId,
      avatarUrl: profile.avatar ? profile.avatar : "",
      blurType: 'xlight',
      postData: [],
      profileData: null,
      dataSource: this.ds.cloneWithRows([]),
      following: 0,
      refreshing: false,
      isLoading: true,
      listUserType: []
    };
  },

  componentWillMount: async function () {
    tracker.trackScreenView('Social Network - Màn hình thông tin người dùng');
    //---------------------------------------------------------------------------
    OHReactToNative.broadcastData("StopVideo", "{}");

    // AsyncStorage.getItem("ID").then((result) => {
    //   this.myIdTemp = result
    //   if (this.myIdTemp == this.state.creatorId) this.overwriteNavBar();
    // }).done();

    try {
      const result = await AsyncStorage.getItem('ID')
        this.myIdTemp = result
      if (this.myIdTemp == this.state.creatorId) this.overwriteNavBar();
    } catch(e) {
      // error reading value
    }

    // AsyncStorage.getItem("CONFIGS").then((result) => {
    //   if (result) {
    //     let temp = JSON.parse(result);
    //     this.setState({
    //       listUserType: (temp.user_conf ? temp.user_conf : [])
    //     });
    //   }
    // }).done();

    try {
      const result = await AsyncStorage.getItem('CONFIGS')
        let temp = JSON.parse(result);
        this.setState({
          listUserType: (temp.user_conf ? temp.user_conf : [])
        });
    } catch(e) {
      // error reading value
    }

    OHModel.removeAllListenerBroadCast([
      {
        "broadCastName": "reloadProfile",
        "broadCastFunc": this.reloadProfile
      },
    ]);
    OHModel.registerListenerBroadCast([
      {
        "broadCastName": "reloadProfile",
        "onReceivedBroadCast": this.reloadProfile
      },
    ]);
  },

  componentDidMount: function () {
    this.setTimeout(() => {
      this.getCreatorProfile();
      this.getPostData();
    }, 1000);
  },

  componentWillUnmount: function () {
    // if (Platform.OS === 'android') {
    //     BackHandler.removeEventListener('backPressProfile', () => {});
    // }

    OHModel.removeAllListenerBroadCast([
      {
        "broadCastName": "reloadProfile",
        "broadCastFunc": this.reloadProfile
      },
    ]);
  },

  reloadProfile: function (data) { // deleted and follow
    // OHReactToNative.broadcastData("reloadNewsFeed", data); // to socialnetworkmain
    var type = JSON.parse(data).type;
    if (type == 'follow') {
      this.getCreatorProfile()
    } else {
      if (type == 'reload') {
        this.getCreatorProfile();
        this.getPostData();
      } else {
        this.getPostData();
      }
    }
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      route.rightButtonIcon = require("../../../../image/socialnetwork/ic_setting.png");
      route.onRightButtonPress = this.onRightButtonPress;
      // if(Platform.OS == "ios")
      navigator.replace(route);
    }
  },

  onRightButtonPress: function () {
    let data = {
      avatarUrl: this.state.avatarUrl
    };
    OHContext.startActivity("OHAccountUserInfoRoot", data);
  },

  getCreatorProfile: function () {
    const { creatorId } = this.state;
    if (this.ohView && this.state.isLoading) {
      this.ohView.showProgressBar();
    }
    let url = OHConfig.ohDomainSocialNetwork + '/api'
    var _body = {
      "query": `{ Profile (_id : \"${creatorId}\") { first_name last_name avatar { url } post_count followed followed_count to_follow_count _id type} }`
    }
    OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedProfile)
  },

  onDataReceivedProfile: function (responseData) {
    if (this.ohView) this.ohView.hideProgressBar();
    let data = responseData.one_health_msg
    if (responseData.result == "true") {
      this.setState({
        profileData: data.Profile ? data.Profile : this.state.profileData,
        following: data.Profile ? data.Profile.followed : 0,
        refreshing: false,
      });
    } else {
      this.setState({ refreshing: false })
      console.log('OHSocialNetworkProfileMain chua lam j voi')
    }
  },

  getPostData: function () {
    if (this.ohView && this.state.isLoading && !this.hasMore) {
      this.ohView.showProgressBar();
    }
    const { creatorId } = this.state
    let url = OHConfig.ohDomainSocialNetwork + '/api'
    var _body = {
      "query": `{ Posts (limit: 10, creator : \"${creatorId}\", page: ${this.page} ) { _id created_time creator { _id first_name last_name avatar { url } type} hashtag tagIds { start end text _id } type content link images { url created_time edited deleted type width height } video { url created_time type thumbnail } likes { code } like_count liked comment_count followed comments { content created_time edited } } }`
    }
    OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedPosts)
  },

  onDataReceivedPosts: function (responseData) {
    if (this.ohView) this.ohView.hideProgressBar();

    let data = responseData.one_health_msg
    if (responseData.result == "true") {
      let newData = [] //
      if (this.hasMore && this.page > 1) {
        newData = this.state.postData.concat(data.Posts)
      } else {
        newData = data.Posts.slice();
      }
      this.setState({
        postData: newData,
        dataSource: this.ds.cloneWithRows(newData),
        refreshing: false,
        isLoading: false,
      })
      if (data.Posts.length < 10) {
        this.hasMore = false;
      } else {
        this.hasMore = true;
      }
    } else {
      console.log('OHSocialNetworkProfileMain - Posts Response result false')
      this.hasMore = false
      this.setState({ refreshing: false, isLoading: false });
    }
  },

  loadMorePost: function () {
    if (this.hasMore) {
      this.page = this.page + 1
      this.getPostData();
    } else {
      this.loadingFooter = false;
      this.setState({
        isLoading: false
      })
    }
  },

  _onRefresh: function () {
    this.loadingFooter = true;
    this.page = 1
    this.setState({
      refreshing: true,
    }, () => {
      this.getCreatorProfile();
      this.getPostData();
    });
  },

  onPressProfileFollow: function () {
    console.log('Xử lý followed');
    var Me = this;
    OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar) => {
      if (firstname && firstname != "" && lastname && lastname != "") {
        let { profile } = Me.props.parameters;
        if (profile.from && profile.from == "FollowMain") {
          profile.callbackFromProfile();
        }
        if (profile.from && profile.from == "ListProfile") {
          profile.callbackFromProfile();
        }
        Me.sendMsgToBackendFollow();
      } else {
        Me.ohView.showAlert(
          "Thông báo",
          "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
          ["ĐỒNG Ý", "HỦY"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              OHContext.startActivity("OHAccountUserInfoRoot", {});
            } else {

            }
          }
        );
      }
    });
  },

  sendMsgToBackendFollow: function () {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }
    var url = OHConfig.ohDomainSocialNetwork + '/api/profile/' + this.state.creatorId + '/follow_unfollow';
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedFollow)
  },

  onDataReceivedFollow: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (this.ohView) this.ohView.hideProgressBar();
    if (responseData.result == "true") {
      let dataReload = {
        data: {
          creator: {
            _id: this.state.creatorId
          }
        },
        type: 'follow',
        action: responseData.one_health_msg.action
      }
      OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));

      this.getCreatorProfile();
    }
  },

  onPressFollowers: function () {
    this.props.navigator.push({
      title: 'Người theo dõi',
      name: 'OHNewsFeedListProfileMain',
      component: require('../ListProfile/OHNewsFeedListProfileMain'),
      passProps: {
        parameters: {
          creatorId: this.state.creatorId,
          onPressFlag: 'tofollow',
          // handleFollowing: this.handleFollowing
        }
      },
    });
  },

  onPressFollowing: function () {
    this.props.navigator.push({
      title: 'Đang theo dõi',
      name: 'OHNewsFeedListProfileMain',
      component: require('../ListProfile/OHNewsFeedListProfileMain'),
      passProps: {
        parameters: {
          creatorId: this.state.creatorId,
          onPressFlag: 'following',
          // handleFollowing: this.handleFollowing
        }
      },
    });
  },

  onPressAvatar: function () {
    if (this.refs.viewPhoto && this.urlAvatar.length > 0) {
      this.refs.viewPhoto.showModal();
      this.refs.viewPhoto.loadImage(0);
    }
  },

  // handleFollowing: function(value){ //tofollow, following
  //   var profileDataNew = this.state.profileData
  //   profileDataNew.followed_count = (value == 0)? profileDataNew.followed_count-1 : profileDataNew.followed_count+1
  //   this.setState({profileData: profileDataNew});
  // },

  renderAvatar: function () {
    const { profileData, avatarUrl, following } = this.state;
    var sourceImg = (profileData && profileData.avatar && profileData.avatar.url) ? profileData.avatar.url : avatarUrl;

    sourceImg = OHModel.getSocialAvatar(sourceImg);

    var name = (profileData) ? OHModel.getFullName(profileData) : (this.props.parameters.profile.name)

    //------------ ---------------------------- ---------
    let userType = "3";
    if (profileData && profileData.type) {
      userType = profileData.type.toString();
    }
    let color = OHConfig.borderColor;
    let title = '';
    let icon = '';
    let textColor = 'white';
    let listUser = this.state.listUserType;
    listUser.forEach(element => {
      if (userType != "3" && element.type.toString() == userType) {
        color = element.color ? element.color : OHConfig.borderColor;
        title = element.text ? element.text : '';
        icon = element.icon ? element.icon : '';
        textColor = element.text_color ? element.text_color : 'white'
      }
    });

    return (
      <View>
        <View style={{ width: widthScreen, height: (widthScreen * 2 / 3 + widthScreen * 1 / 5), backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <Image
            source={(sourceImg && sourceImg != '') ? { uri: sourceImg } : require('../../../../image/avatar/ic_avatar2.jpg')}
            style={{ position: "absolute", top: 0, left: 0, width: widthScreen, height: (widthScreen * 2 / 3 + widthScreen * 1 / 5) }}
            blurRadius={(Platform.OS === 'android') ? 7 : 20}
          />
          <View style={{ position: "absolute", top: 0, left: 0, width: widthScreen, height: widthScreen * 2 / 3, backgroundColor: 'rgba(255, 255, 255, 0.5)' }} />
          <View style={{ width: widthScreen, height: widthScreen * 2 / 3, marginBottom: 50, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center' }}>
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <TouchableOpacity style={{ width: 102, height: 102, borderColor: color, borderWidth: 1, borderRadius: 51, borderColor: color, justifyContent: 'center', alignItems: 'center' }} onPress={() => this.onPressAvatar()}>
                <Image style={{ height: 98, width: 98, borderRadius: 49 }} source={(sourceImg && sourceImg != '') ? { uri: (sourceImg + "?$" + this.idAvatar) } : require('../../../../image/avatar/ic_avatar2.jpg')} />
                {
                  (icon != "") ? (
                    <View style={{ position: 'absolute', right: -5, bottom: 0 }}>
                      <OHSocialNetworkTitle type={userType} sizeIcon={35} icon={icon} />
                    </View>
                  ) : null
                }
              </TouchableOpacity>
            </View>
            <View style={{ backgroundColor: 'transparent', marginTop: 10, alignItems: 'center', justifyContent: 'center' }}>
              {
                (name) ?
                  (<View style={{ flexDirection: 'column' }}>
                    <Text numberOfLines={2} style={{ marginBottom: 5, color: 'black', textAlign: 'center', backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{name}</Text>
                    {
                      (icon == "") ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                          <OHSocialNetworkTitle type={userType} size={16} color={color} title={title} icon={icon} textColor={textColor} />
                        </View>
                      ) : null
                    }
                  </View>) : null
              }
            </View>
            {(profileData && profileData._id != this.myIdTemp) &&
              <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: 10 }}>
                <TouchableOpacity style={{ alignItems: 'center', borderWidth: 1, borderRadius: 5, borderColor: '#3366cc', padding: 5 }} onPress={() => this.onPressProfileFollow()}>
                  <Text style={[styles.textShadow, { fontSize: 14, color: '#3366cc' }]}>{(following == 1) ? 'Bỏ theo dõi' : 'Theo dõi'}</Text>
                </TouchableOpacity>
              </View>
            }
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', position: "absolute", bottom: 0, left: 0, width: widthScreen, height: widthScreen * 1 / 5, backgroundColor: 'rgba(255, 255, 255, 0.7)' }}>
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: (widthScreen / 3), height: widthScreen * 1 / 5, borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'white' }}>
              <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: 'black', fontSize: 26 }}>
                  {(profileData && profileData.post_count) ? profileData.post_count : '0'}
                </Text>
                <Text style={{ color: 'black', fontSize: 12 }}>
                  {'Bài đăng'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: (widthScreen / 3), height: widthScreen * 1 / 5, borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'white' }}>
              <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressFollowers()}>
                <Text style={{ color: 'black', fontSize: 26 }}>
                  {(profileData && profileData.to_follow_count) ? profileData.to_follow_count : '0'}
                </Text>
                <Text style={{ color: 'black', fontSize: 12 }}>
                  {'Người theo dõi'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: (widthScreen / 3), height: widthScreen * 1 / 5, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'white' }}>
              <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressFollowing()}>
                <Text style={{ color: 'black', fontSize: 26 }}>
                  {(profileData && profileData.followed_count) ? profileData.followed_count : '0'}
                </Text>
                <Text style={{ color: 'black', fontSize: 12 }}>
                  {'Đang theo dõi'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, justifyContent: 'center' }}>
          <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>BÀI ĐÃ ĐĂNG</Text>
        </View>
      </View>
    );
  },

  pullToRefresh: function () {
    return (
      <RefreshControl
        style={{ backgroundColor: "transparent" }}
        refreshing={this.state.refreshing}
        onRefresh={this._onRefresh}
        tintColor="#4d4d4d"
        title={"Cập nhật"}
        titleColor="#4d4d4d"
        colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
        progressBackgroundColor="#ffffff"
      />
    );
  },

  renderFooter: function () {
    if (this.state.postData.length > 0) {
      if (this.loadingFooter == false) {
        return null;
      } else {
        return (
          <View style={{ width: widthScreen, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <OHLoading />
          </View>
        );
      }
    } else {
      if (this.state.isLoading) {
        return this.renderLoading();
      } else {
        return this.renderEmpty();
      }
    }
  },

  renderEmpty: function () {
    return (
      <View style={{ backgroundColor: 'white', marginBottom: 20, borderColor: OHConfig.borderColor, borderTopWidth: 1, borderBottomWidth: 1 }}>
        <OHNullScreen text={'Chưa có bài đăng'} sourceImge={require('../../../../image/system/ic_empty_gray.png')} colorText={OHConfig.secondTextColor} backgroundColor={'white'} />
      </View>
    );
  },

  renderItem: function (item) {
    return (<OHSocialNetworkItem myId={this.myIdTemp} pId={this.state.creatorId} data={item} navigator={this.props.navigator} />)
  },

  renderLoading: function () {
    return (
      <OHLoading type={3} text={'Đang tải dữ liệu ...'} />
    );
  },

  renderList: function () {
    return (
      <ListView
        style={{ flex: 1 }}
        dataSource={this.state.dataSource}
        initialListSize={10}
        renderRow={this.renderItem}
        renderHeader={this.renderAvatar}
        renderFooter={this.renderFooter}
        enableEmptySections={true}
        refreshControl={this.pullToRefresh()}
        onEndReached={this.loadMorePost}
        onEndReachedThreshold={100}
      />
    )
  },

  render() {
    // --- Show modal avatar ------
    const { profileData, avatarUrl, following } = this.state;
    var sourceImg = (profileData && profileData.avatar && profileData.avatar.url) ? profileData.avatar.url : avatarUrl;
    sourceImg = OHModel.getSocialAvatar(sourceImg);
    this.urlAvatar = sourceImg;

    var imagesShow = [];
    imagesShow.push({ url: sourceImg });
    var dataAvatar = {
      data: {
        data: {
          liked: 0,
          like_count: 0,
          comment_count: 0
        }
      },
      images: imagesShow
    };
    // --- End show modal avatar -----

    return (
      <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
        {this.renderList()}
        <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataAvatar} token={""} />
      </OHView>
    )
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: OHConfig.backgroundColor,
  },

  textShadow: {
    backgroundColor: 'transparent',
    textShadowColor: 'rgba(0, 0, 0, 0.50)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 2
  }

});

module.exports = OHSocialNetworkProfileMain;
AppRegistry.registerComponent('OHSocialNetworkProfileMain', () => OHSocialNetworkProfileMain);
