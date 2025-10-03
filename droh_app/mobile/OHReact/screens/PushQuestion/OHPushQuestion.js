/**
 * Created by khoatran on 3/30/17.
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
import OHInputText from "../../component/OHInputText";
import AsyncStorage from '@react-native-community/async-storage';
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";
import OHLoading from "../../component/OHLoading";

var OHReactToNative = require("../../native/OHReactToNative");
var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var OHView = require("../../component/OHView");
var OHContext = require("../../controls/OHContext");
var ImagePicker = require("react-native-image-picker");
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../../redux/action/index";

var OHVoiceRecordingPopup = require("../VoiceRecording/OHVoiceRecordingPopup");

import OHVoiceRecordingPlay from "../VoiceRecording/OHVoiceRecordingPlay";

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;
var widthImageItem = 70;
var heightImageItem = 70;
var maxLengthImage = 5;

var options = {
  title: "Chọn ảnh mô tả",
  maxWidth: 768,
  maxHeight: 1080,
  //allowsEditing: true,
  rotation: 0,
  storageOptions: {
    skipBackup: true,
    path: "images"
  }
};

var createReactClass = require("create-react-class");
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHPushQuestion = createReactClass({

  UserID: 0,
  countSendQuestion: 0,
  questionID: "",
  lastTime: 0,

  getInitialState: function () {
    return {
      textQuestion: "",
      listImageBase64: [],
      typeRender: 0
    };
  },

  async componentWillMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.HOI_BAC_SI) 
    tracker.trackScreenView("Hỏi bác sĩ");
    //---------------------------------------------------------------------------

    this.countSendQuestion = 0;
    this.questionID = "";

    let result = await AsyncStorage.getItem('ID');
    if (result) {
      this.UserID = result;
    }
  },

  checkUserInfo: function () {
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
          Me.onPushQuestion();
        } else {
          Me.ohView.showAlert(
            "Thất bại",
            "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để được tiếp tục.",
            ["ĐỒNG Ý", "HỦY"],
            selectedIndex => {
              if (selectedIndex == 0) {
                // Me.props.navigator.push({
                //     title: "Thông tin cá nhân",
                //     name: 'OHAccountUserInfo',
                //     component: require('../Main/Account/OHAccountUserInfo'),
                //     passProps:{
                //         parameters:{
                //
                //         }
                //     },
                // });
                OHContext.startActivity("OHAccountUserInfoRoot", {});
              } else {
              }
            }
          );
        }
      }
    );
  },

  onPressPushQuestion() {
    this.checkUserInfo();
  },

  onPushQuestion() {
    var textQuestion = this.inputTextQuestion.getText();
    if (textQuestion.length <= 30) {
      this.ohView.showAlertBarMessage("Câu hỏi phải dài hơn 30 ký tự");
    } else if (OHModel.hasVietnamese(textQuestion) == false) {
      this.ohView.showAlertBarMessage(
        "Vui lòng nhập tiếng Việt có dấu để bác sĩ có thể hiểu chính xác vấn đề của bạn."
      );
    } else {
      this.ohView.showProgressBar();
      const { GlobalAction } = this.props;
      var url = OHConfig.ohDomain + "/question-answer";
      var _body = {
        senderID: this.UserID,
        question: this.inputTextQuestion.getText()
      };
      GlobalAction.sendMsgToBackendSaga(
        { url: url, ohmsg: _body, type: "POST" },
        (response)=>this.onDataReceived(response)
      );
    }
  },

  onDataReceived: function (responseData) {
    AppEventsLogger.logEvent("HBS-Da gui CH cho BS",{note: FacebookAppEventKeys.HBS + ', ' + FacebookAppEventKeys.CH}); 
    tracker.trackEvent("Hỏi bác sĩ", "Đã gửi câu hỏi cho bác sĩ");
    //------------------------------------------------------------------------
    
    if (responseData.result == "true") {
      let { listImageBase64 } = this.state;
      if (listImageBase64.length > 0) {
        this.countSendQuestion = 0;
        this.questionID = responseData.one_health_msg._id;
        this.sendImageToBE();
      } else {
        this.ohView.hideProgressBar();
        this.showPopupSusscess();
      }
    } else {
      this.ohView.hideProgressBar();
      let mess = 'Không thể kết nối đến hệ thống!';
      if (responseData && responseData.error && responseData.error.description) {
        mess = responseData.error.description;
      }
      this.showPopupFail(mess);
    }
  },

  sendImageToBE() {
    let { listImageBase64 } = this.state;
    const { GlobalAction } = this.props;
    var url = OHConfig.ohDomain + "/images";
    var _body = {
      image: {
        type: 2, // 2 upload for question
        data: listImageBase64[this.countSendQuestion], //encode base 64 of image
        question: {
          id: this.questionID // id of question
        }
      }
    };
    GlobalAction.sendMsgToBackendSaga(
      { url: url, ohmsg: _body, type: "POST" },
      (response)=>this.onDataReceivedImage(response)
    );
  },

  onDataReceivedImage: function (responseData) {
    let { listImageBase64 } = this.state;
    if (responseData.result == "true") {
      if (listImageBase64.length > this.countSendQuestion + 1) {
        this.countSendQuestion++;
        this.sendImageToBE();
      } else {
        this.ohView.hideProgressBar();
        this.showPopupSusscess();
      }
    } else {
      this.ohView.hideProgressBar();
      let mess = 'Không thể kết nối đến hệ thống!';
      if (responseData && responseData.error && responseData.error.description) {
        mess = responseData.error.description;
      }
      this.showPopupFail(mess);
    }
  },

  showPopupSusscess: function () {
    setTimeout(() => {
      if(this.ohView !== null){
            this.ohView.showAlertView(
        "Thành công",
        "Câu hỏi của bạn sẽ được gửi đến cho bác sĩ. Kết quả sẽ thông báo cho bạn sớm nhất.",
        ["ĐÓNG"],
        selectedIndex => {
          if (selectedIndex == 0) {
            this.props.navigator.pop();
          }
        },
        false,
        null,
        true
      );}
    }, 500);
  },

  showPopupFail: function (mess) {
    setTimeout(() => {
      if(this.ohView !== null){
            this.ohView.showAlertView(
        "Thông báo",
        mess,
        ["ĐÓNG"],
        selectedIndex => {
          if (selectedIndex == 0) {

          }
        },
        false,
        null,
        true
      );}
    }, 500);
  },

  renderBoxImage() {
    let view = [];
    let { listImageBase64 } = this.state;
    for (let i in listImageBase64) {
      let item = listImageBase64[i];
      view.push(
        <ItemImage
          key={i}
          id={i}
          base64={item}
          onPressDeleteImage={this.onPressDeleteImage}
        />
      );
    }
    if (listImageBase64.length < maxLengthImage)
      view.push(
        <ItemImage
          key={listImageBase64.length}
          id={0}
          onPressAddImage={this.onPressAddImage}
        />
      );
    return view;
  },

  onPressDeleteImage(id) {
    let { listImageBase64 } = this.state;
    if (listImageBase64) {
      listImageBase64.splice(parseInt(id), 1);
      this.setState({
        listImageBase64: listImageBase64
      });
    }
  },

  onPressAddImage() {
    // check double
    let d = new Date();
    if (d.getTime() - this.lastTime < 2000) {
      return;
    }
    this.lastTime = d.getTime();
    // end check double

    ImagePicker.showImagePicker(options, response => {
      let { listImageBase64 } = this.state;
      if (response.data) {
        listImageBase64.push(response.data);
        this.setState({
          listImageBase64: listImageBase64
        });
      } else if (response.error) {
        if (this.ohView) {
                    this.ohView.showAlert(
          "Thông báo",
          "Bạn chưa mở quyền truy cập hình ảnh. Hãy vào cài đặt để bật tính năng này.",
          ["CÀI ĐẶT", "HỦY"],
          selectedIndex => {
            if (selectedIndex == 0) {
              OHReactToNative.gotoSettingPermission();
            }
          }
        );}
      }
    });
  },

  onPressVoiceRecord() {
    this.OHVoiceRecordingPopup.showPopup(true);
  },

  onStopRecording: function (audioFile) {
    this.setState(
      {
        typeRender: 1
      },
      () => {
        if (this.refs.ohVoiceRecordingPlay) {
          this.refs.ohVoiceRecordingPlay.setAudioFile(audioFile);
        }
      }
    );
  },

  onPressRemove() {
    this.setState(
      {
        typeRender: 0
      },
      () => {
        if (this.refs.ohVoiceRecordingPlay) {
          this.refs.ohVoiceRecordingPlay.setAudioFile("");
        }
      }
    );
  },

  renderButton() {
    var text = "HỦY";
    var colorText = "red";
    return (
      <View
        style={{
          width: widthScreen,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          marginVertical: 10,
          marginRight: 10
        }}
      >
        <TouchableOpacity
          onPress={() => this.onPressRemove()}
          style={{
            height: 40,
            width: 80,
            borderWidth: 1,
            marginLeft: 5,
            borderColor: colorText,
            borderRadius: 5,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Text style={{ color: colorText }}>{text}</Text>
        </TouchableOpacity>
      </View>
    );
  },

  render() {
    let { listImageBase64 } = this.state;
    return (
      <OHView
        ref={ref => {
          this.ohView = ref;
        }}
      >
        <ScrollView keyboardShouldPersistTaps="always" style={styles.container}>
          <KeyboardAwareScrollView keyboardShouldPersistTaps="always">
            <View style={{ flexDirection: 'column', justifyContent: 'center' }}>
              <Label
                style={{
                  marginTop: 10,
                  marginBottom: 10,
                  marginHorizontal: OHConfig.marginHorizontalApp,
                  color: "#7f7f7f"
                }}
              >
                {"VẤN ĐỀ CỦA BẠN:"}
              </Label>
              <View
                style={{
                  flexDirection: "column",
                  backgroundColor: "white",
                  borderColor: OHConfig.borderColor,
                  borderTopWidth: 1,
                  borderBottomWidth: 1
                }}
              >
                <Text
                  style={{
                    color: OHConfig.OHColor,
                    marginHorizontal: OHConfig.marginHorizontalApp,
                    marginTop: 10
                  }}
                >{`⚬ Câu hỏi sẽ được trả lời trong 24h\n⚬ Hoàn toàn bảo mật thông tin danh tính của bạn`}</Text>
                <OHInputText
                  ref={ref => {
                    this.inputTextQuestion = ref;
                  }}
                  style={{
                    marginHorizontal: OHConfig.marginHorizontalApp,
                    marginVertical: 10,
                    paddingHorizontal: 5,
                    backgroundColor: "white",
                    color: OHConfig.textColor,
                    textAlign: "justify",
                    height: 150,
                    borderWidth: 1,
                    borderColor: OHConfig.borderColor,
                    borderRadius: 5,
                    textAlignVertical: "top"
                  }}
                  styleLable={{
                    position: "absolute",
                    right: 25,
                    bottom: 15,
                    textAlign: "right",
                    color: OHConfig.secondTextColor,
                    fontSize: 12
                  }}
                  maxLength={1000}
                  multiline={true}
                  placeholder={
                    "Vui lòng nhập tiếng Việt có dấu để bác sĩ có thể hiểu chính xác vấn đề của bạn."
                  }
                  placeholderTextColor={"#CCCCCC"}
                />
              </View>
              {/* <Label style={{
                                marginTop: 10,
                                marginBottom: 10,
                                marginHorizontal:OHConfig.marginHorizontalApp,
                                color: "#7f7f7f"
                            }}>{'THU ÂM CÂU HỎI:'}</Label>
                            <TouchableOpacity style={{
                                    backgroundColor:'white',
                                    borderColor:OHConfig.borderColor,
                                    borderTopWidth:1,
                                    borderBottomWidth:1,
                                    paddingHorizontal:OHConfig.marginHorizontalApp,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    flexDirection:'row'
                                }} onPress={() => this.onPressVoiceRecord()}>
                                <Image
                                    style={{width: 60, height: 60}}
                                    source={require('../../image/voicerecording/ic_recording1.png')}
                                    resizeMode={'contain'}
                                />
                                <Label style={{
                                    marginTop: 10,
                                    marginBottom: 10,
                                    marginLeft: 10,
                                    flex: 1,
                                    color: "#7f7f7f",
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}>{'Nhấn vào đây để tạo thu âm'}</Label>
                            </TouchableOpacity>
                            {
                              (this.state.typeRender == 1) ?
                              <View style={{
                                      backgroundColor:'white',
                                      borderColor:OHConfig.borderColor,
                                      borderBottomWidth:1,
                                      paddingHorizontal:OHConfig.marginHorizontalApp,
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                      flexDirection:'column'
                                  }}>
                                  <OHVoiceRecordingPlay ref="ohVoiceRecordingPlay" />
                                  {this.renderButton()}
                              </View> : null
                            } */}
              <Label
                style={{
                  marginTop: 10,
                  marginBottom: 10,
                  marginHorizontal: OHConfig.marginHorizontalApp,
                  color: "#7f7f7f"
                }}
              >
                {"HÌNH ẢNH MÔ TẢ:"}
              </Label>
              <View
                style={{
                  backgroundColor: "white",
                  borderColor: OHConfig.borderColor,
                  borderTopWidth: 1,
                  borderBottomWidth: 1,
                  paddingVertical: 10,
                  paddingHorizontal: OHConfig.marginHorizontalApp,
                  flexDirection: "row"
                }}
              >
                <ScrollView horizontal={true}>
                  {this.renderBoxImage()}
                </ScrollView>
                <Label
                  style={{
                    position: "absolute",
                    backgroundColor: "transparent",
                    right: 25,
                    bottom: 5,
                    textAlign: "right",
                    color: OHConfig.secondTextColor,
                    fontSize: 12
                  }}
                >
                  {maxLengthImage - listImageBase64.length}/{maxLengthImage}
                </Label>
              </View>
              <Button
                block
                style={{
                  marginHorizontal: OHConfig.marginHorizontalApp,
                  borderRadius: 5,
                  marginVertical: 20,
                  backgroundColor: OHConfig.OHColor
                }}
                onPress={() => this.onPressPushQuestion()}
              >
                <Text style={{ color: OHConfig.textColorButton }}>
                  {"GỬI CÂU HỎI"}
                </Text>
              </Button>
            </View>
          </KeyboardAwareScrollView>
        </ScrollView>
        <OHVoiceRecordingPopup
          ref={ref => {
            this.OHVoiceRecordingPopup = ref;
          }}
          onStopRecording={af => this.onStopRecording(af)}
          navigator={this.props.navigator}
        />
      </OHView>
    );
  }
});

var ItemImage = createReactClass({
  onPressAddImage() {
    if (this.props.onPressAddImage) {
      this.props.onPressAddImage();
    }
  },

  onPressDeleteImage() {
    if (this.props.onPressDeleteImage) {
      this.props.onPressDeleteImage(this.props.id);
    }
  },

  render: function () {
    let { base64 } = this.props;
    if (base64 && base64.indexOf("data:image/png;base64,") == -1) {
      base64 = "data:image/png;base64," + base64;
    }

    return (
      <View
        style={{
          width: widthImageItem,
          height: heightImageItem,
          borderRadius: 5,
          marginRight: 5,
          borderColor: OHConfig.borderColor
        }}
      >
        {base64 ? (
          <Image
            style={{
              ...StyleSheet.absoluteFillObject,
              width: widthImageItem,
              height: heightImageItem
            }}
            resizeMode={"contain"}
            source={{ uri: base64 }}
          />
        ) : (
            <TouchableOpacity
              style={{ ...StyleSheet.absoluteFillObject }}
              onPress={this.onPressAddImage}
            >
              <Image
                style={{ width: widthImageItem, height: heightImageItem }}
                source={require("../../image/system/ic_add.png")}
                resizeMode={"contain"}
              />
            </TouchableOpacity>
          )}
        {base64 ? (
          <TouchableOpacity
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              width: 20,
              height: 20
            }}
            onPress={this.onPressDeleteImage}
          >
            <Image
              style={{
                flex: 1,
                width: 20,
                height: 20
              }}
              source={require("../../image/system/ic_delete.png")}
              resizeMode={"contain"}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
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

const OHPushQuestionSaga = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHPushQuestion);

module.exports = OHPushQuestionSaga;
AppRegistry.registerComponent("OHPushQuestion", () => OHPushQuestionSaga);
