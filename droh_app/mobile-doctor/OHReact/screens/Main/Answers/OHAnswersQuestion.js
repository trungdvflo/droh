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
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text } from 'native-base';
import OHInputText from '../../../component/OHInputText';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';
import OHNullScreen from '../../../component/OHNullScreen';
var OHSocialNetworkViewPhoto = require('../SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var ImagePicker = require('react-native-image-picker');
var OHQuestionItemDetails = require('./OHQuestionItemDetails');
var OHView = require('../../../component/OHView');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var widthImageItem = 70;
var heightImageItem = 70;
var maxLengthImage = 5;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAnswersQuestion = createReactClass({
    UserID: 0,
    countSendQuestion: 0,
    questionID: '',
    getInitialState: function () {
        return {
            showError: false,
            descError: "",
            listImageBase64: [],
            data: null,
            isLoading: true,
            showLoading: false
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Trả lời câu hỏi');
        //--------------------------------------------------------------------------
    },

    componentDidMount: async function () {
        this.countSendQuestion = 0;
        this.questionID = '';
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.UserID = result;
        //     setTimeout(() => {
        //         this.sendMsgToBackendDetailsQuestion();
        //     }, 800);
        //     setTimeout(() => {
        //         this.setState({
        //             isLoading: false
        //         });
        //     }, 10000);
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.UserID = result;
                setTimeout(() => {
                    this.sendMsgToBackendDetailsQuestion();
                }, 800);
                setTimeout(() => {
                    this.setState({
                        isLoading: false
                    });
                }, 10000);
        } catch(e) {
            // error reading value
        }
    },

    sendMsgToBackendDetailsQuestion: function () {
        var id = "";
        if (this.props.parameters.data && this.props.parameters.data._id) {
            id = this.props.parameters.data._id;
        }
        var url = OHConfig.ohDomain + '/question-answer/' + id + "?user=" + this.UserID + '&suggest=false';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedDetailsQuestion);
    },

    onDataReceivedDetailsQuestion: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.setState({
                data: responseData.one_health_msg,
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onChangeText: function (text) {
        if (this.state.showError == true) {
            this.setState({
                showError: false,
            })
        }
    },

    onPressHistoryUser: function(sender){
        this.props.navigator.push({
            title: "Lịch sử câu hỏi",
            name: 'OHAnswersHistoryUser',
            component: require('./OHAnswersHistoryUser'),
            passProps: {
                parameters: {
                    sender: sender
                }
            },
        });
    },

    onPushAnswer() {
        var textAnswer = this.inputTextAnswer.getText();
        if (textAnswer.length <= 10) {
            this.ohView.showAlertBarMessage("Câu trả lời phải dài hơn 10 ký tự");
        } else if (OHModel.hasVietnamese(textAnswer) == false) {
            this.ohView.showAlertBarMessage("Vui lòng nhập tiếng Việt có dấu để bệnh nhân có thể hiểu chính xác câu trả lời của bạn.");
        } else {
            this.setState({
                showLoading: true,
                disableConfirm: true,
            });
            var url = OHConfig.ohDomain + '/question-answer/doctor/' + this.props.parameters.data._id;

            var _body = {
                "question": {
                    "replier": {
                        "id": this.UserID
                    },
                    "answer": this.inputTextAnswer.getText()
                }
            };

            OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceived);
        }
    },

    onDataReceived: function (responseData) {
        if (responseData.result == "true") {
            tracker.trackEvent('Trả lời câu hỏi', 'Bác sĩ đã trả lời câu hỏi');
            //-------------------------------------------------------------------

            let { listImageBase64 } = this.state;
            if (listImageBase64.length > 0) {
                this.countSendQuestion = 0;
                this.questionID = responseData.one_health_msg._id;
                this.sendImageToBE();
            } else {
                this.setState({
                    showLoading: false
                });
                if (this.props.parameters.callback) {
                    this.props.parameters.callback();
                };
                this.props.navigator.pop();
            }
        }
        else {
            this.setState({
                disableConfirm: false,
                showError: true,
                descError: responseData.error.description,
                showLoading: false
            });
        }
    },

    onPressImage(index) {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    },

    renderImage() {
        var arrItem = [];
        var index = 0;
        for (var i in this.state.data.images) {
            arrItem.push(<ItemImage key={index} index={index} navigator={this.props.navigator} image={(this.state.data.images[i].url) ? this.state.data.images[i].url : ""} onPressImage={(index) => this.onPressImage(index)} />);
            index++;
        }
        return (
            <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                <View style={{ marginVertical: 10, marginHorizontal: 20, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    },

    renderData: function () {
        // Status - 1 : Mới tạo , 2 : Đã Duyẹt , 3 : Đã Trả lời, 4 : Hủy ( Không trả lời)
        let answer = false;
        if (this.state.data && this.state.data.status === 3) {
            answer = true;
        }
        let sender = '';
        if (this.state.data && this.state.data.sender) {
            sender = this.state.data.sender;
        }

        return (
            <View style={{ marginBottom: 20 }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CÂU HỎI</Text>
                </View>
                <OHQuestionItemDetails itemData={this.state.data} isTouch={false} numberLine={0} />
                {
                    (this.state.data.images && this.state.data.images.length > 0) ? (
                        <View>
                            <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>HÌNH ẢNH</Text>
                            </View>
                            {this.renderImage()}
                        </View>
                    ) : null
                }
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CÂU TRẢ LỜI</Text>
                </View>
                {
                    (!answer) ? (
                        <View>
                            <View style={{ backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: 1, borderBottomWidth: 1 }}>
                                <Text style={{
                                    color: OHConfig.OHColor,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginTop: 10
                                }}>{'Lưu ý: Vui lòng nhập tiếng Việt có dấu để bệnh nhân có thể hiểu chính xác câu trả lời của bạn.'}</Text>
                                <OHInputText
                                    ref={ref => { this.inputTextAnswer = ref; }}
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
                                    onChangeText={(t) => this.onChangeText(t)}
                                />
                            </View>
                            {
                                (this.state.showError) ? <Text style={{ color: OHConfig.errorColor, marginTop: 5, fontSize: 11 }}>{this.state.descError}</Text> : null
                            }
                            <Button block disabled={this.state.disableConfirm}
                                style={{
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    borderRadius: 5,
                                    marginTop: 20,
                                    backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor)
                                }}
                                onPress={() => this.onPushAnswer()}>
                                <Text style={{ color: OHConfig.textColorButton }}>{'GỬI'}</Text>
                            </Button>
                            <Button block
                                style={{
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    borderRadius: 5,
                                    marginTop: 30,
                                    backgroundColor: '#54C0A2'
                                }}
                                onPress={() => this.onPressHistoryUser(sender)}>
                                <Text style={{ color: OHConfig.textColorButton }}>{'LỊCH SỬ CÂU HỎI CỦA BỆNH NHÂN NÀY'}</Text>
                            </Button>
                        </View>
                    ) : (
                            <View style={{ width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, backgroundColor: 'white', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                                <Text style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{(this.state.data && this.state.data.answer) ? this.state.data.answer : ""}</Text>
                            </View>
                        )
                }
                {
                    (this.state.showLoading) ? <OHLoading /> : null
                }
            </View>
        );
    },

    renderEmpty: function () {
        return (
            <OHNullScreen text={'Không tìm thấy dữ liệu.'} />
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    render() {
        let view = [];
        if (this.state.data) {
            view.push(this.renderData());
        } else if (this.state.isLoading) {
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
        }

        // --- Show modal image ------
        if (this.state.data && this.state.data.images && this.state.data.images.length > 0) {
            var imagesShow = [];
            var listData = this.state.data.images;
            for (var i in listData) {
                let temp = listData[i];
                imagesShow.push({ url: temp.url });
            }
            var dataAvatar = {
                data: {
                    data: {
                        liked: 0,
                        like_count: 0,
                        comment_count: 0
                    }
                },
                images: imagesShow
            };
        }
        // --- End show modal image -----
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        {view}
                    </KeyboardAwareScrollView>
                </ScrollView>
                {
                    (this.state.data && this.state.data.images && this.state.data.images.length > 0) ?
                        <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataAvatar} token={""} />
                        : null
                }
            </OHView>
        );
    },
});

var ItemImage = createReactClass({

    render: function () {
        let { image } = this.props;
        return (
            <TouchableOpacity key={"t1" + this.props.index}
                style={{
                    width: widthImageItem,
                    height: heightImageItem,
                    marginRight: 10,
                }} onPress={() => this.props.onPressImage(this.props.index)}>
                {
                    image ? (
                        <Image key={"i1" + this.props.index}
                            style={{
                                width: widthImageItem,
                                height: heightImageItem
                            }}
                            resizeMode={'contain'}
                            source={{ uri: image }}
                        />
                    ) : null
                }
            </TouchableOpacity>);
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    imageActive: {
        resizeMode: 'contain',
    },
});

module.exports = OHAnswersQuestion;
AppRegistry.registerComponent('OHAnswersQuestion', () => OHAnswersQuestion);
