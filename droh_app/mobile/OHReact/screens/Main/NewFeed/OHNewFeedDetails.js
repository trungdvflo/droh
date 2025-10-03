/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from "react";
import {
  AppRegistry,
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions,
  ScrollView
} from "react-native";

import {
  Container,
  Header,
  Title,
  Content,
  Button,
  Item,
  Label,
  Input,
  Body,
  Left,
  Right,
  Icon,
  Form,
  Text,
  Spinner
} from "native-base";
import {
  GoogleAnalyticsTracker,
  GoogleAnalyticsSettings,
  GoogleTagManager
} from "react-native-google-analytics-bridge";

import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";

import OHFloatingHearts from "../../../component/OHFloatingHearts";
var OHReactToNative = require("../../../native/OHReactToNative");
var OHModel = require("../../../controls/OHModel");
var OHConfig = require("../../../controls/OHConfig");
var OHNavigation = require("../../../controls/OHNavigation");
var OHNullScreen = require("../../../component/OHNullScreen");
var OHView = require("../../../component/OHView");
var OHContext = require("../../../controls/OHContext");
var OHSocialNetworkViewPhoto = require("../SocialNetwork/Photo/OHSocialNetworkViewPhoto");
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../../../redux/action/index";

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;
var widthImageItem = 70;
var heightImageItem = 70;
var maxLengthImage = 5;

import Share from "react-native-share";
import StarRating from "react-native-star-rating";

var TimerMixin = require("react-timer-mixin");

let shareOptions = {
  title: "Hãy sử dụng ứng dụng DR.OH",
  message: "Ứng dụng DR.OH sẽ giúp bạn chăm sóc sức khoẻ mọi lúc mọi nơi",
  url:
    Platform.OS === "android"
      ? "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHApp"
      : "https://itunes.apple.com/vn/app/droh/id1264916712?mt=8",
  //url: "http://q-r.to/droh",
  subject: "Hãy sử dụng ứng dụng DR.OH" //  for email
};

var createReactClass = require("create-react-class");
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';   

var startCount = 0;

var OHNewFeedDetails = createReactClass({
  mixins: [TimerMixin],
  userName: "",
  patientID: "",
  questionID: "",
  lastClickTime: 0,
  fromScreen: "",

  getInitialState: function () {
    return {
      isLoading: false,
      liked: false,
      like: 0,
      showButtonRate: false,
      startLiked: 0
    };
  },

  componentWillMount: function () {
    AppEventsLogger.logEvent(FacebookAppEventKeys.HOI_DAP_XEM_CHI_TIET) 
    tracker.trackScreenView("Hỏi đáp - Xem chi tiết");
    //--------------------------------------------------------------------------
    startCount = 0;
  },

  componentDidMount: async function () {
    //-----------------------------------------------------------------------------------------
    OHModel.removeListenerBroadCast([
      {
        broadCastName: "updateNewsFeedDetail",
        broadCastFunc: this.updateNewsFeedDetail
      }
    ]);
    OHModel.registerListenerBroadCast([
      {
        broadCastName: "updateNewsFeedDetail",
        onReceivedBroadCast: this.updateNewsFeedDetail
      }
    ]);

    if (this.ohView) {
      this.ohView.showProgressBar();
    }

    if (this.props.parameters.fromScreen) {
      this.fromScreen = this.props.parameters.fromScreen;
    }

    if (this.props.parameters.item) {
      this.questionID = this.props.parameters.item._id;
    } else if (this.props.parameters.items) {
      this.questionID = this.props.parameters.items._id;
    }

    let result1 = await AsyncStorage.getItem('USERNAME');
    if (result1) {
      this.userName = result1;
    }

    TimerMixin.setTimeout(async () => {
      let result = await AsyncStorage.getItem('ID');
      if (result) {
        this.patientID = result;
        this.sendMsgToBackendDetailsQuestion();
      }
    }, Platform.OS === "android" ? 1000 : 500);
  },

  updateNewsFeedDetail: function () {
    if (this.ohView) {
      this.ohView.showProgressBar();
    }
    this.sendMsgToBackendDetailsQuestion();
  },

  sendMsgToBackendDetailsQuestion: function () {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        const { GlobalAction } = this.props;
        var url =
          OHConfig.ohDomain +
          "/question-answer/" +
          this.questionID +
          "?user=" +
          this.patientID +
          "&suggest=true";
        var _body = {};

        GlobalAction.sendMsgToBackendSaga(
          { url: url, ohmsg: _body, type: "GET" },
          (response) => this.onDataReceivedDetailsQuestion(response)
        );
      } else {
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
        if (this.ohView) {
          this.ohView.hideProgressBar();
        }
      }
    });
  },

  onDataReceivedDetailsQuestion: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      var arrayListSameTmp = [];
      arrayListSameTmp = responseData.one_health_msg.suggest;
      if (arrayListSameTmp) {
        arrayListSameTmp.sort(function (a, b) {
          if (a.question_time > b.question_time) return -1;
          if (a.question_time < b.question_time) return 1;
          return 0;
        });
      }
      this.setState({
        showButtonRate: responseData.one_health_msg.rated ? false : true,
        itemQA: responseData.one_health_msg,
        arrayListSame: arrayListSameTmp ? arrayListSameTmp : [],
        isLoading: false,
        like:
          responseData.one_health_msg && responseData.one_health_msg.likes
            ? responseData.one_health_msg.likes
            : 0,
        liked:
          responseData.one_health_msg &&
          responseData.one_health_msg.liked &&
          responseData.one_health_msg.liked == 1
      });
    }

    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
  },

  onPressItemSub: function (item) {
    this.props.navigator.push({
      title: "Câu hỏi",
      name: "OHNewFeedDetails",
      component: require("./OHNewFeedDetails"),
      passProps: {
        parameters: {
          items: item
        }
      }
    });
  },

  onPressLike: function (item) {
    this.onShowHeart();
    this.sendMsgToBackendLike(item);
  },

  sendMsgToBackendLike: function (item) {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        var url = OHConfig.ohDomain + "/like";
        const { GlobalAction } = this.props;
        var _body = {
          like: {
            patient: {
              id: this.patientID
            },
            question: {
              id: item._id
            }
          }
        };
        //OHModel.sendMsgToBackend(url, _body, "POST", this.onDataReceivedLike);
        GlobalAction.sendMsgToBackendSaga(
          { url: url, ohmsg: _body, type: "POST" },
          (response) => this.onDataReceivedLike(response)
        );
      } else {
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
      }
    });
  },

  onDataReceivedLike: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      this.setState(
        {
          liked: true,
          like: responseData.one_health_msg.like
        },
        () => {
          if (this.fromScreen == "NewFeedMain") {
            this.props.parameters.onRefreshLike(this.questionID);
          }
        }
      );
    }
  },

  onPressShare: function (item) {
    Share.open(shareOptions);
  },

  onPressQA: function (item) {
    this.props.navigator.push({
      title: "Đặt câu hỏi",
      name: "OHPushQuestion",
      component: require("../../PushQuestion/OHPushQuestion"),
      passProps: {
        parameters: {}
      }
    });
  },

  onPressRateDoctor: function () {
    //------- catch double press ------------------------
    let d = new Date();
    if (d.getTime() - this.lastClickTime < 2000) {
      return;
    }
    this.lastClickTime = d.getTime();
    //------- end catch double press ---------------------

    if (this.state.itemQA) {
      var mainData = this.state.itemQA;
      var urlAvatar = "";
      if (mainData.replier.avatar) {
        urlAvatar = mainData.replier.avatar.url;
      }
      var _extra = {
        from: mainData.sender.username,
        to: mainData.replier.username,
        first_name: mainData.replier.first_name,
        last_name: mainData.replier.last_name,
        avatar: urlAvatar
      };
      var _data = {
        type: 1,
        id: this.questionID,
        extra: JSON.stringify(_extra)
      };
      TimerMixin.setTimeout(
        () => {
          OHContext.startActivity("OHRatingRoot", _data);
        },
        Platform.OS === "android" ? 1000 : 500
      );
    }
  },

  onPressDoctor: function (item) {
    var doctorName = OHModel.getDisplayName(item);
    this.props.navigator.push({
      title: doctorName,
      name: "OHDoctorDetail",
      component: require("../Home/OHDoctorDetail"),
      passProps: {
        parameters: {
          doctor: item
        }
      }
    });
  },

  getSenderInfo: function (item) {
    var result = "";
    if (item && item.sender) {
      var sex = "";
      switch (item.sender.sex) {
        case 1:
          sex = "Nam";
          break;
        case 2:
          sex = "Nữ";
          break;
        case 3:
          sex = "Kxđ";
          break;
        default:
          sex = "Kxđ";
          break;
      }

      var dateNow = new Date();
      var yearNow = dateNow.getFullYear();
      var dateBD = new Date(item.sender.birthday);
      var yearBD = dateBD.getFullYear();

      var yearOld = yearNow - yearBD;

      result = sex + " " + yearOld + "t đã hỏi";
    } else {
      result = "";
    }

    return result;
  },

  onPressImage(index) {
    if (this.refs.viewPhoto) {
      this.refs.viewPhoto.showModal();
      this.refs.viewPhoto.loadImage(index);
    }
  },

  onShowHeart: function () {
    startCount = startCount + 5;
    this.setState({
      startLiked: this.state.liked
    });
  },

  renderListItem: function () {
    var arrItem = [];
    var index = 0;
    for (var i in this.state.arrayListSame) {
      arrItem.push(this.renderItem(this.state.arrayListSame[i], index));
      index++;
    }
    return <View>{arrItem}</View>;
  },

  renderRating: function (rate, index) {
    var stars = [];
    for (var i = 0; i < 5; i++) {
      if (i < rate) {
        stars.push(
          <Image
            key={"i1" + i}
            style={{
              width: 10,
              height: 10,
              margin: 2,
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              resizeMode: "cover"
            }}
            source={require("../../../image/chat/ic_star_rated.png")}
          />
        );
      } else {
        stars.push(
          <Image
            key={"i2" + i}
            style={{
              width: 10,
              height: 10,
              margin: 2,
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              resizeMode: "cover"
            }}
            source={require("../../../image/chat/ic_star_non.png")}
          />
        );
      }
    }
    return (
      <View
        key={"v7" + i}
        style={{
          marginVertical: 2,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {stars}
      </View>
    );
  },

  renderItem: function (item, index) {
    var headerName = this.getSenderInfo(item);
    var headerTime = OHModel.getCountDateToNow(
      new Date(item && item.question_time).getTime()
    );
    var question = item && item.question ? item.question : "";

    return (
      <View
        key={"v8" + index}
        style={{
          borderBottomWidth: 1,
          borderColor: OHConfig.borderColor,
          backgroundColor: "white"
        }}
      >
        <TouchableOpacity
          key={"v1" + index}
          style={{
            width: widthScreen,
            paddingHorizontal: OHConfig.marginHorizontalApp,
            borderColor: OHConfig.borderColor,
            paddingVertical: 5,
            backgroundColor: "white",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "flex-start"
          }}
          onPress={() => this.onPressItemSub(item)}
        >
          <View
            key={"v2" + index}
            style={{
              width: widthScreen - OHConfig.marginHorizontalApp * 2,
              paddingVertical: 5,
              backgroundColor: "white",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Text
              key={"t1" + index}
              style={{
                color: OHConfig.secondTextColor,
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13
              }}
            >
              {headerName}
            </Text>
            <Text
              key={"t2" + index}
              style={{
                color: OHConfig.secondTextColor,
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13
              }}
            >
              {headerTime}
            </Text>
          </View>
          <Text
            key={"t2" + index}
            numberOfLines={3}
            style={{
              color: OHConfig.textColor,
              flexDirection: "column",
              alignItems: "center",
              paddingVertical: 5,
              justifyContent: "center",
              fontSize: 16,
              fontWeight: "500"
            }}
          >
            {question}
          </Text>
        </TouchableOpacity>
      </View>
    );
  },

  renderImage() {
    var arrItem = [];
    var index = 0;
    for (var i in this.state.itemQA.images) {
      arrItem.push(
        <ItemImage
          key={index}
          index={index}
          navigator={this.props.navigator}
          image={
            this.state.itemQA.images[i].url
              ? this.state.itemQA.images[i].url
              : ""
          }
          onPressImage={index => this.onPressImage(index)}
        />
      );
      index++;
    }
    return (
      <ScrollView
        horizontal={true}
        style={{ backgroundColor: "white", paddingHorizontal: 20 }}
      >
        <View
          style={{
            marginVertical: 10,
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start"
          }}
        >
          {arrItem}
        </View>
      </ScrollView>
    );
  },

  renderDoctor: function (item, index) {
    var doctorName = OHModel.getDisplayName(item.replier);
    var rate = 3;
    //var avatar = (item && item.replier && item.replier.avatar) ? item.replier.avatar.url : "";
    var isavatar = item.replier && item.replier.avatar != null;
    var avatar = OHModel.getAvatar(item.replier);
    var starAvg = 4;
    var starCount = 0;
    if (item.replier.rate) {
      starAvg = item.replier.rate.rate;
      starCount = item.replier.rate.count;
    }
    return (
      <View
        key={"v4" + index}
        style={{
          width: widthScreen - OHConfig.marginHorizontalApp * 2,
          marginVertical: 5,
          borderBottomWidth: 1,
          borderColor: OHConfig.borderColor,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          height: 70
        }}
      >
        <TouchableOpacity
          onPress={() => this.onPressDoctor(item.replier)}
          key={"v5" + index}
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            marginRight: 10,
            borderWidth: 1,
            borderColor: OHConfig.OHColor,
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Image
            key={"i1" + index}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              resizeMode: "cover"
            }}
            source={avatar}
          />
        </TouchableOpacity>
        <View
          key={"v6" + index}
          style={{
            flex: 1,
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center"
          }}
        >
          <Text
            key={"t5" + index}
            style={{
              color: OHConfig.textColor,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14
            }}
          >
            {doctorName}
          </Text>
          <View
            key={"v8" + index}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <StarRating
              key={"s1" + index}
              disabled={true}
              maxStars={5}
              rating={starAvg}
              starColor={"gold"}
              emptyStarColor={"gold"}
              starSize={14}
              starStyle={{ marginRight: 5 }}
            />
            <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>
              {"("}
            </Text>
            <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>
              {starCount}
            </Text>
            <Image
              style={{ width: 10, height: 10 }}
              source={require("../../../image/avatar/ic_avatar1.png")}
            />
            <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>
              {")"}
            </Text>
          </View>
        </View>
      </View>
    );
  },

  renderButton: function (item, index) {
    return (
      <View
        key={"v9" + index}
        style={{
          width: widthScreen,
          paddingHorizontal: OHConfig.marginHorizontalApp,
          backgroundColor: "white",
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        {this.state.liked ? (
          <View
            key={"v10" + index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center"
            }}
            onPress={() => this.onPressLike(item)}
          >
            <Image
              key={"i4" + index}
              style={{
                width: 20,
                height: 20,
                marginRight: 5,
                resizeMode: "cover",
                tintColor: OHConfig.OHColor
              }}
              source={require("../../../image/newfeedpage/ic_heart_red.png")}
            />
            <Text
              key={"t7" + index}
              style={{
                color: OHConfig.secondTextColor,
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13
              }}
            >
              {this.state.like + " Thích"}
            </Text>
          </View>
        ) : (
            <TouchableOpacity
              key={"v10" + index}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center"
              }}
              onPress={() => this.onPressLike(item)}
            >
              <Image
                key={"i4" + index}
                style={{
                  width: 20,
                  height: 20,
                  marginRight: 5,
                  resizeMode: "cover"
                }}
                source={require("../../../image/newfeedpage/ic_heart_gray.png")}
              />
              <Text
                key={"t7" + index}
                style={{
                  color: OHConfig.secondTextColor,
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13
                }}
              >
                {this.state.like + " Thích"}
              </Text>
            </TouchableOpacity>
          )}
        <TouchableOpacity
          key={"v11" + index}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center"
          }}
          onPress={() => this.onPressShare(item)}
        >
          <Image
            key={"i5" + index}
            style={{
              width: 20,
              height: 20,
              marginRight: 5,
              resizeMode: "cover"
            }}
            source={require("../../../image/newfeedpage/ic_share.png")}
          />
          <Text
            key={"t8" + index}
            style={{
              color: OHConfig.secondTextColor,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13
            }}
          >
            {"Chia sẻ"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  },

  renderButtonQA: function (item, index) {
    return (
      <View
        style={{
          width: widthScreen,
          paddingHorizontal: OHConfig.marginHorizontalApp,
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <Button
          block
          style={{
            width: widthScreen - OHConfig.marginHorizontalApp * 2,
            marginTop: 10,
            backgroundColor: OHConfig.OHColor
          }}
          onPress={() => this.onPressQA()}
        >
          <Text style={{ color: "white" }}>{"Hỏi bác sĩ"}</Text>
        </Button>
      </View>
    );
  },

  renderButtonRateDoctor: function () {
    return (
      <View
        style={{
          width: widthScreen,
          paddingHorizontal: OHConfig.marginHorizontalApp,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <Text style={{ marginTop: 20, color: OHConfig.secondTextColor }}>
          {"Bạn có hài lòng với câu trả lời?"}
        </Text>
        <Button
          block
          style={{
            width: widthScreen - OHConfig.marginHorizontalApp * 2,
            marginTop: 10,
            marginBottom: 20,
            backgroundColor: OHConfig.OHColor
          }}
          onPress={() => this.onPressRateDoctor()}
        >
          <Text style={{ color: "white" }}>{"CHẤM ĐIỂM"}</Text>
        </Button>
      </View>
    );
  },

  renderLayoutFromScreen: function () {
    var arrData = [];
    if (this.fromScreen == "QuestionHistory" || this.fromScreen == "NotiMain") {
      if (
        this.state.itemQA &&
        this.state.itemQA.answer &&
        this.state.showButtonRate
      ) {
        arrData.push(<View>{this.renderButtonRateDoctor()}</View>);
      }
    } else {
      arrData.push(
        <View>
          {this.renderButtonQA()}
          {this.state.arrayListSame && this.state.arrayListSame.length > 0 ? (
            <View
              style={{
                width: widthScreen,
                paddingHorizontal: OHConfig.marginHorizontalApp,
                borderColor: OHConfig.borderColor,
                paddingVertical: 10,
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "flex-start"
              }}
            >
              <Text
                style={{
                  color: OHConfig.secondTextColor,
                  marginTop: 5,
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14
                }}
              >
                {"CÂU HỎI TƯƠNG TỰ"}
              </Text>
            </View>
          ) : null}
          {this.renderListItem()}
        </View>
      );
    }
    return arrData;
  },

  renderQA: function () {
    var headerName = this.getSenderInfo(this.state.itemQA);
    var headerTime =
      this.state.itemQA && this.state.itemQA.question_time
        ? OHModel.getCountDateToNow(
          new Date(this.state.itemQA.question_time).getTime()
        )
        : "";

    return (
      <View style={{ flex: 1, flexDirection: "column" }}>
        <View style={{ flexDirection: "column" }}>
          <View
            style={{
              width: widthScreen,
              backgroundColor: "white",
              flexDirection: "column",
              paddingTop: 10,
              alignItems: "flex-start",
              justifyContent: "flex-start"
            }}
          >
            <View
              style={{
                width: widthScreen,
                paddingHorizontal: OHConfig.marginHorizontalApp,
                paddingVertical: 5,
                backgroundColor: "white",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <Text
                style={{
                  color: OHConfig.secondTextColor,
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13
                }}
              >
                {headerName}
              </Text>
              <Text
                style={{
                  color: OHConfig.secondTextColor,
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13
                }}
              >
                {headerTime}
              </Text>
            </View>
            <Text
              selectable
              style={{
                color: OHConfig.textColor,
                paddingHorizontal: OHConfig.marginHorizontalApp,
                flexDirection: "column",
                alignItems: "center",
                backgroundColor: "white",
                paddingVertical: 10,
                justifyContent: "center",
                fontSize: 16,
                fontWeight: "500"
              }}
            >
              {this.state.itemQA && this.state.itemQA.question
                ? this.state.itemQA.question
                : ""}
            </Text>
          </View>
          {
            (this.state.itemQA && this.state.itemQA.images && this.state.itemQA.images.length > 0 &&
              this.state.itemQA.sender && this.state.itemQA.sender.username && this.state.itemQA.sender.username == this.userName) ? (
                <View>
                  <View
                    style={{
                      backgroundColor: OHConfig.backgroundColor,
                      width: widthScreen
                    }}
                  >
                    <Text
                      style={{
                        marginHorizontal: OHConfig.marginHorizontalApp,
                        marginVertical: 10,
                        color: "#7f7f7f",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        justifyContent: "flex-start",
                        fontSize: 14
                      }}
                    >
                      {'HÌNH ẢNH'}
                </Text>
                  </View>
                  {this.renderImage()}
                </View>
              ) : null
          }
          {this.state.itemQA && this.state.itemQA.answer ? (
            <View>
              <View
                style={{
                  width: widthScreen,
                  paddingHorizontal: OHConfig.marginHorizontalApp,
                  borderColor: OHConfig.borderColor,
                  paddingVertical: 10,
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "flex-start"
                }}
              >
                <Text
                  style={{
                    color: OHConfig.secondTextColor,
                    marginTop: 5,
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14
                  }}
                >
                  {"TRẢ LỜI"}
                </Text>
              </View>
              <View
                style={{
                  width: widthScreen,
                  paddingHorizontal: OHConfig.marginHorizontalApp,
                  paddingBottom: 10,
                  backgroundColor: "white",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "flex-start"
                }}
              >
                {this.renderDoctor(this.state.itemQA)}
                <Text
                  selectable
                  style={{
                    color: OHConfig.textColor,
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16
                  }}
                >
                  {this.state.itemQA && this.state.itemQA.answer
                    ? this.state.itemQA.answer
                    : ""}
                </Text>
              </View>
            </View>
          ) : null}
          {this.renderButton(this.state.itemQA)}
          <OHFloatingHearts
            count={startCount}
            color={"#ff008b"}
            isLike={this.state.startLiked}
          />
        </View>
        {this.renderLayoutFromScreen()}
      </View>
    );
  },

  render() {
    // --- Show modal image ------
    if (
      this.state.itemQA &&
      this.state.itemQA.images &&
      this.state.itemQA.images.length > 0
    ) {
      var imagesShow = [];
      var listData = this.state.itemQA.images;
      for (var i in listData) {
        let temp = listData[i];
        imagesShow.push({ url: temp.url });
      }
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
    }
    // --- End show modal image -----
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
      >
        <ScrollView style={styles.container}>{this.renderQA()}</ScrollView>
        {this.state.itemQA &&
          this.state.itemQA.images &&
          this.state.itemQA.images.length > 0 ? (
            <OHSocialNetworkViewPhoto
              ref="viewPhoto"
              data={dataAvatar}
              token={""}
            />
          ) : null}
      </OHView>
    );
  }
});

var ItemImage = createReactClass({
  render: function () {
    let { image } = this.props;
    return (
      <TouchableOpacity
        key={"t1" + this.props.index}
        style={{
          width: widthImageItem,
          height: heightImageItem,
          marginRight: 10
        }}
        onPress={() => this.props.onPressImage(this.props.index)}
      >
        {image ? (
          <Image
            key={"i1" + this.props.index}
            style={{
              width: widthImageItem,
              height: heightImageItem
            }}
            resizeMode={"contain"}
            source={{ uri: image }}
          />
        ) : null}
      </TouchableOpacity>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: OHConfig.backgroundColor
  }
});

// reducer
const mapStateToProps = state => ({
  GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
  GlobalAction: bindActionCreators(GlobalAction, dispatch)
});

const OHNewFeedDetailsSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHNewFeedDetails);

module.exports = OHNewFeedDetailsSaga;
AppRegistry.registerComponent("OHNewFeedDetails", () => OHNewFeedDetailsSaga);
