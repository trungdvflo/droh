/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from "react";
import {
  AppRegistry,
  StyleSheet,
  Text,
  View,
  Platform,
  DeviceEventEmitter,
  Alert,
  Image,
  Linking,
  NativeModules,
  AppState
} from "react-native";


import AsyncStorage from '@react-native-community/async-storage';
import { Navigator } from "react-native-deprecated-custom-components";
//var OHPopupAds = require("../screens/PopupAds/OHPopupAds");

var MainIndex = require("./index");

var OHModel = require("../controls/OHModel");
var OHConfig = require("../controls/OHConfig");
var OHContext = require("../controls/OHContext");
var OHReactToNative = require("../native/OHReactToNative");
var OHView = require("../component/OHView");
var OHChatHeads = require("./Chat/OHChatHeads");

var TimerMixin = require("react-timer-mixin");

var reactComponent = "";

var createReactClass = require("create-react-class");
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../redux/action/index";

const { OHEventEmitter } = NativeModules;

var OHRootView = createReactClass({
  mixins: [TimerMixin],

  indexActivityChat: 0,

  getInitialState: function () {
    return {
      auth: ""
    };
  },

  async componentWillMount() {
    Text.allowFontScaling = false;

    let result1 = await AsyncStorage.getItem('AUTH');
    if (result1 == "LOGGED") {
      this.setState({
        auth: "OHMainRoot"
      });
    } else {
      let result2 = await AsyncStorage.getItem('APPINTRO');
      if (!result2 && result2 != "TRUE") {
        this.setState({
          auth: "OHAppIntro"
        });
      } else {
        this.setState({
          auth: "OHAuthRoot"
        });
      }
    }
  },

  componentDidMount() {
    setTimeout(() => {
      this.sendMsgToBackendVersion();
    }, 500);

    OHModel.removeListenerBroadCast([
      {
        broadCastName: "startActivity",
        broadCastFunc: this.startActivityBroad
      },
      {
        broadCastName: "finishActivity",
        broadCastFunc: this.finishActivityBroad
      },
      {
        broadCastName: "goHome",
        broadCastFunc: this.goHomeBroad
      },
      {
        broadCastName: "replaceActivity",
        broadCastFunc: this.replaceActivityBroad
      },
      {
        broadCastName: "replacePrevious",
        broadCastFunc: this.replacePreviousBroad
      }
    ]);

    OHModel.registerListenerBroadCast([
      {
        broadCastName: "startActivity",
        onReceivedBroadCast: this.startActivityBroad
      },
      {
        broadCastName: "finishActivity",
        onReceivedBroadCast: this.finishActivityBroad
      },
      {
        broadCastName: "goHome",
        onReceivedBroadCast: this.goHomeBroad
      },
      {
        broadCastName: "replaceActivity",
        onReceivedBroadCast: this.replaceActivityBroad
      },
      {
        broadCastName: "replacePrevious",
        onReceivedBroadCast: this.replacePreviousBroad
      }
    ]);
  },

  startActivityBroad: function (result) {
    try {
      console.log("result:" + result);
      let ob = JSON.parse(result);
      console.log("ob:" + JSON.stringify(ob));
      if (ob && ob.REACT_COMPONENT) {
        let { REACT_COMPONENT, REACT_DEFAULT, REACT_LEVEL } = ob;
        this.startActivity(REACT_COMPONENT, REACT_DEFAULT);
      }
    } catch (e) { }
  },

  finishActivityBroad: function (result) {
    //TODO
    if (result && result.length > 0) {
      try {
        let ob = JSON.parse(result);
        if (ob && ob.REACT_COMPONENT) {
          let { REACT_COMPONENT, REACT_DEFAULT } = ob;
          this.finish(REACT_COMPONENT, REACT_DEFAULT);
        } else {
          this.finish("", "");
        }
      } catch (ex) {
        this.finish("", "");
      }
    } else {
      this.finish("", "");
    }
  },

  goHomeBroad: function (result) {
    //TODO
    if (result && result.length > 0) {
      let ob = JSON.parse(result);
      if (ob) {
        let { REACT_COMPONENT, REACT_DEFAULT } = ob;
        this.goHome(REACT_COMPONENT, REACT_DEFAULT);
      } else {
        this.goHome("", "");
      }
    } else {
      this.goHome("", "");
    }
  },

  replaceActivityBroad: function (result) {
    //TODO
    if (result && result.length > 0) {
      let ob = JSON.parse(result);
      if (ob) {
        let { REACT_COMPONENT, REACT_DEFAULT } = ob;
        this.replaceActivity(REACT_COMPONENT, REACT_DEFAULT);
      } else {
        this.replaceActivity("", "");
      }
    } else {
      this.replaceActivity("", "");
    }
  },

  replacePreviousBroad: function (result) {
    //TODO
    if (result && result.length > 0) {
      let ob = JSON.parse(result);
      if (ob) {
        let { REACT_COMPONENT, REACT_DEFAULT } = ob;
        this.replacePreviousActivity(REACT_COMPONENT, REACT_DEFAULT);
      } else {
        this.replacePreviousActivity("", "");
      }
    } else {
      this.replacePreviousActivity("", "");
    }
  },

  // ------------ get configs --------------------------------
  sendMsgToBackendVersion: function () {
    var url = OHConfig.ohDomain + "/config/version";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedVersion);
  },

  onDataReceivedVersion: function (responseData) {
    console.log("OHMainRoot - onDataReceivedConfigs");
    if (responseData.result == "true") {
      try {
        if (
          responseData &&
          responseData.version &&
          responseData.version.lastest != null &&
          responseData.version.lastest == 0
        ) {
          this.showPopupUpdateApp(responseData.version);
        }
      } catch (ex) { }
    } else {
      if (responseData.error.code === "E004") {
        this.showPopupUpdateAppForce(responseData.version);
      } else {
      }
    }
  },
  // ---------------------------------------------------------

  showPopupUpdateAppForce: function (version) {
    if (version.force != null && version.force == 1) {
      if (this.ohView) {
        this.ohView.showAlertViewHeadstrong(
          "Thông báo",
          "Phiên bản ứng dụng của bạn đã cũ. Hãy cập nhập để có thể trải nghiệm những tính năng mới.",
          ["ĐỒNG Ý"],
          selectedIndex => {
            if (selectedIndex == 0) {
              var url = version && version.url ? version.url : "";
              Linking.openURL(url).catch(err =>
                console.error("An error occurred", err)
              );
            }
          },
          false,
          null,
          true
        );
      }
    }
  },

  showPopupUpdateApp: function (version) {
    if (this.ohView) {
      if (this.ohView !== null) {
        this.ohView.showAlertView(
          "Thông báo",
          "Phiên bản ứng dụng của bạn đã cũ. Hãy cập nhập để có thể trải nghiệm những tính năng mới.",
          ["ĐỒNG Ý", "HỦY"],
          selectedIndex => {
            if (selectedIndex == 0) {
              var url = version && version.url ? version.url : "";
              Linking.openURL(url).catch(err =>
                console.error("An error occurred", err)
              );
            } else if (selectedIndex == 1) {
            }
          },
          false,
          null,
          true
        );
      }
    }
  },

  startActivity: function (reactComponent, reactDefault) {
    if (!OHContext.isShowingActivity(reactComponent)) {
      if (reactComponent == "OHChatRoot") {
        console.log("startActivity:" + reactDefault);
        console.log("Platform.OS:" + Platform.OS);
        let route = {
          reactComponent: reactComponent,
          reactDefault:
            Platform.OS === "android"
              ? reactDefault
              : JSON.stringify(reactDefault)
          //reactDefault: reactDefault
        };
        console.log("route:" + JSON.stringify(route));
        if (this.refs.navigator) {
          if (
            this.indexActivityChat > 0 &&
            this.refs.navigator.getCurrentRoutes().length > 1
          ) {
            this.refs.navigator.replace(route);
          } else {
            this.refs.navigator.push(route);
          }
        }
        this.indexActivityChat++;
      } else {
        console.log("startActivity:" + reactDefault);
        console.log("Platform.OS:" + Platform.OS);
        let route = {
          reactComponent: reactComponent,
          reactDefault:
            Platform.OS === "android"
              ? reactDefault
              : JSON.stringify(reactDefault)
          //reactDefault: reactDefault
        };
        console.log("route:" + JSON.stringify(route));
        if (this.refs.navigator) {
          this.refs.navigator.push(route);
        }
      }
      if (
        this.refs.navigator &&
        this.refs.navigator.getCurrentRoutes() &&
        this.refs.navigator.getCurrentRoutes().length
      ) {
        OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
        OHContext.addShowingActivity(reactComponent);
      }
    }
  },

  finish: function (newComponent, param) {
    OHContext.removeShowingActivity(newComponent);
    if (newComponent == "OHChatRoot") {
      if (this.refs.navigator) {
        this.refs.navigator.pop();
      }
      this.indexActivityChat = 0;
    } else {
      if (this.refs.navigator) {
        this.refs.navigator.pop();
      }
    }
    if (
      this.refs.navigator &&
      this.refs.navigator.getCurrentRoutes() &&
      this.refs.navigator.getCurrentRoutes().length
    ) {
      OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
    }
  },

  goHome(newComponent, param) {
    if (this.refs.navigator) {
      this.refs.navigator.popToTop();
    }
    if (
      this.refs.navigator &&
      this.refs.navigator.getCurrentRoutes() &&
      this.refs.navigator.getCurrentRoutes().length
    ) {
      OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
    }
  },

  replaceActivity(newComponent, param) {
    let route = {
      reactComponent: newComponent,
      reactDefault: Platform.OS === "android" ? param : JSON.stringify(param)
    };
    if (this.refs.navigator) {
      this.refs.navigator.replace(route);
    }
  },

  replacePreviousActivity(newComponent, param) {
    console.log("newComponent:" + newComponent);
    console.log("replacePreviousActivity:" + param);

    let route = {
      reactComponent: newComponent,
      reactDefault: Platform.OS === "android" ? param : JSON.stringify(param)
    };
    if (this.refs.navigator) {
      this.refs.navigator.replace(route);
    }
    if (
      this.refs.navigator &&
      this.refs.navigator.getCurrentRoutes() &&
      this.refs.navigator.getCurrentRoutes().length
    ) {
      OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
    }
  },

  renderComponent: function (reactComponent, reactDefault) {
    const { GlobalReducer } = this.props;
    let reactComponentName = reactComponent;
    if (GlobalReducer.tokenNotFound) {
      reactComponentName = "OHAuthRoot";
      if (this.ohView) {
        if (this.ohView) {
          this.ohView.showAlert(
            "Đăng xuất",
            "Phiên làm việc của bạn đã hết hạn vui lòng đăng nhập lại",
            ["ĐỒNG Ý"],
            selectedIndex => {
              if (selectedIndex == 0) {
              }
            }
          );
        }
      }
    }

    return (
      <MainIndex
        REACT_COMPONENT={reactComponentName}
        REACT_DEFAULT={reactDefault}
      />
    );
  },

  renderRoute: function (route, navigator) {
    console.log("route___", route);
    var reactComponent = "";
    if (route.reactComponent == "") {
      reactComponent = this.state.auth;
    } else {
      reactComponent = route.reactComponent;
    }
    return this.renderComponent(reactComponent, route.reactDefault);
  },

  render: function () {
    let initRoute = {
      reactComponent: this.props.REACT_COMPONENT,
      reactDefault: this.props.REACT_DEFAULT
    };

    return (
      <OHView ref={ref => { this.ohView = ref; }}  >
        <Navigator
          ref="navigator"
          style={{ flex: 1, flexDirection: "row" }}
          initialRoute={initRoute}
          renderScene={this.renderRoute}
          configureScene={(route, routeStack) =>
            Navigator.SceneConfigs.PushFromRight
          }
        />
        <OHChatHeads navigator={this.refs.navigator} />
      </OHView>
    );
  }
});

const styles = StyleSheet.create({});

// reducer
const mapStateToProps = state => ({
  GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
  GlobalAction: bindActionCreators(GlobalAction, dispatch)
});

const OHRootViewSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHRootView);

module.exports = OHRootViewSaga;
AppRegistry.registerComponent("OHRootView", () => OHRootViewSaga);
