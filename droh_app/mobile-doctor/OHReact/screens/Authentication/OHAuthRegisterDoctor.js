/**
 * Created by khoatran on 4/4/17.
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
import {InputGroup,ListItem,CheckBox, Picker,Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from 'react-native-datepicker';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHSelect = require('../../component/OHSelect');
var OHSelectCheckBox = require('../../component/OHSelectCheckBox');
var OHInputText =  require('../../component/OHInputText');

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var ImagePicker = require('react-native-image-picker');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var widthImageItem=50;
var heightImageItem=40;
var maxLengthImage=5;
var options = {
    title: 'Chọn ảnh đại diện',
    maxWidth: 512,
    maxHeight: 512,
    allowsEditing: true,
    rotation: 0,
    storageOptions: {
        skipBackup: true,
        path: 'images'
    }
};
var listTest=[
    {text:'Bác Sĩ',value:0,id:1},
    {text:'Bác Sĩ Nội Trú',value:1,id:2},
    {text:'Thạc Sĩ',value:4,id:5},
    {text:'Tiến Sĩ',value:5,id:6},
    {text:'Phó Giáo Sư, Tiến Sĩ',value:6,id:7},
    {text:'Giáo Sư, Tiến Sĩ',value:7,id:8}
];

var listSpec=[
    {text:'Dị Ứng',value:0,id:0},
    {text:'Nam Khoa',value:1,id:1},
    {text:'Nhi Khoa',value:2,id:2},
    {text:'Nội Khoa',value:3,id:3},
    {text:'Da Liễu',value:4,id:4},
    {text:'Dinh Dưỡng',value:5,id:5},
    {text:'Hô Hấp',value:6,id:6},
    {text:'Nội Tiết',value:7,id:7},
    {text:'Thần Kinh & Cơ Xương Khớp',value:8,id:8},
    {text:'Tiêu Hóa',value:9,id:9},
    {text:'Tim Mạch',value:10,id:10},
    {text:'Truyền Nhiễm',value:11,id:11},

    {text:'Mắt',value:12,id:12},
    {text:'Ngoại Khoa',value:13,id:13},
    {text:'Răng Hàm Mặt',value:14,id:14},
    {text:'Sản Phụ Khoa',value:15,id:15},
    {text:'Tai Mũi Họng',value:16,id:16},
    {text:'Tiết Niệu',value:17,id:17},
    {text:'Ung Thư',value:18,id:18},
];

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAuthRegisterDoctor = createReactClass({

    idUser: "",

    getInitialState: function() {
        return {
            otp: "",
            showError: false,
            descError: "",
            listImageBase64:[]
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Đăng ký tài khoản');
        //--------------------------------------------------------------------------
    },

    onChangeTextOTP: function(text) {
        this.setState({
            otp: text,
            showError: false,
        })
    },

    validateOTP: function() {
        if(!this.state.otp || this.state.otp.length == 0) {
            this.setState({
                showError: true,
                descError: "Vui lòng nhập mã OTP"
            })
            return false;
        } else {
            var result = OHModel.dectectOTP(this.state.otp);
            if(!result) {
                this.setState({
                    showError: true,
                    descError: "Mã OTP không đúng"
                })
            }
            return result;
        }
    },

    onPressOTP: function() {
        if(this.validateOTP()) {
            this.setState({
                showLoading: true,
            });
            this.sendMsgToBackend();
        }
    },

    onPressResendOTP: function() {
        var url = OHConfig.ohDomain + '/verify';

        var _body = {
            "phone" : this.props.parameters.phone
        };

        this.setState({
            showLoading: true,
        });

        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedResendOTP)
    },

    onDataReceivedResendOTP: function(responseData) {
        if (responseData.result == "true") {
            this.setState({
                showLoading: false,
            });
        }
        else {
            this.setState({
                showLoading: false,
            });
        }
    },

    sendMsgToBackend: function() {
        var url = OHConfig.ohDomain + '/verify/check';
        var _body = {
            "verify_code" : {
                "phone" : this.props.parameters.phone,
                "pin_code" : this.state.otp
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceived)
    },

    onDataReceived: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg.id) {
                this.idUser = responseData.one_health_msg.id;
                OHModel.setPreferencesWithKey("ID", responseData.one_health_msg.id);
            }
            this.setState({
                showLoading: false,
            });
            this.onPushNav();
        }
        else {
            //Alert.alert("Thông báo", "Lỗi: " + responseData.error);
            this.setState({
                showLoading: false,
                showError: true,
                descError: "Mã OTP không đúng"
            })
            console.log('[React] errorCode: '+ responseData.error.code);
            console.log('[React] errorDesc: '+ responseData.error.description);
        }
    },

    onPushNav: function() {
        this.props.navigator.push({
            title: "",
            name: 'OHAuthNewPass',
            component: require('./OHAuthNewPass'),
            passProps:{
                parameters:{
                    phone: this.props.parameters.phone,
                    idUser: this.idUser,
                }
            },
        });
    },

    onValueChange (value) {
        this.setState({
            selected : value
        });
    },

    renderBoxImage(){
        let view =[];
        let {listImageBase64} = this.state;
        for (let i in listImageBase64){
            let item = listImageBase64[i];
            view.push(<ItemImage key={i} id={i} base64={item} onPressDeleteImage={this.onPressDeleteImage}/>);
        }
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
        return (
            <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps = 'always'>
                    <Form>
                        <Item style={{marginTop:20,width: widthScreen - OHConfig.marginHorizontalApp*2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp}} floatingLabel>
                            <Label style={{color: OHConfig.textColor,fontSize:16}}>{'Họ và tên '}<Label style={{color:OHConfig.warnColor}}>{"*"}</Label></Label>
                            <Input style={{color: OHConfig.textColor,fontSize:16}} keyboardType = {'phone-pad'} maxLength={100} onChangeText={(t) => this.onChangeTextOTP(t)}/>
                        </Item>
                        <View
                            style={{
                                width: widthScreen - OHConfig.marginHorizontalApp*2,
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginTop:5
                            }}
                        >
                            <OHSelect text={'Chức Danh'} list={listTest} navigator={this.props.navigator} onSelected={(v) => {}} />
                        </View>

                        <View
                            style={{
                                width: widthScreen - OHConfig.marginHorizontalApp*2,
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginTop:5
                            }}
                        >
                            <OHSelectCheckBox text={'Chuyên Khoa'} listCheckBox={listSpec} navigator={this.props.navigator} onSelected={(v) => {}} />
                        </View>
                        <Label
                            style={{
                                marginTop: 20,
                                marginBottom:3,
                                marginHorizontal:OHConfig.marginHorizontalApp,
                                color: OHConfig.textColor
                            }}>{'Chứng nhận:'}</Label>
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
                                    height:50,
                                    borderWidth:1,
                                    borderColor:OHConfig.borderColor,
                                    borderRadius:5,
                                    textAlignVertical:'top',
                                }}
                                multiline={true}
                                onChangeText={(t) => {}}
                            />
                        </View>

                        <Label style={{
                            marginTop: 10,
                            marginBottom:5,
                            marginHorizontal:OHConfig.marginHorizontalApp,
                            color: OHConfig.textColor
                        }}>{'Hình ảnh:'}</Label>
                        <View
                            style={{
                                backgroundColor:'white',
                                borderColor:OHConfig.borderColor,
                                borderTopWidth:1,
                                borderBottomWidth:1,
                                paddingVertical:5,
                                paddingHorizontal:OHConfig.marginHorizontalApp,
                                flexDirection:'row'
                            }}>
                            {
                                this.renderBoxImage()
                            }
                        </View>

                        <Label
                            style={{
                                marginTop: 20,
                                marginBottom:3,
                                marginHorizontal:OHConfig.marginHorizontalApp,
                                color: OHConfig.textColor
                            }}>{'Giới thiệu công việc, các chức vụ, thành tựu đã đạt được:'}</Label>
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
                                multiline={true}
                                onChangeText={(t) => {}}
                            />
                        </View>

                        <DatePicker
                            style={{marginHorizontal: 10, width: widthScreen - 20}}
                            date={OHModel.formatDate(this.state.birthday)}
                            mode="date"
                            placeholder="Ngày sinh"
                            format="DD/MM/YYYY"
                            minDate="01/01/1900"
                            maxDate="01/01/2017"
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
                                    marginLeft: 36
                                }
                                // ... You can check the source to find the other keys.
                            }}
                            onDateChange={(date) => this.onDateChangeBirthday(date)}
                        />

                    </Form>
                </KeyboardAwareScrollView>
            </ScrollView>
        );
    },
});

var ItemImage = createReactClass({

    onPressAddImage(){
        if(this.props.onPressAddImage){
            this.props.onPressAddImage();
        }
    },

    onPressDeleteImage(){
        if(this.props.onPressDeleteImage){
            this.props.onPressDeleteImage(this.props.id);
        }
    },

    render:function(){
        let {base64}=this.props;
        if(base64 && base64.indexOf('data:image/png;base64,') == -1){
            base64 = 'data:image/png;base64,'+base64;
        }

        return(
            <View
                style={{
                    width:widthImageItem,
                    height:heightImageItem,
                    borderRadius:5,
                    borderColor:OHConfig.borderColor
                }}>
                {
                    base64 ? (
                        <Image
                            style={{
                                ...StyleSheet.absoluteFillObject,
                                width:widthImageItem,
                                height:heightImageItem
                            }}
                            resizeMode={'contain'}
                            source={{uri:base64}}
                        />
                    ): (
                        <TouchableOpacity
                            style={{...StyleSheet.absoluteFillObject,}}
                            onPress={this.onPressAddImage}
                        >
                            <Image
                                style={{width:widthImageItem,height:heightImageItem}}
                                source={require('../../image/authenregisdoctor/ic_add.png')}
                                resizeMode={'contain'}
                            />
                        </TouchableOpacity>
                    )
                }
                {
                    base64 ? (
                        <TouchableOpacity
                            style={{
                                position:'absolute',
                                right:0,
                                top:0,
                                width:10,
                                height:10
                            }}
                            onPress={this.onPressDeleteImage}
                        >
                            <Image
                                style={{
                                    flex:1,
                                    width:10,
                                    height:10
                                }}
                                source={require('../../image/authenregisdoctor/ic_delete.png')}
                                resizeMode={'contain'}
                            />
                        </TouchableOpacity>
                    ):null
                }
            </View>);
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
});


module.exports = OHAuthRegisterDoctor;
AppRegistry.registerComponent('OHAuthRegisterDoctor', () => OHAuthRegisterDoctor);
