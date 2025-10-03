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
  Dimensions,
  StatusBar,
  Platform,
  ScrollView,
  Image,
  Text,
  Keyboard,
  AppState,
  Linking,
  Modal
} from "react-native";

var OHReactToNative = require("../../native/OHReactToNative");
var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHLixiHeads = require("../Lixi/OHLixiHeads");
import OHPopupAds from "../../screens/PopupAds/OHPopupAds";
import AsyncStorage from '@react-native-community/async-storage';
import NetInfo from "@react-native-community/netinfo";
import StarRating from 'react-native-star-rating';
import SplashScreen from 'react-native-splash-screen';

import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { HealthTrackingAction, GlobalAction } from "../../redux/action/index";

import {
  Container,
  Header,
  Title,
  Content,
  Button,
  Footer,
  FooterTab,
  Body,
  Left,
  Right,
  Drawer,
  StyleProvider
} from "native-base";

import TabBar from "react-native-xtabbar";
import Icon from "react-native-vector-icons/Ionicons";
import Share from "react-native-share";
import call from "react-native-phone-call";
import VersionNumber from "react-native-version-number";

import {
  DID_RECEIVE_NOTIFICATION,
  WILL_RECEIVE_NOTIFICATION,
  storeReceiveNotification,
  getReceiveNotification,
  removeReceiveNotification,
  getReminderWithId
} from "./Reminder";

import OHLoading from "../../component/OHLoading";
var OHView = require("../../component/OHView");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

var createReactClass = require("create-react-class");

var OHNewFeedRoot = require("./NewFeed/OHNewFeedRoot");
var OHSocialNetworkRoot = require("./SocialNetwork/OHSocialNetworkRoot");
var OHHome = require("./Home/OHHomeRoot");
import OHApptHome from '../ApptHome/OHApptHomeRoot';
var OHFitness = require("../Fitness/OHFitnessRoot");
var OHAccount = require("./Account/OHAccountRoot");
// var OHLockScreenModal = require("../LockScreen/OHLockScreenModal");

var OHMainRoot = createReactClass({
  creatorId: "",
  idAvatar: Math.random(),
  unsubscribe: null,

  getInitialState: function () {
    return {
      isLoadMoney: false,
      isOpenMenu: false,
      keyTabBar: 0,
      badgeMess: 0,
      credit: 0,
      point: 0,
      firstname: "",
      lastname: "",
      avatarUrl: "",
      phone: "",
      lockScreen: 0,
      birthday: "",
      socialProfile: null,
      isShowShipper: false,
      shipper: null
    };
  },

  componentWillMount: function () {
    console.ignoredYellowBox = ["Remote debugger"];

    OHModel.removeListenerBroadCast([
      {
        broadCastName: "onClickNotification",
        broadCastFunc: this.onClickNotification
      },
      {
        broadCastName: "updateLogout",
        broadCastFunc: this.updateLogout
      },
      {
        broadCastName: "noneNetwork",
        broadCastFunc: this.noneNetwork
      },
      {
        broadCastName: "openDrawer",
        broadCastFunc: this.openDrawer
      },
      {
        broadCastName: "updateBadeMessMain",
        broadCastFunc: this.updateBadeMessMain
      },
      {
        broadCastName: "cancelPayment",
        broadCastFunc: this.cancelPayment
      },
      {
        broadCastName: "lockScreen",
        broadCastFunc: this.lockScreen
      },
      {
        broadCastName: "unLockScreen",
        broadCastFunc: this.unLockScreen
      },
      {
        broadCastName: "LocalPushNotification",
        broadCastFunc: this.onLocalPushNotification
      },
      {
        broadCastName: "LocalPushNotificationOpen",
        broadCastFunc: this.onLocalPushNotificationOpen
      },
      {
        broadCastName: "updateHealthTrackingBadge",
        broadCastFunc: this.updateHealthTrackingBadge
      },
      {
        broadCastName: "processTakeBlood",
        broadCastFunc: this.processTakeBlood
      }
    ]);
    OHModel.registerListenerBroadCast([
      {
        broadCastName: "onClickNotification",
        onReceivedBroadCast: this.onClickNotification
      },
      {
        broadCastName: "updateLogout",
        onReceivedBroadCast: this.updateLogout
      },
      {
        broadCastName: "noneNetwork",
        onReceivedBroadCast: this.noneNetwork
      },
      {
        broadCastName: "openDrawer",
        onReceivedBroadCast: this.openDrawer
      },
      {
        broadCastName: "updateBadeMessMain",
        onReceivedBroadCast: this.updateBadeMessMain
      },
      {
        broadCastName: "cancelPayment",
        onReceivedBroadCast: this.cancelPayment
      },
      {
        broadCastName: "updateBalance",
        onReceivedBroadCast: this.updateBalance
      },
      {
        broadCastName: "updateProfile",
        onReceivedBroadCast: this.updateProfile
      },
      {
        broadCastName: "lockScreen",
        onReceivedBroadCast: this.lockScreen
      },
      {
        broadCastName: "unLockScreen",
        onReceivedBroadCast: this.unLockScreen
      },
      {
        broadCastName: "LocalPushNotification",
        onReceivedBroadCast: this.onLocalPushNotification
      },
      {
        broadCastName: "LocalPushNotificationOpen",
        onReceivedBroadCast: this.onLocalPushNotificationOpen
      },
      {
        broadCastName: "updateHealthTrackingBadge",
        onReceivedBroadCast: this.updateHealthTrackingBadge
      },
      {
        broadCastName: "processTakeBlood",
        onReceivedBroadCast: this.processTakeBlood
      }
    ]);

  },

  componentDidMount: function () {
    setTimeout(() => {
      SplashScreen.hide();
    }, 1000);

    OHReactToNative.requestPermission();
    // listen network ---------------------------------------------
    this.unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected) {

      } else {
        if (this.ohView) {
          if (Platform.OS === "ios" && OHModel.detectDeviceIphone() === "IPHONEX") {
            this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.", 0, 40);
          } else {
            this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
          }
        }
      }
    });
    //-----------------------------------------------------------
    setTimeout(async () => {
      this.sendMsgToBackendConfigs();
      this.sendMsgToBackendMessagesBadge();
      this.sendMsgToBackendBalance();
      this.sendMsgToBackendSocialProfile();
      this.getUserInfo();
      this.getHealthTrackingBadge();
      this.getJsonBanner();
      //---------------------------------------------------------------------
      let result = await AsyncStorage.getItem('OH_TOKEN');
      if (result == null || !result || result == "") {
        let error = {
          code: "007",
          description: "Token invalid or expire"
        };
        this.onLogout(error);
      } else {
        OHConfig.tokenUser = result;
      }
    }, 800);
    setTimeout(() => {
      this.sendMsgToBackendLogout();
    }, 3000);

    // this.lockScreen();
  },

  onClickNotification: function (result) {
    console.log("onClickNotification:" + result);
    if (result && result != "") {
      this.onClickNotificationData(result);
    }
  },

  noneNetwork: function (result) {
    console.log("[React Native] OHMainRoot noneNetwork: " + result);
    if (this.ohView) {
      if (Platform.OS === "ios" && OHModel.detectDeviceIphone() === "IPHONEX") {
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.", 0, 40);
      } else {
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
      }
    }
  },

  componentWillUnmount: function () {
    OHModel.removeListenerBroadCast([
      {
        broadCastName: "updateLogout",
        broadCastFunc: this.updateLogout
      },
      {
        broadCastName: "noneNetwork",
        broadCastFunc: this.noneNetwork
      },
      {
        broadCastName: "openDrawer",
        broadCastFunc: this.openDrawer
      },
      {
        broadCastName: "updateBadeMessMain",
        broadCastFunc: this.updateBadeMessMain
      },
      {
        broadCastName: "cancelPayment",
        broadCastFunc: this.cancelPayment
      },
      {
        broadCastName: "lockScreen",
        broadCastFunc: this.lockScreen
      },
      {
        broadCastName: "unLockScreen",
        broadCastFunc: this.unLockScreen
      }
    ]);
    OHModel.removeAllListenerBroadCast([
      {
        broadCastName: "onClickNotification",
        broadCastFunc: this.onClickNotification
      },
      {
        broadCastName: "LocalPushNotification",
        broadCastFunc: this.onLocalPushNotification
      },
      {
        broadCastName: "LocalPushNotificationOpen",
        broadCastFunc: this.onLocalPushNotificationOpen
      }
    ]);

    // remove listen network
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  },

  updateHealthTrackingBadge: function () {
    console.log("========== updateHealthTrackingBadge ==========");
    this.getHealthTrackingBadge();
  },

  // ------------ get configs --------------------------------
  async sendMsgToBackendConfigs() {
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      const { GlobalAction } = this.props;
      this.creatorId = result;
      var url = OHConfig.ohDomain + "/users/" + result + "/config";
      var _body = {};
      //OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedConfigs);
      GlobalAction.sendMsgToBackendSaga(
        { url: url, ohmsg: _body, type: "GET" },
        (response) => this.onDataReceivedConfigs(response)
      );
    }
  },

  onDataReceivedConfigs: function (responseData) {
    if (responseData.result == "true") {
      AsyncStorage.setItem("CONFIGS", JSON.stringify(responseData.one_health_msg));
    } else {
      AsyncStorage.setItem("CONFIGS", "");
    }
  },

  // ---------------------------------------------------------
  getJsonBanner: function () {
    let url = OHConfig.ohDomainData + "/json/healthServiceBanner.json";
    OHModel.sendMsgToBackend(url, {}, 'GET', (response) => {
      if (response) {
        AsyncStorage.setItem("BANNERJSON", JSON.stringify(response));
      }
    });
  },

  // ---------------------------------------------------------

  async sendMsgToBackendSocialProfile() {
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      const { GlobalAction } = this.props;
      this.creatorId = result;
      let url = OHConfig.ohDomainSocialNetwork + "/api";
      var _body = {
        query: `{ Profile (_id : \"${
          this.creatorId
          }\") { first_name last_name avatar { url } type post_count followed followed_count to_follow_count _id } }`
      };
      GlobalAction.sendMsgToBackendSaga(
        { url: url, ohmsg: _body, type: "POST" },
        response => {
          if (response.result == "true" && response.one_health_msg) {
            let data = response.one_health_msg;
            this.setState({
              socialProfile: data.Profile
            });
          }
        }
      );
    }
  },

  async sendMsgToBackendLogout() {
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      const { GlobalAction } = this.props;
      this.creatorId = result;
      OHReactToNative.getDeivceId(deviceId => {
        var url = OHConfig.ohDomain + "/users/check-device-id";
        var _body = {
          data: {
            user: {
              id: result
            },
            device_id: deviceId
          }
        };
        GlobalAction.sendMsgToBackendSaga(
          { url: url, ohmsg: _body, type: "POST" },
          (response) => this.onDataReceivedLogout(response)
        );
      });
    }
  },

  onDataReceivedLogout: function (responseData) {
    console.log("OHMainRoot - onDataReceivedLogout");
    if (responseData.result == "true") {
    } else {
      if (
        responseData.error &&
        responseData.error.code &&
        responseData.error.code != "002" &&
        responseData.error.code != "003"
      ) {
        this.onLogout(responseData.error);
      }
    }
  },

  onLogout: function (error) {
    OHReactToNative.broadcastData("resetChatHeads", "{}");
    OHModel.logOut();
    OHReactToNative.replaceActivity("OHAuthRoot", JSON.stringify(error));
    OHReactToNative.clearNotification();
    if (Platform.OS != "ios") {
      OHReactToNative.updateBadge(0);
    } else {
      OHReactToNative.updateBadge("0");
    }
  },

  updateLogout: function () {
    let error = {
      code: "DV002",
      description: "Device ID invalid"
    };
    this.onLogout(error);
  },

  onLocalPushNotificationOpen: function (id) {
    var idInt = parseInt(id);
    this.displayAlertReminder(idInt);
  },

  async onLocalPushNotification(id) {
    var idInt = parseInt(id);
    let result = await AsyncStorage.getItem('CONFIG_LOCKSCREEN');
    if (result != null && result != "") {
      storeReceiveNotification(idInt.toString());
    } else {
      this.displayAlertReminder(idInt);
    }
  },

  displayAlertReminder: function (id) {
    var idInt = parseInt(id);
    getReminderWithId(idInt, reminder => {
      if (this.ohView && reminder) {
        const { message, type } = reminder;
        if (this.ohView) {
          this.ohView.showAlert(
            `Nhắc nhở - ${type}`,
            `${message}`,
            ["ĐỒNG Ý", "HỦY"],
            selectedIndex => {
              if (selectedIndex == 0) {
                OHContext.startActivity("OHReminderRoot", {});
              }
            }
          );
        }
      }
      removeReceiveNotification();
    });
  },

  sendMsgToBackendGetDetailLuckyMoneyHis: function (_id = "") {
    let url = OHConfig.ohDomain + "/lucky-money/history/" + _id;
    if (_id !== null) {
      const { GlobalAction } = this.props;
      //   OHModel.sendMsgToBackend(
      //     url,
      //     {},
      //     "GET",
      //     this.onDataReceivedDetailLuckyMoneyHis
      //   );
      GlobalAction.sendMsgToBackendSaga(
        { url: url, ohmsg: {}, type: "GET" },
        (response) => this.onDataReceivedDetailLuckyMoneyHis(response)
      );
    }
  },

  onDataReceivedDetailLuckyMoneyHis: function (responseData) {
    if (responseData && responseData.one_health_msg) {
      let item = responseData.one_health_msg;
      let isService = item.serviceType === "money" ? false : true;
      // this.props.navigator.push({
      //     title: "Chi tiết lì xì",
      //     name: 'OHLixiReceive',
      //     component: require('../../Lixi/OHLixiReceive'),
      //     passProps: {
      //         parameters: {
      //             isService,
      //             detailLuckyMoney: item,
      //             lixiScreen: true,
      //             typeLixiScreen: 'OHLixiHistoryRecv',
      //         }
      //     }
      // });
      var data = {
        isService,
        detailLuckyMoney: item,
        lixiScreen: true,
        typeLixiScreen: "OHLixiHistoryRecv"
      };
      OHContext.startActivity("OHLixiRootReceive", data);
    }
  },

  processTakeBlood: function (dataStr) {
    OHReactToNative.broadcastData("reloadTakeBlood", '{}');
    //-----------------------------------------------------------
    let shipper = JSON.parse(dataStr);
    if (shipper.locus_status && shipper.locus_status == 'ACCEPTED') {
      this.setState({
        isShowShipper: true,
        shipper: shipper
      });
    } else if (shipper.locus_status && shipper.locus_status == 'COMPLETED') {
      let newData = {
        shipper: shipper
      };
      OHContext.startActivity("OHApptHomeRatingRoot", newData);
    }
  },

  onPressTakeBloodDetail: function () {
    this.setState({
      isShowShipper: false
    }, () => {
      let newData = {
        _id: this.state.shipper.order
      };
      OHContext.startActivity("OHApptHomeHistoryDetailRoot", newData);
    });
  },

  onClickNotificationData: function (data) {
    var _data = JSON.parse(data);
    console.log("onClickNotificationData___ttt", _data);
    switch (_data.type + "") {
      case "1":
        var item = _data;
        if (item.extra && item.extra != null && item.extra != "") {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          //var extra = item.extra;
          if (extra && extra.url) {
            var data = {
              url: extra.url,
              isNotiWebview: true
            };
            OHContext.startActivity("OHNotiWebviewRoot", data);
          } else if (extra && extra.data) {
            var data = {
              item: item,
              isNotiDetails: true
            };
            OHContext.startActivity("OHNotiDetailsRoot", data);
          }
        }
        break;
      case "2": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.url) {
            var data = {
              url: extra.url,
              PayHisDetails: true
            };
            OHContext.startActivity("OHAccountPayHisDetailsRoot", data);
          }
        }
        break;
      }
      case "5":
      case "13":
      case "37": {
        // Nhà thuốc Hủy giao thuốc
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.prescription && extra.prescription.id) {
            var data = {
              id: extra.prescription.id,
              prescription: true
            };
            OHContext.startActivity("OHPrescriptionDetailsRoot", data);
          }
        }
        break;
      }
      case "6": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.payment_his && extra.payment_his.id) {
            var data = {
              id: extra.payment_his.id,
              PayHisDetails: true
            };
            OHContext.startActivity("OHAccountPayHisDetailsRoot", data);
          }
        }
        break;
      }
      case "8":
      case "14":
      case "16": {
        // KQ CLS
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.paraclinical && extra.paraclinical.id) {
            var data = {
              id: extra.paraclinical.id
            };
            OHContext.startActivity("OHSubclinicalDetailsRoot", data);
          }
        }
        break;
      }
      case "11": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.question) {
            var data = {
              fromScreen: "NotiMain",
              item: {
                _id: extra.question
              }
            };
            OHContext.startActivity("OHNewFeedDetailsRoot", data);
          }
        }
        break;
      }
      case "17": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.payment_his && extra.payment_his.id) {
            var data = {
              id: extra.payment_his.id,
              PayHisDetails: true
            };
            OHContext.startActivity("OHAccountPayHisDetailsRoot", data);
          }
        }
        break;
      }
      case "20": // bac si yeu cau goi lai
      case "34": {
        // click noti khi bac si online
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.doctor && extra.doctor.id) {
            var data = {
              id: extra.doctor.id
            };
            OHContext.startActivity("OHHomeRoot", data); // >> go to OHDoctorDetail
          }
        }
        break;
      }
      case "21": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.payment_his && extra.payment_his.id) {
            var data = {
              id: extra.payment_his.id,
              PayHisDetails: true
            };
            OHContext.startActivity("OHAccountPayHisDetailsRoot", data);
          }
        }
        break;
      }
      case "22": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.payment_his && extra.payment_his.id) {
            var data = {
              id: extra.payment_his.id,
              PayHisDetails: true
            };
            OHContext.startActivity("OHAccountPayHisDetailsRoot", data);
          }
        }
        break;
      }
      case "23":
      case "24":
      case "25":
      case "26":
      case "27": {
        //(required server) tra ve ma giao dich (click navigate man hinh chi tiet giao dich) //toa thuoc & order refund dc tra ve cung appointment refurn nhung chua dc xu ly
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.appointment && extra.appointment.id) {
            var data = {
              id: extra.appointment.id
            };
            OHContext.startActivity("OHAppointmentDetailRoot", data);
          }
        }
        break;
      }
      case "30":
      case "31":
      case "32":
      case "33": {
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.order) {
            var data = {
              item: {
                _id: extra.order
              }
            };
            OHContext.startActivity("OHServicesBagDetailsRoot", data);
          }
        }
        break;
      }
      case "36": {
        // Đăng ký khám tại nhà - bác sĩ refer
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);

          if (extra && extra.speciality) {
            setTimeout(() => {
              var url = OHConfig.ohDomain + "/appointments/" + extra.appointment.id;
              var _body = {};
              const { GlobalAction } = this.props;
              //   OHModel.sendMsgToBackend(url, _body, "GET", responseData => {
              //     if (
              //       responseData.result == "true" &&
              //       responseData.one_health_msg
              //     ) {
              //       var param = {
              //         reason: responseData.one_health_msg[0].reason,
              //         specialityId: extra.speciality,
              //         refer: true
              //       };
              //       OHContext.startActivity("OHAppointmentsRoot", param);
              //     }
              //   });
              GlobalAction.sendMsgToBackendSaga(
                { url: url, ohmsg: _body, type: "GET" },
                responseData => {
                  if (
                    responseData.result == "true" &&
                    responseData.one_health_msg
                  ) {
                    var param = {
                      reason: responseData.one_health_msg[0].reason,
                      specialityId: extra.speciality,
                      refer: true
                    };
                    OHContext.startActivity("OHAppointmentsRoot", param);
                  }
                }
              );
            }, 500);
          }
        }
        break;
      }
      case "2":
        OHContext.startActivity("OHVideoCall", _data);
        break;
      case "4":
        var extraJson = JSON.parse(_data.extra);
        var userfromname = OHModel.getFullName(extraJson.userFrom);
        var _extra = {
          name: userfromname,
          to:
            extraJson && extraJson.userFrom && extraJson.userFrom.username
              ? extraJson.userFrom.username
              : "",
          from:
            extraJson && extraJson.userTo && extraJson.userTo.username
              ? extraJson.userTo.username
              : "",
          roomId: extraJson && extraJson.roomId ? extraJson.roomId : "",
          avatar:
            extraJson && extraJson.userFrom && extraJson.userFrom.avatar
              ? extraJson.userFrom.avatar
              : ""
        };
        var data = {
          type: 3,
          extra: JSON.stringify(_extra)
        };
        // OHContext.startActivity("OHChatRoot", data);
        var dataChatHeads = {
          showContent: true,
          data: JSON.stringify(data)
        };
        OHReactToNative.broadcastData(
          "showChatHeads",
          JSON.stringify(dataChatHeads)
        );
        break;
      case "29":
        setTimeout(() => {
          OHContext.startActivity("OHRatingRoot", _data);
        }, Platform.OS === "android" ? 1000 : 500);
        break;
      case "38": {
        // Đăng ký khám tại bệnh viện - Đã đăng ký
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.schedule) {
            let data = {
              _id: extra.schedule
            };
            OHContext.startActivity("OHApptHospitalHistoryDetailRoot", data);
          }
        }
        break;
      }

      //Social Network
      case "100": //Post
      case "101": //Like
      case "102": //Comment
      case "104": {
        //mention(tag) user
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.postId) {
            var data = {
              _id: extra.postId
            };
            OHContext.startActivity("OHNewsFeedDetailsRoot", data);
          }
        }
        break;
      }
      case "103": {
        //Follow
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.profileId) {
            let profile = {
              avatar: "",
              name: "",
              creatorId: extra.profileId
            };
            OHContext.startActivity("OHSocialNetworkProfileRoot", { profile });
          }
        }
        break;
      }
      case "110": {
        //Birthday
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra) {
            let fullname = OHModel.getFullName(extra);
            let usernameTo = extra.username;
            let avatarUrl = extra.urlAvatar ? extra.urlAvatar : "";
            let userType = extra.type + "";
            if (userType && userType.trim() != "") {
              if (userType == "2") {
                // doctor
                let profile = {
                  avatar: "",
                  name: "",
                  creatorId: extra.profileId
                };
                OHContext.startActivity("OHSocialNetworkProfileRoot", {
                  profile
                });
              } else {
                // patient, nurse, pt, admin, moderator
                OHModel.getDatabaseUserInfo(async (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
                  if (firstname && firstname != "" && lastname && lastname != "") {
                    let result = await AsyncStorage.getItem('USERNAME');
                    if (result != usernameTo) {
                      var _extra = {
                        name: fullname,
                        to: usernameTo,
                        from: result,
                        avatar: avatarUrl
                      };
                      var data = {
                        type: userType,
                        extra: JSON.stringify(_extra)
                      };
                      var dataChatHeads = {
                        showContent: true,
                        data: JSON.stringify(data)
                      };
                      OHReactToNative.broadcastData(
                        "showChatHeads",
                        JSON.stringify(dataChatHeads)
                      );
                    }
                  } else {

                  }
                });
              }
            }
          }
        }
        break;
      }
      case "200": {
        // Apply Promotion
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra) {
            OHContext.startActivity("OHPromotionRoot", {});
          }
        }
        break;
      }
      case "201": {
        // Point History
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra) {
            OHContext.startActivity("OHAccountPromotionHisRoot", {});
          }
        }
        break;
      }
      case "300": {
        // BMI PT
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          OHContext.startActivity("OHHealthTrackingUsersMainRoot", extra);
        }
        break;
      }
      case "700": // Drug Order
      case "701":
      case "702":
      case "703":
      case "704": {
        var item = _data;
        if (item.extra) {
          OHReactToNative.broadcastData("drugOrderToTop", "{}");

          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          OHContext.startActivity("OHDrugOrderDetailRoot", extra);
        }
        break;
      }
      case "705": {
        var item = _data;
        if (item.extra) {
          let luckyID = JSON.parse(item.extra).luckyID;
          this.sendMsgToBackendGetDetailLuckyMoneyHis(luckyID);
        }
        break;
      }
      case "1001":
      case "1002":
      case "1003": {
        // collect payment
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.invoiceId) {
            var data = {
              id: extra.invoiceId
            };
            OHContext.startActivity("OHAccountPayHisDetailsRoot", data);
          }
        }
        break;
      }
      case "400": {
        // take blood
        var item = _data;
        if (item.extra) {
          var extraTmp = item.extra.replaceAll("'", '"');
          var extra = JSON.parse(extraTmp);
          if (extra && extra.order) {
            let newData = {
              _id: extra.order
            }
            OHContext.startActivity("OHApptHomeHistoryDetailRoot", newData);
          }
        }
        break;
      }
      default:
        break;
    }
  },

  selectedIndex: function (index) {
    if (this.refs.tabView && this.refs.tabView.update) {
      this.refs.tabView.update(index);
    }
  },

  page: -1,
  onBackClickTabBar: function (name, page) {
    OHReactToNative.broadcastData("StopVideo", "{}");
    OHReactToNative.broadcastData("onBackToMain", name);
    if (this.page == 0 && page == 0) {
      OHReactToNative.broadcastData("scrollToTop", "{}");
    }
    if (this.page == 1 && page == 1) {
      OHReactToNative.broadcastData("scrollToTopSN", "{}");
    }
    if (page == 2) {
      OHReactToNative.broadcastData("scrollToTopHome", "{}");
    }
    if (page == 3) {
      OHReactToNative.broadcastData("scrollToTopServices", "{}");
    }
    if (page == 4) {
      OHReactToNative.broadcastData("updateBalance", "{}");
    }
    this.page = page;
  },

  // side menu
  sideMenuLogout: (responseData) => {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      OHReactToNative.broadcastData("resetChatHeads", "{}");
      OHModel.logOut();
      OHReactToNative.replaceActivity("OHAuthRoot", "{}");
      OHReactToNative.clearNotification();
      if (Platform.OS === "android") {
        OHReactToNative.updateBadge(0);
      } else {
        OHReactToNative.updateBadge("0");
      }
    } else {
      console.log("server can't responseData or some thing wrong");
    }
  },

  updateProfile: function () {
    this.idAvatar = Math.random();
    this.getUserInfo();
  },

  getUserInfo: function () {
    OHModel.getDatabaseUserInfo(
      (
        username,
        firstname,
        lastname,
        sex,
        email,
        birthday,
        type,
        address,
        ward,
        district,
        province,
        avatar
      ) => {
        this.setState({
          firstname: firstname,
          lastname: lastname,
          avatarUrl: avatar,
          phone: username,
          birthday: birthday
        });
      }
    );
  },

  updateBalance: function () {
    this.sendMsgToBackendBalance();
  },

  cancelPayment: function () {
    this.sendMsgToBackendBalance();
  },

  async lockScreen() {
    return;

    // let result = await AsyncStorage.getItem('CONFIG_LOCKSCREEN');
    // if (result != null && result != "") {
    //   var configLockscreen = JSON.parse(result);
    //   var typeLock = configLockscreen.type;
    //   var password = configLockscreen.password;
    //   var finger = configLockscreen.finger;
    //   if (typeLock != null) {
    //     this.setState({
    //       typeLock: typeLock,
    //       lockScreen: this.state.lockScreen + 1,
    //       password: password,
    //       finger: finger
    //     });
    //   }
    // }
  },

  unLockScreen: function () {
    getReceiveNotification(result => {
      this.displayAlertReminder(result);
    });
    removeReceiveNotification();
  },

  async sendMsgToBackendBalance() {
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      this.creatorId = result;

      let url = OHConfig.ohDomain + "/accounts/get-balance";
      let _body = {
        user: {
          id: result
        }
      };
      const { GlobalAction } = this.props;
      GlobalAction.sendMsgToBackendSaga({ url: url, ohmsg: _body, type: "POST" }, (response) => this.onDataReceivedBalance(response));
    }
  },

  onDataReceivedBalance: function (responseData) {
    if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
      this.setState({
        isLoadMoney: false,
        credit: responseData.one_health_msg[0].balance,
        point: responseData.one_health_msg[0].point
      });
    } else {
      this.setState({
        isLoadMoney: false
      });
    }
  },

  getHealthTrackingBadge: function () {
    let url = OHConfig.ohDomainHealthTracking + "/health_tracking/missed-comment";
    let _body = {};
    const { GlobalAction } = this.props;
    GlobalAction.sendMsgToBackendSaga({ url: url, ohmsg: _body, type: "GET" },
      response => {
        if (response && response.one_health_msg) {
          let temp = response.one_health_msg;
          this.props.HealthTrackingAction.setStateSaga({
            messClient: temp.messFromClient ? temp.messFromClient : [],
            messPT: temp.messFromPT ? temp.messFromPT : []
          });
        }
      }
    );
  },

  updateBadeMessMain: function (result) {
    if (result == "getdata" || !result) {
      this.sendMsgToBackendMessagesBadge();
    } else {
      this.setState({
        badgeMess: result
      });

      // -- LEFT_BADGE ----------------------------------------------------------
      let objCount = {
        count: result
      };
      OHReactToNative.broadcastData("leftBadge", JSON.stringify(objCount));
      AsyncStorage.setItem("LEFT_BADGE", JSON.stringify(objCount));
    }
  },

  async sendMsgToBackendMessagesBadge() {
    let result = await AsyncStorage.getItem('ID');
    if (result) {
      this.creatorId = result;
      var url = OHConfig.ohDomain + "/messenger/count-unread";
      var _body = {
        data: {
          user: {
            id: result
          }
        }
      };
      const { GlobalAction } = this.props;
      GlobalAction.sendMsgToBackendSaga(
        { url: url, ohmsg: _body, type: "POST" },
        (response) => this.onDataReceivedMessagesBadge(response)
      );
    }
  },

  onDataReceivedMessagesBadge: function (responseData) {
    var countBadge = 0;
    if (responseData.result == "true") {
      if (
        responseData &&
        responseData.one_health_msg &&
        responseData.one_health_msg[0] &&
        responseData.one_health_msg[0].count_unread
      ) {
        countBadge = responseData.one_health_msg[0].count_unread;
      }
    }
    this.setState({
      badgeMess: countBadge
    });

    // -- LEFT_BADGE --------------------------------------------------------
    let objCount = {
      count: countBadge
    };
    OHReactToNative.broadcastData("leftBadge", JSON.stringify(objCount));
    AsyncStorage.setItem("LEFT_BADGE", JSON.stringify(objCount));
  },

  closeDrawer: function () {
    console.log("============ closeDrawer ============");
    setTimeout(() => {
      this.setState({
        isOpenMenu: false
      });
    }, 200);
  },

  openDrawer: function () {
    this.setState({
      isOpenMenu: true,
      isLoadMoney: true
    }, () => {
      setTimeout(() => {
        this.sendMsgToBackendBalance();
      }, 1000);
    });
  },

  openDrawerStart: function () {
    Keyboard.dismiss();
  },

  onPressLixi: function () {
    OHContext.startActivity("OHLixiRoot", {});
  },

  onPressItemMenu: function (item) {
    switch (item) {
      case "avatar":
        let profile = {
          creatorId: this.creatorId,
          avatar: this.state.avatarUrl
        };
        OHContext.startActivity("OHSocialNetworkProfileRoot", { profile });
        break;
      case "profile":
        OHContext.startActivity("OHAccountUserInfoRoot", {
          avatarUrl: this.state.avatarUrl
        });
        break;
      case "relative":
        OHContext.startActivity("OHAccountRelativeRoot", {});
        break;
      case "account":
        OHContext.startActivity("OHPaymentRoot", {});
        break;
      case "donations":
        OHContext.startActivity("OHFoundationRoot", {});
        break;
      case "list_doctor":
        OHContext.startActivity("OHHomeListDortorRoot", {});
        break;
      case "reward":
        OHContext.startActivity("OHPromotionRoot", {});
        break;
      case "collect_payment":
        OHContext.startActivity("OHCollectPaymentRoot", {});
        break;
      case "medical_record":
        OHContext.startActivity("OHMedicalRecordRoot", {});
        break;
      case "dice_roller":
        OHContext.startActivity("OHDiceRollerRoot", {});
        break;
      case "numerical_order":
        OHContext.startActivity("OHNumericalOrderRoot", {});
        break;
      case "my_health":
        OHContext.startActivity("OHMyHealthRoot", {});
        break;
      case "payment_history":
        OHContext.startActivity("OHAccountPayHisRoot", {});
        break;
      case "health_tracking":
        if (
          this.state.firstname &&
          this.state.firstname != "" &&
          this.state.lastname &&
          this.state.lastname != ""
        ) {
          let profile1 = {
            first_name: this.state.firstname,
            last_name: this.state.lastname,
            birthday: this.state.birthday,
            avatarUrl: this.state.avatarUrl
          };
          OHContext.startActivity("OHHealthTrackingRoot", profile1);
        } else {
          if (this.ohView) {
            this.ohView.showAlert(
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
        break;
      case "health_users":
        OHContext.startActivity("OHHealthTrackingUsersRoot", {});
        break;
      case "point_history":
        OHContext.startActivity("OHAccountPromotionHisRoot", {});
        break;
      case "invite":
        let shareOptions = {
          title: "Mời bạn tải ứng dụng DR.OH - Bệnh viện đa khoa bỏ túi",
          message:
            "Ứng dụng DR.OH sẽ giúp bạn chăm sóc sức khoẻ mọi lúc mọi nơi",
          url:
            Platform.OS === "android"
              ? "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHApp"
              : "https://itunes.apple.com/vn/app/droh/id1264916712?mt=8",
          //url: "http://q-r.to/droh",
          subject: "Mời bạn tải ứng dụng DR.OH - Bệnh viện đa khoa bỏ túi" //  for email
        };
        Share.open(shareOptions);
        break;
      case "reminder":
        OHContext.startActivity("OHReminderRoot", {});
        break;
      case "lockscreen":
        OHContext.startActivity("OHLockScreenRoot", {});
        break;
      case "notification":
        OHContext.startActivity("OHAccountNotiConfigRoot", {});
        break;
      case "feedback":
        OHContext.startActivity("OHAccountReportRoot", {});
        break;
      case "change_password":
        OHContext.startActivity("OHAccountChangePassRoot", {});
        break;
      case "about":
        OHContext.startActivity("OHAboutRoot", {});
        break;
      case "facebook":
        const FANPAGE_ID = "1973778156238761";
        const FANPAGE_URL_FOR_APP = `fb://page/${FANPAGE_ID}`;
        const FANPAGE_URL_FOR_BROWSER = `https://fb.com/${FANPAGE_ID}`;
        Linking.canOpenURL(FANPAGE_URL_FOR_APP)
          .then(supported => {
            if (!supported) {
              Linking.openURL(FANPAGE_URL_FOR_BROWSER);
            } else {
              Linking.openURL(FANPAGE_URL_FOR_APP);
            }
          })
          .catch(err => console.error("Error fanpage facebook", err));
        break;
      case "terms":
        let dataTerms = {
          url: "/termcondition/terms_and_condition.html"
        };
        OHContext.startActivity("OHSpecialtyIntroductionRoot", dataTerms);
        break;
      case "customer_service":
        const args = {
          number: "19001851", // String value with the number to call
          prompt: false // Optional boolean property. Determines if the user should be prompt prior to the call
        };
        call(args).catch(console.error);
        break;
      case "log_out":
        this.closeDrawer();
        if (this.ohView) {
          this.ohView.showAlert(
            "Đăng xuất",
            "Tài khoản của bạn sẽ được đăng xuất.",
            ["ĐỒNG Ý", "HỦY"],
            async (selectedIndex) => {
              if (selectedIndex == 0) {
                const { HealthTrackingAction, HealthTrackingReducer } = this.props;
                let result = await AsyncStorage.getItem('ID');
                if (result) {
                  var url = OHConfig.ohDomain + "/users/logout";
                  var _body = {
                    user: result
                  };
                  const { GlobalAction } = this.props;
                  if (!HealthTrackingReducer.logoutStatus) {
                    HealthTrackingAction.setStateSaga({ logoutStatus: true });
                  }
                  GlobalAction.sendMsgToBackendSaga(
                    { url: url, ohmsg: _body, type: "PUT" },
                    (response) => this.sideMenuLogout(response)
                  );
                }
              }
            }
          );
        }
        break;

      default:
    }
  },

  renderBadge: function (badge) {
    let badgeShow = 0;
    if (badge > 99) {
      badgeShow = "99+";
    } else {
      badgeShow = badge;
    }
    return badge && badge > 0 ? (
      <View
        style={{
          justifyContent: "center",
          alignItems: "center",
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: "#ff0000",
          marginRight: 5
        }}
      >
        <Text
          style={{
            fontSize: 11,
            color: "white",
            backgroundColor: "transparent"
          }}
        >
          {badgeShow}
        </Text>
      </View>
    ) : null;
  },

  renderMenu: function () {
    let iconNext = (
      <Image
        style={styles.itemMenuArrow}
        source={require("../../image/homepage/ic_next_oh.png")}
      />
    );

    let uriAvatar = OHModel.getSocialAvatar(this.state.avatarUrl);
    let fullname = OHModel.getFullName_2(
      this.state.firstname,
      this.state.lastname
    );
    let phonenumber = this.state.phone;

    return (
      <ScrollView style={styles.containerMenu} showsVerticalScrollIndicator={false}>
        <View style={styles.profile}>
          <TouchableOpacity
            style={styles.avatar}
            onPress={() => {
              this.onPressItemMenu("avatar");
            }}
          >
            <Image style={{ height: 78, width: 78, borderRadius: 39 }} resizeMode={"cover"}
              source={uriAvatar && uriAvatar != "" ? { uri: uriAvatar + "?$" + this.idAvatar } : require("../../image/avatar/ic_avatar2.jpg")} />
          </TouchableOpacity>
          <Text style={{ color: OHConfig.textColor, fontSize: 16, marginTop: 10 }} numberOfLines={1}>{fullname}</Text>
          <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, marginTop: 5 }} > {OHModel.formatPhone(phonenumber)}</Text>
          <View style={{ flexDirection: "row", marginTop: 15 }}>
            <TouchableOpacity
              style={{ flex: 1, flexDirection: "column", justifyContent: "center", alignItems: "center" }}
              onPress={() => { this.onPressItemMenu("payment_history"); }}>
              <View style={{ justifyContent: "center", alignItems: "center", minWidth: 110, backgroundColor: OHConfig.OHColor, borderRadius: 13, height: 26 }}>
                <Text style={{ color: "white", fontSize: 16 }} numberOfLines={1}>  {OHModel.formatNumberToMoney(this.state.credit) + "đ"}</Text>
              </View>
              <Text style={{ color: OHConfig.secondTextColor, marginTop: 5, fontSize: 14 }}>
                {"Số dư"}
              </Text>
            </TouchableOpacity>
            <View style={{ width: 25, height: 20 }}>
              {
                this.state.isLoadMoney ? (
                  <OHLoading width={25} size={'small'} />
                ) : null
              }
            </View>
            <TouchableOpacity style={{ flex: 1, flexDirection: "column", justifyContent: "center", alignItems: "center" }}
              onPress={() => { this.onPressItemMenu("point_history"); }}>
              <View style={{ justifyContent: "center", alignItems: "center", minWidth: 110, backgroundColor: "#F7941D", borderRadius: 13, height: 26 }}>
                <Text style={{ color: "white", fontSize: 16 }} numberOfLines={1}>
                  {OHModel.formatNumberToMoney(this.state.point)}
                </Text>
              </View>
              <Text style={{ color: OHConfig.secondTextColor, marginTop: 5, fontSize: 14 }}>
                {"Điểm tích luỹ"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={[styles.itemMenu, { backgroundColor: OHConfig.backgroundColor, paddingVertical: 10 }]}>
          <Text style={[styles.itemMenuName, { paddingHorizontal: 0 }]}>
            {"TÀI KHOẢN"}
          </Text>
        </View>
        <TouchableOpacity style={styles.itemMenu} onPress={() => { this.onPressItemMenu("profile"); }}>
          <Icon name="md-person" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Cập nhật hồ sơ"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity style={styles.itemMenu} onPress={() => { this.onPressItemMenu("relative"); }}  >
          <Icon name="md-people" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Hồ sơ người thân"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("account");
          }}
        >
          <Icon name="md-card" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Nạp tài khoản"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("collect_payment");
          }}
        >
          <Icon name="md-cash" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Thanh toán viện phí"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("reward");
          }}
        >
          <Icon name="md-cart" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Ưu đãi"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("donations");
          }}
        >
          <Icon name="md-heart" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Quyên góp"}</Text>
          {/* <Image
            style={{ width: 43, height: 34, marginRight: 5 }}
            source={require("../../image/homepage/ic_new3.gif")}
          /> */}
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("medical_record");
          }}
        >
          <Icon name="md-clipboard" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Bệnh án của tôi"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("dice_roller");
          }}
        >
          <Icon name="md-clipboard" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Xúc xắc"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("list_doctor");
          }}
        >
          <Image style={{ width: 18, height: 18, tintColor: OHConfig.OHColor }} source={require('../../image/appthospital/ic_doctor.png')} />
          <Text style={styles.itemMenuName}>{"Danh sách bác sĩ"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("numerical_order");
          }}
        >
          <Image style={{ width: 18, height: 18, tintColor: OHConfig.OHColor }} source={require('../../image/home/ic_queue.png')} />
          <Text style={styles.itemMenuName}>{"Số thứ tự"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("my_health");
          }}
        >
          <Icon name="md-medkit" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Sức khoẻ của tôi"}</Text>
          {this.renderBadge(this.state.badgeMess)}
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("payment_history");
          }}
        >
          <Icon name="md-list" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Lịch sử giao dịch"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("health_tracking");
          }}
        >
          <Icon name="md-stats" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Sinh hiệu"}</Text>
          {this.renderBadge(this.props.HealthTrackingReducer.messPT.length)}
          {iconNext}
        </TouchableOpacity>
        {this.state.socialProfile && this.state.socialProfile.type == 5 ? (
          <TouchableOpacity
            style={styles.itemMenu}
            onPress={() => {
              this.onPressItemMenu("health_users");
            }}
          >
            <Icon name="md-stats" style={styles.itemMenuIcon} />
            <Text style={styles.itemMenuName}>{"Sinh hiệu người dùng"}</Text>
            {this.renderBadge(
              this.props.HealthTrackingReducer.messClient.length
            )}
            {iconNext}
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("invite");
          }}
        >
          <Icon name="md-person-add" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Mời bạn bè"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("reminder");
          }}
        >
          <Icon name="md-alarm" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Nhắc nhở"}</Text>
          {iconNext}
        </TouchableOpacity>
        <View
          style={[
            styles.itemMenu,
            { backgroundColor: OHConfig.backgroundColor, paddingVertical: 10 }
          ]}
        >
          <Text style={[styles.itemMenuName, { paddingHorizontal: 0 }]}>
            {"CÀI ĐẶT"}
          </Text>
        </View>
        {/* <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("lockscreen");
          }}
        >
          <Icon name="md-finger-print" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Khoá màn hình"}</Text>
          {iconNext}
        </TouchableOpacity> */}
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("notification");
          }}
        >
          <Icon name="md-notifications" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Cài đặt thông báo"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("feedback");
          }}
        >
          <Icon name="md-paper-plane" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Góp ý - thắc mắc"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("change_password");
          }}
        >
          <Icon name="md-lock" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Đổi mật khẩu"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("customer_service");
          }}
        >
          <Icon name="md-people" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Gọi CSKH(1900 1851)"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("facebook");
          }}
        >
          <Icon name="logo-facebook" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Facebook DR.OH"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("terms");
          }}
        >
          <Icon name="md-book" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Điều khoản sử dụng"}</Text>
          {iconNext}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("about");
          }}
        >
          <Icon name="md-phone-portrait" style={styles.itemMenuIcon} />
          <Text style={styles.itemMenuName}>{"Giới thiệu"}</Text>
          {iconNext}
        </TouchableOpacity>
        <View
          style={{
            flex: 1,
            height: 50,
            backgroundColor: OHConfig.backgroundColor
          }}
        />
        <TouchableOpacity
          style={styles.itemMenu}
          onPress={() => {
            this.onPressItemMenu("log_out");
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.colorCancel }}>{"ĐĂNG XUẤT"}</Text>
        </TouchableOpacity>
        <View style={[styles.itemMenu, { justifyContent: 'space-between', backgroundColor: OHConfig.backgroundColor, paddingRight: 15, paddingTop: 20, paddingBottom: 10 }]} >
          <Image style={{ width: 80, height: 30 }} resizeMode={"cover"}
            source={require("../../image/system/license.png")} />
          <Text style={{ fontSize: 14, color: OHConfig.textColor }}>
            {"Phiên bản " + (Platform.OS === "android" ? VersionNumber.appVersion : "2.2.20")}
          </Text>
        </View>
      </ScrollView>
    );
  },

  renderLixi: function () {
    return (
      <View style={{ position: "absolute", bottom: 76, right: 20 }}>
        <TouchableOpacity
          onPress={() => {
            this.onPressLixi();
          }}
        >
          <Image
            style={{ height: 60, width: 60 }}
            source={require("../../image/lixi/icon_lixi.png")}
            resizeMode={"stretch"}
          />
        </TouchableOpacity>
      </View>
    );
  },

  renderLixiHeads: function () {
    return <OHLixiHeads navigator={null} />;
  },

  renderModalShipperAccept: function () {
    if (this.state.shipper == null || this.state.shipper.shipper_info == null) {
      return null;
    }
    let shipper = this.state.shipper.shipper_info;

    let avatar = (shipper.avatar && shipper.avatar.url) ? { uri: shipper.avatar.url } : require('../../image/avatar/ic_doctor6.png');
    let fullname = OHModel.getFullName(shipper);
    let phone = (shipper.username) ? shipper.username : '';
    let license = '';
    let bike = '';
    let rate = 4;
    let count = 0;
    if (shipper.shipper_info) {
      let shipInfo = shipper.shipper_info;
      license = (shipInfo.vehicle && shipInfo.vehicle.license_plate) ? shipInfo.vehicle.license_plate : '';
      bike = (shipInfo.vehicle && shipInfo.vehicle.vehicle_name) ? shipInfo.vehicle.vehicle_name : '';
      rate = (shipInfo.rating && shipInfo.rating.rate) ? shipInfo.rating.rate : 4;
      count = (shipInfo.rating && shipInfo.rating.count) ? shipInfo.rating.count : 0;
    }

    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={this.state.isShowShipper}
        onRequestClose={() => { }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
          <View style={{ flexDirection: 'column', width: 280, backgroundColor: 'white', borderRadius: 10 }}>
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: OHConfig.OHColor, padding: 20, borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
              <Text style={{ marginTop: 5, fontSize: 16, fontWeight: 'bold', color: 'white' }}>{'Tìm thấy nhân viên lấy máu'}</Text>
              <View style={{ height: 65 }}></View>
            </View>
            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 75, paddingHorizontal: 20 }}>
              <Text style={{ marginTop: 5, fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{fullname}</Text>
              <Text style={{ marginTop: 5, fontSize: 14, fontWeight: 'bold', color: OHConfig.textColor }}>{phone}</Text>
              <Text style={{ marginTop: 5, fontSize: 14, color: OHConfig.textColor }}>{bike + ' (' + license + ')'}</Text>
            </View>
            <View style={{ position: 'absolute', left: 0, right: 0, top: 75 }}>
              <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', width: 100, height: 100, borderRadius: 50 }}>
                  <Image style={{ width: 92, height: 92, borderRadius: 46 }} source={avatar} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 5 }}>
                  <StarRating
                    disabled={true}
                    maxStars={5}
                    rating={rate}
                    starColor={'gold'}
                    emptyStarColor={'gold'}
                    starSize={14}
                    starStyle={{ marginRight: 5 }}
                  />
                  <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'('}</Text>
                  <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{count}</Text>
                  <Image style={{ width: 12, height: 12, tintColor: OHConfig.secondTextColor }} source={require('../../image/avatar/ic_avatar1.png')} />
                  <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{')'}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', marginHorizontal: 20, marginTop: 20, backgroundColor: OHConfig.OHColor, borderRadius: 5, paddingHorizontal: 20, paddingVertical: 10 }}
              onPress={() => this.onPressTakeBloodDetail()}>
              <Text style={{ fontSize: 16, color: 'white' }}>{'CHI TIẾT DỊCH VỤ'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center', marginHorizontal: 20, marginTop: 5, marginBottom: 20, backgroundColor: OHConfig.colorCancel, borderRadius: 5, paddingHorizontal: 20, paddingVertical: 10 }}
              onPress={() => this.setState({ isShowShipper: false })}>
              <Text style={{ fontSize: 16, color: 'white' }}>{'ĐÓNG'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  },

  render() {
    return (
      <View style={{ flex: 1 }}>
        <Drawer
          open={this.state.isOpenMenu}
          panOpenMask={0.05} // swipe to open side menu
          onOpenStart={() => {
            this.openDrawerStart();
          }}
          onClose={() => {
            this.closeDrawer();
          }}
          content={this.renderMenu()}
        >
          <OHView
            ref={ref => {
              this.ohView = ref;
            }}
            style={styles.container}
          >
            <TabBar
              key={this.state.keyTabBar}
              ref="tabView"
              style={styles.content}
              navTextColorSelected={"white"}
              navTextColor={"#8fe4d4"}
              navFontSize={11}
              defaultPage={2}
            >
              <TabBar.Item
                icon={require("../../image/home/tabbar/tab1.png")}
                onPress={() => {
                  this.onBackClickTabBar("OHNewFeedRoot", 0);
                }}
                title="HỎI ĐÁP"
              >
                <OHNewFeedRoot />
              </TabBar.Item>

              <TabBar.Item
                icon={require("../../image/home/tabbar/tab2.png")}
                onPress={() => {
                  this.onBackClickTabBar("OHSocialNetworkMain", 1);
                }}
                title="KẾT NỐI"
              >
                <OHSocialNetworkRoot />
              </TabBar.Item>

              <TabBar.Item
                icon={require("../../image/home/tabbar/tab3.png")}
                onPress={() => {
                  this.onBackClickTabBar("OHHomeMain", 2);
                }}
                point={true}
                title="DR.OH"
              >
                <OHHome />
              </TabBar.Item>

              <TabBar.Item
                icon={require("../../image/home/tabbar/tab4.png")}
                onPress={() => {
                  this.onBackClickTabBar("OHApptHome", 3);
                }}
                title="XÉT NGHIỆM"
              >
                <OHApptHome />
              </TabBar.Item>
              <TabBar.Item
                icon={require("../../image/home/tabbar/tab5_z.png")}
                onPress={() => {
                  this.onBackClickTabBar("OHAccountMain", 4);
                }}
                title="TÀI KHOẢN"
              >
                <OHAccount />
              </TabBar.Item>
              {/* <TabBar.Item
                                icon={require('../../image/home/tabbar/tab5.png')}
                                onPress={() => {
                                    this.onBackClickTabBar("OHFitnessMain", 4);
                                }}
                                title='Dr.FIT'>
                                <OHFitness />
                            </TabBar.Item>  */}
            </TabBar>
          </OHView>
        </Drawer>
        {/* {this.renderLixi()} */}
        <OHPopupAds />
        {this.renderModalShipperAccept()}
        {/* <OHLockScreenModal
          lockScreen={this.state.lockScreen}
          typeLock={this.state.typeLock}
          password={this.state.password}
          finger={this.state.finger}
        /> */}
      </View>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white"
  },
  content: {
    flex: 1
  },
  containerMenu: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 1)"
  },
  profile: {
    flex: 1,
    height: 250,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") ? 20 : 0
  },
  avatar: {
    height: 82,
    width: 82,
    borderWidth: 1,
    borderColor: OHConfig.OHColor,
    borderRadius: 41,
    alignItems: "center",
    justifyContent: "center"
  },
  itemMenu: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderColor: OHConfig.backgroundColor,
    borderBottomWidth: 1,
    minHeight: 52,
    paddingLeft: 15,
    paddingRight: 5
  },
  itemMenuIcon: {
    fontSize: 20,
    width: 20,
    color: OHConfig.OHColor
  },
  itemMenuName: {
    flex: 1,
    fontSize: 14,
    color: OHConfig.textColor,
    paddingHorizontal: 15
  },
  itemMenuArrow: {
    width: 20,
    height: 20,
    tintColor: OHConfig.secondTextColor
  }
});

// reducer
const mapStateToProps = state => ({
  HealthTrackingReducer: state.HealthTrackingReducer,
  GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
  HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch),
  GlobalAction: bindActionCreators(GlobalAction, dispatch)
});

const OHMainRootSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHMainRoot);

module.exports = OHMainRootSaga;
AppRegistry.registerComponent("OHMainRoot", () => OHMainRootSaga);
