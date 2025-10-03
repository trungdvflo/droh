/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:45 AM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    Image,
    Platform
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');

var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHSubclinicalResult = createReactClass({
    doctorID:0,

    getDefaultProps: function () {
        return {

        };
    },

    getInitialState: function () {
        return {
            listPhysic: [],
            pacResult: {},
            itemSubclinicalDetails: {}
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.KET_QUA_CHI_DINH_CAN_LAM_SANG,{note: FacebookAppEventKeys.CLS}) 
        tracker.trackScreenView('Kết quả chỉ định cận lâm sàng');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.sendMsgToBackendSubclinicalResult();
        }, 500);
    },

    componentWillUnmount: function () {

    },

    sendMsgToBackendSubclinicalResult: function() {
        var id = "";
        if(this.props.parameters && this.props.parameters.id) {
            id = this.props.parameters.id;
        }

        //Test
        // id = "5951cff35a0d3d15a450a1eb";

        var url = OHConfig.ohDomain + '/paraclinical/' + id;
        //var url = OHConfig.ohDomainMedicalRecord + '/his_api/sync_his/paraclinical/' + id + '&source=hong_duc' + '&is_debug=1';
        //var url = OHConfig.ohDomainMedicalRecord + '/his_api/sync_his/paraclinical/' + id + '&source=hong_duc';
        var _body = {};
        console.log("[React] _body: "+ JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSubclinicalResult);
    },

    onDataReceivedSubclinicalResult: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg[0]) {
                this.setState({
                    itemSubclinicalDetails: responseData.one_health_msg[0],
                    listPhysic: responseData.one_health_msg[0].Subclinical
                });
            }
        }
        if(this.ohView){
            this.ohView.hideProgressBar();
        }
    },

    onPressResultImage() {

        var images = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.risData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.risData.images && this.state.itemSubclinicalDetails.services[0].pac_result.risData.images.length > 0) ? this.state.itemSubclinicalDetails.services[0].pac_result.risData.images : [];

        if(this.props.navigator){
            this.props.navigator.push({
                title: "Hình ảnh chi tiết",
                name: 'OHSubclinicalResultImage',
                component: require('./OHSubclinicalResultImage'),
                passProps:{
                    parameters:{
                        images: images
                    }
                },
            });
        }
    },

    onPressResultPdfRis(item) {

        var pdf = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.risData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.risData.reportUrl) ? this.state.itemSubclinicalDetails.services[0].pac_result.risData.reportUrl : {};

        if(Platform.OS === 'android') {
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "File chi tiết",
                    name: 'OHSubclinicalResultFile',
                    component: require('./OHSubclinicalResultFile'),
                    passProps:{
                        parameters:{
                            pdf: pdf
                        }
                    },
                });
            }
        } else {
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "File chi tiết",
                    name: 'OHSubclinicalResultFileWeb',
                    component: require('./OHSubclinicalResultFileWeb'),
                    passProps:{
                        parameters:{
                            pdf: pdf
                        }
                    },
                });
            }
        }
    },

    onPressResultPdfLab(item) {

        var pdf = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.labData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.labData.reportUrl) ? this.state.itemSubclinicalDetails.services[0].pac_result.labData.reportUrl : {};

        if(Platform.OS === 'android') {
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "File chi tiết",
                    name: 'OHSubclinicalResultFile',
                    component: require('./OHSubclinicalResultFile'),
                    passProps:{
                        parameters:{
                            pdf: pdf
                        }
                    },
                });
            }
        } else {
            if(this.props.navigator){
                this.props.navigator.push({
                    title: "File chi tiết",
                    name: 'OHSubclinicalResultFileWeb',
                    component: require('./OHSubclinicalResultFileWeb'),
                    passProps:{
                        parameters:{
                            pdf: pdf
                        }
                    },
                });
            }
        }
    },

    onPressAdd: function(_item) {
        var userId = "";
        if(_item && _item.patient && _item.patient._id) {
            userId = _item.patient._id;
        }
        var type = 1;
        var roomId = "";
        if(_item.call_history != null) {
            type = 1;
            if(_item && _item.call_history && _item.call_history.room) {
                roomId = _item.call_history.room;
            }
        } else {
            type = 2;
            if(_item && _item.room) {
                roomId = _item.room;
            }
        }
        var data = {
            roomId: roomId,
            userId: userId,
            type: type,
        };
        OHContext.startActivity("OHMedicalRoot", data);
    },

    // send notification for Patient
    onPressSendNoti(){
        // var doctorId = this.state.itemSubclinicalDetails.doctor._id
        if(this.ohView){
          this.ohView.showProgressBar();
        }
        var patientId = this.state.itemSubclinicalDetails.patient._id
        var url = OHConfig.ohDomain + '/firebase-token/requestCallback';
          var _body = {
                "doctor": this.state.itemSubclinicalDetails.doctor._id,
                "patient": patientId
          };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived)
    },

    onDataReceived: function(responseData) {

        if (responseData.result == "true") {
            if(this.ohView){
                this.ohView.hideProgressBar();
                if (this.ohView) {
                    this.ohView.showAlert(
                "Thành công",
                "Đã gửi thông báo cho bệnh nhân thành công!",
                ["ĐỒNG Ý"],
                (selectedIndex)=>{
                    if (selectedIndex == 0) {
                        console.log("dismiss popup")
                    }
                }
              );}
            }
            if(this.props.parameters.callback) {
                this.props.parameters.callback();
            };
        }
        else {
            // this.setState({
            //     showError: true,
            //     descError: responseData.error.description
            // });
            if(this.ohView){
              this.ohView.hideProgressBar();
              if (this.ohView) {
                    this.ohView.showAlert(
                "Thành công",
                "Đã gửi thông báo cho bệnh nhân thành công!",
                ["ĐỒNG Ý"],
                (selectedIndex)=>{
                    if (selectedIndex == 0) {
                        console.log("dismiss popup")
                    }
                }
              );}
            }
        }
    },

    renderButton: function() {

        var images = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.risData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.risData.images  && this.state.itemSubclinicalDetails.services[0].pac_result.risData.images.length > 0) ? true : false;

        var pdfRis = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.risData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.risData.reportUrl) ? true : false;

        var pdfLab = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.labData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.labData.reportUrl) ? true : false;

        var view = [];

        if(images) {
            view.push(<View style={{marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <TouchableOpacity onPress={() => this.onPressResultImage(this.state.itemSubclinicalDetails)} style={{height: 60, width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                              <Image style={{width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/subclinical/ic_picture.png')} />
                              <Text style={{marginLeft: 10, color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Xem hình ảnh chi tiết"}</Text>
                          </View>
                          <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/subclinical/ic_next_red.png')} />
                      </TouchableOpacity>
                  </View>);
        }
        if(pdfRis) {
            view.push(<View style={{marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <TouchableOpacity onPress={() => this.onPressResultPdfRis(this.state.itemSubclinicalDetails)} style={{height: 60, width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                              <Image style={{width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/subclinical/ic_pdf.png')} />
                              <Text style={{marginLeft: 10, color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Xem file chi tiết"}</Text>
                          </View>
                          <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/subclinical/ic_next_red.png')} />
                      </TouchableOpacity>
                  </View>);
        }

        if(pdfLab) {
            view.push(<View style={{marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <TouchableOpacity onPress={() => this.onPressResultPdfLab(this.state.itemSubclinicalDetails)} style={{height: 60, width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                              <Image style={{width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/subclinical/ic_pdf.png')} />
                              <Text style={{marginLeft: 10, color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Xem file chi tiết"}</Text>
                          </View>
                          <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/subclinical/ic_next_red.png')} />
                      </TouchableOpacity>
                  </View>);
        }

        return view;
    },

    render() {

        var commentLab = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.labData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.labData.comment) ? this.state.itemSubclinicalDetails.services[0].pac_result.labData.comment : "";
        var conclusionLab = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.labData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.labData.conclusion) ? this.state.itemSubclinicalDetails.services[0].pac_result.labData.conclusion : "";
         var descriptionLab = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.labData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.labData.description) ? this.state.itemSubclinicalDetails.services[0].pac_result.labData.description : "";
                
        
        var conclusionRis = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.risData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.risData.conclusion) ? this.state.itemSubclinicalDetails.services[0].pac_result.risData.conclusion : "";
        var descriptionRis = (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0] &&
            this.state.itemSubclinicalDetails.services[0].pac_result && this.state.itemSubclinicalDetails.services[0].pac_result.risData &&
            this.state.itemSubclinicalDetails.services[0].pac_result.risData.description) ? this.state.itemSubclinicalDetails.services[0].pac_result.risData.description : "";

        return (
            <OHView ref={ref => {
                this.ohView = ref;
            }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    {
                        (commentLab) ? (<View>
                                            <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                                                <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>PHẦN NHẬN XÉT</Text>
                                            </View>
                                            <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                                                <Text>
                                                    {commentLab}
                                                </Text>
                                            </View>
                                        </View>) : null
                    }
                    {
                        (conclusionLab) ? (<View>
                                            <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                                                <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>PHẦN KẾT LUẬN</Text>
                                            </View>
                                            <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                                                <Text>
                                                    {conclusionLab}
                                                </Text>
                                            </View>
                                        </View>) : null
                    }
                    {
                        (descriptionLab) ? (<View>
                                            <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                                                <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>PHẦN MÔ TẢ</Text>
                                            </View>
                                            <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                                                <Text>
                                                    {descriptionLab}
                                                </Text>
                                            </View>
                                        </View>) : null
                    }
                    {
                        (conclusionRis) ? (<View>
                                              <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                                                  <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>PHẦN KẾT LUẬN</Text>
                                              </View>
                                              <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                                                  <Text>
                                                      {conclusionRis}
                                                  </Text>
                                              </View>
                                          </View>) : null
                    }
                    {
                        (descriptionRis) ? (<View>
                                                <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                                                    <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>PHẦN MÔ TẢ</Text>
                                                </View>
                                                <View style={{paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', flex: 1, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                                                    <Text>
                                                        {descriptionRis}
                                                    </Text>
                                                </View>
                                            </View>) : null
                    }
                    {this.renderButton()}
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerView: {
        flex: 1,
        backgroundColor: 'white',
        alignItems:'stretch',
        flexDirection:'column'
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let {parameters, navigator, REACT_DEFAULT} = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHSubclinicalResult',
                name: 'OHSubclinicalResult',
                component: OHSubclinicalResult,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor}/>
            );
        } else if (navigator) {
            return <OHSubclinicalResult navigator={navigator} parameters={parameters}/>;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
