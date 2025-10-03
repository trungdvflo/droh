"use strict";

var React = require("react");
var StyleSheet = require("StyleSheet");
import PropTypes from "prop-types";
var Dimensions = require("Dimensions");
var View = require("View");
var ReactNative = require("react-native");
var {
  BackHandler,
  Text,
  Image,
  TouchableOpacity,
  Platform,
  ToastAndroid,
  Animated,
  ViewPropTypes,
  ImageBackground
} = ReactNative;

import { Navigator } from "react-native-deprecated-custom-components";

var OHConfig = require("./OHConfig");
var OHModel = require("./OHModel");
var OHReactToNative = require("../native/OHReactToNative");
var Popable = require("./OHPopablePlugin");
var OHContext = require("./OHContext");
//var NavigatorIOS = require('./OHNavigatorIOS')
var _navigator;
var _navigatorLeft;
var window = Dimensions.get("window");
let heightItemNavBarDefault = 30;

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

import Search from "react-native-search-box";

var createReactClass = require("create-react-class");

var _navigatorTab1;
var _navigatorTab2;
var _navigatorTab3;
var _navigatorTab4;
var _navigatorTab5;
var _navigatorTabNewFeedRoot;

const ic_back = require("../image/navigation/ic_back.png");
var TimerMixin = require("react-timer-mixin");
const TITLE_MAX_LENGTH = 30;

var MyNavigation = createReactClass({
  mixins: [TimerMixin],

  propTypes: {
    ...ViewPropTypes,
    pageCallBack: PropTypes.string
  },

  getDefaultProps: function () {
    return {
      pageCallBack: "",
      REACT_BROADCAST: {}
    };
  },

  getInitialState: function () {
    return {
      toolbarSwitch: false,
      actionText: "Example app with toolbar component"
    };
  },

  renderContent: function () {
    var view = null;

    var Component = this.props.component;
    var passProps = this.props.passProps;
    if (passProps != null) {
      view = (
        <Component
          title={this.props.title}
          navigator={_navigator}
          parameters={passProps.parameters}
        />
      );
    } else {
      view = <Component title={this.props.title} navigator={_navigator} />;
    }

    /*
     * navigator: redirect orther page (Insert navigator if content use navigate)
     * resultCall: receive result call back
     * openPopupFunc: call function to open popup
     * callBackFunc
     * */
    return view;
  },

  render: function () {
    let paddtop = Platform.OS === "ios" ? 56 : 64;
    // if(this.props.pageCode == 'OHHomeMain'){
    //     paddtop = 0;
    // }
    return (
      <View style={{ flex: 1, paddingTop: paddtop }}>
        {this.renderContent()}
      </View>
    );
  }
});

var RouteMapper = function (route, navigationOperations, onComponentRef) {
  _navigator = navigationOperations;
  if (route.passProps) {
    return (
      <MyNavigation
        title={route.title}
        pageCode={route.name}
        component={route.component}
        passProps={route.passProps}
      />
    );
  } else {
    return (
      <MyNavigation
        title={route.title}
        pageCode={route.name}
        component={route.component}
      />
    );
  }
};

var NavigationBarRouteMapper = {
  LeftButton: function (route, navigator, index, navState) {
    _navigatorLeft = navigator;

    if (route.name == "OHNewFeedMain") {
      _navigatorTab1 = navigator;
      _navigatorTabNewFeedRoot = navigator;
    }
    if (route.name == "OHSocialNetworkMain") {
      _navigatorTab2 = navigator;
    }
    if (route.name == "OHHomeMain") {
      _navigatorTab3 = navigator;
    }
    if (route.name == "OHApptHome") {
      _navigatorTab4 = navigator;
    }
    if (route.name == "OHAccountMain") {
      _navigatorTab5 = navigator;
    }

    let heightItemNavBar = route.heightItemNavBar
      ? route.heightItemNavBar
      : heightItemNavBarDefault;
    if (route.leftButtonTitle == "empty") {
      return null;
    } else if (route.leftButtonIcon) {
      return (
        <TouchableOpacity
          onPress={() => route.onLeftButtonPress()}
          style={[
            styles.navBarLeftButton,
            { height: heightItemNavBar, alignItems: "flex-start" }
          ]}
        >
          <Image style={styles.navLeftBarIcon} source={route.leftButtonIcon} />
          {route.leftBadge ? (
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                borderWidth: 1,
                borderColor: "white",
                backgroundColor: "red"
              }}
            />
          ) : null}
        </TouchableOpacity>
      );
    } else if (route.leftButtonTitle) {
      if (route.leftButtonTitle == "Close") {
        return (
          <TouchableOpacity
            onPress={() => route.onLeftButtonPress()}
            style={[styles.navBarLeftButton, { height: heightItemNavBar }]}
          >
            <Image style={styles.navBackIcon} source={ic_back} />
          </TouchableOpacity>
        );
      } else {
        return (
          <TouchableOpacity
            onPress={() => route.onLeftButtonPress()}
            style={[styles.navBarLeftButton, { height: heightItemNavBar }]}
          >
            <Text style={[styles.navBarText, styles.navBarButtonText]}>
              {route.leftButtonTitle}
            </Text>
          </TouchableOpacity>
        );
      }
    } else {
      if (index === 0) {
        if (route.onLeftButtonPress) {
          return (
            <TouchableOpacity
              onPress={() => route.onLeftButtonPress()}
              style={[styles.navBarLeftButton, { height: heightItemNavBar }]}
            >
              <Image style={styles.navBackIcon} source={ic_back} />
            </TouchableOpacity>
          );
        } else {
          return (
            <TouchableOpacity
              onPress={() => {
                // OHReactToNative.finish();
              }}
              style={[styles.navBarLeftButton, { height: heightItemNavBar }]}
            >
              <Image style={styles.navBackIcon} source={ic_back} />
            </TouchableOpacity>
          );
        }
      } else {
        if (route.onLeftButtonPress) {
          return (
            <TouchableOpacity
              onPress={() => route.onLeftButtonPress()}
              style={[styles.navBarLeftButton, { height: heightItemNavBar }]}
            >
              <Image style={styles.navBackIcon} source={ic_back} />
            </TouchableOpacity>
          );
        } else {
          return (
            <TouchableOpacity
              onPress={() => navigator.pop()}
              style={[styles.navBarLeftButton, { height: heightItemNavBar }]}
            >
              <Image style={styles.navBackIcon} source={ic_back} />
            </TouchableOpacity>
          );
        }
      }
    }
  },

  RightButton: function (route, navigator, index, navState) {
    {
    }
    let heightItemNavBar = route.heightItemNavBar
      ? route.heightItemNavBar
      : heightItemNavBarDefault;
    if (route.rightButtonIcon) {
      if (route.onRightButtonPress) {
        return (
          <Animated.View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginTop: route.marginBottomRightButton,
              paddingTop: Platform.OS === "android" ? 2 : 0
            }}
          >
            {route.right2ButtonIcon && route.onRight2ButtonPress ? (
              <TouchableOpacity
                disabled={route.isRight2ButtonDisable}
                onPress={() => route.onRight2ButtonPress()}
                onLongPress={
                  () => (route.onRight2ButtonLongPress != null) ? route.onRight2ButtonLongPress() : null
                }
                style={[
                  styles.navBarRight2Button,
                  styles.alignNavBarRight2,
                  { height: heightItemNavBar }
                ]}
              >
                <Image
                  style={[
                    styles.navRight2BarIcon,
                    {
                      tintColor: route.isRight2ButtonDisable
                        ? "#b3b3b3"
                        : "white"
                    }
                  ]}
                  source={route.right2ButtonIcon}
                />
                {route.right2Badge &&
                  route.right2Badge != "0" &&
                  route.right2Badge != 0 ? (
                    <View
                      style={{
                        position: "absolute",
                        flexDirection: "row",
                        justifyContent: "center",
                        right: 2,
                        top: 0,
                        height: 18,
                        width: 18,
                        borderRadius: 9,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: "red"
                      }}
                    >
                      <Text
                        style={{
                          backgroundColor: "transparent",
                          flexDirection: "column",
                          justifyContent: "center",
                          alignItems: "center",
                          color: "white",
                          textAlign: "center",
                          alignSelf: "center",
                          fontSize: 11
                        }}
                      >
                        {route.right2Badge}
                      </Text>
                    </View>
                  ) : null}
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              disabled={route.isRightButtonDisable}
              onPress={() => route.onRightButtonPress()}
              style={[
                styles.navBarRightButton,
                styles.alignNavBarRight,
                { height: heightItemNavBar }
              ]}
            >
              <Image
                style={[
                  styles.navRightBarIcon,
                  {
                    tintColor: route.isRightButtonDisable ? "#b3b3b3" : "white"
                  }
                ]}
                source={route.rightButtonIcon}
              />
              {route.rightBadge &&
                route.rightBadge != "0" &&
                route.rightBadge != 0 ? (
                  route.rightBadge < 100 ? (
                    <View
                      style={{
                        position: "absolute",
                        flexDirection: "row",
                        justifyContent: "center",
                        right: 12,
                        top: 0,
                        height: 18,
                        width: 18,
                        borderRadius: 9,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: "red"
                      }}
                    >
                      <Text
                        style={{
                          backgroundColor: "transparent",
                          flexDirection: "column",
                          justifyContent: "center",
                          alignItems: "center",
                          color: "white",
                          textAlign: "center",
                          alignSelf: "center",
                          fontSize: 11
                        }}
                      >
                        {route.rightBadge}
                      </Text>
                    </View>
                  ) : (
                      <View
                        style={{
                          position: "absolute",
                          flexDirection: "row",
                          justifyContent: "center",
                          right: 10,
                          top: 0,
                          height: 18,
                          width: 27,
                          borderRadius: 9,
                          borderWidth: 1,
                          borderColor: "white",
                          backgroundColor: "red"
                        }}
                      >
                        <Text
                          style={{
                            backgroundColor: "transparent",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            color: "white",
                            textAlign: "center",
                            alignSelf: "center",
                            fontSize: 11
                          }}
                        >
                          {"99+"}
                        </Text>
                      </View>
                    )
                ) : null}
            </TouchableOpacity>
          </Animated.View>
        );
      } else {
        return (
          <View
            style={[
              styles.navBarRightButton,
              styles.alignNavBarRight,
              { height: heightItemNavBar }
            ]}
          >
            <Image
              style={styles.navRightBarIcon}
              source={route.rightButtonIcon}
            />
            {route.rightBadge &&
              route.rightBadge != "0" &&
              route.rightBadge != 0 ? (
                route.rightBadge < 100 ? (
                  <View
                    style={{
                      position: "absolute",
                      flexDirection: "row",
                      justifyContent: "center",
                      right: 18,
                      top: 0,
                      height: 18,
                      width: 18,
                      borderRadius: 9,
                      borderWidth: 1,
                      borderColor: "white",
                      backgroundColor: "red"
                    }}
                  >
                    <Text
                      style={{
                        backgroundColor: "transparent",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        color: "white",
                        textAlign: "center",
                        alignSelf: "center",
                        fontSize: 11
                      }}
                    >
                      {route.rightBadge}
                    </Text>
                  </View>
                ) : (
                    <View
                      style={{
                        position: "absolute",
                        flexDirection: "row",
                        justifyContent: "center",
                        right: 10,
                        top: 0,
                        height: 18,
                        width: 27,
                        borderRadius: 9,
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: "red"
                      }}
                    >
                      <Text
                        style={{
                          backgroundColor: "transparent",
                          flexDirection: "column",
                          justifyContent: "center",
                          alignItems: "center",
                          color: "white",
                          textAlign: "center",
                          alignSelf: "center",
                          fontSize: 11
                        }}
                      >
                        {"99+"}
                      </Text>
                    </View>
                  )
              ) : null}
          </View>
        );
      }
    } else if (route.rightButtonTitle) {
      return (
        <TouchableOpacity
          onPress={() => route.onRightButtonPress()}
          style={[
            styles.navBarRightButton,
            styles.alignNavBarRight,
            { height: heightItemNavBar, width: 100 }
          ]}
        >
          <Text
            style={[styles.navBarText, styles.navBarButtonText]}
            numberOfLines={1}
          >
            {route.rightButtonTitle}
          </Text>
        </TouchableOpacity>
      );
    } else {
      return;
    }
  },

  Title: function (route, navigator, index, navState) {
    let heightItemNavBar = route.heightItemNavBar
      ? route.heightItemNavBar
      : heightItemNavBarDefault;
    console.log("current page name: " + route.name + "[" + index + "]");
    if (route.titleElement) {
      return <View>{route.titleElement}</View>;
    }

    if (route.searchBoxTitle) {
      return (
        <View
          style={{
            width: widthScreen,
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start"
          }}
        >
          <Text style={{ flex: 1 }} />
          <Search
            placeholder={route.placeholder ? route.placeholder : "Tìm kiếm"}
            cancelTitle="Hủy"
            onSearch={route.onSearchTab}
            onChangeText={route.onChangeTextTab}
            afterDelete={route.afterDeleteTab}
            onCancel={route.onCancelTab}
            beforeCancel={route.beforeCancelTab}
            onFocus={route.onFocusTab}
            onHideIconTab={route.onHideIconTab}
            backgroundColorInput={"white"}
            backgroundColor={OHConfig.OHColor}
            placeholderTextColor={OHConfig.secondTextColor}
            tintColorSearch={OHConfig.secondTextColor}
            tintColorDelete={OHConfig.secondTextColor}
            titleCancelColor={"white"}
            leftButtonWidth={40}
          />
        </View>
      );
    }

    var title = route.title;
    if (title != null && title.length > TITLE_MAX_LENGTH) {
      title = title.substring(0, TITLE_MAX_LENGTH) + "...";
    }

    if (route.homeScreen) {
      return (
        <View style={{ flexDirection: "column", alignItems: "center" }}>
          <Image
            style={{ width: 103, height: 32, tintColor: "white" }}
            source={route.homeLogo}
          />
        </View>
      );
    }

    return <Text style={styles.navBarTitleText}>{title}</Text>;
  }
};

var OHNavigation = createReactClass({
  //
  mixins: [Popable, TimerMixin],
  currentIndex: -1,

  getInitialState: function () {
    let color = "transparent";
    return {
      backgroundColor: this.props.navigationBarColor
        ? this.props.navigationBarColor
        : color,
      marginBottomRightButton: new Animated.Value(0)
    };
  },

  componentDidMount() {
    OHModel.removeListenerBroadCast([
      {
        broadCastName: "onBackToMain",
        broadCastFunc: this.onBackToMain
      }
    ]);
    OHModel.registerListenerBroadCast([
      {
        broadCastName: "onBackToMain",
        onReceivedBroadCast: this.onBackToMain
      }
    ]);
  },

  onBackToMain: function (result) {
    if (result == "OHNewFeedMain" && _navigatorTab1) {
      _navigatorTab1.popToTop();
    }
    if (result == "OHSocialNetworkMain" && _navigatorTab2) {
      _navigatorTab2.popToTop();
    }
    if (result == "OHHomeMain" && _navigatorTab3) {
      _navigatorTab3.popToTop();
    }
    if (result == "OHApptHome" && _navigatorTab4) {
      _navigatorTab4.popToTop();
    }
    if (result == "OHAccountMain" && _navigatorTab5) {
      _navigatorTab5.popToTop();
    }
    if (result == "OHNewFeedRoot" && _navigatorTabNewFeedRoot) {
      _navigatorTabNewFeedRoot.popToTop();
    }
  },

  componentWillMount: function () {
    var timeout = false;
    BackHandler.addEventListener("hardwareBackPress", () => {
      var countActivity = OHConfig.countActivity;
      if (countActivity > 1) {
        let navi = this.refs.nav;
        if (navi && navi.getCurrentRoutes() && navi.getCurrentRoutes().length > 1) {
          navi.pop();
        } else {
          let nameActivity = (navi && navi.props && navi.props.initialRoute && navi.props.initialRoute.name) ? navi.props.initialRoute.name : "";
          if (nameActivity == 'OHPaymentWebViewRoot') {
            // no back
          } else {
            OHContext.finishActivity(nameActivity, {});
          }
        }
        return true;
      } else {
        let navi = this.refs.nav;
        if (navi) {
          if (navi.getCurrentRoutes() && navi.getCurrentRoutes().length > 1) {
            navi.pop();
          } else {
            if (!timeout) {
              timeout = true;
              ToastAndroid.show("Nhấn lần nữa để thoát ứng dụng", ToastAndroid.SHORT);
              setTimeout(() => {
                timeout = false;
              }, 3000);
            } else {
              OHReactToNative.exitApp();
            }
          }
          return true;
        } else {
          return false;
        }
      }
    });
  },

  componentWillUnmount() {
    OHModel.removeListenerBroadCast([
      {
        broadCastName: "onBackToMain",
        broadCastFunc: this.onBackToMain
      }
    ]);
  },

  updateNavBarStyles: function (navBarStyles) {
    this.setState(navBarStyles);
  },

  onHideIconTab: function () {
    Animated.parallel([
      Animated.timing(this.state.marginBottomRightButton, {
        toValue: 50,
        duration: 200
      })
    ]).start();
  },

  beforeCancelTab: function () {
    Animated.parallel([
      Animated.timing(this.state.marginBottomRightButton, {
        toValue: 0,
        duration: 200
      })
    ]).start();
    var { initialRoute } = this.props;
    if (initialRoute.onBeforeCancelTab != null) {
      initialRoute.onBeforeCancelTab;
    }
  },

  render: function () {
    if (!this.state.backgroundColor) {
      return null;
    }

    var { initialRoute } = this.props;

    var initRoute = {
      name: initialRoute.name,
      title: initialRoute.title,
      component: initialRoute.component,
      leftButtonTitle:
        initialRoute.leftButtonTitle != null
          ? initialRoute.leftButtonTitle
          : null,
      leftButtonIcon:
        initialRoute.leftButtonIcon != null
          ? initialRoute.leftButtonIcon
          : null,
      onLeftButtonPress:
        initialRoute.onLeftButtonPress != null
          ? initialRoute.onLeftButtonPress
          : null,
      rightButtonTitle:
        initialRoute.rightButtonTitle != null
          ? initialRoute.rightButtonTitle
          : null,
      rightButtonIcon:
        initialRoute.rightButtonIcon != null
          ? initialRoute.rightButtonIcon
          : null,
      isRightButtonDisable:
        initialRoute.isRightButtonDisable != null
          ? initialRoute.rightButtonIcon
          : false,
      onRightButtonPress:
        initialRoute.onRightButtonPress != null
          ? initialRoute.onRightButtonPress
          : null,
      rightBadge:
        initialRoute.rightBadge != null ? initialRoute.rightBadge : null,
      right2ButtonIcon:
        initialRoute.right2ButtonIcon != null
          ? initialRoute.right2ButtonIcon
          : null,
      isRight2ButtonDisable:
        initialRoute.isRight2ButtonDisable != null
          ? initialRoute.right2ButtonIcon
          : false,
      onRight2ButtonPress:
        initialRoute.onRight2ButtonPress != null
          ? initialRoute.onRight2ButtonPress
          : null,
      right2Badge:
        initialRoute.right2Badge != null ? initialRoute.right2Badge : null,
      onSearchTab:
        initialRoute.onSearchTab != null ? initialRoute.onSearchTab : null,
      onChangeTextTab:
        initialRoute.onChangeTextTab != null
          ? initialRoute.onChangeTextTab
          : null,
      afterDeleteTab:
        initialRoute.afterDeleteTab != null
          ? initialRoute.afterDeleteTab
          : null,
      onCancelTab:
        initialRoute.onCancelTab != null ? initialRoute.onCancelTab : null,
      onFocusTab:
        initialRoute.onFocusTab != null ? initialRoute.onFocusTab : null,
      onHideIconTab: this.onHideIconTab,
      beforeCancelTab: this.beforeCancelTab,
      marginBottomRightButton: this.state.marginBottomRightButton,
      leftBadge: initialRoute.leftBadge != null ? initialRoute.leftBadge : null,
      onPressVisitDoctor: this.onPressVisitDoctor,
      onPressAskDoctor: this.onPressAskDoctor,
      onPressBookDoctor: this.onPressBookDoctor,
      onPressPayment: this.onPressPayment,
      headerOpacityWelcomeMsg:
        initialRoute.headerOpacityWelcomeMsg != null
          ? initialRoute.headerOpacityWelcomeMsg
          : 1,
      headerOpacityIconWelcome:
        initialRoute.headerOpacityIconWelcome != null
          ? initialRoute.headerOpacityIconWelcome
          : 1,
      passProps: {
        parameters:
          initialRoute.passProps && initialRoute.passProps.parameters != null
            ? initialRoute.passProps.parameters
            : null,
        updateNavBarStyles: this.updateNavBarStyles
      }
    };

    // Resent initRoute

    console.log("[Automation Test] ScreenTitle: ", initialRoute);

    return (
      <View
        style={{
          flex: 1,
          paddingTop: Platform.OS === "android" ? 0 : ((heightScreen === 812 || heightScreen === 896) ? 40 : 10),
          backgroundColor: this.props.navigationBarColor ? this.props.navigationBarColor : OHConfig.OHColor
        }}
      >
        <Navigator
          ref='nav'
          debugOverlay={false}
          style={styles.container}
          initialRoute={initRoute}
          renderScene={RouteMapper}
          interactivePopGestureEnabled={false}
          navigationBar={
            <Navigator.NavigationBar
              routeMapper={NavigationBarRouteMapper}
              style={{ backgroundColor: this.state.backgroundColor }}
              navigationStyles={Navigator.NavigationBar.StylesIOS}
            />
          }
        />
        {this.renderPopups()}
      </View>
    );
  }
});

var styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white"
    //marginTop: (Platform.OS === 'android') ? 0 : 20,
  },
  navBar: {
    //backgroundColor: OHConfig.navBarColor,
  },
  navBarText: {
    color: OHConfig.navBarTextColor,
    fontSize: 16,
    marginVertical: 2
  },
  navBarTitleText: {
    color: OHConfig.navBarTitleColor,
    fontWeight: Platform.OS === "ios" ? "500" : "300",
    fontSize: 18,
    marginVertical: 5,
    justifyContent: "center"
  },
  navBarTitleTextAnimated: {
    color: OHConfig.navBarTitleColor,
    fontWeight: Platform.OS === "ios" ? "500" : "300",
    fontSize: 18,
    marginVertical: 5,
    justifyContent: "center"
  },
  navBarLeftButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: 60
  },
  navBarIcon: {
    width: 20,
    height: 20
    //marginVertical: -1,
  },
  navLeftBarIcon: {
    marginTop: 3,
    width: 25,
    height: 25
  },
  navRightBarIcon: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: Platform.OS === "ios" ? "flex-start" : "center",
    width: 30,
    height: 30,
    //marginVertical: -1,
    resizeMode: "contain"
  },
  navRight2BarIcon: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: Platform.OS === "ios" ? "flex-start" : "center",
    width: 30,
    height: 30,
    //marginVertical: -1,
    resizeMode: "contain"
  },
  navBackIcon: {
    width: 20,
    height: 20,
    marginVertical: 0,
    resizeMode: "contain"
  },
  navBarRightButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingRight: 10,
    height: 50,
    width: 60
  },
  navBarRight2Button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 10,
    height: 50,
    width: 50
  },
  alignNavBarRight: {
    borderWidth: 0,
    //height: 30,
    justifyContent: "center"
  },
  alignNavBarRight2: {
    borderWidth: 0,
    //height: 30,
    justifyContent: "center"
  },
  navBarIconOnScroll: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 35,
    width: 35,
    marginRight: 15,
    resizeMode: "cover"
  }
});

module.exports = OHNavigation;
