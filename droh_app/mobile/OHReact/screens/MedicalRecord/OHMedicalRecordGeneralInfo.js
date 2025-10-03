/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    StyleSheet,
    Dimensions,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Animated,
    Easing,
    PanResponder,
    Image,
    Modal,
    SafeAreaView,
    Platform,
    RefreshControl
} from 'react-native';
import { Calendar } from "react-native-calendars";
import { LocaleConfig } from "react-native-calendars";
import { Icon } from 'native-base';
var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
import OHMedicalRecordPatientInfo from './OHMedicalRecordPatientInfo';
import OHMedicalRecordOutExam from './OHMedicalRecordOutExam';
import OHMedicalRecordOutMedication from './OHMedicalRecordOutMedication';
import OHMedicalRecordTraditionalMedicines from './OHMedicalRecordTraditionalMedicines';
import OHMedicalRecordInExam from './OHMedicalRecordInExam';
import DatePicker from 'react-native-datepicker';
var OHNullScreen = require('../../component/OHNullScreen');
var moment = require('moment');
var OHModel = require("../../controls/OHModel");
import OHLoading from '../../component/OHLoading'; 

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

const WIDTH_CATA = widthScreen/3;
const HEIGHT_CATA = 60;

LocaleConfig.locales["vi"] = {
  monthNames: [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12"
  ],
  monthNamesShort: [
    "Thg 1",
    "Thg 2",
    "Thg 3",
    "Thg 4",
    "Thg 5",
    "Thg 6",
    "Thg 7",
    "Thg 8",
    "Thg 9",
    "Thg 10",
    "Thg 11",
    "Thg 12"
  ],
  dayNames: [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy"
  ],
  dayNamesShort: ["CN", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy"]
  // dayNamesShort: ['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'],
};

LocaleConfig.defaultLocale = "vi";

export default class OHMedicalRecordGeneralInfo extends Component {

    constructor(props){
        super(props);
        this.colorBackground = 'transparent';
        this.numberInput = 0;
        this.state = {
            dataCataJson: [{title: "Thông tin", _id: 0, urlImage: require('../../image/medicalrecord/information.png')},
              {title: "Khám ngoại trú", _id: 1, urlImage: require('../../image/medicalrecord/stethoscope.png')},
              {title: "Thuốc Ngoại trú", _id:2, urlImage: require('../../image/medicalrecord/medicine.png')},
            ],
            cataSelected: 0,
            isLoadingPatientInfo: true,
            isLoadingOutExam: true,
            isLoadingOutMedication: true,
            isLoadingExamination: true,
            isShowCategory: false,
            cateID : 0,
            cateName: '-',
            tabView: new Animated.Value(0),
            dataCate: [],
            profileItem: null,
            paraclinicalDetail: null,
            prescription: null,
            isShowCalendar: false,
            fromDate: null,
            toDate: null,
            isShowToCalendar: false,
        }

        this.refresh = this.refresh.bind(this);
        this.onPressLeftButton = this.onPressLeftButton.bind(this);
    }

    componentWillMount(){
      var today = new Date();
      //date=today.getFullYear() + "-"+ parseInt(today.getMonth()+1) +"-"+ today.getDate();
      let date= today.getDate() + "-"+ parseInt(today.getMonth()+1) +"-"+  + today.getFullYear();
      this.setState({fromDate: date, toDate: date});
      this.overwriteNavBar();
    }

    overwriteNavBar() {
      let { navigator } = this.props;
      if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
          var route = navigator.navigationContext.currentRoute;
          let currentRoutes = navigator.getCurrentRoutes();
          //route.rightButtonIcon = require("../../../image/healthtracking/ic_add_2.png");
          if(currentRoutes[2].name == 'OHMedicalRecordAuth'){
            route.onLeftButtonPress = this.onPressLeftButton;
          }
          console.log("navigator.getCurrentRoutes()[1]",navigator.getCurrentRoutes());
          //navigator.popToTop(navigator.getCurrentRoutes()[1]);
      }
    }

    onPressLeftButton(){
      let { navigator } = this.props;
      let currentRoutes = navigator.getCurrentRoutes();
      let length = currentRoutes.length;
      if(currentRoutes[2].name == 'OHMedicalRecordAuth'){
        navigator.popToRoute(currentRoutes[1]);
      }
    }

    async componentDidMount(){
      let is_view = this.props.parameters?.is_view;
      this.setState({dataCate: [], isLoadingExamination: true, isLoadingPatientInfo: true},()=>{
        this.getExamination(true);
        this.getProfile();
      })
    }

    formatDay(day){
      let arrDay = day.split('-');
      return arrDay[2] + '-' + arrDay[1] + '-' + arrDay[0];
    }

    getExamination = (notshowProgressBar) => {
      if(!notshowProgressBar){
          console.log('examination___show');
          if(this.ohView){
            this.ohView.showProgressBar();
          }
      }
      let {parameters} = this?.props ?? {};
      let profile = parameters?.profileItem;
      let patient_code = '';
      if(profile){
        patient_code = profile?.his_profile?.patient_code ?? '';
      }
      console.log("from-to",this.state.toDate,this.state.fromDate);
      let toDate = this.formatDay(this.state.toDate);
      let fromDate = this.formatDay(this.state.fromDate);
      let hospital = this.props.parameters?.hospital ?? '';
      // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/list-examination?patient_code=" 
      //   + patient_code + "&is_debug=1" + '&from=' + this.state.fromDate + '&to=' + this.state.toDate;
      // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/list-examination?patient_code=" 
      //   + patient_code + "" + '&from=' + this.state.fromDate + '&to=' + this.state.toDate;
      var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/list-examination?patient_code=" 
        + patient_code + "" + '&from=' + fromDate + '&to=' + toDate + '&source=' + hospital;
      if(this.numberInput == 0){
        // url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/list-examination?patient_code=" 
        // + patient_code + "&is_debug=1";
        // url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/list-examination?patient_code=" 
        // + patient_code;
        url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/list-examination?patient_code=" 
        + patient_code + '&source=' + hospital;
      }
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, "GET",(response) => {
        this.receivedExamination(response,notshowProgressBar);
      });
    };

    receivedExamination = (response,notshowProgressBar) => {
      if(!notshowProgressBar){
          console.log('examination___hide');
          if(this.ohView){
            this.ohView.hideProgressBar();
          }
      }
        if (response.result == "true") {
            let one_health_msg = response?.one_health_msg ?? []; 
            if(one_health_msg.length > 0){
              let arrTemp = [];
              for(var i = 0; i < response.one_health_msg.length; i++){
                arrTemp.push({...response.one_health_msg[i], typeId: i});
              }
              let cateName = OHModel.convertTime(new Date(arrTemp[0].created).getTime(), "dd/MM/YYYY - hh:mm") 
              let toDate = moment(new Date(arrTemp[0].created)).format('DD-MM-YYYY'); 
              let fromDate = moment(new Date(arrTemp[arrTemp.length - 1].created)).format('DD-MM-YYYY');
              console.log("isLDE2", this.numberInput);
              if(this.numberInput == 0){
                this.setState({
                  dataCate: arrTemp,
                  cateName: cateName,
                  cateID: 0,
                  fromDate: fromDate,
                  toDate: toDate,
                  isLoadingExamination: false,
                },()=>{
                  console.log("isLDE", this.state.isLoadingExamination);
                  this.getParaclinicalDetail(true);
                  this.getListPrescription(true);
                });
              }
              else{
                this.setState({
                  dataCate: arrTemp,
                  cateName: cateName,
                  cateID: 0,
                  isLoadingExamination: false
                },()=>{
                  console.log("isLDE1", this.state.isLoadingExamination);
                  this.getParaclinicalDetail();
                  this.getListPrescription();
                });
              }
            }else{
              this.setState({
                isLoadingOutExam: false,
                isLoadingOutMedication: false,
                isLoadingExamination: false,
                cateName: '-',
                paraclinicalDetail: null,
                prescription: null
              });
            }
        } else {
            this.setState({
                isLoadingOutExam: false,
                isLoadingOutMedication: false,
                isLoadingExamination: false,
                cateName: '-'
            });
        }
        this.numberInput = this.numberInput + 1;
    };

    getProfile = (notshowProgressBar) => {
      if(!notshowProgressBar){
        if(this.ohView){
          this.ohView.showProgressBar();
        }
      }
      let profileItem = this.props.parameters?.profileItem;
      let hospital = this.props.parameters?.hospital ?? '';
      let _id = profileItem?._id ?? '';
      let birthday = this.props.parameters?.birthday;
      
      // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/get-profile/"+_id+"?birthday=1" + "&is_debug=1" + '&source=' + hospital;
      var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/get-profile/"+_id+"?birthday=1" + '&source=' + hospital;
      if(birthday){
        url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/get-profile/"+_id+"?birthday=" + birthday + '&source=' + hospital;
      }
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedProfile(response,notshowProgressBar) });
    };

    receivedProfile = (response,notshowProgressBar) => {
      if(!notshowProgressBar){
        if(this.ohView){
          this.ohView.hideProgressBar();
        }
      }
        if (response.result == "true" && response.one_health_msg ) {
            let one_health_msg = response?.one_health_msg;
            if(one_health_msg.length != 0){
              this.setState({
                profileItem: one_health_msg,
                isLoadingPatientInfo: false,
              })
            }else{
              this.setState({
                profileItem: null,
                isLoadingPatientInfo: false,
              })
            }
        } else {
            this.setState({
              isLoadingPatientInfo: false
            });
        }
    };

    onErrorParaclinicalDetail(error){
      console.log("error__",error);
    }

    getParaclinicalDetail = (notshowProgressBar) => {
      if(!notshowProgressBar){
          console.log('Paraclinical___show');
          if(this.ohView){
            this.ohView.showProgressBar();
          }
      }
      let ticket_id = '';
      console.log("tiketID__",this.state.dataCate);
      if(this.state.dataCate && this.state.dataCate.length != 0){
        ticket_id = this.state?.dataCate?.[this.state.cateID].ticket_id;
      }
      let hospital = this.props.parameters?.hospital ?? '';
      // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/paraclinical/" + ticket_id + "?is_debug=1";
      var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/paraclinical/" + ticket_id + '?source=' + hospital;
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, "GET", this.receivedParaclinicalDetail,(response) => {
        this.onErrorParaclinicalDetail(response,notshowProgressBar)
      });
    };

    receivedParaclinicalDetail = (response,notshowProgressBar) => {
        console.log("receivedParaclinicalDetail",response);
        if(!notshowProgressBar){
            console.log('Paraclinical___hide');
            if(this.ohView){
              this.ohView.hideProgressBar();
            }
        }
        if (response.result == "true" && response.one_health_msg ) {
            let one_health_msg = response?.one_health_msg;
            if(one_health_msg.length !== 0){
              this.setState({
                paraclinicalDetail: response.one_health_msg,
                isLoadingOutExam: false,
              })
            }else{
              this.setState({
                paraclinicalDetail: null,
                isLoadingOutExam: false,
              })
            }
        } else {
            this.setState({
              isLoadingOutExam: false,
            });
        }
    };

    getListPrescription = (notshowProgressBar) => {
      if(!notshowProgressBar){
          console.log('Prescription___show');
          if(this.ohView){
            this.ohView.showProgressBar();
          }
      }
      let ticket_id = '';
      if(this.state.dataCate && this.state.dataCate.length != 0){
        ticket_id = this.state?.dataCate?.[this.state.cateID].ticket_id;
      }
      let {parameters} = this.props;
      let profile = parameters?.profileItem;
      let patient_code = '';
      if(profile){
        patient_code = profile?.his_profile?.patient_code ?? '';
      }
      let hospital = this.props.parameters?.hospital ?? '';
      // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/prescription/list-by-ticket?patient_code="+patient_code+"&ticket_id=" + ticket_id + "&is_debug=1";
      // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/prescription/list-by-ticket?patient_code="+patient_code+"&ticket_id=" + ticket_id ;
      var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/prescription/list-by-ticket?patient_code="+ patient_code +"&ticket_id=" + ticket_id + '&source=' + hospital;
      var _body = {};
      OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedListPrescription(response,notshowProgressBar) });
    };

    receivedListPrescription = (response,notshowProgressBar) => {
        if(!notshowProgressBar){
            console.log('Prescription___hide');
            if(this.ohView){
              this.ohView.hideProgressBar();
            }
        }
        console.log("receivedListPrescription__",response);
        if (response.result == "true" && response.one_health_msg ) {
            let one_health_msg = response?.one_health_msg;
            if(one_health_msg.length != 0){
              this.setState({
                prescription: response.one_health_msg,
                isLoadingOutMedication: false,
              })
            }else{
              this.setState({
                prescription: null,
                isLoadingOutMedication: false,
              })
            }
        } else {
            this.setState({
              isLoadingOutMedication: false
            });
        }
    };

    componentWillUnmount(){
    }
    

    renderContent(){
        if (this.state.cataSelected == 0) {
            return this.renderContent1();
        } else if (this.state.cataSelected == 1) {
            return this.renderContent2();
        } else if (this.state.cataSelected == 2) {
            return this.renderContent3();
        } 
        return null;
    }

    renderContent1(){
        console.log("this.props",this.props);
        let profileItem = this.state?.profileItem;
        console.log("renderContent1__",profileItem);
        return (
            <OHMedicalRecordPatientInfo
              isLoading = {this.state.isLoadingPatientInfo}
              profile={profileItem}
              getProfile = {this.getProfile}
            />
        )
    }

    renderContent2(){
        let paraclinicalDetail = this.state?.paraclinicalDetail;
        return (
            <OHMedicalRecordOutExam
              isLoading = {this.state.isLoadingOutExam}
              paraclinicalDetail={paraclinicalDetail}
              navigator={this.props.navigator}
              getParaclinicalDetail = {()=> {
                this.setState({paraclinicalDetail: null, isLoadingOutExam: true},()=>{
                  this.getParaclinicalDetail();
                })
              }}
            />
        )
    }

    renderContent3(){
        let prescription = this.state?.prescription;
        return (<OHMedicalRecordOutMedication
            isLoading = {this.state.isLoadingOutMedication}
            prescription = {prescription}
            getListPrescription = {()=> {
              this.setState({prescription: null, isLoadingOutMedication: true},()=>{
                this.getListPrescription();
              })
            }}
        />)
    }

    renderCata() {
        var view = [];
        if (this.state.dataCataJson) {
          for (var i in this.state.dataCataJson) {
            let widthCataItem = WIDTH_CATA;
            view.push(this.renderCataItem(this.state.dataCataJson[i],widthCataItem));
          }
          return (
            <ScrollView
              ref={ref => (this.scrollViewCata = ref)}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              style={{ backgroundColor: 'white' }}
            >
              {view}
            </ScrollView>
          );
        }
      }
    
      renderCataItem(data,widthCataItem) {
        let urlImage = data?.urlImage ?? require('../../image/medicalrecord/information.png');
        return (
          <View
            key={"cataItem" + data._id}
            style={{
              flexDirection: "column",
              height: HEIGHT_CATA,
              width: widthCataItem,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <TouchableOpacity
              style={{
                position: 'absolute',
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: 'transparent',
                marginTop: 7,
              }}
              
              onPress={() => {
                this.colorBackground = '#99999930';
                Animated.timing(this.state.tabView, {
                  toValue: (widthScreen / 3) * data._id,
                  duration: 100
                }).start();
                this.setState({cataSelected: data._id },()=>{
                })
              }}
            >
              <Image style={{width: 24, height: 24, tintColor: this.state.cataSelected === data._id
                        ? OHConfig.OHColor
                        : OHConfig.secondTextColor}} source={urlImage} />
              <Text
                numberOfLines={1}
                style={{
                  width: widthCataItem,
                  height: 25,
                  marginTop: 2,
                  color:
                    this.state.cataSelected === data._id
                      ? OHConfig.OHColor
                      : OHConfig.secondTextColor,
                  textAlign: "center",
                  fontSize: 14
                }}
              >
                {data.title}
              </Text>
            </TouchableOpacity>
          </View>
        );
      }

      renderFilter() {
            return (
                <View style={{ width: '100%', flexDirection: 'column', backgroundColor: 'white', paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}>
                    <View style={{ flexDirection: 'row' }}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Từ ngày'}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                              <DatePicker
                                  date={this.state.fromDate}
                                  mode="date"
                                  style={{ flex: 1, marginLeft: 5 }}
                                  customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
                                  format="DD-MM-YYYY"
                                  maxDate= {this.state.toDate}
                                  confirmBtnText="Confirm"
                                  cancelBtnText="Cancel"
                                  onDateChange={(date) => {
                                    console.log("onDatePicker_",date);
                                    this.setState({fromDate: date, dataCate: [], isLoadingExamination: true},()=>{
                                      
                                      this.getExamination();
                                    })
                                  }}
                                />
                            </View>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginLeft: 20 }}>
                            <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Đến ngày'}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                <DatePicker
                                  date={this.state.toDate}
                                  mode="date"
                                  style={{ flex: 1, marginLeft: 5 }}
                                  customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
                                  format="DD-MM-YYYY"
                                  minDate={this.state.fromDate}
                                  confirmBtnText="Confirm"
                                  cancelBtnText="Cancel"
                                  onDateChange={(date) => {
                                    this.setState({toDate: date, dataCate: [], isLoadingExamination: true},()=>{
                                      this.getExamination();
                                    })
                                  }}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            );
        }

      renderModalCategory() {
        let toDate = moment(new Date(this.state.toDate)).format('DD-MM-YYYY'); // 11 - 10 - 2019
        let fromDate = moment(new Date(this.state.fromDate)).format('DD-MM-YYYY'); // 11 - 10 - 2019
        let lengthExamination = this.state?.dataCate ?? [];
        lengthExamination = lengthExamination.length;
        let lengthEx = '';
        if(lengthExamination > 0){
          lengthEx = `Bạn có ${lengthExamination} đợt khám.`
        }
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={this.state.isShowCategory}
                onRequestClose={() => { }}>
                <SafeAreaView style={styles.container}>
                    <View style={{ flex:1 ,flexDirection: 'column', backgroundColor: 'white', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <View style={{ width: 20 }}></View>
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Đợt khám'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.setState({
                                    isShowCategory: false
                                });
                            }}>
                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1}}>
                            <View style={{ width: '100%', alignItems:'center', height: 80, flexDirection: 'row', justifyContent:'space-around', borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth}}>
                              {/* <Text>Từ</Text>
                              <TouchableOpacity 
                              style={{width: 120, justifyContent:'center', alignItems:'center', height: 40, backgroundColor:OHConfig.OHColor, borderRadius: 10}}
                              onPress={()=>{
                                this.setState({isShowCalendar: true});
                              }}>
                                <Text style={{fontWeight: 'bold', color:'white'}}>{fromDate}</Text>
                              </TouchableOpacity>
                              <Text>Đến</Text>
                              <TouchableOpacity 
                                style={{width: 120, justifyContent:'center', alignItems:'center',backgroundColor:OHConfig.OHColor, height: 40, borderRadius: 10}}
                                onPress={()=>{
                                  this.setState({isShowToCalendar: true});
                                  }}
                                >
                                <Text style={{fontWeight: 'bold', color:'white'}}>{toDate}</Text>
                              </TouchableOpacity> */}
                              {this.renderFilter()}
                            </View>
                            <View style={{ width: '100%', alignItems:'center', height: 25, flexDirection: 'row', justifyContent:'space-around', borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth}}>
                              <Text style={{fontSize: 12}}>{lengthEx}</Text>
                            </View>
                            {this.renderExamination()}
                        </View>
                    </View>
                </SafeAreaView>
            </Modal>
        );
    }

    recordOfExamination(){
        return(
            <View style={{ backgroundColor:'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 20, borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                <Text style={styles.name}>Đợt khám</Text>
                <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'row', borderColor: OHConfig.borderColor, borderWidth: 1, paddingHorizontal: 10, alignItems: 'center', marginLeft: 10}} onPress={() => this.onPressOpenCategory()}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{this.state.cateName}</Text>
                    </View>
                    <Image style={{ width: 16, height: 16, tintColor: OHConfig.textColor }} source={require('../../image/promotion/ic_down_arrow.png')} />
                </TouchableOpacity>
            </View>
        )
    }

    refresh(){
      this.setState({dataCate: [], isLoadingExamination: true},()=>{
        this.getExamination();
      })
    }

    renderRefreshControl = () => {
        console.log("isLoadingExamination__",this.state.isLoadingExamination);
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoadingExamination}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", "#4d4d4d", "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    };

    renderEmpty() {
        return (
            <ScrollView  contentContainerStyle={{width: widthScreen, height: heightScreen, backgroundColor: OHConfig.backgroundColor }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen style={{flex:1}} text={'Không tìm thấy dữ liệu!. Vui lòng thử lại.'} />
            </ScrollView>
        );
    }

    renderLoading = () => {
      return <OHLoading key={'ldGeneralInfo'} type={2} text={"Đang tải dữ liệu ..."} />;
    };

    renderExamination() {
        let dataCate = this.state.dataCate;
        let examinationItem = [];
        let view = [];
        if (dataCate.length > 0) {
          if (dataCate && dataCate.length > 0) {
            for (var i in dataCate) {
              examinationItem.push(this.renderExaminationItem(dataCate[i]));
            }
          }
          view.push(
            <ScrollView style={{ flex: 1 }}>
                {examinationItem}
            </ScrollView>
          )
        } else if(this.state.isLoadingExamination) {
            view.push(this.renderLoading());
        }else {
          view.push(this.renderEmpty());
        }
        
        return view
    }

    onPressCategoryItem(data) {
      let {created} = data;
      let examDay = OHModel.convertTime(new Date(created).getTime(), "dd/MM/YYYY - hh:mm") 
        this.setState({
            cateID: data.typeId,
            cateName: examDay,
            isShowCategory: false,
            isLoadingOutExam: true,
            isLoadingOutMedication: true,
            paraclinicalDetail: null,
        }, () => {
            setTimeout(()=>{
              this.getParaclinicalDetail();
              this.getListPrescription()
            },500);
        });
    }

    renderExaminationItem(data) {
        let {created} = data;
        let examDay = OHModel.convertTime(new Date(created).getTime(), "dd/MM/YYYY - hh:mm") 
        let typeId = created;
        return (
            <View key={'tp' + typeId} style={{ flexDirection: 'column', width: widthScreen, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressCategoryItem(data)}>
                    <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{examDay}</Text>
                    {
                        (this.state.cateID === data.typeId) ? (
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                        ) : null
                    }
                </TouchableOpacity>
            </View>
        );
    }

    onPressOpenCategory(){
        this.setState({isShowCategory: true});
    }

    renderArrowHandler(direction){
      if(direction == 'left'){
        return <Image
            style={{
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: 20,
              width: 20
            }}
            source={require("../../image/home/icon_previous.png")}
          />
      }
      else if(direction == 'right'){
        return <Image
            style={{
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: 20,
              width: 20
            }}
            source={require("../../image/home/icon_next.png")}
          />
      }
    }

    modalFromCalendar(){
      return(
        <Modal
            animationType="slide"
            transparent={true}
            visible={this.state.isShowCalendar}
            onRequestClose={() => { }}>
            <SafeAreaView style={{flex:1, backgroundColor: '#00000090', justifyContent:'center', alignItems:'center'}}>
                <View style={{ width: '80%', height: '50%', flexDirection: 'column', backgroundColor: 'white'}}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <View style={{ width: 20 }}></View>
                        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Chọn thời gian'}</Text>
                        </View>
                        <TouchableOpacity onPress={() => {
                            this.setState({
                                isShowCalendar: false
                            });
                        }}>
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: '100%', height: '90%' }}>
                        <DatePicker
                          style={{width: 200}}
                          date={this.state.date}
                          mode="date"
                          placeholder="select date"
                          format="YYYY-MM-DD"
                          minDate="2016-05-01"
                          maxDate="2016-06-01"
                          confirmBtnText="Confirm"
                          cancelBtnText="Cancel"
                          customStyles={{
                            dateIcon: {
                              position: 'absolute',
                              left: 0,
                              top: 4,
                              marginLeft: 0
                            },
                            dateInput: {
                              marginLeft: 36
                            }
                            // ... You can check the source to find the other keys.
                          }}
                          onDateChange={(date) => {this.setState({date: date})}}
                        />
                        {/* <Calendar
                          current={this.state.fromDate}
                          maxDate={this.state.toDate}
                          onDayPress={(day) => {
                            this.setState({fromDate: day.dateString, isShowCalendar: false, isLoadingExamination: true},()=>{
                              if (this.ohView && this.state.isLoadingExamination) {
                                this.ohView.showProgressBar();
                              }
                              this.getExamination();
                            })
                          }}
                          markedDates={{[this.state.fromDate]: {selected: true, disableTouchEvent: true, selectedDotColor: 'orange'}}}
                          onDayLongPress={(day) => {console.log('selected day', day)}}
                          monthFormat={'yyyy MM'}
                          onMonthChange={(month) => {console.log('month changed', month)}}
                          hideArrows={false}
                          renderArrow={this.renderArrowHandler}
                          hideExtraDays={true}
                          disableMonthChange={true}
                          firstDay={1}
                          hideDayNames={true}
                          showWeekNumbers={true}
                        /> */}
                    </View>
                </View>
            </SafeAreaView>
        </Modal>
      )
    }

    modalToCalendar(){
      return(
        <Modal
            animationType="slide"
            transparent={true}
            visible={this.state.isShowToCalendar}
            onRequestClose={() => { }}>
            <SafeAreaView style={{flex:1, backgroundColor: '#00000090', justifyContent:'center', alignItems:'center'}}>
                <View style={{ width: '80%', height: '50%', flexDirection: 'column', backgroundColor: 'white'}}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <View style={{ width: 20 }}></View>
                        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Chọn thời gian'}</Text>
                        </View>
                        <TouchableOpacity onPress={() => {
                            this.setState({
                                isShowToCalendar: false
                            });
                        }}>
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                        </TouchableOpacity>
                    </View>
                    <View style={{  width: '100%', height: '90%'}}>
                        <Calendar
                          current={this.state.toDate}
                          minDate={this.state.fromDate}
                          onDayPress={(day) => {
                            this.setState({toDate: day.dateString, isShowToCalendar: false},()=>{
                              this.getExamination();
                            })
                          }}
                          markedDates={{[this.state.toDate]: {selected: true, disableTouchEvent: true, selectedDotColor: 'orange'}}}
                          onDayLongPress={(day) => {console.log('selected day', day)}}
                          monthFormat={'yyyy MM'}
                          onMonthChange={(month) => {console.log('month changed', month)}}
                          hideArrows={false}
                          renderArrow={this.renderArrowHandler}
                          hideExtraDays={true}
                          disableMonthChange={true}
                          firstDay={1}
                          hideDayNames={true}
                          showWeekNumbers={true}
                        />
                    </View>
                </View>
            </SafeAreaView>
        </Modal>
      )
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{width: '100%', height: 60}}>
                    {this.recordOfExamination()}
                </View>
                <View style={{width: '100%', height: 60}}>
                    {this.renderCata()}
                    <View
                      style={{
                        width: widthScreen,
                        height: 3,
                        backgroundColor: OHConfig.backgroundColor,
                        alignItems: "flex-start",
                        justifyContent: "flex-start"
                      }}
                    >
                      <Animated.View
                        style={{
                          width: widthScreen / 3,
                          height: 3,
                          marginLeft: this.state.tabView,
                          backgroundColor: OHConfig.OHColor
                        }}
                      />
                </View>
                </View>
                <View style={{width: '100%', height: '90%'}}
                >
                    {this.renderContent()}
                </View>
                {this.renderModalCategory()}
                {this.modalFromCalendar()}
                {this.modalToCalendar()}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
});

