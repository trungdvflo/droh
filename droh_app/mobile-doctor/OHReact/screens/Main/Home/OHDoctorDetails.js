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
    ScrollView,
    Modal,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHDoctorDetails = createReactClass({

    getInitialState: function() {
        return {
            modalVisible: false,
            itemDoctor: {},
            typeRender: 0,
        };
    },

    componentWillReceiveProps: function(newProps){
        if(this.state.itemDoctor !== newProps.itemDoctor){
            this.setState({
                itemDoctor: newProps.itemDoctor
            })
        }
    },

    showPopup: function(show) {
        this.setState({
            modalVisible: show
        })
    },

    setDefaultTypeRender: function() {
        this.setState({
            typeRender: 0
        })
    },

    onPressCall: function() {
        this.setState({
            typeRender: 1
        });
    },

    onPressCallConfirm: function() {
        this.sendMsgToBackendCheckBalance(1);
    },

    async sendMsgToBackendCheckBalance(type){
        try{
            // AsyncStorage.getItem("ID").then((result) => {
            //     var url = OHConfig.ohDomain + '/accounts/check-balance';
            //     var _body = {
            //         type:type,
            //         user: {
            //             id: result,
            //         },
            //     };
            //     OHModel.sendMsgToBackend(url, _body, 'POST',(response)=>{
            //         this.onDataReceivedCheckBalance(response,type)
            //     });
            // }).done();
            try {
                const result = await AsyncStorage.getItem('ID')
                    var url = OHConfig.ohDomain + '/accounts/check-balance';
                    var _body = {
                        type:type,
                        user: {
                            id: result,
                        },
                    };
                    OHModel.sendMsgToBackend(url, _body, 'POST',(response)=>{
                        this.onDataReceivedCheckBalance(response,type)
                    });
              } catch(e) {
                // error reading value
              }
        } catch (ex){
            OHModel.ShowFullLog("OHDoctorDetails.js-OHDoctorDetails-sendMsgToBackendCheckBalance-ex: "+ JSON.stringify(ex),true);
        }
    },

    async onDataReceivedCheckBalance(responseData,type){
        try{
            if (responseData.result == "true") {
                this.showPopup(false);
                // AsyncStorage.getItem("USERNAME").then((result) => {
                //     var item = this.state.itemDoctor;
                //     var data = {
                //         data: {
                //             type: 3,
                //             extra: {
                //                 name: item.name,
                //                 to: item.phone,
                //                 from: result
                //             }
                //         }
                //     };
                //     OHContext.startActivity(type == 1 ? "OHVideoCall": "OHChatRoot", data);
                // }).done();
                try {
                    const result = await AsyncStorage.getItem('USERNAME')
                        var item = this.state.itemDoctor;
                        var data = {
                            data: {
                                type: 3,
                                extra: {
                                    name: item.name,
                                    to: item.phone,
                                    from: result
                                }
                            }
                        };
                        OHContext.startActivity(type == 1 ? "OHVideoCall": "OHChatRoot", data);
                  } catch(e) {
                    // error reading value
                  }
            } else {
                this.setState({
                    typeRender: 3
                });
            }
        } catch (ex){
            OHModel.ShowFullLog("OHDoctorDetails.js-OHDoctorDetails-onDataReceivedCheckBalance-ex: "+ JSON.stringify(ex),true);
        }
    },

    onPressChat: function() {
        this.setState({
            typeRender: 2
        });
    },

    onPressChatConfirm: function() {
        this.sendMsgToBackendCheckBalance(2);
    },

    onPressConfirm: function(type) {
        if(type == 'videocall') {
            this.onPressCallConfirm();
        } else if (type == 'chat') {
            this.onPressChatConfirm();
            this.showPopup(false);
        } else if (type == 'cashin') {
            this.onPressCashIn();
            this.showPopup(false);
        }
    },

    onPressCashIn: function() {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentCashin',
            component: require('../../Payment/OHPaymentCashin'),
            passProps:{
                parameters:{
                }
            },
        });
    },

    onModalClose(){
        this.showPopup(false);
    },

    renderCashIn(){
        return(
            <TouchableOpacity activeOpacity = {1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                    <View style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                        <Text style={{color: OHConfig.OHColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>{'Thất bại'}</Text>
                        <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Số credit của bạn không đủ để thực hiện dịch vụ này. Vui lòng nạp thêm credit.'}</Text>
                        </View>
                    </View>
                    {this.renderButtonConfirm('cashin')}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    renderPriceChat(){
        return(
            <TouchableOpacity activeOpacity = {1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                    <View style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                        <Text style={{color: OHConfig.OHColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>{'Bắt đầu Chat'}</Text>
                        <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Bạn sẽ được chat với bác sĩ có chuyên môn cao, nhiều năm kinh nghiệm để giúp giải quyết vấn đề sức khoẻ của bạn.'}</Text>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Mỗi phiên chat sẽ được tính phí 10 credit.'}</Text>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Bác sĩ sẽ có quyền đóng phiên chat khi vẫn đề đã được giải quyết.'}</Text>
                        </View>
                    </View>
                    {this.renderButtonConfirm('chat')}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    renderPriceVideoCall(){
        return(
            <TouchableOpacity activeOpacity = {1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                    <View style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                        <Text style={{color: OHConfig.OHColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>{'Bắt đầu cuộc gọi Video'}</Text>
                        <View style={{flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Bạn sẽ được gặp các bác sĩ có chuyên môn cao, nhiều năm kinh nghiệm để giúp giải quyết vấn đề sức khoẻ của bạn.'}</Text>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Cuộc gọi sẽ được tính phí 10 credit / 1 phút.'}</Text>
                            <Text style={{color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{'Sẽ được trừ theo mỗi block 6s.'}</Text>
                        </View>
                    </View>
                    {this.renderButtonConfirm('videocall')}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    renderRating: function(rate){
        var stars = [];
        for(var i = 0 ; i <= 5 ; i++) {
            if(i < rate) {
                stars.push(<Image key={"i" + i} style={{width: 30, height: 30, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/chat/ic_star_rated.png')} />)
            } else {
                stars.push(<Image key={"i" + i} style={{width: 30, height: 30, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/chat/ic_star_non.png')} />)
            }
        }
        return(<View style={{marginVertical: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
            {stars}
        </View>);
    },

    renderButtonConfirm: function(type){
        return(<View style={{marginVertical: 10, paddingRight: 10, width: widthScreen - OHConfig.marginHorizontalApp * 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end'}}>
            <TouchableOpacity onPress={() => this.onModalClose()} style={{height: 50, width: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <Text style={{color: OHConfig.secondTextColor, fontSize: 20}}>{"HUỶ"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => this.onPressConfirm(type)} style={{height: 50, width: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <Text style={{color: OHConfig.OHColor, fontSize: 20}}>{"ĐỒNG Ý"}</Text>
            </TouchableOpacity>
        </View>);
    },

    renderButton: function(){
        return(<View style={{marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
            <TouchableOpacity onPress={() => this.onPressCall()} style={{height: 50, width: 120, borderWidth: 1, marginRight: 5, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/chat/ic_video_call_textcolor.png')} />
                <Text style={{color: OHConfig.textColor}}>{"Gọi Video"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => this.onPressChat()} style={{height: 50, width: 120, borderWidth: 1, marginLeft: 5, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <Image style={{width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/chat/ic_chat_textcolor.png')} />
                <Text style={{color: OHConfig.textColor}}>{"Chat"}</Text>
            </TouchableOpacity>
        </View>);
    },

    renderContent(){
        return(
            <TouchableOpacity activeOpacity = {1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity = {1} style={styles.containerSub}>
                    <View style={{marginHorizontal: 10, marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                        <Image style={{width: 80, height: 80, borderRadius: 40, marginHorizontal: 10, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={this.state.itemDoctor.avatar} />
                        <View style={{flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center'}}>
                            <Text style={{color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 18}}>{this.state.itemDoctor.name}</Text>
                            <Text style={{color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>Chuyên khoa: {this.state.itemDoctor.specialist}</Text>
                            <Text style={{color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>Bệnh viện: Đa khoa Hồng Đức</Text>
                            <Text style={{color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14}}>Giới tính: Nam</Text>
                        </View>
                    </View>
                    {this.renderRating(3)}
                    {this.renderButton()}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    render() {
        return (
            <Modal animationType={'fade'}
                   transparent={true}
                   visible={this.state.modalVisible}
                   onRequestClose={() => this.onModalClose()} >
                {(this.state.typeRender == 0) ? this.renderContent() : (this.state.typeRender == 1) ? this.renderPriceVideoCall() : (this.state.typeRender == 2) ? this.renderPriceChat() : this.renderCashIn()}
            </Modal>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
    },
    containerSub: {
        width: widthScreen - OHConfig.marginHorizontalApp * 2,
        paddingVertical: 10,
        borderRadius: 7,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "white",
    },
});

module.exports = OHDoctorDetails;
AppRegistry.registerComponent('OHDoctorDetails', () => OHDoctorDetails);
