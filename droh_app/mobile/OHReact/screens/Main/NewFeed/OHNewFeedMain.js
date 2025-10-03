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
  TouchableWithoutFeedback,
  Platform,
  Image,
  Dimensions,
  ScrollView,
  RefreshControl,
  ListView,
  StatusBar,
  TextInput,
  Keyboard,
  Animated
} from "react-native";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../../../redux/action/index";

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
  Form,
  Text,
  Spinner
} from "native-base";
import Icon from "react-native-vector-icons/Ionicons";
import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require("../../../native/OHReactToNative");
var OHModel = require("../../../controls/OHModel");
var OHConfig = require("../../../controls/OHConfig");
var OHNavigation = require("../../../controls/OHNavigation");

var OHNullScreen = require("../../../component/OHNullScreen");
var OHView = require("../../../component/OHView");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

import OHFloatingHearts from "../../../component/OHFloatingHearts";
import OHGridView from "../../../component/OHGridView";
import Share from "react-native-share";
import {
  GoogleAnalyticsTracker,
  GoogleAnalyticsSettings,
  GoogleTagManager
} from "react-native-google-analytics-bridge";
import StarRating from "react-native-star-rating";
import OHLoading from "../../../component/OHLoading";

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

var OHNewFeedMain = createReactClass({
  ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
  userID: "",
  pageCount: 1,
  mixins: [TimerMixin],
  arrayListNewFeed: [],
  lBadge: false,
  searchText: "",
  isShowFooter: false,

  getInitialState: function () {
    return {
      isProgress: false,
      isLoading: true,
      isFirstShowHint: true,
      textBox: "",
      specialities: null,
      selectedSpeciality: null,
      widthSearch: new Animated.Value((widthScreen - 2) / 2)
    };
  },

  componentWillMount: function () {
    AppEventsLogger.logEvent(FacebookAppEventKeys.HOI_DAP) 
    tracker.trackScreenView("Hỏi đáp");
    //-------------------------------------------------------------------------------

    this.overwriteNavBar();
  },

  async componentDidMount() {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        this.setTimeout(() => {
          this.pageCount = 1;
          this.sendMsgToBackendListQuestion();
          this.getSpecialitiesData();
        }, 500);
      } else {

      }
    });

    // CLEAR QUESTION CACHE --------------------------------------------------------
    let result1 = await AsyncStorage.getItem('TIME_CLEAR_QUESTION_CACHE');
    let oldTime = 0;
    if (result1) {
      oldTime = Number(result1);
    }
    var nowTime = new Date().getTime();
    if (nowTime - oldTime > 30 * 24 * 60 * 60 * 1000) {
      // clear cache every 30 days
      AsyncStorage.setItem("TIME_CLEAR_QUESTION_CACHE", JSON.stringify(nowTime));
    }
    //---------- GET JSON CACHE AND RENDER ---------------------------------------------
    let result2 = await AsyncStorage.getItem('JSON_QUESTION_CACHE');
    if (result2) {
      let oldData = JSON.parse(result2);
      this.arrayListNewFeed = oldData;
      this.setState({
        isLoading: false
      });
    }
    //---------------------------------------------------------------------------------
    let result3 = await AsyncStorage.getItem('LEFT_BADGE');
    if (result3 && result3 != "") {
      this.leftBadge(result3);
    }

    OHModel.removeListenerBroadCast([
      {
        broadCastName: "scrollToTop",
        broadCastFunc: this.scrollToTop
      }
    ]);
    OHModel.registerListenerBroadCast([
      {
        broadCastName: "scrollToTop",
        onReceivedBroadCast: this.scrollToTop
      },
      {
        broadCastName: "leftBadge",
        onReceivedBroadCast: this.leftBadge
      }
    ]);
  },

  componentWillUnmount: function () {
    OHModel.removeListenerBroadCast([
      {
        broadCastName: "scrollToTop",
        broadCastFunc: this.scrollToTop
      }
    ]);
  },

  getSpecialitiesData: function () {
    let url = OHConfig.ohDomain + "/specialities?showAll=1";
    let _body = {};
    const { GlobalActionSaga } = this.props;
    // OHModel.sendMsgToBackend(url, _body, "GET", ({ one_health_msg }) => {
    //   let spec = one_health_msg;
    //   if (spec) {
    //     let itemAll = {
    //       _id: "0",
    //       name: "Tất cả",
    //       code: "0"
    //     };
    //     spec.splice(0, 0, itemAll);
    //   }
    //   this.setState({
    //     specialities: spec,
    //     selectedSpeciality: spec && spec.length > 0 ? spec[0] : null
    //   });
    // });
    GlobalActionSaga.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "GET" },
      ({ one_health_msg }) => {
        let spec = [];
        if (Array.isArray(one_health_msg)) {
          spec = one_health_msg;
        }
        //spec = {};
        if (spec) {
          let itemAll = {
            _id: "0",
            name: "Tất cả",
            code: "0"
          };
          spec.splice(0, 0, itemAll);
        }
        this.setState({
          specialities: spec,
          selectedSpeciality: spec && spec.length > 0 ? spec[0] : null
        });
      }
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

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    if (
      navigator &&
      navigator.navigationContext &&
      navigator.navigationContext.currentRoute
    ) {
      var route = navigator.navigationContext.currentRoute;
      route.leftBadge = this.lBadge;
      route.leftButtonTitle = "menu";
      route.leftButtonIcon = require("../../../image/home/ic_menu.png");
      route.onLeftButtonPress = this.onLeftButtonPress;
      navigator.replace(route);
    }
  },

  onLeftButtonPress: function () {
    OHReactToNative.broadcastData("openDrawer", "{}");
  },

  onCancelSearch: function () {
    this.searchText = "";
    this.pageCount = 1;
    this.sendMsgToBackendListQuestion();
    this.setState({
      textBox: ""
    });
  },

  sendMsgToBackendListQuestion: function () {
    NetInfo.fetch().then(async (state) => {
      if (state.isConnected) {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
          const { GlobalActionSaga } = this.props;
          this.userID = result;
          var url =
            OHConfig.ohDomain +
            "/question-answer/find?page=" +
            this.pageCount +
            "&sort_field=answer_time&type=patient&answered=true&user=" +
            result;
          const { selectedSpeciality } = this.state;
          if (selectedSpeciality && selectedSpeciality._id != "0") {
            url =
              OHConfig.ohDomain +
              "/question-answer/find?page=" +
              this.pageCount +
              "&sort_field=answer_time&type=patient&answered=true&user=" +
              result +
              "&speciality=" +
              selectedSpeciality._id;
          }
          var _body = {
            search_option: {
              search: this.searchText,
              status: 3
            }
          };
          //OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListQuestion)
          GlobalActionSaga.sendMsgToBackendSaga(
            { url: url, ohmsg: _body, type: "POST" },
            (response)=>this.onDataReceivedListQuestion(response)
          );
        }
      } else {
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
      }
    });
  },

  onDataReceivedListQuestion: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      var arrayTemp = [];
      for (var i in responseData.one_health_msg) {
        if (responseData.one_health_msg[i].answer) {
          arrayTemp.push(responseData.one_health_msg[i]);
        }
      }
      arrayTemp.sort(function (a, b) {
        if (a.question_time > b.question_time) return -1;
        if (a.question_time < b.question_time) return 1;
        return 0;
      });

      if (this.pageCount > 1) {
        this.arrayListNewFeed = this.arrayListNewFeed.concat(arrayTemp);
      } else {
        this.arrayListNewFeed = arrayTemp;
      }

      AsyncStorage.setItem("JSON_QUESTION_CACHE", JSON.stringify(this.arrayListNewFeed));

      if (arrayTemp.length == 25) {
        this.isShowFooter = true;
      } else {
        this.isShowFooter = false;
      }

      this.setState({
        isLoading: false,
        isProgress: false
      });
    } else {
      this.isShowFooter = false;
      this.setState({
        isLoading: false,
        isProgress: false
      });
    }
    this.setTimeout(() => {
      this.setState({
        isLoading: false,
        isProgress: false
      });
    }, 5000);
  },

  onPushQuestion: function () {
    this.props.navigator.push({
      title: "Đặt câu hỏi",
      name: "OHPushQuestion",
      component: require("../../PushQuestion/OHPushQuestion"),
      passProps: {
        parameters: {}
      }
    });
  },

  onRefreshLike: function (questionID) {
    this.ohView.showProgressBar();
    let temp = this.arrayListNewFeed;
    for (let i = 0; i < temp.length; i++) {
      if (temp[i]._id === questionID) {
        if (temp[i].likes) {
          temp[i].likes = temp[i].likes + 1;
          temp[i].liked = 1;
          temp[i].people_like.push(this.userID);
        } else {
          temp[i].likes = 1;
          temp[i].liked = 1;
          temp[i].people_like.push(this.userID);
        }
      }
    }

    // Reload Icon LIKE
    this.setTimeout(() => {
      this.arrayListNewFeed = temp.reverse();
      this.setState(
        {
          isLoading: false
        },
        () => {
          this.arrayListNewFeed = temp.reverse();
          this.setState(
            {
              isLoading: false
            },
            () => {
              this.ohView.hideProgressBar();
            }
          );
        }
      );
    }, 100);
  },

  onChangeTextSearch: function (newText) {
    this.searchText = newText;
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.pageCount = 1;
      this.sendMsgToBackendListQuestion();
    }, 500);
    this.setState({
      textBox: newText
    });
  },

  onFocusSearch: function () {
    Animated.parallel([
      Animated.timing(this.state.widthSearch, {
        toValue: widthScreen,
        duration: 300
      })
    ]).start();
  },

  onBlurSearch: function () {
    Animated.parallel([
      Animated.timing(this.state.widthSearch, {
        toValue: (widthScreen - 2) / 2,
        duration: 300
      })
    ]).start();
  },

  scrollToTop: function () {
    if (this.listView && this.props.navigator.getCurrentRoutes().length == 1) {
      this.listView.scrollTo({ y: 0 });
    }
  },

  onPressItemSub: function (item) {
    this.props.navigator.push({
      title: "Câu hỏi",
      name: "OHNewFeedDetails",
      component: require("./OHNewFeedDetails"),
      passProps: {
        parameters: {
          item: item,
          onRefreshLike: this.onRefreshLike,
          fromScreen: "NewFeedMain"
        }
      }
    });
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

  renderSearch: function () {
    return (
      <View
        style={{ flexDirection: "row", width: widthScreen, marginVertical: 2 }}
      >
        <Animated.View
          style={{
            width: this.state.widthSearch,
            height: 80,
            backgroundColor: OHConfig.OHColor,
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "white",
              height: 30,
              borderRadius: 5,
              paddingHorizontal: 5,
              marginHorizontal: 10
            }}
          >
            <Icon
              name="md-search"
              style={{
                fontSize: 18,
                color: OHConfig.secondTextColor,
                marginRight: 5
              }}
            />
            <TextInput
              style={{
                flex: 1,
                padding: 0,
                color: OHConfig.secondTextColor,
                fontSize: 14
              }}
              underlineColorAndroid="transparent"
              placeholder="Tìm kiếm"
              placeholderTextColor={OHConfig.secondTextColor}
              maxLength={100}
              onChangeText={text => this.onChangeTextSearch(text)}
              onFocus={() => this.onFocusSearch()}
              onBlur={() => this.onBlurSearch()}
              value={this.state.textBox}
            />
            {this.state.textBox != "" ? (
              <TouchableOpacity
                onPress={() => {
                  this.onCancelSearch();
                }}
              >
                <Image
                  style={{ width: 18, height: 18 }}
                  source={require("../../../image/home/ic_delete.png")}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        </Animated.View>
        <View style={{ width: 2 }} />
        <Animated.View
          style={{
            width: (widthScreen - 2) / 2,
            height: 80,
            backgroundColor: OHConfig.OHColor,
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <TouchableOpacity
            style={{
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center"
            }}
            onPress={() => {
              this.onPushQuestion();
            }}
          >
            <Image
              style={{ width: 30, height: 30, tintColor: "white" }}
              source={require("../../../image/newfeedpage/ic_question.png")}
            />
            <Text style={{ fontSize: 16, color: "white", marginTop: 5 }}>
              {"ĐẶT CÂU HỎI"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  },

  renderHeader: function () {
    const { specialities, selectedSpeciality } = this.state;
    if (specialities) {
      return (
        <View
          style={{
            flex: 1,
            flexDirection: "column",
            width: widthScreen,
            padding: 10
          }}
        >
          <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>
            {"Theo chuyên khoa"}
          </Text>
          <View
            style={{
              marginTop: 5,
              paddingHorizontal: 10,
              borderRadius: 10,
              backgroundColor: "white"
            }}
          >
            <OHGridView
              isRenderSelected={selectedSpeciality}
              numberOfRows={2}
              data={specialities}
              onPressItem={data => {
                this.setState(
                  {
                    selectedSpeciality: data,
                    isProgress: true,
                    isLoading: true
                  },
                  () => {
                    this.pageCount = 1;
                    this.sendMsgToBackendListQuestion();
                  }
                );
              }}
            />
          </View>
        </View>
      );
    }
    return null;
  },

  renderItem: function (data, sectionID, rowID) {
    if (data.empty) {
      return this.renderEmpty(data.message);
    }
    return (
      <ItemQA
        key={"iqa" + rowID}
        item={data}
        index={rowID}
        GlobalAction={this.props.GlobalActionSaga}
        GlobalReducer={this.props.GlobalReducer}
        onPressItemSub={i => this.onPressItemSub(i)}
        onPressDoctor={i => this.onPressDoctor(i)}
      />
    );
  },

  renderListItem: function () {
    var dataSource = this.ds.cloneWithRows(this.arrayListNewFeed);
    return (
      <ListView
        ref={ref => (this.listView = ref)}
        style={{ flex: 1 }}
        dataSource={dataSource}
        renderHeader={this.renderHeader}
        renderRow={this.renderItem}
        renderFooter={this.renderFooter}
        refreshControl={this.renderRefreshControl()}
        onEndReached={this.loadMoreData}
        onEndReachedThreshold={100}
        removeClippedSubviews={false}
      />
    );
  },

  refresh: function () {
    this.pageCount = 1;
    this.sendMsgToBackendListQuestion();
    this.setState({
      isLoading: true
    });
    this.setTimeout(() => {
      this.setState({
        isLoading: false
      });
    }, 10000);
  },

  loadMoreData: function () {
    if (this.arrayListNewFeed.length >= 10) {
      this.pageCount = this.pageCount + 1;
      this.sendMsgToBackendListQuestion();
    }
  },

  renderLoadingSpinner: function () {
    if (Platform.OS === "ios") {
      return (
        <StatusBar
          networkActivityIndicatorVisible={this.state.isProgress}
          barStyle={"light-content"}
        />
      );
    }
    return null;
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
        colors={["#4d4d4d", "#4d4d4d", "#4d4d4d"]}
        progressBackgroundColor="#ffffff"
      />
    );
  },

  renderEmpty: function () {
    return (
      <ScrollView
        style={{ flex: 1, width: widthScreen }}
        refreshControl={this.renderRefreshControl()}
      >
        <OHNullScreen text={"Không tìm thấy câu hỏi"} />
      </ScrollView>
    );
  },

  renderFooter: function () {
    if (this.isShowFooter == false) {
      return null;
    }
    return <OHLoading />;
  },

  renderLoading: function () {
    return <OHLoading type={5} number={4} />;
  },

  renderHint: function () {
    return (
      <View
        style={{
          width: widthScreen - 40,
          borderWidth: 1,
          borderRadius: 5,
          borderColor: OHConfig.borderColor,
          backgroundColor: "white",
          padding: 20,
          marginVertical: 20,
          marginHorizontal: OHConfig.marginHorizontalApp,
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-start"
        }}
      >
        <Text
          style={{
            flexDirection: "row",
            color: OHConfig.textColor,
            fontSize: 16,
            marginBottom: 10
          }}
        >
          {"Hướng dẫn:"}
        </Text>
        <Text
          style={{
            flexDirection: "row",
            color: OHConfig.secondTextColor,
            fontSize: 14,
            marginLeft: 20
          }}
        >
          {"Nhập thông tin ở thanh tìm kiếm"}
        </Text>
      </View>
    );
  },

  renderTextSearch: function (text) {
    return (
      <View
        style={{
          width: widthScreen - 20,
          marginVertical: 10,
          marginHorizontal: OHConfig.marginHorizontalApp,
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-start"
        }}
      >
        <Text
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            color: OHConfig.secondTextColor,
            fontSize: 16
          }}
        >
          {'Kết quả tìm kiếm cho "' + text + '"'}
        </Text>
      </View>
    );
  },

  render() {
    var view = [];
    if (this.arrayListNewFeed.length > 0) {
      view.push(this.renderSearch());
      view.push(this.renderListItem());
    } else if (this.state.isLoading == false) {
      let isSearch = false;
      if (this.searchText != "") {
        isSearch = true;
      }
      if (
        this.state.selectedSpeciality &&
        this.state.selectedSpeciality._id != "0"
      ) {
        isSearch = true;
      }
      if (isSearch) {
        view.push(this.renderSearch());
        view.push(this.renderListItem());
      } else {
        view.push(this.renderSearch());
        view.push(this.renderEmpty());
      }
    } else {
      view.push(this.renderLoading());
    }

    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
        style={styles.containerSub}
      >
        {this.renderLoadingSpinner()}
        {view}
      </OHView>
    );
  }
});

var ItemQA = createReactClass({
  mixins: [TimerMixin],

  getInitialState: function () {
    return {
      item: this.props.item,
      like: 0,
      liked: 0,
      startLiked: 0
    };
  },

  componentWillMount: function () { },

  componentDidMount: function () {
    this.setState({
      like: this.state.item.likes ? this.state.item.likes : 0,
      liked: this.state.item.liked && this.state.item.liked == 1
    });
  },

  componentWillReceiveProps: function (newProps) {
    if (this.state.item !== newProps.item) {
      this.setState({
        item: newProps.item,
        like: newProps.item.likes ? newProps.item.likes : 0,
        liked: newProps.item.liked && newProps.item.liked == 1
      });
    }
  },

  onPressItemSub: function (item) {
    this.props.onPressItemSub(item);
  },

  onPressDoctor: function (item) {
    this.props.onPressDoctor(item);
  },

  onPressLike: function (item) {
    this.onShowHeart();
    this.sendMsgToBackendLike(item);
  },

  async sendMsgToBackendLike(item) {
    var url = OHConfig.ohDomain + "/like";
    const { GlobalAction : GlobalActionSaga } = this.props;
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      var _body = {
        like: {
          patient: {
            id: result
          },
          question: {
            id: item._id
          }
        }
      };
      GlobalActionSaga.sendMsgToBackendSaga(
        { url: url, ohmsg: _body, type: "POST" },(response)=>this.onDataReceivedLike(response)
      );
    }
  },

  onDataReceivedLike: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      this.state.item.likes = responseData.one_health_msg.like;
      this.state.item.liked = true;
      //this.state.item.people_like.push(this.userID);
      this.setState({
        liked: true,
        like: responseData.one_health_msg.like
      });
    }
  },

  onPressShare: function (item) {
    Share.open(shareOptions);
  },

  getSenderInfo: function (item) {
    var result = "";
    if (item.sender) {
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

  onShowHeart: function () {
    startCount = startCount + 5;
    this.setState({
      startLiked: this.state.liked
    });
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

  renderDoctor: function (item, index) {
    var doctorName = OHModel.getDisplayName(item.replier);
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
          width: widthScreen - OHConfig.marginHorizontalApp * 4,
          marginVertical: 5,
          borderBottomWidth: 1,
          borderColor: "white",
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
            borderColor: "white",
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
          <Text key={"t5" + index} style={{ color: "white", fontSize: 14 }}>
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
              starColor={"white"}
              emptyStarColor={"white"}
              starSize={14}
              starStyle={{ marginRight: 5 }}
            />
            <Text style={{ fontSize: 12, color: "white" }}>{"("}</Text>
            <Text style={{ fontSize: 12, color: "white" }}>{starCount}</Text>
            <Image
              style={{ width: 10, height: 10, tintColor: "white" }}
              source={require("../../../image/avatar/ic_avatar1.png")}
            />
            <Text style={{ fontSize: 12, color: "white" }}>{")"}</Text>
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
          width: widthScreen - OHConfig.marginHorizontalApp * 2,
          marginTop: 10,
          marginBottom: 10,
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
            onPress={() => {
              this.onPressLike(item);
            }}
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
              onPress={() => {
                this.onPressLike(item);
              }}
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

  render() {
    var headerName = this.getSenderInfo(this.state.item);
    var headerTime = OHModel.getCountDateToNow(
      new Date(this.state.item.question_time).getTime()
    );

    return (
      <View style={{ flex: 1, marginBottom: 10, backgroundColor: "white" }}>
        <TouchableWithoutFeedback
          key={"twf1" + this.props.index}
          onPress={() => this.onPressItemSub(this.state.item)}
        >
          <View
            key={"v1" + this.props.index}
            style={{
              width: widthScreen,
              paddingHorizontal: OHConfig.marginHorizontalApp,
              borderColor: OHConfig.borderColor,
              paddingVertical: 10,
              backgroundColor: "white",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "flex-start"
            }}
          >
            <View
              key={"v2" + this.props.index}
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
                key={"t1" + this.props.index}
                style={{ color: OHConfig.secondTextColor, fontSize: 13 }}
              >
                {headerName}
              </Text>
              <Text
                key={"t2" + this.props.index}
                style={{ color: OHConfig.secondTextColor, fontSize: 13 }}
              >
                {headerTime}
              </Text>
            </View>
            <Text
              key={"t2" + this.props.index}
              numberOfLines={3}
              style={{
                color: OHConfig.textColor,
                paddingVertical: 10,
                fontSize: 16,
                fontWeight: "500"
              }}
            >
              {this.state.item.question ? this.state.item.question : ""}
            </Text>
            <View
              key={"v3" + this.props.index}
              style={{
                width: widthScreen - OHConfig.marginHorizontalApp * 2,
                paddingHorizontal: OHConfig.marginHorizontalApp,
                borderRadius: 10,
                paddingBottom: 10,
                backgroundColor: OHConfig.OHColor,
                flexDirection: "column"
              }}
            >
              {this.renderDoctor(this.state.item, this.props.index)}
              <Text
                key={"t3" + this.props.index}
                numberOfLines={4}
                style={{ color: "white", fontSize: 16 }}
              >
                {this.state.item.answer ? this.state.item.answer : ""}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 15
                }}
              >
                <Text style={{ marginRight: 5, color: "white", fontSize: 14 }}>
                  {"Xem tiếp"}
                </Text>
                <Image
                  style={{ width: 12, height: 12, tintColor: "white" }}
                  source={require("../../../image/homepage/ic_next.png")}
                />
              </View>
            </View>
            {this.renderButton(this.state.item, this.props.index)}
            <OHFloatingHearts
              count={startCount}
              color={"#ff008b"}
              isLike={this.state.startLiked}
            />
          </View>
        </TouchableWithoutFeedback>
      </View>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent"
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
  GlobalActionSaga: bindActionCreators(GlobalAction, dispatch)
});

const OHNewFeedMainSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHNewFeedMain);

module.exports = OHNewFeedMainSaga;
AppRegistry.registerComponent("OHNewFeedMain", () => OHNewFeedMainSaga);
