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
  TextInput,
  Image,
  Dimensions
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

import NetInfo from "@react-native-community/netinfo";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import {
  GoogleAnalyticsTracker
} from "react-native-google-analytics-bridge";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { HealthTrackingAction } from "../../redux/action/index";

var TimerMixin = require("react-timer-mixin");

var SQLite = require("react-native-sqlite-storage");

var createReactClass = require("create-react-class");

var OHReactToNative = require("../../native/OHReactToNative");
var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var OHView = require("../../component/OHView");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHAuthSignPhone = createReactClass({
  mixins: [TimerMixin],
  isNextFirst: true,
  dateNext: new Date(),

  getInitialState: function () {
    return {
      phone: "",
      showError: false,
      descError: ""
    };
  },

  componentWillMount: function () {
    AppEventsLogger.logEvent(FacebookAppEventKeys.AUTH_NHAP_SO_DIEN_THOAI, { note: FacebookAppEventKeys.AUTH })
    tracker.trackScreenView("Authentication - Nhập số điện thoại");
    //--------------------------------------------------------------------------
    this.overwriteNavBar();
  },

  componentDidMount: function () {
    const { HealthTrackingAction, HealthTrackingReducer } = this.props;
    // this.setTimeout(() => {
    //     try {
    //         var dataReact = JSON.parse(this.props.parameters);
    //         if (dataReact && dataReact.code) {
    //             let message = "Vì lí do bảo mật, bạn vui lòng đăng nhập lại!";
    //             if (dataReact.code === "007") {           // Token invalid or expire
    //                 message = "Vì lí do bảo mật, bạn vui lòng đăng nhập lại!";
    //             } else if (dataReact.code === "039") {    // Account is locked
    //                 message = "Tài khoản của bạn đã bị khoá!";
    //             } else if (dataReact.code === "DV002") {  // Device ID invalid
    //                 message = "Tài khoản của bạn đã được đăng nhập trên thiết bị khác. Nếu không phải là bạn thì hãy đổi mật khẩu hoặc liên hệ với chúng tôi để được trợ giúp.";
    //             }
    //             if (this.ohView) {
     //               this.ohView.showAlert(
    //                 "Đăng xuất",
    //                 message,
    //                 ["ĐỒNG Ý"],
    //                 (selectedIndex) => {
    //                     if (selectedIndex == 0) {
    //                     }
    //                 }
    //             );}
    //         }
    //     } catch (ex) {

    //     }
    // }, 500);
    if (!HealthTrackingReducer.logoutStatus) {
      HealthTrackingAction.setStateSaga({ logoutStatus: true });
    }
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    if (
      navigator &&
      navigator.navigationContext &&
      navigator.navigationContext.currentRoute
    ) {
      var route = navigator.navigationContext.currentRoute;
      // route.overrideRightElement = this.renderRightElement();
      // iOS need replace current route
      route.leftButtonTitle = Platform.OS == "ios" ? "empty" : "empty";
      route.leftButtonIcon = null;
      if (Platform.OS == "ios") navigator.replace(route);
    }
  },

  validatePhone: function () {
    var result = OHModel.dectectPhoneNumber(this.state.phone);
    if (!result) {
      this.setState({
        showError: true,
        descError: "Số điện thoại không đúng"
      });
    }
    return result;
  },

  onPressPhone: function () {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        if (this.validatePhone()) {
          if (this.ohView) {
            this.ohView.showProgressBar();
          }
          this.sendMsgToBackend();
        }
      } else {
        this.ohView.showAlertBarMessage("Vui lòng kiểm tra lại kết nối mạng!");
      }
    });
  },

  sendMsgToBackend: function () {
    var url =
      OHConfig.ohDomain + "/users/check-exist?username=" + this.state.phone;
    OHModel.sendMsgToBackend(url, {}, "GET", this.onDataReceived);
  },

  onDataReceived: function (responseData) {
    console.log("[React] Received result: " + JSON.stringify(responseData));
    if (this.ohView) {
      this.ohView.hideProgressBar();
    }
    if (responseData.result == "true") {
      switch (responseData.one_health_msg.status) {
        case "notExist":
          this.setTimeout(() => {
            this.onPushShowTermCondition();
          }, 500);
          break;
        case "deactive":
          this.setTimeout(() => {
            this.onShowErrorApp();
          }, 500);
          break;
        case "active":
          this.onPushNavPassword();
          break;
        default:
          this.setState({
            showError: true,
            descError: ""
          });
          break;
      }
    } else {
      this.setState({
        showError: true,
        descError: responseData.error.description
      });
    }
  },

  onShowErrorApp: function () {
    if (this.ohView) {
      this.ohView.showAlert(
        "Thông báo",
        "Tài khoản của bạn không thể đăng nhập trên ứng dụng của người dùng.",
        ["ĐỒNG Ý"],
        selectedIndex => {
          if (selectedIndex == 0) {
          }
        }
      );
    }
  },

  onPushNavPassword: function () {
    this.props.navigator.push({
      title: "",
      name: "OHAuthPassword",
      component: require("./OHAuthPassword"),
      passProps: {
        parameters: {
          phone: this.state.phone
        }
      }
    });
  },

  onPushTermCondition: function () {
    this.props.navigator.push({
      title: "Điều khoản sử dụng",
      name: "OHSpecialtyIntroduction",
      component: require("../Main/Home/OHSpecialtyIntroduction"),
      passProps: {
        parameters: {
          data: {
            url: "/termcondition/terms_and_condition.html"
          }
        }
      }
    });
  },

  onPushShowTermCondition: function () {
    if (this.ohView) {
      this.ohView.showAlertTermCondition(
        "Đăng ký DR.OH với số điện thoại",
        this.state.phone,
        ["ĐỒNG Ý", "QUAY LẠI"],
        true,
        () => {
          this.onPushTermCondition();
        },
        selectedIndex => {
          if (selectedIndex == 0) {
            if (this.isNextFirst) {
              this.isNextFirst = false;
              this.sendMsgToBackendConfirm();
            } else {
              let now = new Date();
              let compare =
                now.getTime() - (this.dateNext.getTime() + 1 * 60 * 1000);
              if (compare > 0) {
                this.dateNext = now;
                this.sendMsgToBackendConfirm();
              } else {
                this.onPushNavOTP();
              }
            }
          } else if (selectedIndex == 1) {
          }
        }
      );
    }
  },

  sendMsgToBackendConfirm: function () {
    var url = OHConfig.ohDomain + "/terms/submit";
    var _body = {
      username: this.state.phone
    };
    OHModel.sendMsgToBackend(url, _body, "POST", this.onDataReceivedConfirm);
  },

  onDataReceivedConfirm: function (responseData) {
    if (responseData.result == "true") {
      this.onPushNavOTP();
    } else {
      this.setState({
        showError: true,
        descError: responseData.error.description
      });
    }
  },

  onPushNavOTP: function () {
    this.props.navigator.push({
      title: "",
      name: "OHAuthSignOtp",
      component: require("./OHAuthSignOtp"),
      passProps: {
        parameters: {
          phone: this.state.phone,
          type: "sign_phone"
        }
      }
    });
  },

  onChangeTextPhone: function (text) {
    this.setState({
      phone: text,
      showError: false
    });
  },

  render() {
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
      >
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="always"
          style={styles.container}
        >
          <View style={styles.containerSub}>
            <Image
              style={{
                height: 150,
                width: 150,
                marginTop: 10,
                marginBottom: 10,
                resizeMode: "stretch"
              }}
              source={require("../../image/logo/logo-full.png")}
            />
            <View>
              <Item
                style={{
                  width: widthScreen - OHConfig.marginHorizontalApp * 2,
                  marginTop: 20,
                  marginLeft: OHConfig.marginHorizontalApp,
                  marginRight: OHConfig.marginHorizontalApp
                }}
                floatingLabel
              >
                <Label style={{ color: "white" }}>{"Số điện thoại"}</Label>
                <Input
                  style={{ color: "white" }}
                  keyboardType={"phone-pad"}
                  maxLength={13}
                  onChangeText={t => this.onChangeTextPhone(t)}
                />
              </Item>
              {this.state.showError ? (
                <Text
                  style={{
                    color: OHConfig.errorColor,
                    marginHorizontal: 20,
                    marginTop: 5,
                    fontSize: 11
                  }}
                >
                  {this.state.descError}
                </Text>
              ) : null}
              <Button
                block
                style={{
                  marginHorizontal: 20,
                  marginTop: 20,
                  backgroundColor: "white"
                }}
                onPress={() => this.onPressPhone()}
              >
                <Text style={{ color: OHConfig.OHColor }}>{"TIẾP TỤC"}</Text>
              </Button>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.OHColor
  },
  containerSub: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: OHConfig.OHColor
  }
});

// reducer
const mapStateToProps = state => ({
  HealthTrackingReducer: state.HealthTrackingReducer
});
// action
const mapDispatchToProps = dispatch => ({
  HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch)
});

const OHAuthSignPhoneSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHAuthSignPhone);

module.exports = OHAuthSignPhoneSaga;
AppRegistry.registerComponent("OHAuthSignPhone", () => OHAuthSignPhoneSaga);
