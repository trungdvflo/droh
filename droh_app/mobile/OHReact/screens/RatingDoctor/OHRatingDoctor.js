import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Image,
    Dimensions
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import OHInputText from '../../component/OHInputText';
import StarRating from 'react-native-star-rating';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

var OHRatingDoctor = createReactClass({
    type: -1, // 1: question, 2: video call, 3: chat
    id: '',
    patientPhone: '',
    doctorPhone: '',
    doctorName: 'OneHealth',
    doctorAvatar: '',
    starValue: 'Rất tốt!', // 1 Chưa tốt, 2 tạm được, 3 tốt, 4 rất tốt, 5 xuất sắc
    getInitialState: function () {
        return {
            starCount: 5
        };
    },

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.CDBS)
        tracker.trackScreenView('Chấm điểm bác sĩ');
        //---------------------------------------------------------------------------

        var dataReact = JSON.parse(this.props.parameters);
        var extra = JSON.parse(dataReact.extra);
        if (dataReact) {
            if (dataReact.type) {
                this.type = dataReact.type;
            }
            if (dataReact.id) {
                this.id = dataReact.id;
            }
        }
        if (extra) {
            let name = '';
            if (extra.name) {
                name = extra.name;
            } else if (extra.first_name && extra.last_name) {
                name = OHModel.getFullName(extra);
            }
            this.patientPhone = extra.from;
            this.doctorPhone = extra.to;
            this.doctorName = name;
            this.doctorAvatar = extra.avatar;
        }
    },

    componentDidMount: function () {
        //-----------------------------------------------------------------------------------------
        console.log("Rating Doctor - component Did Mount");
    },

    componentWillUnmount: function () {
        console.log("Rating Doctor - component Will Unmount");
    },

    onStarRatingPress(rating) {
        this.setState({
            starCount: rating
        });
    },

    _getStarValue: function (starCount) {
        var value = 'Rất tốt!';
        if (starCount == 1) {
            value = 'Chưa tốt!';
        } else if (starCount == 2) {
            value = 'Tạm được!';
        } else if (starCount == 3) {
            value = 'Tốt!';
        } else if (starCount == 4) {
            value = 'Rất tốt!';
        } else if (starCount == 5) {
            value = 'Xuất sắc!';
        }
        return value;
    },

    onChangeTextComment: function (text) {

    },

    removeWhiteSpaces: function (text) {
        var result = '';
        var array = text.split(' ');
        for (let i = array.length - 1; i > 0; i--) {
            if (array[i] === '') {
                array.splice(i, 1);
            }
        }
        result = array.join(' ');
        return result;
    },

    removeLineBreaks: function (text) {
        var result = text.replace(/\n|\r/g, '');
        return result;
    },

    onPressRating: function () {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                this.ohView.showProgressBar();
                var comment = this.removeWhiteSpaces(this.inputTextComment.getText());
                comment = this.removeLineBreaks(comment);
                console.log('comment : ' + comment);
                var url = OHConfig.ohDomain + '/rate/phone';
                var _body = {
                    "type": this.type,
                    "id": this.id,
                    "patient": this.patientPhone,
                    "doctor": this.doctorPhone,
                    "rate": this.state.starCount,
                    "comment": comment.replace(/'/g, "")
                };
                setTimeout(() => {
                    OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived);
                }, 500);
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        });
    },

    onDataReceived: function (responseData) {
        AppEventsLogger.logEvent(FacebookAppEventKeys.CDBS_DA_GUI_CDBS, { note: FacebookAppEventKeys.CDBS })
        tracker.trackEvent('Chấm điểm bác sĩ', 'Đã gửi chấm điểm bác sĩ');
        //-------------------------------------------------------------------------------

        this.ohView.hideProgressBar();
        console.log("Rating Doctor - Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (this.ohView !== null) {
                setTimeout(() => {
                    this.ohView.showAlertView(
                        "Thành công",
                        "Cảm ơn bạn đã gửi chấm điểm bác sĩ về cho chúng tôi.",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.onEndRating();
                            }
                        },
                        false,
                        null,
                        true
                    );
                }, 200);
            }
        } else {
            if (this.ohView) {
                setTimeout(() => {
                    this.ohView.showAlert(
                        "Thất bại",
                        responseData.error.description,
                        ["HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        }
                    );
                }, 200);
            }
        }
    },

    onEndRating() {
        OHContext.finishActivity("OHRatingRoot", {});
        if (this.type == 1) { // news feed
            OHReactToNative.broadcastData("updateNewsFeedDetail", "{}");
        } else { // video call, chat
            OHReactToNative.broadcastData("updateDoctorDetail", "{}");
        }
    },

    render() {
        this.starValue = this._getStarValue(this.state.starCount);

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={{ backgroundColor: 'white' }}>
                    <View style={{ flexDirection: 'column', alignItems: 'center', paddingVertical: 10, marginTop: 20 }}>
                        <Image style={{
                            width: 100,
                            height: 100,
                            borderRadius: 50,
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            borderWidth: 1,
                            borderColor: OHConfig.OHColor,
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            resizeMode: 'cover'
                        }}
                            source={(this.doctorAvatar != '') ? { uri: this.doctorAvatar } : require('../../image/avatar/ic_doctor6.png')} />
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center' }}>
                        <Text style={{ color: '#7f7f7f' }}>{"BS. " + this.doctorName}</Text>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center', paddingTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <StarRating
                                disabled={false}
                                maxStars={5}
                                rating={this.state.starCount}
                                selectedStar={(rating) => this.onStarRatingPress(rating)}
                                starColor={'gold'}
                                emptyStarColor={'gold'}
                                starStyle={{ marginHorizontal: 3 }}
                            />
                            <Text style={{ marginLeft: 10, fontWeight: 'bold', color: '#7f7f7f' }}>{this.state.starCount}</Text>
                        </View>
                        <View style={{ alignItems: 'center', marginTop: 10 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: OHConfig.OHColor }}>{this.starValue}</Text>
                        </View>
                    </View>
                    <View>
                        <OHInputText
                            ref={ref => { this.inputTextComment = ref; }}
                            style={{
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginVertical: 10,
                                paddingHorizontal: 5,
                                backgroundColor: 'white',
                                color: OHConfig.textColor,
                                textAlign: 'justify',
                                height: 100,
                                borderWidth: 1,
                                borderColor: OHConfig.borderColor,
                                borderRadius: 5,
                                textAlignVertical: 'top'
                            }}
                            styleLable={{
                                position: 'absolute',
                                right: 25,
                                bottom: 15,
                                textAlign: 'right',
                                color: OHConfig.secondTextColor,
                                fontSize: 12
                            }}
                            maxLength={150}
                            multiline={true}
                            onChangeText={(t) => this.onChangeTextComment(t)}
                            placeholder={'Nhập nhận xét'}
                            placeholderTextColor={'#ccc'}
                        />
                    </View>
                    <Button block
                        style={{
                            marginHorizontal: OHConfig.marginHorizontalApp,
                            borderRadius: 5,
                            marginVertical: 10,
                            backgroundColor: OHConfig.OHColor
                        }}
                        onPress={() => this.onPressRating()}>
                        <Text style={{ color: OHConfig.textColorButton }}>{"GỬI"}</Text>
                    </Button>
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.OHColor
    },

});

module.exports = OHRatingDoctor;
AppRegistry.registerComponent('OHRatingDoctor', () => OHRatingDoctor);
