import React, { Component } from "react";
import {
  View,
  Text,
  AppRegistry,
  Modal,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Image,
  PanResponder,
  StyleSheet,
  AppState,
  Linking,
} from "react-native";
import Pagination from './Pagination'; 
var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;
import WebView from "react-native-webview-autoheight";
import { configPopup } from "./configPopup";
import OHContext from "../../controls/OHContext";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { GlobalAction } from "../../redux/action/index";
import SwiperFlatList from 'react-native-swiper-flatlist';
import { thisExpression } from "@babel/types";
var OHReactToNative = require('../../native/OHReactToNative');

class OHPopupAds extends Component {
  constructor(props) {
    super(props);
    this.state = {
      itemServices: [],
      height: null,
      width: null,
      indexItemShow: null,
      existDetailItem: null,
      keyWebView: "1",
      showPopup: false,
      appState: AppState.currentState,
      navigateWebView: false,
    };
    this.detailItemShow = null;
    this.urlForward = null;
    this.onDataReceivedItemService = this.onDataReceivedItemService.bind(this);
    this.onDataReceivedDetailItem = this.onDataReceivedDetailItem.bind(this);
    this.renderSwiperFlatlistItem = this.renderSwiperFlatlistItem.bind(this);
    this.onMomentumScrollEndHandler = this.onMomentumScrollEndHandler.bind(this);
    this.navigationStateChangedHandler = this.navigationStateChangedHandler.bind(this);
    this.onPressCloseHandler = this.onPressCloseHandler.bind(this);
    this.onPressInformationHandler = this.onPressInformationHandler.bind(this);
    this.navigateToScreen = this.navigateToScreen.bind(this);
    this.swiperPrevious = null;
    this._handleAppStateChange = this._handleAppStateChange.bind(this);
  }

  componentDidMount() {
    this.timerHandle = setTimeout(() => {
      this.sendMsgToBackendItemService();
    }, 500);
    AppState.addEventListener('change', this._handleAppStateChange);
  }

  componentWillUnmount() {
    AppState.removeEventListener('change', this._handleAppStateChange);
    if (this.timerHandle) {                  // ***
      // Yes, clear it                     // ***
      clearTimeout(this.timerHandle);      // ***
      this.timerHandle = 0;                // ***
    }   
  }

  _handleAppStateChange(nextAppState){
    if (
      this.state.appState.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      const { GlobalAction } = this.props;
      if(this.urlForward !== null){
        GlobalAction.setStateSaga({modalVisible: true},()=>{
          if(this.swiper !== null){
            this.swiper.scrollToIndex(this.swiperPrevious,false);
          }
        });
      }
    }
    this.setState({ appState: nextAppState });
  };


  componentWillMount() {
    this.panResponder = PanResponder.create({
      onStartShouldSetPanResponder: (event, gestureState) => true,
      onPanResponderGrant: this._onPanResponderGrant.bind(this)
    });
  }

  _onPanResponderGrant(event, gestureState) {
    if (event.nativeEvent.locationX === event.nativeEvent.pageX) {
      const { GlobalAction } = this.props;
      GlobalAction.setStateGlobal({ modalVisible: false });
    }
  }

  setModalVisible(visible) {
    //this.setState({ modalVisible: visible });
    const { GlobalAction } = this.props;
    GlobalAction.setStateGlobal({modalVisible: visible});
  }

  onDataReceivedItemService(responseData) {
    if (responseData.result == "true") {
      const { one_health_msg } = responseData;
      if (one_health_msg.length > 0) {
        this.setState(
          {
            itemServices: one_health_msg,
            showPopup: true
          },
          () => {
            this.sendMsgToBackendDetailItem(one_health_msg[0]._id);
          }
        );
      } else {
        this.setState({ showPopup: false });
      }
    }
  }

  sendMsgToBackendItemService() {
    var url =
      OHConfig.ohDomain +
      "/qc/list" +
      "?for_mobile=true&page=1&limit=10&status=true";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedItemService);
  }

  sendMsgToBackendDetailItem(id) {
    var url = OHConfig.ohDomain + "/qc/" + "detail/" + id;
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedDetailItem);
  }

  onDataReceivedDetailItem(responseData) {
    if (responseData.result == "true") {
      const { one_health_msg } = responseData;
      this.setState({
        existDetailItem: true
      });
      this.detailItemShow = one_health_msg;
    }
  }

  renderSwiperFlatlistItem({item,index}){
    return (
      <View style={[styles.slide2,{width: widthScreen - 40}]}>
        {this.renderItemSwipe(item,index)}
      </View>
    )
  }

  onMomentumScrollEndHandler({index}){
    const { itemServices } = this.state;
    this.detailItemShow = itemServices[index];
    if(index == (itemServices.length - 1)){
      if(index == this.swiperPrevious){
        if(this.swiper !== null){
          this.swiper.scrollToIndex(0,false);
        }
      }
    }else if(index == 0){
      if(index == this.swiperPrevious){
        if(this.swiper !== null){
          this.swiper.scrollToIndex(itemServices.length - 1,false);
        }
      }
    }
    this.swiperPrevious = index;
  }

  renderDetailsSwipe() {
    const { existDetailItem, itemServices } = this.state;
    if (itemServices.length > 0) {
      if (existDetailItem !== null) {
        return (
          <View style={{flex: 1,
            backgroundColor: 'white'}}>
            <SwiperFlatList
              ref={(ref) => { 
                this.swiper = ref
              }}
              index={0}
              data={itemServices}
              renderItem={this.renderSwiperFlatlistItem}
              showPagination
              paginationDefaultColor={'gray'}
              paginationActiveColor={OHConfig.OHColor}
              PaginationComponent={Pagination}
              onMomentumScrollEnd={this.onMomentumScrollEndHandler}
            />
          </View>
        );
      }
    } else {
      return (
        <ActivityIndicator
          size="small"
          color="#f1b936"
          hidesWhenStopped={true}
        />
      ); 
    }
  }

  onMessage(data){
    console.log('=======> OnMessage ',data);
  }

  renderItemSwipe(itemDetails,index) {
    let componentDetails = null;
    if (itemDetails !== null && itemDetails.hasOwnProperty("bannerUrl")) {
      let { bannerUrl } = itemDetails;
      if (bannerUrl !== "") {
        componentDetails = (
          <View>
            <Image
              style={{ width: "100%", aspectRatio: 1.5 }}
              resizeMode={"stretch"}
              source={{
                uri: bannerUrl
              }}
            />
          </View>
        )
      } 
    } 
    let htmlData =
      itemDetails.html;

    console.log('=======> TEST', htmlData);

    let srcURLData = { html: htmlData };
    let titleAds = itemDetails.title;
    let lengthTitleAds = titleAds.length;
    let limitAds = widthScreen >= 500 ? 60 : 35;
    return (
      <ScrollView
        ref={ref => {
          this.scrollView = ref;
        }}
      >
        {
          titleAds !== '' ? (
            <View
              style={{
                backgroundColor: "white",
                width: "100%",
                height: lengthTitleAds >= limitAds ? 64 : 40,
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: 'bold', textAlign:'center'}} allowFontScaling={false} numberOfLines={2} >{titleAds}</Text>
            </View>
          ) : null
        }

        <View
          style={{
            backgroundColor: OHConfig.backgroundColor,
            width: "100%",
            alignItems: "center"
          }}
        >
          {componentDetails}
        </View>
        <View
          style={{
            overflow:'hidden'
          }}
        >
          {
            !this.state.navigateWebView ? (
              <WebView
                source={srcURLData}
                key={this.state.keyWebView}
                startInLoadingState={true}
                onNavigationStateChange={this.navigationStateChangedHandler}
                style={{
                  width: widthScreen - 40,
                  backgroundColor: "white"
                }}
              />
            ) : null
          }
          {
            this.state.navigateWebView ? (
              <View style={{width:'100%', height:500, backgroundColor:'green'}}>
              </View>
            ) : null 
          }
        </View>
      </ScrollView>)
  }

  navigationStateChangedHandler({url, ...others}){
    console.log('=>>>>>>> TEST', )
    const uri = 'about:blank';
      if (url !== uri) {
        if (url.search('data:text/html') === -1 && url.search('react-js-navigation') === -1) {
          const { GlobalAction } = this.props;
          GlobalAction.setStateSaga({modalVisible:false});
          //this.setState({modalVisible:false});
          if(this.urlForward === null){
            this.urlForward = url;
            Linking.openURL(url)
          }else{
            if(url !== this.urlForward){
              this.urlForward = url;
              Linking.openURL(url)
            }else{
              this.urlForward = null;
            }
          }
        }
      } else {
      }
  };

  getActivityData(detailItemShow) {
    const typeScreen = detailItemShow.extra_data.type;
    const { detail } = detailItemShow.extra_data;
    var data = {};
    switch (typeScreen) {
      case "dich_vu":
        // chi tiet dich vu
        data = { id: detail.detailId, cataSelected: detail.id, default: detail.default };
        break;
      case "goi":
      case "chat":
      case "quyen_gop":
      case "sinh_hieu":
      case "uu_dai":
        data = {}
        break;
      case "dat_kham_benh_vien":
        {
          data = { hospital: { ...detail, typeScreen: "PopupAds" } }
          break;
        }
      case "dat_kham_tai_nha":
      case "nha_thuoc":
        data = {};
        break;
      case "video":
        data = { popupAds: true };
        break;
      default:
        data = {};
    }
    return data;
  }

  navigateToScreen() {
    const popupScreen = configPopup;
    const screenFromServer = this.detailItemShow !== null ? this.detailItemShow.extra_data.type : '';
    const { GlobalAction } = this.props;
    console.log("screenFromServer_",screenFromServer);
    if(screenFromServer !== ''){
      if (popupScreen[screenFromServer]) {
        const screen = popupScreen[screenFromServer];
        GlobalAction.setStateSaga({ modalVisible: false }, () => {
          let activityData = this.getActivityData(this.detailItemShow);
          switch (screen) {
            case 'OHServicesDetailsRoot':{
              if(activityData.id){
                OHContext.startActivity(screen, activityData);
              }else{
                if(activityData.cataSelected !== 'all'){
                  let resultAds = { type: 'dich_vu', cataSelected: activityData.cataSelected };
                  OHReactToNative.broadcastData("advertisement", JSON.stringify(resultAds));
                }else{
                  let resultAds = { type: 'dich_vu', cataSelected: activityData.default };
                  OHReactToNative.broadcastData("advertisement", JSON.stringify(resultAds));
                }
              }
              break;
            }
            case 'OHApptHospitalUserRoot':{
              let resultAds = { type: 'dat_kham' };
              if(activityData.hospital.id === 'all'){
                OHReactToNative.broadcastData("advertisement", JSON.stringify(resultAds));
              }else{
                OHContext.startActivity(screen, activityData);
              }
              break;
            }
            default:
              OHContext.startActivity(screen, activityData);
          }
        });
      } else {
        GlobalAction.setStateSaga({ modalVisible: false });
      }
    }
  }

  deletePopup() {
    const { itemServices, key } = this.state;
    itemServices.shift();
    this.setState({ itemServices, key: key + "1" }, () => {
      if (itemServices.length > 0) {
        this.sendMsgToBackendDetailItem(itemServices[0]._id);
      } else {
        const { GlobalAction } = this.props;
        GlobalAction.setStateSaga({ modalVisible: false });
      }
    });
  }

  onPressCloseHandler(){
    const { GlobalAction } = this.props;
    GlobalAction.setStateSaga({ modalVisible: false },()=>{
      this.urlForward = null;
    });
  }

  onPressInformationHandler(){
    this.navigateToScreen();
  }

  render() {
    const { showPopup } = this.state;
    const { GlobalReducer } = this.props;
    if (showPopup) {
      return (
        <Modal
          animationType="fade"
          transparent={true}
          visible={GlobalReducer.modalVisible}
        >
          <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: "#00000070" }}>
          <View
            style={{
              flex: 1,
              marginHorizontal: 10,
              marginVertical: 55,
              backgroundColor: "#fff"
            }}
          >
            <View
              style={{
                width: "100%",
                height: "90%",
                paddingHorizontal: 10,
                paddingTop: 5
              }}
            >
              {this.renderDetailsSwipe()}
            </View>
            <View
              style={{
                width: "100%",
                height: "10%",
                flexDirection: "row",
                alignItems: "flex-end"
              }}
            >
              <TouchableOpacity
                style={{
                  width: "50%",
                  height: "100%",
                  borderTopWidth: 1,
                  borderTopColor: "#E8E8E8",
                  borderRightWidth: 1,
                  borderRightColor: "#E8E8E8",
                  justifyContent: "center",
                  alignItems: "center"
                }}
                onPress={this.onPressInformationHandler}
              >
                  <Text style={{ fontSize: 16, color: OHConfig.OHColor, fontWeight: 'bold' }}>
                    {'Tìm hiểu thêm'}
                  </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  width: "50%",
                  height: "100%",
                  borderTopWidth: 1,
                  borderTopColor: "#E8E8E8",
                  justifyContent: "center",
                  alignItems: "center"
                }}
                onPress={this.onPressCloseHandler}
              >
                <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{'Đóng'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
        
      );
    } else {
      return null;
    }
  }
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    height: "100%",
  },
  slide1: {
    width: widthScreen,
    height: heightScreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slide2: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slide3: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: 'black',
    fontSize: 30,
    fontWeight: 'bold',
  },
  child: {
    height: heightScreen * 0.5,
    width: widthScreen,
    justifyContent: 'center'
  },
  text: {
    fontSize: 20,
    textAlign: 'center'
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

const OHPopupAdsRedux = connect(
  mapStateToProps,
  mapDispatchToProps
)(OHPopupAds);

module.exports = OHPopupAdsRedux;
AppRegistry.registerComponent("OHPopupAds", () => OHPopupAdsRedux);
