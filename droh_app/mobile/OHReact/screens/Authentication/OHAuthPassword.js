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
  TextInput,
  Image,
  Dimensions,
  ScrollView,
  Platform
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
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";
import AsyncStorage from '@react-native-community/async-storage';
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { HealthTrackingAction, GlobalAction } from "../../redux/action/index";

var createReactClass = require("create-react-class");

var OHReactToNative = require("../../native/OHReactToNative");
var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var OHView = require("../../component/OHView");

var cryptojsmd5 = require("crypto-js/md5");

import call from "react-native-phone-call";

import { encrypt, decrypt } from "react-native-simple-encryption";

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHAuthPassword = createReactClass({

  token: "",
  pass: "",
  isNextFirst: true,
  dateNext: new Date(),

  getInitialState: function () {
    return {
      pass: "",
      showError: false,
      descError: ""
    };
  },

  componentWillMount: function () {
    AppEventsLogger.logEvent(FacebookAppEventKeys.AUTH_NHAP_MAT_KHAU, { note: FacebookAppEventKeys.AUTH })
    tracker.trackScreenView("Authentication - Nhập mật khẩu");
    //--------------------------------------------------------------------------

  },

  componentDidMount: function () {
    AsyncStorage.setItem("OH_TOKEN", '');
  },

  setTokenDeviceId: function (userID) {
    OHReactToNative.getTokenNotification(token => {
      OHReactToNative.getDeivceId(deviceId => {
        var _token = (Platform.OS === "android" ? token : (token ? token[0] : 0));
        var url = OHConfig.ohDomain + "/firebase-token/create-device-id";
        var _body = {
          firebase_token: {
            user: {
              id: userID
            },
            os: Platform.OS,
            token: _token,
            device_id: deviceId
          }
        };
        AsyncStorage.setItem("FIREBASE_TOKEN", _token);
        OHModel.sendMsgToBackend(url, _body, "POST", this.onDataReceivedTokenDeviceId);
      });
    });
  },

  onDataReceivedTokenDeviceId: function (responseData) {
    
    const { HealthTrackingAction, HealthTrackingReducer, GlobalAction, GlobalReducer } = this.props;
    if (GlobalReducer.tokenNotFound) {
      GlobalAction.setStateSaga({ tokenNotFound: false });
    }
    if (HealthTrackingReducer.logoutStatus) {
      HealthTrackingAction.setStateSaga({ logoutStatus: false });
    }

    setTimeout(() => {
      if (this.ohView) {
        this.ohView.hideProgressBar();
      }
      this.onReplaceActivity();
    }, 200);
  },

  onChangeTextPass: function (text) {
    this.setState({
      pass: text,
      showError: false
    });
  },

  validatePass: function () {
    if (this.state.pass.length == 0) {
      this.setState({
        showError: true,
        descError: "Vui lòng nhập mật khẩu"
      });
    } else if (this.state.pass.length < 6) {
      this.setState({
        showError: true,
        descError: "Mật khẩu phải ít nhất 6 kí tự"
      });
      return false;
    } else {
      return true;
    }
  },

  onPressPass: function () {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        if (this.validatePass()) {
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
    this.pass = this.state.pass;
    var passMD5 = cryptojsmd5(this.state.pass).toString();
    var url = OHConfig.ohDomain + "/users/login/patient";
    var _body = {
      username: this.props.parameters.phone,
      password: passMD5
    };
    OHModel.sendMsgToBackend(url, _body, "POST", this.onDataReceived);
  },

  onDataReceived: function (responseData) {
    if (responseData.result == "true" && responseData.one_health_msg) {
      let resData = responseData.one_health_msg;

      AsyncStorage.setItem("ID", resData._id);
      AsyncStorage.setItem("AUTH", "LOGGED");
      AsyncStorage.setItem("USERNAME", this.props.parameters.phone);
      AsyncStorage.setItem("OH_TOKEN", resData.token);
      var mkencrypt = encrypt("MK", this.pass);
      AsyncStorage.setItem("MK", mkencrypt);

      OHModel.setDatabaseUserInfo(
        this.props.parameters.phone,
        resData.first_name ? resData.first_name : "",
        resData.last_name ? resData.last_name : "",
        resData.sex ? resData.sex : "",
        resData.email ? resData.email : "",
        resData.birthday ? resData.birthday : "",
        resData.type ? resData.type : "",
        resData.address ? resData.address : "",
        resData.ward && resData.ward.ward_id ? resData.ward.ward_id : "",
        resData.district && resData.district.district_id ? resData.district.district_id : "",
        resData.province && resData.province.province_id ? resData.province.province_id : "",
        resData.avatar ? resData.avatar.url : null
      );

      setTimeout(() => {
        this.setTokenDeviceId(resData._id);
      }, 200);
    } else {
      if (this.ohView) {
        this.ohView.hideProgressBar();
      }
      this.setState({
        showError: true,
        descError: responseData.error.description
      });
    }
  },

  onReplaceActivity: function () {
    var phoneNumber = {
      phone: this.props.parameters.phone
    };
    OHReactToNative.replaceActivity("OHMainRoot", JSON.stringify(phoneNumber));
  },

  onPressForgetPass: function () {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        if (this.ohView) {
                    this.ohView.showAlert(
          "Lấy lại mật khẩu",
          "Một mã OTP sẽ được gửi về số điện thoại mà bạn đã đăng ký.",
          ["ĐỒNG Ý", "HỦY"],
          selectedIndex => {
            if (selectedIndex == 0) {
              if (this.isNextFirst) {
                this.isNextFirst = false;
                this.sendMsgToBackendResetPass();
              } else {
                let now = new Date();
                let compare =
                  now.getTime() - (this.dateNext.getTime() + 1 * 60 * 1000);
                if (compare > 0) {
                  this.dateNext = now;
                  this.sendMsgToBackendResetPass();
                } else {
                  this.onPushNavOTP();
                }
              }
            } else if (selectedIndex == 1) {

            }
          }
        );}
      } else {
        this.ohView.showAlertBarMessage("Vui lòng kiểm tra lại kết nối mạng!");
      }
    });
  },

  onPressCustomerService: function () {
    const args = {
      number: "19001851", // String value with the number to call
      prompt: false // Optional boolean property. Determines if the user should be prompt prior to the call
    };
    call(args).catch(console.error);
  },

  sendMsgToBackendResetPass: function () {
    var url = OHConfig.ohDomain + "/verify/reset-password";
    var _body = {
      data: {
        user: {
          phone: this.props.parameters.phone
        }
      }
    };
    OHModel.sendMsgToBackend(url, _body, "POST", this.onDataReceivedResetPass);
  },

  onDataReceivedResetPass: function (responseData) {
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
          phone: this.props.parameters.phone,
          type: "reset_pass"
        }
      }
    });
  },

  render() {
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
      >
        <ScrollView keyboardShouldPersistTaps="always" style={styles.container}>
          <KeyboardAwareScrollView keyboardShouldPersistTaps="always">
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
                <Label
                  style={{
                    marginTop: 20,
                    marginHorizontal: 20,
                    color: "white"
                  }}
                >
                  {"Tài khoản " +
                    this.props.parameters.phone +
                    " đã được khởi tạo. Vui lòng nhập mật khẩu để đăng nhập"}
                </Label>
                <Item
                  style={{
                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                    marginTop: 20,
                    marginLeft: OHConfig.marginHorizontalApp,
                    marginRight: OHConfig.marginHorizontalApp
                  }}
                  floatingLabel
                >
                  <Label style={{ color: "white" }}>{"Mật khẩu"}</Label>
                  <Input
                    style={{ color: "white" }}
                    maxLength={50}
                    secureTextEntry={true}
                    onChangeText={t => this.onChangeTextPass(t)}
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
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <TouchableOpacity
                    style={{
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: 20,
                      minWidth: 100,
                      paddingVertical: 5,
                      paddingHorizontal: 10,
                      backgroundColor: "white",
                      borderRadius: 5
                    }}
                    onPress={() => this.onPressForgetPass()}
                  >
                    <Text style={{ color: OHConfig.OHColor }}>
                      {"Quên mật khẩu"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: 20,
                      minWidth: 100,
                      paddingVertical: 5,
                      paddingHorizontal: 10,
                      backgroundColor: "white",
                      borderRadius: 5
                    }}
                    onPress={() => this.onPressCustomerService()}
                  >
                    <Text style={{ color: OHConfig.OHColor }}>
                      {"Gọi CSKH"}
                    </Text>
                  </TouchableOpacity>
                </View>
                <Button
                  block
                  style={{
                    marginHorizontal: 20,
                    marginTop: 20,
                    backgroundColor: "white"
                  }}
                  onPress={() => this.onPressPass()}
                >
                  <Text style={{ color: OHConfig.OHColor }}>{"TIẾP TỤC"}</Text>
                </Button>
              </View>
            </View>
          </KeyboardAwareScrollView>
        </ScrollView>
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
  HealthTrackingReducer: state.HealthTrackingReducer,
  GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
  HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch),
  GlobalAction: bindActionCreators(GlobalAction, dispatch)
});

const OHAuthPasswordSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHAuthPassword);

module.exports = OHAuthPasswordSaga;
AppRegistry.registerComponent("OHAuthPassword", () => OHAuthPasswordSaga);
