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
import OHInputText from  '../../../component/OHInputText';
import OHLoading from '../../../component/OHLoading';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var ImagePicker = require('react-native-image-picker');
var ItemImage = require('../../../component/ItemImage');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var widthImageItem=70;
var heightImageItem=70;
var maxLengthImage=5;
var options = {
    title: 'Chọn ảnh mô tả',
    maxWidth: 768,
    maxHeight: 1080,
    allowsEditing: true,
    rotation: 0,
    storageOptions: {
        skipBackup: true,
        path: 'images'
    }
};

var createReactClass = require('create-react-class');

var OHPushQuestion = createReactClass({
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

    onChangeTextPass: function(text) {
        if(this.state.showError == true){
            this.setState({
                showError: false,
            })
        }
    },

    onPushQuestion(){
        this.setState({
            showLoading:true
        });
        var url = OHConfig.ohDomain + '/question-answer';

        var _body = {
            "senderID": this.UserID,
            "question": this.inputTextQuestion.getText()
        };

        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived,this.showAlertError)
    },

    onDataReceived: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            let {listImageBase64} = this.state;
            if(listImageBase64.length > 0){
                this.countSendQuestion = 0;
                this.questionID=responseData.one_health_msg._id;
                this.sendImageToBE();
            }else {
                this.setState({
                    showLoading:false
                },()=>{
                    // this.props.navigator.pop();
                    this.showPopupSusscess();
                });
            }
        }
        else {
            this.setState({
                showError: true,
                descError: responseData.error.description
            });
        }
    },

    sendImageToBE(){
        let {listImageBase64} = this.state;
        var url = OHConfig.ohDomain + '/images';
        var _body = {
            "image" : {
                "type" : 2,// 2 upload for question
                "data" : listImageBase64[this.countSendQuestion], //encode base 64 of image
                "question" : {
                    "id" : this.questionID // id of question
                }
            }
        };

        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedImage,this.showAlertError)
    },

    onDataReceivedImage: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        let {listImageBase64} = this.state;
        if (responseData.result == "true") {
            if (listImageBase64.length > this.countSendQuestion+1){
                this.countSendQuestion++;
                this.sendImageToBE();
            }else {
                this.setState({
                    showLoading:false
                },()=>{
                    // this.props.navigator.pop();
                    this.showPopupSusscess();
                });
            }
        }
        else {
            this.setState({
                showError: true,
                descError: responseData.error.description
            });
        }
    },

    showAlertError(msg){
        if (this.ohView) {
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
            })
        } else {

        }
    },

    showPopupSusscess: function() {
        this.ohView.showAlert(
          "Thành công",
          "Câu hỏi của bạn sẽ được gửi đến cho bác sĩ. Kết quả sẽ thông báo cho bạn sớm nhất.",
          ["ĐỒNG Ý"],
          (selectedIndex)=>{
              if (selectedIndex == 0) {
                  this.props.navigator.pop();
              }
          }
        );
    },

    renderBoxImage(){
        let view =[];
        let {listImageBase64} = this.state;
        for (let i in listImageBase64){
            let item = listImageBase64[i];
            view.push(<ItemImage key={i} id={i} base64={item} onPressDeleteImage={this.onPressDeleteImage}/>);
        }
        if(listImageBase64.length < maxLengthImage)
            view.push(<ItemImage key={listImageBase64.length} id={0} onPressAddImage={this.onPressAddImage} />);
        return view;
    },

    onPressDeleteImage(id){
        let {listImageBase64} = this.state;
        if (listImageBase64){
            listImageBase64.splice(parseInt(id), 1);
            this.setState({
                listImageBase64:listImageBase64
            });
        }
    },

    onPressAddImage(){
        ImagePicker.showImagePicker(options, (response) => {
            let {listImageBase64} = this.state;
            if (response.data) {
                listImageBase64.push(response.data)
                this.setState({
                    listImageBase64:listImageBase64
                });
            }
        });
    },

    render() {
        let {listImageBase64} = this.state;
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always'>
                        <View>
                            <Label
                                style={{
                                    marginTop: 20,
                                    marginBottom:3,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    color: OHConfig.textColor
                                }}>{'Vấn đề của bạn:'}</Label>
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
                                    onChangeText={(t) => this.onChangeTextPass(t)}
                                />
                            </View>

                            <Label style={{
                                marginTop: 10,
                                marginBottom:5,
                                marginHorizontal:OHConfig.marginHorizontalApp,
                                color: OHConfig.textColor
                            }}>{'Hình ảnh mô tả:'}</Label>
                            <View style={{
                                    backgroundColor:'white',
                                    borderColor:OHConfig.borderColor,
                                    borderTopWidth:1,
                                    borderBottomWidth:1,
                                    paddingVertical:10,
                                    paddingHorizontal:OHConfig.marginHorizontalApp,
                                    flexDirection:'row'
                                }}>
                                <ScrollView horizontal = {true}>
                                    {this.renderBoxImage()}
                                </ScrollView>
                                <Label
                                    style={{
                                        position:'absolute',
                                        backgroundColor: 'transparent',
                                        right:25,
                                        bottom:5,
                                        textAlign: 'right',
                                        color: OHConfig.secondTextColor,
                                        fontSize: 12
                                    }}
                                >{maxLengthImage-listImageBase64.length}/{maxLengthImage}</Label>
                            </View>
                            {
                                (this.state.showError) ? <Text style={{color: OHConfig.errorColor, marginTop: 5, fontSize: 11}}>{this.state.descError}</Text> : null
                            }
                            <Button block
                                    style={{
                                        marginHorizontal:OHConfig.marginHorizontalApp,
                                        borderRadius:5,
                                        marginTop: 20,
                                        backgroundColor: OHConfig.OHColor
                                    }}
                                    onPress={() => this.onPushQuestion()}>
                                <Text style={{color:OHConfig.textColorButton }}>{'TIẾP TỤC'}</Text>
                            </Button>
                            {
                                (this.state.showLoading) ? <OHLoading type={2} text={'Đang tải dữ liệu ...'}/> : null
                            }
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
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

module.exports = OHPushQuestion;
AppRegistry.registerComponent('OHPushQuestion', () => OHPushQuestion);
