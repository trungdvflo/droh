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
    BackHandler,
    Keyboard
} from 'react-native';
import OHInputText from '../../component/OHInputText';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHAppointmentReason = createReactClass({

    componentWillMount: function () {
        tracker.trackScreenView('Đặt lịch khám - Lý do khám');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_LY_DO_KHAM, {note: FacebookAppEventKeys.DLK});
    },

    componentDidMount: function () {
        let param = this.props.parameters;
        if (param && param.reason) {
            this.inputTextReason.onTextChange(param.reason);
        }
    },

    componentWillUnmount() {

    },

    onPressNext: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                Keyboard.dismiss();
                var param = this.props.parameters;
                this.props.navigator.push({
                    title: "Địa chỉ khám bệnh",
                    name: 'OHAppointmentUserInfo',
                    component: require('./OHAppointmentUserInfo'),
                    passProps: {
                        parameters: {
                            reason: this.inputTextReason.getText(),
                            doctorSchedule: (param && param.doctorSchedule) ? param.doctorSchedule : '',
                            date: (param && param.date) ? param.date : '',
                            specialityId: (param && param.specialityId) ? param.specialityId : '',
                            appointmentId: (param && param.appointmentId) ? param.appointmentId : ''
                        }
                    }
                });
            } else {
                this.ohView.showAlertBarMessage(OHConfig.networkError);
            }
        });
    },

    render() {
        var param = this.props.parameters;
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={{ backgroundColor: 'white' }}>
                    <Label
                        style={{
                            marginTop: 20,
                            marginBottom: 3,
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            color: OHConfig.secondTextColor
                        }}>{'Vui lòng nhập lí do đặt khám để bác sĩ biết được tình trạng của bạn.'}</Label>
                    <OHInputText
                        ref={ref => { this.inputTextReason = ref; }}
                        style={{
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            marginVertical: 10,
                            paddingHorizontal: 5,
                            backgroundColor: 'white',
                            color: OHConfig.textColor,
                            textAlign: 'justify',
                            height: 150,
                            borderWidth: 1,
                            borderColor: OHConfig.borderColor,
                            borderRadius: 5,
                            textAlignVertical: 'top',
                        }}
                        styleLable={{
                            position: 'absolute',
                            right: 25,
                            bottom: 15,
                            textAlign: 'right',
                            color: OHConfig.secondTextColor,
                            fontSize: 12
                        }}
                        maxLength={1000}
                        multiline={true}
                        text={((param && param.reason) ? param.reason : '')}
                    />
                </KeyboardAwareScrollView>
                <Button block
                    style={{
                        marginHorizontal: OHConfig.marginHorizontalApp,
                        borderRadius: 5,
                        marginTop: 20,
                        marginBottom: 20,
                        backgroundColor: OHConfig.OHColor
                    }}
                    onPress={() => this.onPressNext()}>
                    <Text style={{ color: OHConfig.textColorButton }}>{'TIẾP TỤC'}</Text>
                </Button>
            </OHView>
        );
    },
})
const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
    },
});

module.exports = OHAppointmentReason;
AppRegistry.registerComponent('OHAppointmentReason', () => OHAppointmentReason);
