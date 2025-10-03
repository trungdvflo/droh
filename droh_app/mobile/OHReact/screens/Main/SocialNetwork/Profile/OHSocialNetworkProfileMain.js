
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

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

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

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

var OHSocialNetworkProfileMain = createReactClass({

  mixins: [TimerMixin],
  urlAvatar: "",
  idAvatar: Math.random(),

  getInitialState: function () {
    var { profile } = this.props.parameters
    this.myIdTemp = null;
    this.loadingFooter = true;
    this.ds = new ListView.DataSource({ rowHasChanged: (row1, row2) => row1 !== row2 });
    this.hasMore = false;
    this.page = 1;
    this.deleteID = "";
    return {
      creatorId: profile.creatorId,
      avatarUrl: profile.avatar ? profile.avatar : "",
      blurType: 'xlight',
      postData: [],
      profileData: null,
      following: 0,
      refreshing: false,
      isLoading: true,
      listUserType: []
    };
  },

  async componentWillMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.SN_MH_THONG_TIN_NGUOI_DUNG,{note:FacebookAppEventKeys.SN + FacebookAppEventKeys.MH}) 
    tracker.trackScreenView('Social Network - Màn hình thông tin người dùng');
    //---------------------------------------------------------------------------
    OHReactToNative.broadcastData("StopVideo", "{}");

    let result1 = await AsyncStorage.getItem('ID');
    if (result1) {
      this.myIdTemp = result1
      if (this.myIdTemp == this.state.creatorId) {
        this.overwriteNavBar();
      }
    }

    let result2 = await AsyncStorage.getItem('CONFIGS');
    if (result2) {
      let temp = JSON.parse(result2);
      this.setState({
        listUserType: (temp.user_conf ? temp.user_conf : [])
      });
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
    }, 800);
  },

  componentWillUnmount: function () {
    OHModel.removeAllListenerBroadCast([
      {
        "broadCastName": "reloadProfile",
        "broadCastFunc": this.reloadProfile
      },
    ]);
  },

  reloadProfile: function (data) { // deleted and follow
    // OHReactToNative.broadcastData("reloadNewsFeed", data); // to socialnetworkmain
    var dataReload = JSON.parse(data);
    if (dataReload.deleteID && dataReload.deleteID != "") {
      this.deleteID = dataReload.deleteID;
    }
    if (dataReload.type == 'follow') {
      this.getCreatorProfile();
    } else {
      if (dataReload.type == 'reload') {
        this.idAvatar = Math.random();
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
    var data = {
      avatarUrl: this.state.avatarUrl
    }
    OHContext.startActivity("OHAccountUserInfoRoot", data);
  },

  getCreatorProfile: function () {
    const { creatorId } = this.state;
    if (this.ohView && this.state.isLoading) {
      this.ohView.showProgressBar();
      this.setTimeout(() => { // FIX BackEnd not response
        this.ohView.hideProgressBar();
      }, 10000);
    }
    let url = OHConfig.ohDomainSocialNetwork + '/api'
    var _body = {
      "query": `{ Profile (_id : \"${creatorId}\") { first_name last_name avatar { url } type post_count followed followed_count to_follow_count _id } }`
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
    this.setTimeout(() => { // FIX BackEnd not response
      this.setState({
        isLoading: false
      });
    }, 10000);

    const { creatorId } = this.state
    let url = OHConfig.ohDomainSocialNetwork + '/api'
    var _body = {
      "query": `{ Posts (limit: 10, creator : \"${creatorId}\", page: ${this.page} ) { _id created_time creator { _id first_name last_name avatar { url } type} hashtag tagIds { start end text _id } type content link images { url created_time edited deleted type width height } video { url created_time type thumbnail } likes { code } like_count liked comment_count followed comments { content created_time edited } } }`
    }
    OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedPosts)
  },

  onDataReceivedPosts: function (responseData) {
    let data = responseData.one_health_msg
    if (responseData.result == "true") {
      let newData = [] //
      if (this.page > 1) {
        // ------ check dup item
        let filterData = data.Posts.slice(); // slice() => create new array
        let oldData = this.state.postData;
        if (oldData.length > 0) {
          for (let i = filterData.length - 1; i >= 0; i--) {
            for (let j = 0; j < oldData.length; j++) {
              if (filterData[i]._id === oldData[j]._id) {
                oldData[j] = filterData[i];
                filterData.splice(i, 1);
                break;
              }
            }
          }
        }
        // ------ end check dup item ----------------------
        newData = this.state.postData.concat(filterData);
        // ------- delete item by id -------------------
        if (this.deleteID && this.deleteID != "") {
          for (let i = newData.length - 1; i >= 0; i--) {
            if (newData[i]._id === this.deleteID) {
              newData.splice(i, 1);
              break;
            }
          }
          this.deleteID = "";
        }
        // --------- end delete -----------------
      } else {
        newData = data.Posts.slice();
      }
      this.setState({
        postData: newData,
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
      });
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
    setTimeout(() => {
      this.setState({
        refreshing: false
      });
    }, 10000);
  },

  onPressProfileChat: function () {
    this.sendMsgToBackendUsername(this.state.creatorId);
  },

  onPressDoctor: function (item) {
    var doctorName = OHModel.getDisplayName(item);
    this.props.navigator.push({
      title: doctorName,
      name: 'OHDoctorDetail',
      component: require('../../Home/OHDoctorDetail'),
      passProps: {
        parameters: {
          doctor: item
        }
      },
    });
  },

  sendMsgToBackendUsername: function () {
    var url = OHConfig.ohDomain + '/users/' + this.state.creatorId;
    var _body = {};

    const { profileData } = this.state;
    let userType = "3";
    if (profileData && profileData.type) {
      userType = profileData.type.toString();
    }

    if (userType == "2") {
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedUsernameDoctor)
    } else {
      OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedUsername)
    }
  },

  onDataReceivedUsernameDoctor: function (responseData) {
    if (responseData.result == "true") {
      if (responseData && responseData.one_health_msg && responseData.one_health_msg[0]) {
        this.onPressDoctor(responseData.one_health_msg[0]);
      }
    }
  },

  onDataReceivedUsername: function (responseData) {
    if (responseData.result == "true") {
      var usernameTo = "";
      var name = "";
      var avatarUrl = "";
      if (responseData && responseData.one_health_msg && responseData.one_health_msg[0] && responseData.one_health_msg[0].username) {
        usernameTo = responseData.one_health_msg[0].username;
      }
      if (responseData && responseData.one_health_msg && responseData.one_health_msg[0]) {
        name = OHModel.getFullName(responseData.one_health_msg[0]);
      }
      if (responseData && responseData.one_health_msg && responseData.one_health_msg[0] && responseData.one_health_msg[0].avatar && responseData.one_health_msg[0].avatar.url) {
        avatarUrl = responseData.one_health_msg[0].avatar.url;
      }

      if (name && name != "") {
        var Me = this;
        OHModel.getDatabaseUserInfo(async (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
          if (firstname && firstname != "" && lastname && lastname != "") {
            let result = await AsyncStorage.getItem('USERNAME');
            if (result) {
              var _extra = {
                name: name,
                to: usernameTo,
                from: result,
                avatar: avatarUrl
              };
              var data = {
                type: 3,
                extra: JSON.stringify(_extra)
              };
              var dataChatHeads = {
                showContent: true,
                data: JSON.stringify(data)
              };
              OHReactToNative.broadcastData("showChatHeads", JSON.stringify(dataChatHeads));
            }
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
      } else {
        if (this.ohView) {
                    this.ohView.showAlert(
          "Thông báo",
          "Tải khoản người dùng chưa được cập nhật. Bạn không thể chat với người này",
          ["HỦY"],
          (selectedIndex) => {

          }
        );}
      }
    }
  },

  onPressProfileFollow: function () {
    console.log('Xử lý followed');
    var Me = this;
    OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
      if (firstname && firstname != "" && lastname && lastname != "") {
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

      //------------------------------------------------------------------------------------
      let { profile } = this.props.parameters;
      if (profile.from && profile.from == "FollowMain") {
        profile.callbackFromProfile();
      }
      if (profile.from && profile.from == "ListProfile") {
        profile.callbackFromProfile();
      }
      if (profile.from && profile.from == "FollowContact") {
        let _id = this.state.creatorId;
        profile.callbackFromProfile(_id);
      }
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
    var sourceImg = OHModel.getSocialAvatar(avatarUrl);
    if (sourceImg == null || sourceImg == "") {
      sourceImg = (profileData && profileData.avatar && profileData.avatar.url) ? OHModel.getSocialAvatar(profileData.avatar.url) : '';
    }

    var name = (profileData) ? OHModel.getFullName(profileData) : (this.props.parameters.profile.name);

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
            source={(sourceImg && sourceImg != '') ? { uri: (sourceImg + "?$" + this.idAvatar) } : require('../../../../image/avatar/ic_avatar2.jpg')}
            style={{ position: "absolute", top: 0, left: 0, width: widthScreen, height: (widthScreen * 2 / 3 + widthScreen * 1 / 5) }}
            blurRadius={(Platform.OS === 'android') ? 7 : 20}
          />
          <View style={{ position: "absolute", top: 0, left: 0, width: widthScreen, height: widthScreen * 2 / 3, backgroundColor: 'rgba(255, 255, 255, 0.5)' }} />
          <View style={{ width: widthScreen, height: widthScreen * 2 / 3, marginBottom: 50, backgroundColor: 'transparent', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                {(profileData && profileData._id != this.myIdTemp) ?
                  (<View style={{ alignItems: 'center', justifyContent: 'center', width: ((widthScreen - 100) / 2) }}>
                    <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressProfileChat()}>
                      <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.6)', alignItems: 'center', justifyContent: 'center', width: 50, height: 50, borderWidth: 1, borderColor: "white", borderRadius: 25 }}>
                        <Image
                          source={require('../../../../image/chat/ic_chat_white.png')}
                          style={{ width: 25, height: 25 }}
                        />
                      </View>
                      <Text style={[styles.textShadow, { fontSize: 14, marginTop: 3, color: 'white' }]}>{"Chat"}</Text>
                    </TouchableOpacity>
                  </View>) : null
                }
                <TouchableOpacity style={{ width: 102, height: 102, borderWidth: 1, borderRadius: 51, borderColor: color, justifyContent: 'center', alignItems: 'center' }} onPress={() => this.onPressAvatar()}>
                  <Image style={{ height: 98, width: 98, borderRadius: 49 }} source={(sourceImg && sourceImg != '') ? { uri: (sourceImg + "?$" + this.idAvatar) } : require('../../../../image/avatar/ic_avatar2.jpg')} />
                  {
                    (icon != "") ? (
                      <View style={{ position: 'absolute', right: -5, bottom: 0 }}>
                        <OHSocialNetworkTitle type={userType} sizeIcon={35} icon={icon} />
                      </View>
                    ) : null
                  }
                </TouchableOpacity>
                {(profileData && profileData._id != this.myIdTemp) ?
                  <View style={{ alignItems: 'center', justifyContent: 'center', width: ((widthScreen - 100) / 2) }}>
                    <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressProfileFollow()}>
                      <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.6)', alignItems: 'center', justifyContent: 'center', width: 50, height: 50, borderWidth: 1, borderColor: "white", borderRadius: 25 }}>
                        <Image
                          source={(following == 1) ? require('../../../../image/socialnetwork/ic_unfollow_white.png') : require('../../../../image/socialnetwork/ic_follow_white.png')}
                          style={{ width: 25, height: 25 }}
                        />
                      </View>
                      <Text style={[styles.textShadow, { fontSize: 14, marginTop: 3, color: 'white' }]}>{(following == 1) ? 'Bỏ theo dõi' : 'Theo dõi'}</Text>
                    </TouchableOpacity>
                  </View> : null
                }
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
            </View>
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
        <OHNullScreen text={'Chưa có bài đăng'} sourceImge={require('../../../../image/screennull/icon_empty9.png')} colorText={OHConfig.secondTextColor} backgroundColor={'white'} />
      </View>
    );
  },

  renderLoading: function () {
    return (
      <OHLoading type={4} number={4} />
    );
  },

  renderItem: function (item) {
    return (<OHSocialNetworkItem myId={this.myIdTemp} pId={this.state.creatorId} data={item} navigator={this.props.navigator} />)
  },

  renderList: function () {
    let dataSource = this.ds.cloneWithRows(this.state.postData);
    return (
      <ListView
        style={{ flex: 1 }}
        dataSource={dataSource}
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
    var sourceImg = OHModel.getSocialAvatar(avatarUrl);
    if (sourceImg == null || sourceImg == '') {
      sourceImg = (profileData && profileData.avatar && profileData.avatar.url) ? OHModel.getSocialAvatar(profileData.avatar.url) : avatarUrl;
    }
    this.urlAvatar = sourceImg;

    var imagesShow = [];
    imagesShow.push({ url: (sourceImg + "?$" + this.idAvatar) });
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
