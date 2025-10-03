/**
 * Created by DQV on 04/04/17.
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
  Dimensions,
  ScrollView,
  DeviceEventEmitter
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

var OHReactToNative = require("../../../native/OHReactToNative");
var OHModel = require("../../../controls/OHModel");
var OHConfig = require("../../../controls/OHConfig");
var OHContext = require("../../../controls/OHContext");

import VideoPlayer from "react-native-video-player";

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

var OHView = require("../../../component/OHView");

var createReactClass = require("create-react-class");

var OHSpecialtyDetails = createReactClass({
  getInitialState: function () {
    return {
      video: { width: undefined, height: undefined, duration: undefined },
      thumbnailUrl: undefined,
      videoUrl: undefined
    };
  },

  componentWillMount: function () { },

  onPressVisitDoctor: function () {
    this.stopVideo();
    //-----------------------------------------------------------
    let oldSpec = this.props.parameters.data ? this.props.parameters.data : null;
    let newSpec = {
      _id: (oldSpec && oldSpec.id) ? oldSpec.id : '',
      name: (oldSpec && oldSpec.text) ? oldSpec.text : '',
      code: (oldSpec && oldSpec.code) ? oldSpec.code : ''
    }
    this.props.navigator.push({
      title: "Lý do gặp bác sĩ",
      name: "OHIssueMedicalStep1",
      component: require("../../IssueMedical/OHIssueMedicalStep1"),
      passProps: {
        parameters: {
          special: newSpec
        }
      }
    });
  },

  goToAppoointmentList: function () {
    this.props.navigator.push({
      title: "Danh sách đặt khám",
      name: "OHAppointmentList",
      component: require("../../Appointments/OHAppointmentList"),
      passProps: {
        parameters: {}
      }
    });
  },
  listener: null,

  addFishBookAppointmentListener: function () {
    var Me = this;
    listener = DeviceEventEmitter.addListener("finishActivity", function (
      result
    ) {
      if (result && result.length > 0) {
        let ob = JSON.parse(result);
        if (ob && ob.REACT_COMPONENT) {
          let { REACT_COMPONENT, REACT_DEFAULT } = ob;
          if ("OHAppointmentsRoot" == REACT_COMPONENT) {
            if (listener) {
              listener.remove();
              listener = null;
            }
            if (REACT_DEFAULT && REACT_DEFAULT != "") {
              var result =
                Platform.OS === "android"
                  ? JSON.parse(REACT_DEFAULT)
                  : REACT_DEFAULT;
              if (result.result) {
                Me.goToAppoointmentList();
              }
            }
          }
        }
      }
    });
  },

  showAlertUpdateAccount: function () {
    if (this.ohView) {
      this.ohView.showAlert(
        "Thất bại",
        "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để được tiếp tục.",
        ["ĐỒNG Ý", "HỦY"],
        selectedIndex => {
          if (selectedIndex == 0) {
            OHContext.startActivity("OHAccountUserInfoRoot", {});
          } else {
          }
        }
      );
    }
  },

  goToBookAppointment: function () {
    var specialityId = "";
    if (this.props.parameters.data && this.props.parameters.data.id) {
      specialityId = this.props.parameters.data.id;
    }
    console.log("goToBookAppointment", specialityId);
    OHContext.startActivity("OHAppointmentsRoot", {
      specialityId: specialityId
    });
    this.addFishBookAppointmentListener();
  },

  onPressItemSub: function (item) {
    this.stopVideo();
    //-----------------------------------------------------------

    switch (item.type) {
      case "scheduleAnApp":
        var me = this;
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
            province,
            avatar
          ) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
              this.goToBookAppointment();
            } else {
              me.showAlertUpdateAccount();
            }
          }
        );
        break;
      case "pustQuestion":
        this.props.navigator.push({
          title: "Đặt câu hỏi",
          name: "OHPushQuestion",
          component: require("../../PushQuestion/OHPushQuestion"),
          passProps: {
            parameters: {}
          }
        });
        break;
      case "introduction":
        if (item.url) {
          this.props.navigator.push({
            title: item.text,
            name: "OHSpecialtyIntroduction",
            component: require("./OHSpecialtyIntroduction"),
            passProps: {
              parameters: {
                data: item
              }
            }
          });
        }
        break;
      case "price":
        if (item.url) {
          this.props.navigator.push({
            title: item.text,
            name: "OHSpecialtyIntroduction",
            component: require("./OHSpecialtyIntroduction"),
            passProps: {
              parameters: {
                data: item
              }
            }
          });
        }
        break;
      default:
    }
  },

  stopVideo: function () {
    if (this.player) {
      this.player.onStopPress();
    }
  },

  renderVideo: function () {
    return (
      <VideoPlayer
        ref={ref => {
          this.player = ref;
        }}
        thumbnail={this.props.parameters.data.background}
        resizeMode={"cover"}
        video={{ uri: this.props.parameters.data.url }}
        videoWidth={this.state.video.width}
        videoHeight={this.state.video.height}
        duration={this.state.video.duration}
        loop={false}
        endWithThumbnail={true}
      />
    );
  },

  renderListItem: function () {
    var arrItem = [];
    var index = 0;
    for (var i in this.props.parameters.data.details) {
      let item = this.props.parameters.data.details[i];
      if (item.type != 'scheduleAnApp') {
        arrItem.push(
          this.renderItem(item, index)
        );
      }
      index++;
    }
    return (
      <ScrollView style={styles.container}>
        <View style={{ marginVertical: 10 }}>{arrItem}</View>
      </ScrollView>
    );
  },

  renderItem: function (item, index) {
    if (item.type == "callDoctor") {
      return this.renderVisitDoctor(index);
    } else {
      return this.renderItemSub(item, index);
    }
  },

  renderVisitDoctor: function (index) {
    return (
      <TouchableOpacity
        key={"to1" + index}
        onPress={() => this.onPressVisitDoctor()}
      >
        <View
          key={"v1" + index}
          style={{
            width: widthScreen - OHConfig.marginHorizontalApp * 2,
            height: 70,
            marginHorizontal: OHConfig.marginHorizontalApp,
            paddingVertical: 20,
            marginVertical: 5,
            borderWidth: 1,
            borderRadius: 10,
            borderColor: OHConfig.OHColor,
            backgroundColor: OHConfig.OHColor,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <View
            key={"v2" + index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Image
              key={"i1" + index}
              style={{
                width: 25,
                height: 25,
                marginLeft: 10,
                marginRight: 5,
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                resizeMode: "cover"
              }}
              source={require("../../../image/homepage/ic_videocall.png")}
            />
            <Text
              key={"t1" + index}
              style={{
                width: widthScreen - (OHConfig.marginHorizontalApp * 2 + 70),
                backgroundColor: "transparent",
                color: "white",
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "center",
                fontSize: 16
              }}
            >
              {"Video call, chat trực tiếp với bác sĩ"}
            </Text>
          </View>
          <Image
            key={"i2" + index}
            style={{
              width: 16,
              height: 16,
              marginRight: 10,
              backgroundColor: "transparent",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              resizeMode: "cover"
            }}
            source={require("../../../image/homepage/ic_next_white.png")}
          />
        </View>
      </TouchableOpacity>
    );
  },

  renderItemSub: function (item, index) {
    return (
      <View
        key={"v3" + index}
        style={{
          width: widthScreen - OHConfig.marginHorizontalApp * 2,
          marginHorizontal: OHConfig.marginHorizontalApp,
          marginTop: 8,
          borderWidth: 1,
          borderRadius: 7,
          borderColor: "#cccccc",
          backgroundColor: "white",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <TouchableOpacity
          key={"to1" + index}
          onPress={() => this.onPressItemSub(item)}
        >
          <View
            key={"v1" + index}
            style={{
              width: widthScreen - OHConfig.marginHorizontalApp * 2,
              paddingVertical: 15,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <View
              key={"v2" + index}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Image
                key={"i1" + index}
                style={{
                  width: 20,
                  height: 20,
                  marginHorizontal: 10,
                  marginLeft: 15,
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  resizeMode: "cover"
                }}
                source={item.icon}
              />
              <Text
                key={"t1" + index}
                style={{
                  color: "gray",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16
                }}
              >
                {item.text}
              </Text>
            </View>
            <Image
              key={"i1" + index}
              style={{
                width: 16,
                height: 16,
                marginHorizontal: 10,
                backgroundColor: "transparent",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                resizeMode: "cover"
              }}
              source={require("../../../image/homepage/ic_next_black.png")}
            />
          </View>
        </TouchableOpacity>
      </View>
    );
  },

  render() {
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
        style={styles.containerSub}
      >
        {this.renderVideo()}
        {this.renderListItem()}
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor,
    height: 150
  }
});

module.exports = OHSpecialtyDetails;
AppRegistry.registerComponent("OHSpecialtyDetails", () => OHSpecialtyDetails);
