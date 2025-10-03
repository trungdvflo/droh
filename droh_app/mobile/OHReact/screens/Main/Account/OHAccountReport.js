/**
 * Created by khoatran on 3/30/17.
 */
import React, { Component } from 'react';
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
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import OHInputText from '../../../component/OHInputText';
import AsyncStorage from '@react-native-community/async-storage';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

var OHAccountReport = createReactClass({
    UserID: 0,
    getInitialState: function () {
        return {
            showError: false,
            descError: "",
        };
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.GOP_Y_THAC_MAC)
        tracker.trackScreenView('Góp ý - thắc mắc');
        //----------------------------------------------------------------------

        let result = await AsyncStorage.getItem('ID');
        if (result) {
            this.UserID = result;
        }
    },

    onChangeTextReport: function (text) {
        if (this.state.showError == true) {
            this.setState({
                showError: false,
            })
        }
    },

    async sendMsgToBackendReport() {
        let text = this.inputTextReport.getText();
        if (text == "") {
            return;
        }
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/feedbacks';
            var _body = {
                "feedback": {
                    "user": {
                        "id": result
                    },
                    "content": text
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedReport);
        }
    },

    onDataReceivedReport: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thành công",
                "Cảm ơn bạn đã gửi phản hồi về cho chúng tôi. Nó sẽ giúp chúng tôi phục vụ bạn tốt hơn.",
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.inputTextReport.onTextChange("");
                        this.props.navigator.pop();
                    }
                }
            );}
        } else {
            if (this.ohView) {
                    this.ohView.showAlert(
                "Thất bại",
                responseData.error.description,
                ["HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {

                    }
                }
            );}
        }
    },

    onPressReport: function () {
        this.sendMsgToBackendReport();
    },

    render() {
        let { listImageBase64 } = this.state;
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>GÓP Ý - THẮC MẮC CỦA BẠN</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: 1, borderBottomWidth: 1 }}>
                        <OHInputText
                            ref={ref => { this.inputTextReport = ref; }}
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
                            onChangeText={(t) => this.onChangeTextReport(t)}
                        />
                    </View>
                    <Button block style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressReport()}>
                        <Text style={{ color: 'white' }}>{'GỬI'}</Text>
                    </Button>
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },

});

module.exports = OHAccountReport;
AppRegistry.registerComponent('OHAccountReport', () => OHAccountReport);
