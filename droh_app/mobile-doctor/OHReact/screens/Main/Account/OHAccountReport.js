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
    ScrollView,
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import OHInputText from  '../../../component/OHInputText';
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
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAccountReport = createReactClass({
    UserID:0,
    countSendQuestion:0,
    questionID:'',
    getInitialState: function() {
        return {
            textQuestion: "",
            showError: false,
            descError: "",
            listImageBase64:[]
        };
    },

    componentWillMount: async function () {
        tracker.trackScreenView('Góp ý - thắc mắc');
        //--------------------------------------------------------------------------

        this.countSendQuestion=0;
        this.questionID='';
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.UserID = result;
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.UserID = result;
        } catch(e) {
            // error reading value
        }
    },

    onChangeTextReport: function(text) {
        if(this.state.showError == true){
            this.setState({
                showError: false,
            })
        }
    },

    onPressReport: function() {
        tracker.trackEvent('Góp ý - thắc mắc', 'Bác sĩ đã gửi phản hồi');
        //--------------------------------------------------------------------------

        this.ohView.showAlert(
          "Thành công",
          "Cảm ơn bạn đã gửi phản hồi về cho chúng tôi. Nó sẽ giúp chúng tôi phục vụ bạn tốt hơn.",
          ["ĐỒNG Ý"],
          (selectedIndex)=>{
              if (selectedIndex == 0) {
                  this.props.navigator.pop();
              }
          }
        );
    },

    render() {
        let {listImageBase64} = this.state;
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                    <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>GÓP Ý - THẮC MẮC CỦA BẠN</Text>
                    </View>
                    <View style={{backgroundColor:'white',borderColor:OHConfig.borderColor,borderTopWidth:1,borderBottomWidth:1}}>
                        <OHInputText
                            ref={ref => { this.inputTextQuestion = ref; }}
                            style={{
                                marginHorizontal:OHConfig.marginHorizontalApp,
                                marginVertical:10,
                                paddingHorizontal:5,
                                backgroundColor:'white',
                                color:OHConfig.textColor,
                                textAlign:'justify',
                                height:150,
                                borderWidth:1,
                                borderColor:OHConfig.borderColor,
                                borderRadius:5,
                                textAlignVertical:'top',
                            }}
                            styleLable={{
                                position:'absolute',
                                right:25,
                                bottom:15,
                                textAlign: 'right',
                                color: OHConfig.secondTextColor,
                                fontSize: 12
                            }}
                            maxLength={1000}
                            multiline={true}
                            onChangeText={(t) => this.onChangeTextReport(t)}
                        />
                    </View>
                    <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={() => this.onPressReport()}>
                        <Text style={{color: 'white'}}>{'GỬI'}</Text>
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
