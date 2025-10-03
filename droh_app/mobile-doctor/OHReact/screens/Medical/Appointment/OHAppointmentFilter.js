/**
 * Created by Hieu Le
 * 09/01/2017
 * @flow
 */

import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions,
  ScrollView,
  NativeModules,
  ListView,
  RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import PropTypes from 'prop-types';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');

var OHNullScreen = require('../../../component/OHNullScreen');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');
// import DatePickerRoot from 'react-native-datepickerroot';
import DatePicker from 'react-native-datepicker';

var createReactClass = require('create-react-class');

var OHAppointmentFilter = createReactClass({

  getInitialState: function () {
      return {
        status: this.props.parameters.appointmentStatus,
        ohDate: this.props.parameters.dateFilterText,
        listDistrict: [],
        district: this.props.parameters.selectedDistrict,
        textDistrict: this.props.parameters.districtFilterText,
        textStatus: '',
        isLoading: true,
        doctorId: ''
      };
  },

  componentWillMount: function() {
    this.overwriteNavBar()
  },

  componentDidMount: function() {
    if(this.ohView && this.state.isLoading){
      this.ohView.showProgressBar();
    }
    setTimeout(() => {
      this.getAppointmentDistricts()
    }, 500);
  },

  getAppointmentDistricts: async function() {
    // AsyncStorage.getItem("ID").then((result) => {
    //   this.setState({
    //     doctorId: result,
    //   }, () => {
    //     var url = OHConfig.ohDomain + '/appointments/district?doctor=' + this.state.doctorId
    //     var _body = {}
    //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedAppointmentDistrict)
    //   })
    // }).done();
    try {
      const result = await AsyncStorage.getItem('ID')
        this.setState({
          doctorId: result,
        }, () => {
          var url = OHConfig.ohDomain + '/appointments/district?doctor=' + this.state.doctorId
          var _body = {}
          OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedAppointmentDistrict)
        })
    } catch(e) {
      // error reading value
    }
  },

  onDataReceivedAppointmentDistrict: function(responseData) {
    if(this.ohView){
      this.ohView.showProgressBar();
    }
    var listDistrict = []
    if(responseData.result == 'true') {
      if(responseData.one_health_msg) {
        for(var i in responseData.one_health_msg) {
          listDistrict.push({
            district_id: responseData.one_health_msg[i].district_id,
            vi_name: responseData.one_health_msg[i].vi_name,
            en_name: responseData.one_health_msg[i].en_name,
            text: responseData.one_health_msg[i].vi_name,
            id: responseData.one_health_msg[i]._id,
            value: responseData.one_health_msg[i].district_id,
          })
        }
        this.setState({
          listDistrict: listDistrict,
          isLoading: false
        })
        if(this.ohView && !this.state.isLoading){
          this.ohView.hideProgressBar();
        }
      }
    } else {
      console.log("Khong load dc danh sach Quận")
      setTimeout(() => {
        this.setState({isLoading: false})
      }, 500);
    }
  },

  overwriteNavBar: function() {
    let {navigator, parameters} = this.props;
    let currentRoute = navigator.navigationContext.currentRoute;
    if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
        var route = navigator.navigationContext.currentRoute;
        currentRoute.onRightButtonPress = this.onRightButtonPress;
        currentRoute.rightButtonIcon = require("../../../image/navigation/ic_filter_clear.png");
        currentRoute.onLeftButtonPress = this.onLeftButtonPress;
    }
  },

  onRightButtonPress: function() {
    this.setState({
      status: -1,
      ohDate: '',
      district: -1,
    })
  },

  onLeftButtonPress: function() {
    if(this.props.parameters.onFilterChange)
        this.props.parameters.onFilterChange(this.state.status, this.state.ohDate, this.state.district, this.state.textDistrict);
    if(this.props.navigator)
        this.props.navigator.pop();
  },

  onSelectedDistrict: function(value, text) {
    if(!this.state.listDistrict || this.state.listDistrict.length == 0) {
      this.ohView.showAlertBarMessage('Bạn chưa có lịch khám nào!')
    } else {
      this.setState({
        district: value,
        textDistrict: text
      })
    }
  },

  onSelectedStatus: function(value, text) {
    this.setState({
      status: value,
      textStatus: text
    });
  },

  render() {
    return(
      <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
        <ScrollView style={{backgroundColor: 'white'}}>
        {
          <View style={{flex:1}}>
            <View style={{marginTop:10,width: widthScreen - OHConfig.marginHorizontalApp*2, marginHorizontal: OHConfig.marginHorizontalApp}}>
              <OHSelect text={'Theo trạng thái'} list={OHConfig.statusList} valueSelected={this.state.status} navigator={this.props.navigator}
                onSelected={(v, t) => this.onSelectedStatus(v, t)}
              />
            </View>
            <DatePicker
              style={{
                  backgroundColor:'white',
                  marginTop:10,
                  width: widthScreen - OHConfig.marginHorizontalApp*2,
                  marginHorizontal: OHConfig.marginHorizontalApp
              }}
              date={this.state.ohDate}
              mode="date"
              placeholder="Theo ngày"
              format="DD/MM/YYYY"
              minDate="01/01/1900"
              maxDate={OHModel.convertTime(OHModel.getCurrentTotalMiliSecondsNextYear(),"dd/MM/YYYY")}
              confirmBtnText="Chọn"
              cancelBtnText="Huỷ"
              customStyles={{
                  dateIcon: {
                      position: 'absolute',
                      left: 0,
                      top: 4,
                      marginLeft: 0
                  },
                  dateInput: {
                      backgroundColor:'transparent',
                      marginLeft: 36
                  }
                  // ... You can check the source to find the other keys.
              }}
              onDateChange={(date) => {this.setState({ohDate: date})}}
            />
            {
              <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10}}>
                <OHSelect text={'Theo Quận/Huyện'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator}
                  onSelected={(v, t) => this.onSelectedDistrict(v, t)}
                />
              </View>
            }
            {
              // <TouchableOpacity
              //   style={{flex:1, width:150, marginTop: 40, alignSelf: 'center'}}
              //   onPress={() => this.onUpdateStatus()}>
              //   <View style={styles.buttonView}>
              //     <Text>Đồng ý</Text>
              //   </View>
              // </TouchableOpacity>
            }
          </View>
          // <View style={styles.itemView}>
          //   <View style={{flex:1}}>
          //     <Text style={{fontSize: 15}}>Theo ngày</Text>
          //   </View>
          //   <View style={{flex:2}}>
          //     <DatePickerRoot
          //       style={{width: 200}}
          //       date={this.state.ohDate}
          //       mode="date"
          //       placeholder="Chọn ngày"
          //       format="DD-MM-YYYY"
          //       minDate="01/01/1900"
          //       maxDate={OHModel.convertTime(OHModel.getCurrentTotalMiliSeconds(),"dd/MM/YYYY")}
          //       confirmBtnText="Đồng Ý"
          //       cancelBtnText="Huỷ"
          //       customStyles={{
          //         // dateIcon: {
          //         //   position: 'absolute',
          //         //   left: 0,
          //         //   top: 4,
          //         //   marginLeft: 0
          //         // },
          //         // dateInput: {
          //         //   marginLeft: 36
          //         // }
          //         // ... You can check the source to find the other keys.
          //       }}
          //       onDateChange={(date) => {this.setState({ohDate: date})}}
          //     />
          //   </View>
          // </View>
          // <View style={{height:1, backgroundColor: '#E6E6E6'}}/>
          // <View style={styles.itemView}>
          //   <View style={{flex:1}}>
          //     <Text style={{fontSize: 15}}>Theo địa điểm</Text>
          //   </View>
          //   <View style={{flex:2}}>
          //     <OHSelect text={'Chọn quận'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator}
          //               // onSelected={(v, t) => this.onSelectedProvince(v, t)}
          //               />
          //   </View>
          //   <View style={{height:1, backgroundColor: '#E6E6E6'}}/>
          // </View>
          // <View style={{height:1, backgroundColor: '#E6E6E6'}}/>
          // <View style={styles.itemView}>
          //   <View style={{flex:1}}>
          //     <Text style={{fontSize: 15}}>Theo trạng thái</Text>
          //   </View>
          //   <View style={{flex:2, flexDirection: 'column', marginTop:10,width: widthScreen - OHConfig.marginHorizontalApp*2, marginHorizontal: OHConfig.marginHorizontalApp}}>
          //     <OHSelect text={'Chọn trạng thái'} list={OHConfig.statusList} valueSelected={this.state.status} navigator={this.props.navigator}
          //               // onSelected={(v, t) => this.onSelectedProvince(v, t)}
          //               />
          //   </View>
          //   <View style={{height:1, backgroundColor: '#E6E6E6'}}/>
          // </View>
        }
        </ScrollView>
      </OHView>
    );
  }
})

const styles = StyleSheet.create({
  containerRoot: {
      backgroundColor: OHConfig.backgroundColor
  },
  container: {
      flex: 1,
      backgroundColor: OHConfig.backgroundColor
  },
  containerSub: {
      flex: 1,
      // justifyContent: 'flex-start',
      // alignItems: 'flex-start',
      backgroundColor: 'white'
  },
  buttonView: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: OHConfig.borderColor
  },
  itemView: {
    height:60,
    backgroundColor: 'white',
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row'
  }
});

module.exports = OHAppointmentFilter;
AppRegistry.registerComponent('OHAppointmentFilter', () => OHAppointmentFilter);
