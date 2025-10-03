/**
 * Sample React Native App
 * https://github.com/facebook/react-native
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
  ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHNavigation = require('../../controls/OHNavigation');
var OHStepsDelivery = require('../../component/OHStepsDelivery');
var OHView = require('../../component/OHView');
var OHSelect = require('../../component/OHSelect');
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHDeliveryStep2 = createReactClass({

    getInitialState: function() {
        return {
            reasonText: "",
            delivery: 1,
            payment: 2    // 1: Cash , 2: Credit
        };
    },

    componentWillMount: function(){
        AppEventsLogger.logEvent(FacebookAppEventKeys.GIAO_HANG_XAC_NHAN_DON_HANG)
        tracker.trackScreenView('Giao hàng - Xác nhận đơn hàng');
    },

    componentDidMount: function(){

    },

    onPressNext: function(){
        this.props.navigator.push({
            title: "Xác nhận đơn hàng",
            name: 'OHDeliveryConfirm',
            component: require('./OHDeliveryConfirm'),
            passProps:{
                parameters:{
                    prescriptionId: this.props.parameters.prescriptionId,
                    total_credit: this.props.parameters.total_credit,
                    total: this.props.parameters.total,
                    delivery_fee: this.props.parameters.delivery_fee,
                    firstname: this.props.parameters.firstname,
                    lastname: this.props.parameters.lastname,
                    phonenumber: this.props.parameters.phonenumber,
                    province: this.props.parameters.province,
                    textProvince: this.props.parameters.textProvince,
                    district: this.props.parameters.district,
                    textDistrict: this.props.parameters.textDistrict,
                    ward: this.props.parameters.ward,
                    textWard: this.props.parameters.textWard,
                    address: this.props.parameters.address,
                    delivery: this.state.delivery,
                    payment: this.state.payment,
                    dataDetail: this.props.parameters.dataDetail
                }
            },
        });
    },

    onSelectedDelivery: function(value) {
        this.setState({
            delivery: value
        });
    },

    onSelectedPayment: function(value) {
        this.setState({
            payment: value
        });
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{paddingVertical: 10, backgroundColor: 'white', borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                    <OHStepsDelivery length = {3} icon = {OHConfig.iconDelivery} text = {OHConfig.textDelivery} value = {1} />
                </View>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{backgroundColor:  'white'}}>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>HÌNH THỨC GIAO HÀNG</Text>
                        </View>
                        <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingBottom: 10}}>
                            <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10}}>
                                <OHSelect text={'Giao Hàng'} list={OHConfig.delivery} valueSelected={this.state.delivery} navigator={this.props.navigator} onSelected={(v) => this.onSelectedDelivery(v)} />
                            </View>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>HÌNH THỨC THANH TOÁN</Text>
                        </View>
                        <View style = {{borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingBottom: 10}}>
                            <View style={{flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10}}>
                                <OHSelect text={'Thanh Toán'} list={OHConfig.payment} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                            </View>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressNext()}>
                    <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
                </Button>
            </OHView>
        );
    },

});

const styles = StyleSheet.create({
    container: {
      width: widthScreen,
      flexDirection: 'column',
    }
});

module.exports = OHDeliveryStep2;
AppRegistry.registerComponent('OHDeliveryStep2', () => OHDeliveryStep2);
