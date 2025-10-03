import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner, ListItem, CheckBox } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { OHFitnessPackageItem } from './OHFitnessTrainingPackage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');
var OHSelect = require('../../component/OHSelect');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHFitnessPayment = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            payment: 2    // 1: Cash , 2: Credit
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MHXN_MUA_GOI_TAP,{note:FacebookAppEventKeys.MHXN + ', ' + FacebookAppEventKeys.FT})
        tracker.trackScreenView('DrFitness - Màn hình xác nhận mua gói tập');
        //---------------------------------------------------------------------------
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    onSelectedPayment: function (value) {
        this.setState({
            payment: value
        });
    },

    onPressConfirm: function () {
        if(this.ohView !== null){
            this.ohView.showAlertView(
            "Thanh toán",
            "Xác nhận thanh toán gói tập.",
            ["ĐỒNG Ý", "HỦY"],
            (selectedIndex)=>{
                if (selectedIndex == 0) {
                    this.buyPackage();
                } else if (selectedIndex == 1) {

                }
            },
            false,
            null,
            true
        );
        }
    },

    buyPackage: function () {

    },

    render() {
        const { packageData } =  this.props.parameters;
        return (
            <OHView useAlertBar={false} ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'GÓI TẬP ĐÃ CHỌN'}</Text>
                        </View>
                        <OHFitnessPackageItem data={packageData}/>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'HÌNH THỨC THANH TOÁN'}</Text>
                        </View>
                        <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, paddingTop: 10 }}>
                            <OHSelect text={'Thanh Toán'} list={OHConfig.payment} valueSelected={this.state.payment} navigator={this.props.navigator} onSelected={(v) => this.onSelectedPayment(v)} />
                        </View>

                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{
                    marginHorizontal: OHConfig.marginHorizontalApp,
                    marginVertical: OHConfig.marginHorizontalApp,
                    backgroundColor: OHConfig.OHColor
                }} onPress={() => this.onPressConfirm()}>
                    <Text style={{ color: 'white' }}>{'XÁC NHẬN'}</Text>
                </Button>
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    title: {
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 10, color: '#7f7f7f',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        fontSize: 14
    },
    content: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#cccccc',
        paddingBottom: 10
    }
});

module.exports = OHFitnessPayment;
AppRegistry.registerComponent('OHFitnessPayment', () => OHFitnessPayment);