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
  ScrollView,
  DeviceEventEmitter,
  Animated,
  ImageBackground,
  TouchableWithoutFeedback,
  ListView,
  Linking
} from "react-native";

import {
  Container,
  Header,
  Title,
  Content,
  Card,
  CardItem,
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

import AsyncStorage from '@react-native-community/async-storage';
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";
import VideoPlayer from "react-native-video-player";
import OHLoading from "../../../component/OHLoading";
import OHParallaxScrollView from "../../../component/OHParallaxScrollView";
import OHDrug from "../Drug/OHDrug";
import OHDrugOrderList from "../Drug/OHDrugOrderList";
import OHApptHospitalHistoryList from "../../ApptHospital/OHApptHospitalHistoryList";
import { autoCreateReminder } from "../Reminder/functions";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../../../redux/action/index";
var moment = require("moment");

var OHReactToNative = require("../../../native/OHReactToNative");
var OHModel = require("../../../controls/OHModel");
var OHConfig = require("../../../controls/OHConfig");
var OHContext = require("../../../controls/OHContext");
var OHView = require("../../../component/OHView");
var OHNullScreen = require("../../../component/OHNullScreen");

var OHHomeMainBanner = require("./OHHomeMainBanner");

import OHApptHospitalHistoryDetail from '../../ApptHospital/OHApptHospitalHistoryDetail';

import OHOnBoardingShortCut from "./OHOnBoardingShortCut";

var ViewPager = require("react-native-viewpager");
import Swiper from "react-native-swiper-new";

var OHSpecialtiesTextList = require("./OHSpecialtiesTextList");
var TimerMixin = require("react-timer-mixin");
var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

import OHApptHospital from "../../ApptHospital/OHApptHospital";

var createReactClass = require("create-react-class");
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

const BOX_HEIGHT = (widthScreen - 40) / 3;

const HEIGHT_VIDEO = (widthScreen * 4) / 7;

const WIDTH_CATA = 90;
const HEIGHT_CATA = 60;
var timeFlag = -1;

var IMGS = [
  [
    "https://images.unsplash.com/photo-1441742917377-57f78ee0e582?h=1024",
    "video"
  ],
  [
    "https://images.unsplash.com/photo-1441716844725-09cedc13a4e7?h=1024",
    "img"
  ],
  ["https://images.unsplash.com/photo-1441448770220-76743f9e6af6?h=1024", "img"]
];

var OHHomeMain = createReactClass({

  mixins: [TimerMixin],
  badgeNoti: 0,
  lBadge: false,
  textSearch: "",
  hasMore: false,
  pageCount: 1,
  ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
  widthScrollViewList: 0,
  deepLinkIOS: false,
  listShortCut:
    [{ id: 0, title: "Nạp tài khoản", name: "OHPaymentMain", component: require('../../Payment/OHPaymentMain') },
    { id: 1, title: "Quyên góp", name: "OHFoundationMain", component: require("../../Foundation/OHFoundationMain") },
    { id: 2, title: "Thông tin sức khoẻ", name: "OHMyHealthMain", component: require('../MyHealth/OHMyHealthMain') },
    { id: 3, title: "Ưu đãi", name: "OHPromotionMain", component: require('../../Promotion/OHPromotionMain') },
    { id: 4, title: "Thanh toán viện phí", name: "OHCollectPaymentChooseHospital", component: require('../../CollectPayment/OHCollectPaymentChooseHospital') },
    { id: 5, title: "Lịch sử giao dịch", name: "OHAccountPayHis", component: require('../Account/OHAccountPayHis') },
    { id: 6, title: "Cài đặt", name: "OHAccountSetting", component: require('../Account/OHAccountSetting') }],

  getInitialState: function () {
    var dataSource = new ViewPager.DataSource({
      pageHasChanged: (p1, p2) => p1 !== p2
    });

    return {
      tabView: new Animated.Value(0),
      tabSelected: 0,
      cataSelected: "59c7614285e41690d99d9e68", // default dich vu noi bat
      listData: [],
      isLoading: true,
      dataCataJson: [],
      listDoctor: [],
      showPreviousList: false,
      showNextList: true,
      dataSource: dataSource.cloneWithPages(IMGS),
      showOnBoardingShortCut: false,
      fullname: ''
    };
  },

  componentWillMount: function () {
    AppEventsLogger.logEvent("Home");
    tracker.trackScreenView("Home");
    // ------------------------------------------------
    OHModel.removeAllListenerBroadCast([
      {
        broadCastName: "updateNotiHome",
        broadCastFunc: this.updateNotiHome
      },
      {
        broadCastName: "onClickNotificationInfo",
        broadCastFunc: this.onClickNotificationInfo
      },
      {
        broadCastName: "advertisement",
        onReceivedBroadCast: this.receiveAds
      }
    ]);
    OHModel.registerListenerBroadCast([
      {
        broadCastName: "updateNotiHome",
        onReceivedBroadCast: this.updateNotiHome
      },
      {
        broadCastName: "onClickNotificationInfo",
        onReceivedBroadCast: this.onClickNotificationInfo
      },
      {
        broadCastName: "createReminder",
        onReceivedBroadCast: this.createReminder
      },
      {
        broadCastName: "leftBadge",
        onReceivedBroadCast: this.leftBadge
      },
      {
        broadCastName: "StopVideo",
        onReceivedBroadCast: this.stopVideo
      },
      {
        broadCastName: "getDeepLink",
        onReceivedBroadCast: this.getDeepLink
      },
      {
        broadCastName: "advertisement",
        onReceivedBroadCast: this.receiveAds
      },
      {
        broadCastName: "reloadOverwriteNavBar",
        onReceivedBroadCast: this.reloadOverwriteNavBar
      },
      {
        broadCastName: 'updateProfile',
        onReceivedBroadCast: this.updateProfile
      }
    ]);

    this.overwriteNavBar();
    timeFlag = -1;


  },

  componentDidMount: function () {
    setTimeout(() => {
      this.updateNotiHome("getdata");
      // this.sendMsgToBackendListDoctor();
      this.checkShortCut();
      this.getCataJson();
      this.getReceiverList();
      Linking.addEventListener("url", this.handleOpenURL);
      Linking.getInitialURL()
        .then(url => this.handleURL({ url }))
        .catch(console.error);

      this.updateProfile();
    }, 1000);
    //--------------------------------------------------------------
  },

  reloadOverwriteNavBar: async function (result) {
    var date = new Date().getTime();
    AsyncStorage.setItem("SHORTCUT_HOME_TIME", date.toString());
    AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "true");
    AsyncStorage.setItem("SHORTCUT_HOME_DATA", result);
  },

  updateProfile: function () {
    // zzzzz ----------------------------
    var meee = this;
    OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
      if (firstname && firstname != "" && lastname && lastname != "") {
        let fullname = OHModel.getFullName_2(firstname, lastname);
        meee.setState({
          fullname: fullname
        });
      }
    });
  },

  receiveAds: function (result) {
    const resultAds = JSON.parse(result);
    console.log("receiveAds___", resultAds.cataSelected);
    if (resultAds.type === 'dich_vu') {
      this.setState({ tabSelected: 3, cataSelected: resultAds.cataSelected }, () => {
        this.sendMsgToBackendListService();
        Animated.timing(this.state.tabView, {
          toValue: (widthScreen / 4) * 3,
          duration: 100
        }).start();
      });
    } else if (resultAds.type === 'dat_kham') {
      this.setState({ tabSelected: 1 }, () => {
        Animated.timing(this.state.tabView, {
          toValue: (widthScreen / 4),
          duration: 100
        }).start();
      });
    }

    // this.setState({tabSelected: 3, cataSelected: '59c7618785e41690d99d9ef3'},()=>{
    //   this.sendMsgToBackendListService();
    //   Animated.timing(this.state.tabView, {
    //     toValue: (widthScreen / 4) * 3,
    //     duration: 100
    //   }).start();
    // });
    // this.setState({tabSelected: 1 },()=>{
    //   Animated.timing(this.state.tabView, {
    //     toValue: (widthScreen / 4),
    //     duration: 100
    //   }).start();
    // });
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

  updateNotiHome: function (result) {
    if (result == "getdata" || !result) {
      this.getBadgeNotiBE();
    } else {
      if (result != 0) {
        this.badgeNoti = result;
        this.overwriteNavBar();
      }
    }
    this.getReceiverList();
  },

  createReminder: function (dataStr) {
    let data = JSON.parse(dataStr);
    let time = data.time ? data.time : "";
    let have_time = data.have_time ? data.have_time : "";

    let newDate = new Date();
    let apptDate = new Date(time);
    let now = new Date();

    if (have_time) {
      newDate.setTime(apptDate.getTime() - 60 * 60 * 1000); // -1h
    } else {
      newDate.setTime(apptDate.getTime() - 7 * 60 * 60 * 1000); // +7h
    }

    if (newDate.getTime() > now.getTime()) {
      moment.locale('en'); // impotant
      // 18/12/2018, 09:12 AM
      let newDateStr = moment(newDate).format("DD/MM/YYYY, hh:mm A");
      let message = "Sắp đến giờ bạn đăng ký khám ở bệnh viện!";
      let type = "Hẹn khám";
      let schedule = data.schedule ? data.schedule : "";
      autoCreateReminder(newDateStr, false, message, type, schedule);
    }
  },

  onClickNotificationInfo: function (result) {
    var dateNow = new Date();
    var dateTime = dateNow.getTime();
    if (timeFlag == -1 || timeFlag < dateTime - 1000) {
      this.onNotiPress();
      this.setTimeout(() => {
        OHReactToNative.broadcastData("toNotiScreen", result);
      }, 1000);
    }
    timeFlag = dateNow.getTime();
  },

  onPressAiChat: function () {
    this.stopVideo();

    var Me = this;
    OHModel.getDatabaseUserInfo(async (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
      if (firstname && firstname != "" && lastname && lastname != "") {
        OHContext.startActivity("OHDRAIHealthTestingRoot", {});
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

  onPressAiBody: function () {
    this.stopVideo();

    this.ohView.showAlert(
      "Thông báo",
      "Tính năng đang phát triển. Vui lòng quay lại sau!",
      ["ĐÓNG"],
      (selectedIndex) => { }
    );
  },

  getDeepLink: function (url) {
    console.log("getDeepLink url:" + url);
    if (Platform.OS === "ios" && url !== null) {
      if (!this.deepLinkIOS) {
        this.deepLinkIOS = true;
        this.parseURLDeepLink(url);
      }
    }
  },

  async parseURLDeepLink(url) {
    let result = await AsyncStorage.getItem('SERVICESCATAJSON');
    if (result && url.indexOf("onehealth" + "://") === 0) {
      var urlInfo = url;
      var res = urlInfo.split("/", 6);
      let cataSelectedDeepLink = null;
      var dataCataJson = JSON.parse(result);
      console.log("params", res);
      for (var i = 0; i < dataCataJson.length; i++) {
        console.log("SERVICESCATAJSON", res[4], dataCataJson[i].short_name);
        if (res[4] === dataCataJson[i].short_name) {
          cataSelectedDeepLink = i;
          break;
        }
      }
      console.log("cataSelectedDeepLink__", cataSelectedDeepLink);
      if (cataSelectedDeepLink !== null) {
        this.props.navigator.push({
          title: "Dịch vụ",
          name: "OHLixiService",
          component: require("../../Lixi/OHLixiService"),
          passProps: {
            parameters: {
              //serviceSelected: "2",
              //getConfirmServiceData: 2,
              lixiScreen: false,
              cataSelectedDeepLink
            }
          }
        });
      } else {
        var term = res.length >= 4 ? res[4] : null;
        if (term !== null) {
          var reAlphaNum = new RegExp("^([a-z0-9]{24})$");
          var reNumber = new RegExp("[0-9]+");
          if (reNumber.test(term) && reAlphaNum.test(term)) {
            this.props.navigator.push({
              title: "Chi tiết dịch vụ",
              name: "OHServicesDetails",
              component: require("../Services/OHServicesDetails"),
              passProps: {
                parameters: {
                  id: term
                }
              }
            });
          }
        }
      }
    }

    if (Platform.OS === "ios") {
      this.setTimeout(() => {
        this.deepLinkIOS = false;
      }, 10000);
    }
  },

  handleURL: function (event) {
    console.log("handleURL__", event.url);
    if (Platform.OS === "android" && event.url !== null) {
      this.parseURLDeepLink(event.url);
    }
  },

  handleOpenURL: function (event) {
    console.log("handleOpenURL____", event.url);
    if (event.url && event.url !== null) {
      if (Platform.OS === "android") {
        this.parseURLDeepLink(event.url);
      } else if (Platform.OS === "ios") {
        if (!this.deepLinkIOS) {
          this.deepLinkIOS = true;
          this.parseURLDeepLink(event.url);
        }
      }
    }
  },

  getReceiverList: function (page) {
    // var url = OHConfig.ohDomain + "/lucky-money/history/receiver-list?isChecked=false";
    // var _body = {};
    // OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedList)
  },

  onDataReceivedList: function (responseData) {
    if (responseData.result == "true") {
      // this.setState({
      //     entries: responseData.one_health_msg
      // })
      if (responseData.one_health_msg.length > 0) {
        this.ohView.rerenderModalLixi();
        this.checkConditionShowModalLixi(true);
      } else {
        this.checkConditionShowModalLixi(false);
      }
    }
  },

  checkConditionShowModalLixi: function (hasLixi) {
    if (hasLixi) {
      if (this.ohView) {
        this.ohView.showModalLixi(
          "Vinh Đặng",
          "Đã lì xì cho bạn",
          ["BẬT", "ĐỂ SAU"],
          require("../../../image/lixi/ic_lixirevc.png"),
          (selectedIndex, selectedValue) => {
            if (selectedIndex == 0) {
              const isService =
                selectedValue &&
                  selectedValue.serviceType &&
                  selectedValue.serviceType === "service"
                  ? true
                  : false;
              var data = {
                isService,
                detailLuckyMoney: selectedValue,
                lixiScreen: true,
                typeLixiScreen: "OHLixiHistoryRecv"
              };
              OHContext.startActivity("OHLixiRootReceive", data);
            } else {
            }
          }
        );
      }
    }
  },

  componentWillUnmount: function () {
    OHModel.removeAllListenerBroadCast([
      {
        broadCastName: "updateNotiHome",
        broadCastFunc: this.updateNotiHome
      },
      {
        broadCastName: "onClickNotificationInfo",
        broadCastFunc: this.onClickNotificationInfo
      }
    ]);
    Linking.removeEventListener("url", this.handleOpenURL);
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    if (
      navigator &&
      navigator.navigationContext &&
      navigator.navigationContext.currentRoute
    ) {
      var route = navigator.navigationContext.currentRoute;
      if (route.name === "OHHomeMain") {
        route.leftBadge = this.lBadge;
        route.leftButtonTitle = "menu";
        route.leftButtonIcon = require("../../../image/home/ic_menu.png");
        route.onLeftButtonPress = this.onLeftButtonPress;

        route.rightButtonIcon = require("../../../image/notipage/ic_bell.png");
        route.onRightButtonPress = this.onRightButtonPress;
        route.rightBadge = this.badgeNoti;

        route.right2ButtonIcon = require("../../../image/home/ic_shortcut.png");
        route.onRight2ButtonPress = this.onRight2ButtonPress;
        route.onRight2ButtonLongPress = this.onRight2ButtonLongPress;

        route.homeLogo = require("../../../image/home/img_droh.png");
        route.homeScreen = true;
        navigator.replace(route);
      }
    }
  },

  onRightButtonPress: function () {
    this.stopVideo();
    this.onNotiPress();
  },

  async checkShortCut() {

    let shortcutTime = await AsyncStorage.getItem('SHORTCUT_HOME_TIME');
    let shortcutOBShow = await AsyncStorage.getItem('SHORTCUT_HOME_OB_SHOW');

    var date = new Date().getTime();

    if (((date - shortcutTime) < (1 * 60 * 60 * 1000)) && shortcutOBShow === "true") {
      this.setState({
        showOnBoardingShortCut: true
      });
      AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "false");
    }

  },

  async onRight2ButtonPress() {

    var date = new Date().getTime();
    var shortcutTime = await AsyncStorage.getItem('SHORTCUT_HOME_TIME');
    var shortcutDataTemp = await AsyncStorage.getItem('SHORTCUT_HOME_DATA');

    if ((date - shortcutTime) < (1 * 60 * 60 * 1000) && shortcutDataTemp != null) {
      this.onShortCutDetail(shortcutDataTemp);
    } else {
      let shortcutHome = await AsyncStorage.getItem('SHORTCUT_HOME');
      if (shortcutHome == null || shortcutHome == "") {
        this.showShortcutSetting();
      } else {
        this.onPressShortCut(parseInt(shortcutHome));
      }
    }

    this.setState({
      showOnBoardingShortCut: false
    });

  },

  async onRight2ButtonLongPress() {

    this.showShortcutSetting();

  },

  async showShortcutSetting() {

    let shortcutHome = await AsyncStorage.getItem('SHORTCUT_HOME');

    this.ohView.showAlertShortCut(
      "Cấu hình phím tắt",
      "",
      ["ĐÓNG"],
      this.listShortCut,
      parseInt(shortcutHome),
      (id) => {
        this.onPressRadioShortCut(id);
      },
      selectedIndex => {
        if (selectedIndex == 0) {

        }
      }
    );
  },

  onShortCutDetail(shortcutDataTemp) {

    // var shortcutDataTemp = await AsyncStorage.getItem('SHORTCUT_HOME_DATA');

    var shortcutData = JSON.parse(shortcutDataTemp);

    switch (shortcutData.type) {
      case "ApptHospital":
        let data1 = {
          _id: shortcutData.data._id
        };
        OHContext.startActivity("OHApptHospitalHistoryDetailRoot", data1);
        break;
      case "CollectPayment":
        var data2 = {
          id: shortcutData.data.id
        };
        OHContext.startActivity("OHAccountPayHisDetailsRoot", data2);
        break;
      default:

    }

  },

  onPressShortCut: function (shortcutHome) {

    for (var i in this.listShortCut) {
      if (this.listShortCut[i].id == shortcutHome) {
        if (shortcutHome == 4) {
          OHContext.startActivity("OHCollectPaymentRoot", {});
        } else {
          this.props.navigator.push({
            title: this.listShortCut[i].title,
            name: this.listShortCut[i].name,
            component: this.listShortCut[i].component,
            passProps: {
              parameters: {}
            }
          });
        }

      }
    }
  },

  onPressRadioShortCut: function (id) {
    AsyncStorage.setItem("SHORTCUT_HOME", id.toString());
    AsyncStorage.setItem("SHORTCUT_HOME_TIME", "");
    AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "");
    AsyncStorage.setItem("SHORTCUT_HOME_DATA", "");

  },

  onLeftButtonPress: function () {
    this.stopVideo();
    OHReactToNative.broadcastData("openDrawer", "{}");
  },

  getCataJson: function () {
    let url = OHConfig.ohDomainData + "/json/groupServiceIcon.json";
    OHModel.sendMsgToBackend(url, {}, 'GET', (response) => {
      if (response) {
        this.setState({
          dataCataJson: response,
          cataSelected: response.length > 0 ? response[0]._id : ""
        }, () => {
          AsyncStorage.setItem("SERVICESCATAJSON", JSON.stringify(response));
        });
      }
    });
  },

  syncBadgeNotiBE: function () {
    if (Platform.OS == "ios") {
      OHReactToNative.updateBadge(this.badgeNoti.toString());
    } else {
      OHReactToNative.updateBadge(this.badgeNoti);
    }
  },

  // onNotiPress: function () {
  //   this.props.navigator.push({
  //     title: "Vòng quay",
  //     name: "OHLuckinSpinMain",
  //     component: require("../../LuckinSpin/OHLuckinSpinMain"),
  //     passProps: {
  //       parameters: {}
  //     }
  //   });
  // },

  onNotiPress: function () {
    console.log("update successful");
    this.badgeNoti = 0;
    this.overwriteNavBar();
    this.syncBadgeNotiBE();
    this.props.navigator.push({
      title: "Thông báo",
      name: "OHNotiMain",
      component: require("../Noti/OHNotiMain"),
      passProps: {
        parameters: {}
      }
    });
  },

  getBadgeNotiBE: function () {
    const { GlobalAction } = this.props;
    var url = OHConfig.ohDomainSocialNetwork + "/api/notification/count_click";
    var _body = {};

    //OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedNotiBadge);
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "GET" },
      (response) => this.onDataReceivedNotiBadge(response)
    );
  },

  onDataReceivedNotiBadge: function (responseData) {
    var badgeNotiTemp = 0;
    if (responseData.result == "true") {
      if (responseData && responseData.one_health_msg) {
        badgeNotiTemp = responseData.one_health_msg;
      }
    }
    this.badgeNoti = badgeNotiTemp;
    this.overwriteNavBar();
    this.syncBadgeNotiBE();
  },

  onPressSpecialties: function (item) {
    this.stopVideo();
    this.props.navigator.push({
      title: item.text,
      name: "OHSpecialtyDetails",
      component: require("./OHSpecialtyDetails"),
      passProps: {
        parameters: {
          data: item
        }
      }
    });
  },

  renderSpecialtiesHeader: function () {
    return (
      <View
        style={{ flexDirection: "column", marginTop: 10, marginBottom: 20 }}
      >
        <View style={{ marginHorizontal: OHConfig.marginHorizontalApp }}>
          <Text
            style={{
              color: OHConfig.textColor,
              fontWeight: "bold",
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {
              "Đội ngũ bác sĩ chuyên khoa được chứng nhận từ những bệnh viện đầu ngành"
            }
          </Text>
          <Text
            style={{
              color: OHConfig.secondTextColor,
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Mọi thắc mắc của bạn sẽ được giải đáp trong vòng 24h"}
          </Text>
        </View>
        {this.state.listDoctor && this.state.listDoctor.length > 0 ? (
          <View style={{ flexDirection: "column", marginTop: 20 }}>
            {this.renderListDoctor()}
          </View>
        ) : null}
      </View>
    );
  },

  renderSpecialtiesItem: function (data, sectionID, rowID) {
    let marginBot = 10;
    if (rowID == OHSpecialtiesTextList.listSpecialties.length - 1) {
      marginBot = 30;
    }
    return (
      <View style={{ marginBottom: marginBot, marginHorizontal: 20 }}>
        <TouchableOpacity onPress={() => this.onPressSpecialties(data)}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              borderRadius: 10,
              overflow: "hidden"
            }}
          >
            <ImageBackground
              style={{ flex: 2, height: BOX_HEIGHT }}
              source={data.background}
            >
              <View
                style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.2)" }}
              />
            </ImageBackground>
            <View
              style={{
                flex: 1,
                height: BOX_HEIGHT,
                paddingHorizontal: 5,
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: OHConfig.OHColor
              }}
            >
              <Image
                style={{ width: 26, height: 26, tintColor: "white" }}
                source={data.icon}
              />
              <Text
                numberOfLines={2}
                style={{
                  marginTop: 5,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  color: "white",
                  fontSize: 14,
                  textAlign: "center",
                  fontWeight: "bold",
                  borderColor: "white",
                  borderWidth: 1,
                  borderRadius: 12
                }}
              >
                {data.text}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  },

  // --------- ---------- ---------------- ---------- ------------- ---------- ---------------- ---------- -------------
  sendMsgToBackendListService: function () {
    const { GlobalAction } = this.props;
    var url = "";
    if (this.textSearch == "") {
      url =
        OHConfig.ohDomain +
        "/healthService?categorytype=" +
        this.state.cataSelected +
        "&page=" +
        this.pageCount +
        "&limit=20";
    } else {
      url =
        OHConfig.ohDomain +
        "/healthService?categorytype=" +
        this.state.cataSelected +
        "&search=" +
        this.textSearch +
        "&page=" +
        this.pageCount +
        "&limit=20";
    }
    var _body = {};
    //OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedListService);
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "GET" },
      (response) => this.onDataReceivedListService(response)
    );
  },

  onDataReceivedListService: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (
      responseData.result == "true" &&
      responseData.one_health_msg &&
      responseData.one_health_msg.length > 0
    ) {
      let arrResponse = responseData.one_health_msg;
      let arrTemp = [];
      if (this.pageCount > 1) {
        // ------ check dup load more
        let filterData = arrResponse; // important : change filterData => to change responseData.one_health_msg
        let oldData = this.state.listData;
        if (oldData.length > 0) {
          for (let i = filterData.length - 1; i >= 0; i--) {
            for (let j = 0; j < oldData.length; j++) {
              if (filterData[i]._id === oldData[j]._id) {
                filterData.splice(i, 1);
                break;
              }
            }
          }
        }
        // ------ end check dup load more
        arrTemp = this.state.listData.concat(filterData);
      } else {
        arrTemp = arrResponse;
      }

      if (arrResponse.length == 20) {
        this.hasMore = true;
      } else {
        this.hasMore = false;
      }

      this.setState({
        listData: arrTemp,
        isLoading: false
      });
    } else {
      this.hasMore = false;
      this.setState({
        isLoading: false
      });
    }
  },

  onPressServiceItem: function (item) {
    this.stopVideo();
    if (item != null && item._id != null) {
      this.props.navigator.push({
        title: "Chi tiết dịch vụ",
        name: "OHServicesDetails",
        component: require("../Services/OHServicesDetails"),
        passProps: {
          parameters: {
            id: item._id
          }
        }
      });
    }
  },

  onPressCataItem: function (data) {
    var index = this.state.dataCataJson.indexOf(data) + 1;
    var max = this.state.dataCataJson.length * WIDTH_CATA - (widthScreen - 20);
    var xTmp = WIDTH_CATA * (index - 1) + WIDTH_CATA / 2 - (widthScreen - 20) / 2;
    var x = 0;
    if (xTmp < 0) {
      x = 0;
    } else if (xTmp > max) {
      x = max;
    } else {
      x = xTmp;
    }
    this.scrollViewCata.scrollTo({ x: x, y: 0, animated: true });
    this.setState({
      cataSelected: data._id,
      isLoading: true,
      listData: []
    }, () => {
      this.scrollToTopServices();
      this.pageCount = 1;
      this.sendMsgToBackendListService();
    }
    );
  },

  scrollToTopServices: function () {
    if (this.refs.scrollViewForServices) {
      this.refs.scrollViewForServices.scrollTo({ x: 0, y: 0, animated: true });
    }
  },

  renderCata: function () {
    var view = [];
    if (this.state.dataCataJson) {
      for (var i in this.state.dataCataJson) {
        view.push(this.renderCataItem(this.state.dataCataJson[i]));
      }
      return (
        <ScrollView
          ref={ref => (this.scrollViewCata = ref)}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={{ height: HEIGHT_CATA, backgroundColor: "white" }}
        >
          {view}
        </ScrollView>
      );
    }
  },

  renderCataItem: function (data) {
    return (
      <View
        style={{
          flexDirection: "column",
          height: HEIGHT_CATA,
          width: WIDTH_CATA
        }}
      >
        <TouchableOpacity
          style={{
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 7
          }}
          onPress={() => this.onPressCataItem(data)}
        >
          <Image
            style={{
              width: 25,
              height: 25,
              resizeMode: "cover",
              tintColor:
                this.state.cataSelected === data._id
                  ? OHConfig.OHColor
                  : OHConfig.secondTextColor
            }}
            source={{
              uri: data && data.icon && data.icon.url ? data.icon.url : ""
            }}
          />
          <Text
            numberOfLines={1}
            style={{
              width: 90,
              height: 25,
              marginTop: 2,
              color:
                this.state.cataSelected === data._id
                  ? OHConfig.OHColor
                  : OHConfig.secondTextColor,
              textAlign: "center",
              fontSize: 14
            }}
          >
            {data.name}
          </Text>
        </TouchableOpacity>
      </View>
    );
  },

  renderServiceItem: function (data, sectionID, rowID) {
    if (data.isLoading) {
      return this.renderLoading();
    } else if (data.isEmpty) {
      return this.renderEmpty();
    }
    let marginBot = 10;
    if (rowID == this.state.listData.length - 1) {
      marginBot = 30;
    }
    return (
      <View style={{ marginBottom: marginBot, marginHorizontal: 20 }}>
        <TouchableOpacity onPress={() => this.onPressServiceItem(data)}>
          <View style={{ flexDirection: "row", justifyContent: "center", borderRadius: 10, overflow: "hidden" }}>
            <ImageBackground style={{ flex: 6, height: BOX_HEIGHT }} source={{ uri: data && data.service_img && data.service_img.url ? data.service_img.url : "" }}>
              <View style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.2)" }} />
            </ImageBackground>
            <View style={{ flex: 4, height: BOX_HEIGHT, paddingHorizontal: 5, flexDirection: "column", justifyContent: "center", backgroundColor: OHConfig.OHColor }}>
              <Text numberOfLines={2} style={{ color: "white", fontWeight: "bold", fontSize: 14, textAlign: "center" }}>
                {data.title}
              </Text>
              <View style={{ flexDirection: "column", alignItems: "center", marginTop: 5 }}>
                <Text numberOfLines={1} style={{ paddingHorizontal: 5, color: "white", fontSize: 14, fontWeight: "bold", borderColor: "white", borderWidth: 1, borderRadius: 10 }}>
                  {OHModel.formatNumberToMoney(data.price) + "đ"}
                </Text>
                {data.originPrice ? (
                  <Text style={{ marginTop: 4, color: "white", fontSize: 12, textDecorationLine: "line-through" }}>
                    {OHModel.formatNumberToMoney(data.originPrice) + "đ"}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  },

  loadMoreData: function () {
    console.log("loadMoreData");
    if (this.state.listData.length >= 20) {
      this.pageCount = this.pageCount + 1;
      this.sendMsgToBackendListService();
    }
  },

  renderEmpty: function () {
    return (
      <View style={{ flex: 1 }}>
        <OHNullScreen text={"Chưa có dịch vụ"} backgroundColor={"white"} />
      </View>
    );
  },

  renderLoading: function () {
    return <OHLoading type={6} number={6} />;
  },

  onPressServiceHistory: function () {
    this.stopVideo();
    this.props.navigator.push({
      title: "Dịch vụ đã đặt",
      name: "OHServicesBag",
      component: require("../Services/OHServicesBag"),
      passProps: {
        parameters: {}
      }
    });
  },

  renderServiceHeader() {
    return (
      <View
        style={{ flex: 1, flexDirection: "column", backgroundColor: "white" }}
      >
        <View
          style={{
            marginTop: 10,
            marginHorizontal: OHConfig.marginHorizontalApp
          }}
        >
          <Text
            style={{
              color: OHConfig.textColor,
              fontWeight: "bold",
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Chăm sóc sức khoẻ dễ dàng hơn bao giờ hết"}
          </Text>
          <Text
            style={{
              color: OHConfig.secondTextColor,
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Chủ động phát hiện bệnh để có phương hướng điều trị kịp thời"}
          </Text>
        </View>
        <View
          style={{
            marginTop: 15,
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <TouchableOpacity
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 5,
              paddingHorizontal: 10,
              backgroundColor: OHConfig.OHColor,
              borderRadius: 15,
              height: 30
            }}
            onPress={() => this.onPressServiceHistory()}
          >
            <Text style={{ marginRight: 5, color: "white", fontSize: 14 }}>
              {"Lịch sử đặt dịch vụ"}
            </Text>
            <Image
              style={{ width: 12, height: 12, tintColor: "white" }}
              source={require("../../../image/homepage/ic_next.png")}
            />
          </TouchableOpacity>
        </View>
        <View
          style={{
            marginHorizontal: 10,
            marginTop: 5,
            marginBottom: 10,
            height: HEIGHT_CATA
          }}
        >
          {this.renderCata()}
        </View>
      </View>
    );
  },

  renderServiceFooter: function () {
    if (this.hasMore == false || this.state.listData.length < 20) {
      return null;
    }
    return <OHLoading />;
  },

  // --------- ---------- ---------------- ---------- ------------- ---------- ---------------- ---------- -------------

  sendMsgToBackendListDoctor: function () {
    const { GlobalAction } = this.props;
    var url = OHConfig.ohDomain + "/users/doctor";
    var _body = {};
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "GET" },
      (response) => this.onDataReceivedListDoctor(response)
    );
  },

  onDataReceivedListDoctor: function (responseData) {
    console.log(
      "[React] Received result: listdoctor " + JSON.stringify(responseData)
    );
    if (responseData.result == "true") {
      var listDoctorSub = responseData.one_health_msg.slice(
        0,
        responseData.one_health_msg.length > 10
          ? 10
          : responseData.one_health_msg.length
      );
      this.setState({
        listDoctor: listDoctorSub
      });
      this.sendMsgToBackendListStatusDoctor();
    }
  },

  sendMsgToBackendListStatusDoctor: function () {
    const { GlobalAction } = this.props;
    var url = OHConfig.ohDomain + "/online/get-doctor-online";
    var _body = {};
    // OHModel.sendMsgToBackend(
    //   url,
    //   _body,
    //   "POST",
    //   this.onDataReceivedListStatusDoctor
    // );
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "POST" },
      (response) => this.onDataReceivedListStatusDoctor(response)
    );
  },

  onDataReceivedListStatusDoctor: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      var listStatusDoctor = responseData.one_health_msg;
      var listDoctorTmp = this.state.listDoctor;
      for (let i in listDoctorTmp) {
        let status = "";
        for (let j in listStatusDoctor) {
          if (listStatusDoctor[j]._id == listDoctorTmp[i]._id) {
            status = listStatusDoctor[j].status;
          }
        }
        listDoctorTmp[i].status_online = status;
      }
      if (listDoctorTmp && listDoctorTmp.length == 0) {
      } else {
        // move doctor online to top
        var listTemp = [];
        var listOnline = [];
        var listOffline = [];
        for (let i = 0; i < listDoctorTmp.length; i++) {
          if (listDoctorTmp[i].status_online) {
            listOnline.push(listDoctorTmp[i]);
          } else {
            listOffline.push(listDoctorTmp[i]);
          }
        }
        listTemp = listOnline.concat(listOffline);
        //---------------------------------------------
        var listTempSub = listTemp.slice(
          0,
          listTemp.length > 20 ? 20 : listTemp.length
        );
        this.setState({
          listDoctor: listTempSub
        });
      }
    }
  },

  handleScroll: function (event) {
    if (event.nativeEvent.contentOffset.x > 0) {
      this.setState({
        showPreviousList: true
      });
    } else {
      this.setState({
        showPreviousList: false
      });
    }
    if (
      event.nativeEvent.contentOffset.x + widthScreen - 40 <
      this.widthScrollViewList
    ) {
      this.setState({
        showNextList: true
      });
    } else {
      this.setState({
        showNextList: false
      });
    }
  },

  onContentSizeChange: function (width, height) {
    this.widthScrollViewList = width;
  },

  renderStatusOnline: function (online, index) {
    var colorStatus = "";
    if (online == "online") {
      colorStatus = OHConfig.OHColor;
    } else if (online == "idel") {
      colorStatus = "#FFD03B";
    } else {
      colorStatus = "#B2B3B2";
    }
    return (
      <View
        key={"v7" + index}
        style={{
          position: "absolute",
          bottom: -2,
          right: -2,
          width: 20,
          height: 20,
          borderRadius: 10,
          borderWidth: 2,
          borderColor: "white",
          backgroundColor: colorStatus
        }}
      />
    );
  },

  onPressMoreDoctor: function () {

    // OHContext.startActivity("OHApptHomeRoot", {});

    this.stopVideo();
    this.props.navigator.push({
      title: "TÌM BÁC SĨ",
      name: "OHHomeListDortor",
      component: require("./OHHomeListDortor"),
      passProps: {
        parameters: {}
      }
    });
  },

  onPressDoctor: function (item) {
    this.stopVideo();
    var doctorName = OHModel.getDisplayName(item);
    this.props.navigator.push({
      title: doctorName,
      name: "OHDoctorDetail",
      component: require("./OHDoctorDetail"),
      passProps: {
        parameters: {
          doctor: item
        }
      }
    });
  },

  renderDoctor: function (item, index) {
    let name = "";
    if (!item.first_name && !item.last_name) {
      name = "Chưa cập nhật";
    } else {
      name = OHModel.getFullName(item);
    }
    let urlAvatar = item.avatar ? item.avatar.url : "";
    let statusOnline = item && item.status_online;

    return (
      <TouchableOpacity
        key={"to" + index}
        style={{
          width: 80,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center"
        }}
        onPress={() => this.onPressDoctor(item)}
      >
        <View
          key={"v2" + index}
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            borderWidth: 1,
            borderColor: OHConfig.OHColor,
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Image
            key={"i4" + urlAvatar + index}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              resizeMode: "cover"
            }}
            source={
              urlAvatar
                ? { uri: urlAvatar }
                : require("../../../image/homepage/ic_doctor6.png")
            }
          />
          {this.renderStatusOnline(statusOnline, index)}
        </View>
        <View
          key={"v3" + index}
          style={{
            marginTop: 5,
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center"
          }}
        >
          <Text
            numberOfLines={1}
            key={"t1" + index}
            style={{
              color: OHConfig.textColor,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14
            }}
          >
            {name}
          </Text>
        </View>
      </TouchableOpacity>
    );
  },

  renderListDoctor: function () {
    var arrDoctor = [];
    var index = 0;
    for (let i in this.state.listDoctor) {
      arrDoctor.push(this.renderDoctor(this.state.listDoctor[i], index));
      index++;
    }
    return (
      <View
        style={{
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "flex-start"
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            width: widthScreen,
            marginVertical: 5
          }}
        >
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: OHConfig.marginHorizontalApp,
              paddingHorizontal: 10,
              backgroundColor: OHConfig.OHColor,
              borderRadius: 12,
              height: 24
            }}
          >
            <Text style={{ color: "white", fontSize: 14 }}>
              {"ĐỘI NGŨ BÁC SĨ"}
            </Text>
          </View>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginRight: 10
            }}
            onPress={() => this.onPressMoreDoctor()}
          >
            <Text
              style={{ marginRight: 5, color: OHConfig.OHColor, fontSize: 14 }}
            >
              Xem thêm
            </Text>
            <Image
              style={{ width: 12, height: 12, tintColor: OHConfig.OHColor }}
              source={require("../../../image/homepage/ic_next.png")}
            />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-start",
            alignItems: "flex-start",
            width: widthScreen
          }}
        >
          <View
            style={{
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: 80,
              width: 20
            }}
          >
            {this.state.showPreviousList ? (
              <Image
                style={{
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  height: 20,
                  width: 20
                }}
                source={require("../../../image/home/icon_previous.png")}
              />
            ) : null}
          </View>
          <ScrollView
            ref={ref => (this.scrollViewListDoctor = ref)}
            onScroll={this.handleScroll}
            onContentSizeChange={this.onContentSizeChange}
            showsVerticalScrollIndicator={false}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            style={{ marginVertical: 10 }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                justifyContent: "flex-start"
              }}
            >
              {arrDoctor}
            </View>
          </ScrollView>
          <View
            style={{
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: 80,
              width: 20
            }}
          >
            {this.state.showNextList ? (
              <Image
                style={{
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  height: 20,
                  width: 20
                }}
                source={require("../../../image/home/icon_next.png")}
              />
            ) : null}
          </View>
        </View>
      </View>
    );
  },

  // --------- ---------- --------------- -------------------------- ----------------------------- -----------------------

  onPressDrugOrder: function () {
    console.log("-- onPressDrugOrder");
    this.stopVideo();

    var meee = this;
    OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
      if (firstname && firstname != "" && lastname && lastname != "") {
        meee.props.navigator.push({
          title: "Đặt hàng theo toa thuốc",
          name: "OHDrug",
          component: OHDrug,
          passProps: {
            parameters: {}
          }
        });
      } else {
        meee.ohView.showAlert(
          "Thông báo",
          "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
          ["ĐỒNG Ý", "HỦY"],
          selectedIndex => {
            if (selectedIndex == 0) {
              OHContext.startActivity("OHAccountUserInfoRoot", {});
            } else {
            }
          }
        );
      }
    }
    );
  },

  onPressDrugHistory: function () {
    console.log("-- onPressDrugHistory");
    this.stopVideo();

    this.props.navigator.push({
      title: "Đặt hàng theo toa thuốc",
      name: "OHDrugOrderList",
      component: OHDrugOrderList,
      passProps: {
        parameters: {}
      }
    });
  },

  onPressApptHospitalHistory: function () {
    this.stopVideo();
    this.props.navigator.push({
      title: "Đặt khám tại bệnh viện",
      name: "OHApptHospitalHistoryList",
      component: OHApptHospitalHistoryList,
      passProps: {
        parameters: {}
      }
    });
  },

  onPressTabView1() {
    this.setState(
      {
        tabSelected: 0
      },
      () => { }
    );
    Animated.timing(this.state.tabView, {
      toValue: 0,
      duration: 100
    }).start();
  },

  onPressTabView2() {
    this.setState({
      tabSelected: 1
    }, () => {

    });
    Animated.timing(this.state.tabView, {
      toValue: widthScreen / 4,
      duration: 100
    }).start();
  },

  onPressTabView3() {
    this.setState(
      {
        tabSelected: 2
      },
      () => { }
    );
    Animated.timing(this.state.tabView, {
      toValue: (widthScreen / 4) * 2,
      duration: 100
    }).start();
  },

  onPressTabView4() {
    this.setState(
      {
        tabSelected: 3
      },
      () => {
        this.pageCount = 1;
        this.hasMore = false;
        this.textSearch = "";
        this.setState(
          {
            isLoading: true,
            cataSelected: "59c7614285e41690d99d9e68", // default dich vu noi bat
            listData: []
          },
          () => {
            this.sendMsgToBackendListService();
          }
        );
      }
    );
    Animated.timing(this.state.tabView, {
      toValue: (widthScreen / 4) * 3,
      duration: 100
    }).start();
  },

  renderHopitalHeader() {
    return (
      <View
        style={{ flex: 1, flexDirection: "column", backgroundColor: "white" }}
      >
        <View
          style={{
            marginTop: 10,
            paddingHorizontal: OHConfig.marginHorizontalApp
          }}
        >
          <Text
            style={{
              color: OHConfig.textColor,
              fontWeight: "bold",
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Đặt lịch khám nhanh chóng ở các bệnh viện hàng đầu"}
          </Text>
          <Text
            style={{
              color: OHConfig.secondTextColor,
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Không phải xếp hàng chờ đợi"}
          </Text>
        </View>
        <View
          style={{
            marginTop: 15,
            paddingBottom: 20,
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <TouchableOpacity
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 5,
              paddingHorizontal: 10,
              backgroundColor: OHConfig.OHColor,
              borderRadius: 15,
              height: 30
            }}
            onPress={() => this.onPressApptHospitalHistory()}
          >
            <Text style={{ marginRight: 5, color: "white", fontSize: 14 }}>
              {"Lịch sử đặt khám"}
            </Text>
            <Image
              style={{ width: 12, height: 12, tintColor: "white" }}
              source={require("../../../image/homepage/ic_next.png")}
            />
          </TouchableOpacity>
          <OHApptHospital navigator={this.props.navigator} />
        </View>
      </View>
    );
  },

  renderAiHeader() {
    return (
      <View style={{ flex: 1, flexDirection: "column", backgroundColor: "white", paddingHorizontal: OHConfig.marginHorizontalApp }} >
        <View style={{ marginTop: 10 }}  >
          <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16, textAlign: 'center' }}>
            {"Xin chào! " + this.state.fullname}
          </Text>
          <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16, textAlign: 'center' }}>
            {"Tôi có thể giúp bạn như thế nào?"}
          </Text>
        </View>
        <View style={{ marginTop: 10, flexDirection: 'row' }}>
          <View style={{ flex: 1, flexDirection: "column", justifyContent: "center" }}>
            <TouchableOpacity onPress={() => this.onPressAiChat()}>
              <Card style={{ borderRadius: 10, borderColor: OHConfig.borderColor }}>
                <CardItem header bordered style={{ borderTopLeftRadius: 10, borderTopRightRadius: 10, borderColor: OHConfig.borderColor, backgroundColor: OHConfig.backgroundColor }}>
                  <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>
                    {"Chẩn đoán"}
                  </Text>
                </CardItem>
                <CardItem style={{ borderBottomLeftRadius: 10, borderBottomRightRadius: 10, borderColor: OHConfig.borderColor }}>
                  <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>
                    {"Tôi sẽ đặt những câu hỏi về triệu chứng của bạn để giúp bạn tìm được hướng chăm sóc sức khoẻ"}
                  </Text>
                </CardItem>
              </Card>
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1, flexDirection: "column", justifyContent: "center", marginLeft: 10 }}>
            <TouchableOpacity onPress={() => this.onPressAiBody()}>
              <Card style={{ borderRadius: 10, borderColor: OHConfig.borderColor }}>
                <CardItem header bordered style={{ borderTopLeftRadius: 10, borderTopRightRadius: 10, borderColor: OHConfig.borderColor, backgroundColor: OHConfig.backgroundColor }}>
                  <Text style={{ color: OHConfig.OHColor, fontSize: 16 }}>
                    {"Sức khỏe"}
                  </Text>
                </CardItem>
                <CardItem style={{ borderBottomLeftRadius: 10, borderBottomRightRadius: 10, borderColor: OHConfig.borderColor }}>
                  <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>
                    {"Kiểm tra sức khỏe để hiểu được lối sống của bạn có thể ảnh hưởng đến sức khỏe trong tương lai"}
                  </Text>
                </CardItem>
              </Card>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  },

  renderDrugHeader() {
    return (
      <View
        style={{
          flex: 1,
          flexDirection: "column",
          backgroundColor: "white",
          paddingHorizontal: OHConfig.marginHorizontalApp
        }}
      >
        <View style={{ marginTop: 10 }}>
          <Text
            style={{
              color: OHConfig.textColor,
              fontWeight: "bold",
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Tiện lợi với hình thức bác sĩ tư vấn online và giao hàng tận nơi"}
          </Text>
          <Text
            style={{
              color: OHConfig.secondTextColor,
              fontSize: 12,
              textAlign: "center"
            }}
          >
            {"Từ 8h sáng đến 8h tối, tất cả các ngày trong tuần"}
          </Text>
        </View>
        <View style={{ marginTop: 20 }}>
          <TouchableOpacity onPress={() => this.onPressDrugOrder()}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                borderRadius: 10,
                overflow: "hidden"
              }}
            >
              <ImageBackground
                style={{ flex: 2, height: BOX_HEIGHT }}
                source={require("../../../image/homepage/img_drug.png")}
              >
                <View
                  style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.2)" }}
                />
              </ImageBackground>
              <View
                style={{
                  flex: 1,
                  height: BOX_HEIGHT,
                  paddingHorizontal: 5,
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: OHConfig.OHColor
                }}
              >
                <Image
                  style={{ width: 30, height: 30, tintColor: "white" }}
                  source={require("../../../image/homepage/ic_list.png")}
                />
                <Text
                  numberOfLines={2}
                  style={{
                    marginTop: 5,
                    color: "white",
                    fontWeight: "bold",
                    fontSize: 14,
                    textAlign: "center"
                  }}
                >
                  {"Đặt hàng theo toa thuốc"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
        <View style={{ marginVertical: 10 }}>
          <TouchableOpacity onPress={() => this.onPressDrugHistory()}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                borderRadius: 10,
                overflow: "hidden"
              }}
            >
              <ImageBackground
                style={{ flex: 2, height: BOX_HEIGHT }}
                source={require("../../../image/homepage/img_shipbox.png")}
              >
                <View
                  style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.2)" }}
                />
              </ImageBackground>
              <View
                style={{
                  flex: 1,
                  height: BOX_HEIGHT,
                  paddingHorizontal: 5,
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: OHConfig.OHColor
                }}
              >
                <Image
                  style={{ width: 30, height: 30, tintColor: "white" }}
                  source={require("../../../image/homepage/ic_history.png")}
                />
                <Text
                  numberOfLines={2}
                  style={{
                    marginTop: 5,
                    color: "white",
                    fontWeight: "bold",
                    fontSize: 14,
                    textAlign: "center"
                  }}
                >
                  {"Lịch sử đặt hàng"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  },

  renderContent1111() {
    let dataSource = this.ds.cloneWithRows(
      OHSpecialtiesTextList.listSpecialties
    );
    return (
      <View
        style={{ flex: 1, flexDirection: "column", backgroundColor: "white" }}
      >
        <ListView
          ref="ListView"
          initialListSize={200} // important
          style={styles.container}
          dataSource={dataSource}
          renderHeader={this.renderSpecialtiesHeader}
          renderRow={(rowData, sectionID, rowID) =>
            this.renderSpecialtiesItem(rowData, sectionID, rowID)
          }
          enableEmptySections={true}
          renderScrollComponent={props => (
            <OHParallaxScrollView
              onScroll={e => this._onScrollHandled(e)}
              parallaxHeaderHeight={HEIGHT_VIDEO}
              backgroundSpeed={10}
              renderBackground={() => (
                <View
                  style={{
                    width: widthScreen,
                    height: HEIGHT_VIDEO,
                    backgroundColor: "white"
                  }}
                />
              )}
              renderTabs={() => this.renderTabView()}
              renderForeground={() => this.renderVideo()}
            />
          )}
        />
      </View>
    );
  },

  renderContent1() {
    let dataSource = this.ds.cloneWithRows([]);
    return (
      <View
        style={{ flex: 1, flexDirection: "column", backgroundColor: "white" }}
      >
        <ListView
          ref="ListView"
          style={styles.container}
          dataSource={dataSource}
          renderHeader={this.renderHopitalHeader}
          renderRow={rowData => { }}
          enableEmptySections={true}
          renderScrollComponent={props => (
            <OHParallaxScrollView
              onScroll={e => this._onScrollHandled(e)}
              parallaxHeaderHeight={HEIGHT_VIDEO}
              backgroundSpeed={10}
              renderBackground={() => (
                <View
                  style={{
                    width: widthScreen,
                    height: HEIGHT_VIDEO,
                    backgroundColor: "white"
                  }}
                />
              )}
              renderTabs={() => this.renderTabView()}
              renderForeground={() => this.renderVideo()}
            />
          )}
        />
      </View>
    );
  },

  renderContent2() {
    let dataSource = this.ds.cloneWithRows([]);
    return (
      <View
        style={{ flex: 1, flexDirection: "column", backgroundColor: "white" }}
      >
        <ListView
          ref="ListView"
          style={styles.container}
          dataSource={dataSource}
          renderHeader={this.renderAiHeader}
          renderRow={rowData => { }}
          enableEmptySections={true}
          renderScrollComponent={props => (
            <OHParallaxScrollView
              onScroll={e => this._onScrollHandled(e)}
              parallaxHeaderHeight={HEIGHT_VIDEO}
              backgroundSpeed={10}
              renderBackground={() => (
                <View
                  style={{
                    width: widthScreen,
                    height: HEIGHT_VIDEO,
                    backgroundColor: "white"
                  }}
                />
              )}
              renderTabs={() => this.renderTabView()}
              renderForeground={() => this.renderVideo()}
            />
          )}
        />
      </View>
    );
  },

  renderContent3() {
    let dataSource = this.ds.cloneWithRows([]);
    return (
      <View
        style={{ flex: 1, flexDirection: "column", backgroundColor: "white" }}
      >
        <ListView
          ref="ListView"
          style={styles.container}
          dataSource={dataSource}
          renderHeader={this.renderDrugHeader}
          renderRow={rowData => { }}
          enableEmptySections={true}
          renderScrollComponent={props => (
            <OHParallaxScrollView
              onScroll={e => this._onScrollHandled(e)}
              parallaxHeaderHeight={HEIGHT_VIDEO}
              backgroundSpeed={10}
              renderBackground={() => (
                <View
                  style={{
                    width: widthScreen,
                    height: HEIGHT_VIDEO,
                    backgroundColor: "white"
                  }}
                />
              )}
              renderTabs={() => this.renderTabView()}
              renderForeground={() => this.renderVideo()}
            />
          )}
        />
      </View>
    );
  },

  renderContent4() {
    let arrData = [];
    let dataSource = null;
    if (this.state.listData.length > 0) {
      dataSource = this.ds.cloneWithRows(this.state.listData);
    } else if (this.state.isLoading) {
      arrData.push({ isLoading: true });
      dataSource = this.ds.cloneWithRows(arrData);
    } else {
      arrData.push({ isEmpty: true });
      dataSource = this.ds.cloneWithRows(arrData);
    }
    return (
      <View style={{ flex: 1, backgroundColor: "white" }}>
        <ListView
          ref="ListView"
          initialListSize={200} // important
          style={styles.container}
          dataSource={dataSource}
          renderHeader={this.renderServiceHeader}
          renderRow={(rowData, sectionID, rowID) =>
            this.renderServiceItem(rowData, sectionID, rowID)
          }
          renderFooter={this.renderServiceFooter}
          enableEmptySections={true}
          renderScrollComponent={props => (
            <OHParallaxScrollView
              ref={'parallaxref'}
              onScroll={e => this._onScrollService(e)}
              parallaxHeaderHeight={HEIGHT_VIDEO}
              backgroundSpeed={10}
              renderBackground={() => (
                <View
                  style={{
                    width: widthScreen,
                    height: HEIGHT_VIDEO,
                    backgroundColor: "white"
                  }}
                />
              )}
              renderTabs={() => this.renderTabView()}
              renderForeground={() => this.renderVideo()}
            />
          )}
        />
      </View>
    );
  },

  _onScrollHandled(e) {
    const yyy = e.nativeEvent.contentOffset.y;
    if (yyy > 200) {
      this.stopVideo();
    }
  },

  _onScrollService(e) {
    const scrollOffset =
      e.nativeEvent.layoutMeasurement.height + e.nativeEvent.contentOffset.y;
    const scrollHeight = e.nativeEvent.contentSize.height;
    const yyy = e.nativeEvent.contentOffset.y;

    // console.log('scrollOffset : ' + scrollOffset);
    // console.log('scrollHeight : ' + scrollHeight);

    if (yyy > 200) {
      this.stopVideo();
    }
    if (parseInt(scrollOffset) == parseInt(scrollHeight)) {
      this.loadMoreData();
    }
  },

  renderTabView() {
    return (
      <View
        style={{
          flexDirection: "column",
          backgroundColor: "white",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <View
          style={{
            width: widthScreen,
            height: 60,
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start"
          }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              height: 60,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center"
            }}
            onPress={() => this.onPressTabView1()}
          >
            <Image
              style={{
                width: 25,
                height: 25,
                tintColor:
                  this.state.tabSelected == 0
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
              source={require("../../../image/homepage/ic_hopital.png")}
            />
            <Text
              numberOfLines={1}
              style={{
                marginTop: 2,
                fontSize: 11,
                fontWeight: "bold",
                color:
                  this.state.tabSelected == 0
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
            >
              {"ĐẶT KHÁM"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              height: 60,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center"
            }}
            onPress={() => this.onPressTabView2()}
          >
            <Image
              style={{
                width: 25,
                height: 25,
                tintColor:
                  this.state.tabSelected == 1
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
              source={require("../../../image/homepage/ic_ai.png")}
            />
            <Text
              numberOfLines={1}
              style={{
                marginTop: 2,
                fontSize: 11,
                fontWeight: "bold",
                color:
                  this.state.tabSelected == 1
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
            >
              {"DR.HERA"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              height: 60,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center"
            }}
            onPress={() => this.onPressTabView3()}
          >
            <Image
              style={{
                width: 25,
                height: 25,
                tintColor:
                  this.state.tabSelected == 2
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
              source={require("../../../image/homepage/ic_drug.png")}
            />
            <Text
              numberOfLines={1}
              style={{
                marginTop: 2,
                fontSize: 11,
                fontWeight: "bold",
                color:
                  this.state.tabSelected == 2
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
            >
              {"NHÀ THUỐC"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              height: 60,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center"
            }}
            onPress={() => this.onPressTabView4()}
          >
            <Image
              style={{
                width: 25,
                height: 25,
                tintColor:
                  this.state.tabSelected == 3
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
              source={require("../../../image/homepage/ic_service.png")}
            />
            <Text
              numberOfLines={1}
              style={{
                marginTop: 2,
                fontSize: 11,
                fontWeight: "bold",
                color:
                  this.state.tabSelected == 3
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor
              }}
            >
              {"DỊCH VỤ"}
            </Text>
          </TouchableOpacity>
        </View>
        <View
          style={{
            width: widthScreen,
            height: 3,
            backgroundColor: OHConfig.backgroundColor,
            alignItems: "flex-start",
            justifyContent: "flex-start"
          }}
        >
          <Animated.View
            style={{
              width: widthScreen / 4,
              height: 3,
              marginLeft: this.state.tabView,
              backgroundColor: OHConfig.OHColor
            }}
          />
        </View>
      </View>
    );
  },

  renderHeader: function () {
    return (
      <View style={{ width: widthScreen, height: HEIGHT_VIDEO }}>
        <OHHomeMainBanner onPressBanner={this.onPressBanner} />
      </View>
    );
  },

  renderHeader1: function () {
    return (
      <View style={{ height: HEIGHT_VIDEO }}>
        <ViewPager
          ref={viewpager => {
            this.viewpager = viewpager;
          }}
          style={this.props.style}
          dataSource={this.state.dataSource}
          renderPage={this.renderPage}
          onChangePage={this.onChangePage}
          isLoop={true}
          autoPlay={true}
        />
      </View>
    );
  },

  renderPage: function (data: Object, pageID: number | string) {
    var source = data.length > 0 ? data[0] : "";
    var type = data.length > 1 ? data[1] : "";

    return (
      <View>
        {type === "img" ? (
          <Image source={{ uri: source }} style={styles.page} />
        ) : (
            <View style={{ width: widthScreen, height: HEIGHT_VIDEO }}>
              <VideoPlayer
                ref={ref => {
                  this.player = ref;
                }}
                thumbnail={require("../../../image/homepage/image_specialties/img_khoa_phong_benh.png")}
                resizeMode={"cover"}
                video={{
                  uri:
                    OHConfig.ohDomainData +
                    "/introduction/khoaphongbenh/khoaphongbenh.mp4"
                }}
                loop={false}
                onStart={() => this.startVideo()}
                onStop={() => this.stopVideo()}
                onEnd={() => this.stopVideo()}
                endWithThumbnail={true}
                videoWidth={widthScreen}
                videoHeight={HEIGHT_VIDEO}
              />
            </View>
          )}
      </View>
    );
  },

  renderMouse: function () {
    return (
      <TouchableOpacity style={{ width: 80, height: 80, position: 'absolute', bottom: 20, right: 20 }}
        onPress={() => this.onPressShowDice()}>
        <Image style={{ width: 80, height: 80}} source={require('../../../image/home/ic_mouse.png')}/>
      </TouchableOpacity>
    );
  },

  onPressShowDice: function () {
    OHContext.startActivity("OHDiceRollerRoot", {});
  },

  onPressBanner: function (_id) {
    this.props.navigator.push({
      title: "Chi tiết dịch vụ",
      name: "OHServicesDetails",
      component: require("../Services/OHServicesDetails"),
      passProps: {
        parameters: {
          id: _id
        }
      }
    });
  },

  onPressDismiss: function () {
    this.setState({
      showOnBoardingShortCut: false
    });
    AsyncStorage.setItem("SHORTCUT_HOME_OB_SHOW", "false");
  },

  onChangePage: function () {
    if (this.player) {
      this.player.onStopPress();
    }
  },

  startVideo: function () {
    // this.viewpager._stopAutoPlay();
    if (this.swiper) {
      this.swiper.stopautoplay();
    }
  },

  stopVideo: function () {
    if (this.player) {
      this.player.onStopPress();
    }

    // if(this.swiper) {
    //     this.swiper.autoplay();
    // }
  },

  renderVideo: function () {
    return (
      <View style={{ height: HEIGHT_VIDEO }}>
        <VideoPlayer
          ref={ref => {
            this.player = ref;
          }}
          thumbnail={require("../../../image/homepage/image_specialties/img_khoa_phong_benh.png")}
          resizeMode={"cover"}
          video={{
            uri:
              OHConfig.ohDomainData +
              "/introduction/khoaphongbenh/khoaphongbenh.mp4"
          }}
          loop={false}
          endWithThumbnail={true}
          videoWidth={widthScreen}
          videoHeight={HEIGHT_VIDEO}
        />
      </View>
    );
  },

  renderContent() {
    if (this.state.tabSelected == 0) {
      return this.renderContent1();
    } else if (this.state.tabSelected == 1) {
      return this.renderContent2();
    } else if (this.state.tabSelected == 2) {
      return this.renderContent3();
    } else if (this.state.tabSelected == 3) {
      return this.renderContent4();
    }
  },

  render() {
    return (
      <OHView ref={ref => { this.ohView = ref; }}  >
        {this.renderContent()}
        {
          (this.state.showOnBoardingShortCut) ? <OHOnBoardingShortCut onPressDismiss={this.onPressDismiss} /> : null
        }
        {this.renderMouse()}
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    flex: 1
  },
  page: {
    width: widthScreen,
    height: HEIGHT_VIDEO
  },
  wrapper: {
    width: widthScreen,
    height: HEIGHT_VIDEO
  },
  slide1: {
    width: widthScreen,
    height: HEIGHT_VIDEO,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#9DD6EB"
  },
  slide2: {
    width: widthScreen,
    height: HEIGHT_VIDEO,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#97CAE5"
  },
  slide3: {
    width: widthScreen,
    height: HEIGHT_VIDEO,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#92BBD9"
  },
  text: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold"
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

const OHHomeMainSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHHomeMain);

module.exports = OHHomeMainSaga;
AppRegistry.registerComponent("OHHomeMain", () => OHHomeMainSaga);
