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
  ListView,
  ActivityIndicator,
  InteractionManager,
  TextInput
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
  Form,
  Text,
  Spinner
} from "native-base";
import {
  GoogleAnalyticsTracker,
  GoogleAnalyticsSettings,
  GoogleTagManager
} from "react-native-google-analytics-bridge";
import Icon from "react-native-vector-icons/Ionicons";

import StarRating from "react-native-star-rating";
import OHLoading from "../../../component/OHLoading";
import OHGridView from "../../../component/OHGridView";

var OHModel = require("../../../controls/OHModel");
var OHConfig = require("../../../controls/OHConfig");
var OHView = require("../../../component/OHView");
var OHDoctorDetailsPopup = require("./OHDoctorDetailsPopup");
var OHContext = require("../../../controls/OHContext");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

var TimerMixin = require("react-timer-mixin");

var createReactClass = require("create-react-class");

const LIMIT = 10;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

var OHHomeListDortor = createReactClass({

  pageCount: 1,
  searchPage: 1,
  searchResult: [],
  shouldSearchLoadMore: true,
  mixins: [TimerMixin],
  listAllData: [],
  ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
  searchText: "",
  isLoadingFooter: false,

  getInitialState: function () {
    let special = this.props.parameters.special ? this.props.parameters.special : null;

    return {
      dataSource: this.ds.cloneWithRows([]),
      textBox: "",
      itemDoctor: {},
      isLoading: true,
      specialities: null,
      selectedSpeciality: special
    };
  },

  componentWillMount: function () {
    AppEventsLogger.logEvent(FacebookAppEventKeys.VDC_DS_BAC_SI, { note: FacebookAppEventKeys.VDC + ', ' + FacebookAppEventKeys.DS })
    tracker.trackScreenView("Video call, Chat - Danh sách bác sĩ");
    //------------------------------------------------------------------------

    this.overwriteNavBar();
    this.pingStatusOnline();
  },

  componentDidMount: function () {
    let mSec = Platform.OS === "ios" ? 500 : 1000;
    setTimeout(() => {
      this.sendMsgToBackendListDoctor();
      this.getSpecialitiesData();
    }, mSec);
  },

  componentWillUnmount: function () {
    clearInterval(this.tid);
  },

  getSpecialitiesData() {
    let url = OHConfig.ohDomain + "/specialities?showAll=1";
    let _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", ({ one_health_msg }) => {
      let spec = one_health_msg;
      if (spec) {
        let itemAll = {
          _id: "0",
          name: "Tất cả",
          code: "0"
        };
        spec.splice(0, 0, itemAll);
      }

      let defaultSpec = this.state.selectedSpeciality ? this.state.selectedSpeciality : (spec && spec.length > 0 ? spec[0] : null);
      this.setState({
        specialities: spec,
        selectedSpeciality: defaultSpec
      }, () => {
        this.onChangeTextSearch(this.searchText);
      });
    });
  },

  isSearching() {
    const { textBox, selectedSpeciality } = this.state;
    return textBox != "" || selectedSpeciality;
  },

  pingStatusOnline: function () {
    clearInterval(this.tid);
    this.tid = setInterval(
      this.sendMsgToBackendListStatusDoctor,
      OHConfig.timeOutStatusOnline
    );
  },

  overwriteNavBar: function () {
    let { navigator, parameters } = this.props;
    if (
      navigator &&
      navigator.navigationContext &&
      navigator.navigationContext.currentRoute
    ) {
      let currentRoute = navigator.navigationContext.currentRoute;
      if (
        navigator &&
        navigator.navigationContext &&
        navigator.navigationContext.currentRoute
      ) {
        var route = navigator.navigationContext.currentRoute;
        currentRoute.onLeftButtonPress = this.onLeftButtonPress;
      }
    }
  },

  onLeftButtonPress: function () {
    if (
      this.props.parameters.data != null &&
      this.props.parameters.data.backToTop != null &&
      this.props.parameters.data.backToTop == false
    ) {
      this.props.navigator.pop();
    } else {
      this.props.navigator.popToTop();
    }
    OHContext.finishActivity("OHHomeListDortorRoot", {});
  },

  sendMsgToBackendListDoctor: function () {
    var code = "";
    let { selectedSpeciality } = this.state;
    if (selectedSpeciality && selectedSpeciality.code) {
      code = selectedSpeciality.code;
    }
    var url = OHConfig.ohDomain + "/users/doctor?page=" + this.pageCount + '&limit=' + LIMIT;
    if (code && code != "") {
      url = OHConfig.ohDomain + "/users/doctor?speciality=" + code + "&page=" + this.pageCount + '&limit=' + LIMIT;
    }
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedListDoctor);
  },

  onDataReceivedListDoctor: function (responseData) {
    this.isLoadingFooter = false;

    if (responseData.result == "true") {
      let arrTemp = [];
      if (this.pageCount > 1) {
        arrTemp = this.listAllData.concat(responseData.one_health_msg);
      } else {
        arrTemp = responseData.one_health_msg;
      }
      this.listAllData = arrTemp;

      if (responseData.one_health_msg.length == LIMIT) {
        this.isLoadingFooter = true;
      }

      this.setState({
        dataSource: this.ds.cloneWithRows(arrTemp)
      }, () => {
        this.sendMsgToBackendListStatusDoctor();
      });
    } else {
      this.setState({
        isLoading: false
      });
    }
  },

  sendMsgToBackendListStatusDoctor: function () {
    var url = OHConfig.ohDomain + "/online/get-doctor-online";
    var _body = {};
    OHModel.sendMsgToBackend(
      url,
      _body,
      "POST",
      this.onDataReceivedListStatusDoctor
    );
  },

  onDataReceivedListStatusDoctor: function ({ one_health_msg }) {
    let drList = this.isSearching() ? this.searchResult : this.listAllData;

    // ------ check dup ------------------------------
    let arrTemp = [];
    let filterData = drList;
    for (let i = filterData.length - 1; i >= 0; i--) {
      let unique = 1;
      for (let j = i - 1; j >= 0; j--) {
        if (filterData[i]._id == filterData[j]._id) {
          unique = 0;
        }
      }
      if (unique == 1) {
        arrTemp.push(filterData[i]);
      }
    }
    arrTemp.reverse();
    drList = arrTemp;
    // ------ end check dup ------------------------------

    if (one_health_msg && one_health_msg.length) {
      // update list dr status
      drList.forEach(doctor => {
        let seachDoctor = one_health_msg.find(e => e._id === doctor._id);
        doctor.status_online = seachDoctor ? seachDoctor.status : "";
      });
      // sort online first
      drList.sort((a, b) => {
        return a.status_online > b.status_online ? -1 : 1;
      });
    } else {
      drList.forEach(doctor => {
        doctor.status_online = "";
      });
    }
    InteractionManager.runAfterInteractions(() => {
      this.setState({
        dataSource: this.ds.cloneWithRows(drList),
        isLoading: false
      });
    });
  },

  checkUserInfo: function (item) {
    var Me = this;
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
          Me.onShowPopupDoctor(item);
        } else {
          Me.ohView.showAlert(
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
      }
    );
  },

  onPressDoctor: function (item) {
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

  onShowPopupDoctor: function (item) {
    this.setState({
      itemDoctor: item
    });
    this.OHDoctorDetailsPopup.setDefaultTypeRender();
    this.OHDoctorDetailsPopup.showPopup(true);
  },

  searchDoctorWithText() {
    const { selectedSpeciality } = this.state;
    let url = "";
    if (selectedSpeciality && selectedSpeciality.code != "0") {
      if (this.searchText == "") {
        url = `${OHConfig.ohDomain}/users/doctor?speciality=${selectedSpeciality.code}&page=${this.searchPage}&limit=${LIMIT}`;
      } else {
        url = `${OHConfig.ohDomain}/users/doctor?search=${this.searchText}&speciality=${selectedSpeciality.code}&page=${this.searchPage}&limit=${LIMIT}`;
      }
    } else {
      if (this.searchText == "") {
        url = `${OHConfig.ohDomain}/users/doctor?page=${this.searchPage}&limit=${LIMIT}`;
      } else {
        url = `${OHConfig.ohDomain}/users/doctor?search=${this.searchText}&page=${this.searchPage}&limit=${LIMIT}`;
      }
    }
    var _body = {};
    OHModel.sendMsgToBackend(
      url,
      _body,
      "GET",
      ({ one_health_msg }) => {
        if (one_health_msg && one_health_msg.length >= LIMIT) {
          this.shouldSearchLoadMore = true;
        } else {
          this.shouldSearchLoadMore = false;
        }
        if (this.searchPage == 1) {
          this.searchResult = one_health_msg;
        } else {
          this.searchResult = [...this.searchResult, ...one_health_msg];
        }
        this.setState({
          dataSource: this.ds.cloneWithRows(this.searchResult),
          isLoading: false
        }, () => {
          this.sendMsgToBackendListStatusDoctor();
          this.pingStatusOnline();
        });
      },
      error => {
        this.setState({ isLoading: false });
      }
    );
  },

  resetSearchStatus() {
    this.shouldSearchLoadMore = true;
    this.searchPage = 1;
    this.searchResult = [];
  },

  onChangeTextSearch: function (text) {
    this.searchText = text;
    clearTimeout(this.searchTimeout);
    const { selectedSpeciality } = this.state;
    if (text.trim() == "" && !selectedSpeciality) {
      this.setState({
        textBox: "",
        dataSource: this.ds.cloneWithRows(this.listAllData),
        isLoading: false
      }, () => {
        this.resetSearchStatus();
      });
    } else {
      this.setState({
        textBox: text
      });
      this.searchTimeout = setTimeout(() => {
        this.resetSearchStatus();
        this.searchDoctorWithText();
      }, 500);
    }
  },

  onCancelSearch: function () {
    this.pageCount = 1;
    this.searchPage = 1;
    this.searchText = "";
    this.setState(
      {
        isLoading: true,
        textBox: "",
        selectedSpeciality: null
      },
      () => {
        this.sendMsgToBackendListDoctor();
      }
    );
  },

  getSpecialist: function (item) {
    var specialisties = "Chưa cập nhật";
    if (item.doctor_profile && item.doctor_profile.specialities) {
      var specialist = "";
      for (let i in item.doctor_profile.specialities) {
        if (specialist == "") {
          specialist = specialist + item.doctor_profile.specialities[i].name;
        } else {
          specialist =
            specialist + ", " + item.doctor_profile.specialities[i].name;
        }
      }
      specialisties = specialist;
    }
    return specialisties;
  },

  loadMoreData: function () {
    if (this.isLoadingFooter) {
      if (this.isSearching()) {
        if (!this.state.isLoading && this.shouldSearchLoadMore) {
          this.searchPage += 1;
          this.searchDoctorWithText();
        }
      } else if (this.state.dataSource.getRowCount() >= 10) {
        this.pageCount = this.pageCount + 1;
        this.sendMsgToBackendListDoctor();
      }
    }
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
        key={"v8" + index}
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

  renderItem: function (rowData, sectionID, rowID) {
    let item = rowData;
    let index = "_" + sectionID + "_" + rowID;

    let name = "";
    if (!item.first_name && !item.last_name) {
      name = "Chưa cập nhật";
    } else {
      name = OHModel.getFullName(item);
    }
    let urlAvatar = item.avatar ? item.avatar.url : "";
    let statusOnline = item && item.status_online;
    let starAvg = 4;
    let starCount = 0;
    if (item.rate) {
      starAvg = item.rate.rate;
      starCount = item.rate.count;
    }

    return (
      <View key={"v1" + index} style={{ paddingBottom: 10 }}>
        <TouchableWithoutFeedback
          key={"to" + index}
          onPress={() => this.onPressDoctor(item)}
        >
          <View
            style={{
              marginHorizontal: 10,
              paddingVertical: 10,
              backgroundColor: "white",
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <View
              style={{
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                marginHorizontal: 10
              }}
            >
              <View
                key={"v2" + index}
                style={{
                  marginBottom: 7,
                  width: 62,
                  height: 62,
                  borderRadius: 31,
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
                    width: 58,
                    height: 58,
                    borderRadius: 29,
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
              <StarRating
                key={"sr" + index}
                disabled={true}
                maxStars={5}
                rating={starAvg}
                starColor={OHConfig.OHColor}
                emptyStarColor={OHConfig.OHColor}
                starSize={14}
                starStyle={{ marginRight: 5 }}
              />
              <View
                key={"v4" + index}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 3
                }}
              >
                <Text
                  key={"t2" + index}
                  style={{ fontSize: 12, color: OHConfig.secondTextColor }}
                >
                  {"("}
                </Text>
                <Text
                  key={"t3" + index}
                  style={{ fontSize: 12, color: OHConfig.secondTextColor }}
                >
                  {starCount}
                </Text>
                <Image
                  key={"i1" + index}
                  style={{ width: 10, height: 10 }}
                  source={require("../../../image/avatar/ic_avatar1.png")}
                />
                <Text
                  key={"t4" + index}
                  style={{ fontSize: 12, color: OHConfig.secondTextColor }}
                >
                  {")"}
                </Text>
              </View>
            </View>
            <View
              key={"v3" + index}
              style={{
                flex: 1,
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "center"
              }}
            >
              <Text
                key={"t1" + index}
                style={{
                  color: OHConfig.textColor,
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14
                }}
              >
                Bác sĩ: {name}
              </Text>
              <Text
                key={"t5" + index}
                style={{
                  color: OHConfig.secondTextColor,
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14
                }}
              >
                Chuyên khoa: {this.getSpecialist(item)}
              </Text>
            </View>
            <View
              key={"v5" + index}
              style={{
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center"
              }}
            >
              <View
                key={"v6" + index}
                style={{ marginHorizontal: 10, marginBottom: 3 }}
              >
                <Image
                  key={"i2" + index}
                  style={{ width: 30, height: 30, resizeMode: "cover" }}
                  source={require("../../../image/home/ic_video.png")}
                />
              </View>
              <View key={"v7" + index} style={{ marginHorizontal: 10 }}>
                <Image
                  key={"i3" + index}
                  style={{ width: 30, height: 30, resizeMode: "cover" }}
                  source={require("../../../image/home/ic_chat.png")}
                />
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </View>
    );
  },

  renderSpecial: function () {
    const { specialities, selectedSpeciality } = this.state;
    let view = [];
    if (specialities) {
      view.push(
        <View
          key={'tck'}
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
                    selectedSpeciality: data
                  },
                  () => {
                    this.pageCount = 1;
                    this.onChangeTextSearch(this.searchText);
                  }
                );
              }}
            />
          </View>
        </View>
      );
    }
    view.push(
      <Text
        key={"dsbs"}
        style={{
          marginHorizontal: 10,
          marginBottom: 5,
          color: OHConfig.secondTextColor,
          fontSize: 14
        }}
      >
        {`Danh sách bác sĩ ${
          selectedSpeciality ? `- ${selectedSpeciality.name}` : ``
          }`}
      </Text>
    );
    return view;
  },

  renderEmpty: function () {
    let text = "Chưa có bác sĩ";
    if (this.searchText != "") {
      text = 'Không có kết quả tìm kiếm với từ khoá "' + this.searchText + '"';
    }
    return (
      <ScrollView style={styles.container}>
        <View
          style={{
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 50
          }}
        >
          <Image
            style={{
              width: 150,
              height: 150,
              marginHorizontal: 10,
              resizeMode: "cover"
            }}
            source={require("../../../image/screennull/icon_empty9.png")}
          />
          <Text
            style={{
              color: OHConfig.secondTextColor,
              textAlign: "center",
              margin: 20,
              fontSize: 16
            }}
          >
            {text}
          </Text>
        </View>
      </ScrollView>
    );
  },

  renderLoading: function () {
    return <OHLoading type={2} text={"Đang tải dữ liệu ..."} />;
  },

  renderFooter: function () {
    if (this.isLoadingFooter == false) {
      return null;
    }
    return (
      <OHLoading />
    );
  },

  renderListView: function () {
    return (
      <ListView
        style={{ flex: 1 }}
        dataSource={this.state.dataSource}
        renderRow={(rowData, sectionID, rowID) =>
          this.renderItem(rowData, sectionID, rowID)
        }
        enableEmptySections={true}
        onEndReached={this.loadMoreData}
        onEndReachedThreshold={100}
        renderHeader={this.renderSpecial}
        renderFooter={this.renderFooter}
        keyboardDismissMode="on-drag"
        removeClippedSubviews={false}
      />
    );
  },

  render() {
    let view = null;
    if (this.state.dataSource.getRowCount() > 0) {
      view = this.renderListView();
    } else if (this.state.isLoading == true) {
      view = this.renderLoading();
    } else {
      let isSearch = false;
      if (this.searchText != "") {
        isSearch = true;
      }
      if (
        this.state.selectedSpeciality &&
        this.state.selectedSpeciality.code != "0"
      ) {
        isSearch = true;
      }
      if (isSearch) {
        view = this.renderListView();
      } else {
        view = this.renderEmpty();
      }
    }

    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
        style={styles.containerSub}
      >
        <View
          style={{
            height: 45,
            backgroundColor: OHConfig.OHColor,
            alignItems: "center"
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "white",
              borderRadius: 7,
              paddingHorizontal: 10,
              paddingVertical: 5,
              marginHorizontal: 20
            }}
          >
            <Icon
              name="md-search"
              style={{
                fontSize: 24,
                color: OHConfig.secondTextColor,
                marginRight: 5
              }}
            />
            <TextInput
              style={{
                flex: 1,
                padding: 0,
                color: OHConfig.secondTextColor,
                fontSize: 16
              }}
              underlineColorAndroid="transparent"
              placeholder="Tìm kiếm"
              placeholderTextColor={OHConfig.secondTextColor}
              maxLength={100}
              onChangeText={text => this.onChangeTextSearch(text)}
              value={this.state.textBox}
            />
            {this.state.textBox != "" ? (
              <TouchableOpacity
                onPress={() => {
                  this.onCancelSearch();
                }}
              >
                <Image
                  style={{ width: 24, height: 24 }}
                  source={require("../../../image/home/ic_delete.png")}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
        <View style={{ flex: 1 }}>{view}</View>
        <OHDoctorDetailsPopup
          ref={ref => {
            this.OHDoctorDetailsPopup = ref;
          }}
          itemDoctor={this.state.itemDoctor}
          navigator={this.props.navigator}
        />
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: widthScreen,
    backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
    flex: 1,
    width: widthScreen,
    justifyContent: "flex-start",
    alignItems: "flex-start",
    backgroundColor: OHConfig.backgroundColor
  }
});

module.exports = OHHomeListDortor;
AppRegistry.registerComponent("OHHomeListDortor", () => OHHomeListDortor);
