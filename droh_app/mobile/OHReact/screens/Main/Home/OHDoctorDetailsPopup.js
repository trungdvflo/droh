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
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var TimerMixin = require('react-timer-mixin');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHDoctorDetailsPopup = createReactClass({

    mixins: [TimerMixin],

    configs: "",

    getInitialState: function () {
        return {
            modalVisible: false,
            itemDoctor: this.props.itemDoctor,
            typeRender: 0,
            disableCall: false,
            disableChat: false,
            originPrice: "",
            discountPrice: "",
            totalPrice: ""
        };
    },

    async componentWillMount() {
        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            this.setState({
                configs: JSON.parse(result)
            });
        }
    },

    componentWillReceiveProps: function (newProps) {
        if (this.state.itemDoctor !== newProps.itemDoctor) {
            this.setState({
                itemDoctor: newProps.itemDoctor
            })
        }
    },

    showPopup: function (show) {
        this.setState({
            modalVisible: show
        })
    },

    setDefaultTypeRender: function () {
        this.setState({
            typeRender: 0
        })
    },

    onPressCall: function (originPrice, discountPrice, totalPrice) {
        this.setState({
            typeRender: 1,
            originPrice: originPrice,
            discountPrice: discountPrice,
            totalPrice: totalPrice
        });
    },

    onPressCallConfirm: function () {
        if (!this.disableCall) {
            this.sendMsgToBackendVideoCall();
            this.disableCall = true;
            setTimeout(() => {
                this.disableCall = false;
            }, 3000);
        }
    },

    async sendMsgToBackendVideoCall() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/accounts/check-balance';
            var _body = {
                user: {
                    id: result
                },
                type: 1
            };
            console.log("[React] _body: " + JSON.stringify(_body));
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedVideoCall)
        }
    },

    async onDataReceivedVideoCall(responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.showPopup(false);

            let result = await AsyncStorage.getItem('USERNAME');
            if (result) {
                var item = this.state.itemDoctor;
                var avatar = (item.avatar && item.avatar.url) ? item.avatar.url : "";
                var _extra = {
                    name: OHModel.getFullName(item),
                    to: item.username,
                    from: result,
                    avatar: avatar,
                    doctorID: item._id
                };
                var data = {
                    type: 3,
                    extra: JSON.stringify(_extra)
                };
                OHContext.startActivity("OHVideoCall", data);
            }
        } else {
            this.setState({
                typeRender: 3
            });
        }
    },

    onPressChat: function (originPrice, discountPrice, totalPrice) {
        this.setState({
            typeRender: 2,
            originPrice: originPrice,
            discountPrice: discountPrice,
            totalPrice: totalPrice
        });
    },

    onPressChatConfirm: function () {
        if (!this.disableChat) {
            this.sendMsgToBackendChat();
            this.disableChat = true;
            setTimeout(() => {
                this.disableChat = false;
            }, 3000);
        }
    },

    async sendMsgToBackendChat() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/accounts/check-balance';
            var _body = {
                user: {
                    id: result
                },
                type: 2
            };
            console.log("[React] _body: " + JSON.stringify(_body));
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedChat)
        }
    },

    async onDataReceivedChat(responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            this.showPopup(false);
            let result = await AsyncStorage.getItem('USERNAME');
            if (result) {
                var item = this.state.itemDoctor;
                var avatar = (item.avatar && item.avatar.url) ? item.avatar.url : "";
                var _extra = {
                    name: OHModel.getFullName(item),
                    to: item.username,
                    from: result,
                    avatar: avatar,
                    doctorID: item._id
                };
                var data = {
                    type: 3,
                    extra: JSON.stringify(_extra)
                };
                var dataChatHeads = {
                    showContent: true,
                    data: JSON.stringify(data)
                };
                OHReactToNative.broadcastData("showChatHeads", JSON.stringify(dataChatHeads));
            }
        } else {
            this.setState({
                typeRender: 3
            });
        }
    },

    onPressConfirm: function (type) {
        if (type == 'videocall') {
            this.onPressCallConfirm();
        } else if (type == 'chat') {
            this.onPressChatConfirm();
        } else if (type == 'cashin') {
            this.onPressCashIn();
            this.showPopup(false);
        }
    },

    onPressCashIn: function () {
        this.props.navigator.push({
            title: "Nạp tài khoản",
            name: 'OHPaymentMain',
            component: require('../../Payment/OHPaymentMain'),
            passProps: {
                parameters: {
                }
            },
        });
    },

    onModalClose() {
        this.showPopup(false);
    },

    renderCashIn() {
        return (
            <TouchableOpacity activeOpacity={1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity={1} style={styles.containerSub}>
                    <View style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: OHConfig.OHColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{'Thất bại'}</Text>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text style={{ color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{'Số tiền của bạn không đủ để thực hiện dịch vụ này. Vui lòng nạp thêm tiền.'}</Text>
                        </View>
                    </View>
                    {this.renderButtonConfirm('cashin')}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    renderPriceChat() {

        var creditCall = 6;
        var creditChat = 25;
        var dataConfigs = {};
        if (this.state.configs) {
            dataConfigs = this.state.configs;
        } else if (OHConfig.configsDefault != "") {
            dataConfigs = JSON.parse(OHConfig.configsDefault);
        }
        var creditCall = (dataConfigs && dataConfigs.video_call && dataConfigs.video_call.credit_per_secord) ? dataConfigs.video_call.credit_per_secord * 60 : 6;
        var creditChat = (dataConfigs && dataConfigs.chat && dataConfigs.chat.cash_out) ? dataConfigs.chat.cash_out : 25;

        var name = "";
        if (!this.state.itemDoctor.first_name && !this.state.itemDoctor.last_name) {
            name = "Chưa cập nhật";
        } else {
            name = OHModel.getFullName(this.state.itemDoctor);
        }
        // var specialitiesString = "";
        // var specialities = this.state.itemDoctor.doctor_profile.specialities;
        // if (specialities && specialities.length > 0) {
        //   specialitiesString = (specialities[0]).name;
        //   for (var i = 1; i < specialities.length; i++) {
        //      specialitiesString = specialitiesString
        //      + ", " + (specialities[i]).name;
        //   }
        // }

        return (
            <TouchableOpacity activeOpacity={1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity={1} style={styles.containerSub}>
                    <View style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: OHConfig.OHColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{'Bắt đầu Chat'}</Text>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text style={{ color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>Bác sĩ <Text style={{ color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{name}</Text> sẽ trả lời câu hỏi của bạn khi nhận được tin nhắn</Text>
                            {
                                (this.state.discountPrice != "") ? (
                                    <View style={{ flexDirection: 'column' }}>
                                        <Text style={{ color: OHConfig.textColor, marginVertical: 5, fontSize: 16 }}>{'Phí ' + OHModel.formatNumberToMoney(creditChat) + 'đ/1 phiên chat.'}</Text>
                                        <Text style={{ color: OHConfig.textColor, fontSize: 16 }}>{'Giảm giá ' + this.state.discountPrice + '/1 phiên chat.'}</Text>
                                        <Text style={{ color: 'red', marginVertical: 5, fontSize: 16 }}>{'Phiên chat này được khuyến mãi với giá ' + this.state.totalPrice + "."}</Text>
                                    </View>
                                ) : (
                                        <Text style={{ color: OHConfig.textColor, marginVertical: 5, fontSize: 16 }}>{'Phí ' + OHModel.formatNumberToMoney(creditChat) + 'đ/1 phiên chat.'}</Text>
                                    )
                            }
                        </View>
                    </View>
                    {this.renderButtonConfirm('chat')}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    renderPriceVideoCall() {

        var creditCall = 6;
        var creditChat = 25;
        var dataConfigs = {};
        if (this.state.configs) {
            dataConfigs = this.state.configs;
        } else if (OHConfig.configsDefault != "") {
            dataConfigs = JSON.parse(OHConfig.configsDefault);
        }
        var creditCall = (dataConfigs && dataConfigs.video_call && dataConfigs.video_call.credit_per_secord) ? dataConfigs.video_call.credit_per_secord * 60 : 6;
        var creditChat = (dataConfigs && dataConfigs.chat && dataConfigs.chat.cash_out) ? dataConfigs.chat.cash_out : 25;

        var name = "";
        if (!this.state.itemDoctor.first_name && !this.state.itemDoctor.last_name) {
            name = "Chưa cập nhật";
        } else {
            name = OHModel.getFullName(this.state.itemDoctor);
        }
        var specialitiesString = "";
        var specialities = this.state.itemDoctor.doctor_profile.specialities;
        if (specialities && specialities.length > 0) {
            specialitiesString = (specialities[0]).name;
            for (var i = 1; i < specialities.length; i++) {
                specialitiesString = specialitiesString
                    + ", " + (specialities[i]).name;
            }
        }

        return (
            <TouchableOpacity activeOpacity={1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity={1} style={styles.containerSub}>
                    <View style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: OHConfig.OHColor, marginVertical: 20, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{'Bắt đầu cuộc gọi Video'}</Text>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text style={{ color: OHConfig.textColor, marginVertical: 5, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>Bạn đang thực hiện cuộc gọi đến bác sĩ <Text style={{ color: OHConfig.OHColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{name}</Text> khoa {specialitiesString}</Text>
                            {
                                (this.state.discountPrice != "") ? (
                                    <View style={{ flexDirection: 'column' }}>
                                        <Text style={{ color: OHConfig.textColor, marginVertical: 5, fontSize: 16 }}>{'Phí cuộc gọi ' + OHModel.formatNumberToMoney(creditCall) + 'đ/1 phút.'}</Text>
                                        <Text style={{ color: 'red', marginVertical: 5, fontSize: 16 }}>{'Khuyến mãi giảm ' + this.state.discountPrice + " trên tổng số tiền cuộc gọi này."} </Text>
                                    </View>
                                ) : (
                                        <Text style={{ color: OHConfig.textColor, marginVertical: 5, fontSize: 16 }}>{'Phí cuộc gọi ' + OHModel.formatNumberToMoney(creditCall) + 'đ/1 phút.'}</Text>
                                    )
                            }
                        </View>
                    </View>
                    {this.renderButtonConfirm('videocall')}
                </TouchableOpacity>
            </TouchableOpacity>
        );
    },

    renderRating: function (rate) {
        var stars = [];
        for (var i = 0; i < 5; i++) {
            if (i < rate) {
                stars.push(<Image key={"i" + i} style={{ width: 30, height: 30, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/chat/ic_star_rated.png')} />)
            } else {
                stars.push(<Image key={"i" + i} style={{ width: 30, height: 30, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/chat/ic_star_non.png')} />)
            }
        }
        return (<View style={{ marginVertical: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            {stars}
        </View>);
    },

    renderButtonConfirm: function (type) {
        return (<View style={{ marginVertical: 10, paddingRight: 10, width: widthScreen - OHConfig.marginHorizontalApp * 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
            <TouchableOpacity onPress={() => this.onModalClose()} style={{ height: 50, width: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: OHConfig.secondTextColor, fontSize: 20 }}>{"HỦY"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => this.onPressConfirm(type)} style={{ height: 50, width: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: OHConfig.OHColor, fontSize: 20 }}>{"ĐỒNG Ý"}</Text>
            </TouchableOpacity>
        </View>);
    },

    renderButton: function () {
        return (<View style={{ marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <TouchableOpacity onPress={() => this.onPressCall()} style={{ height: 50, width: 120, borderWidth: 1, marginRight: 5, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image style={{ width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/chat/ic_video_call_textcolor.png')} />
                <Text style={{ color: OHConfig.textColor }}>{"Gọi Video"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => this.onPressChat()} style={{ height: 50, width: 120, borderWidth: 1, marginLeft: 5, borderColor: OHConfig.OHColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image style={{ width: 25, height: 25, margin: 5, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/chat/ic_chat_textcolor.png')} />
                <Text style={{ color: OHConfig.textColor }}>{"Chat"}</Text>
            </TouchableOpacity>
        </View>);
    },

    getSpecialist: function (item) {
        var specialisties = "Chưa cập nhật";
        if (item.doctor_profile && item.doctor_profile.specialities) {
            var specialist = "";
            for (var i in item.doctor_profile.specialities) {
                if (specialist == "") {
                    specialist = specialist + item.doctor_profile.specialities[i].name;
                } else {
                    specialist = specialist + ", " + item.doctor_profile.specialities[i].name;
                }
            }
            specialisties = specialist
        }
        return specialisties;
    },

    getSex: function (id) {
        switch (id) {
            case 1:
                return "Nam"
                break;
            case 2:
                return "Nữ"
                break;
            case 3:
                return "Không xác định"
                break;
            default:
                return "Chưa cập nhật"
                break;
        }
    },

    renderContent() {

        var name = "";
        if (!this.state.itemDoctor.first_name && !this.state.itemDoctor.last_name) {
            name = "Chưa cập nhật";
        } else {
            name = OHModel.getFullName(this.state.itemDoctor);
        }
        var urlAvatar = (this.state.itemDoctor && this.state.itemDoctor.avatar) ? this.state.itemDoctor.avatar.url : "";
        var doctor_title = (this.state.itemDoctor && this.state.itemDoctor.doctor_profile && this.state.itemDoctor.doctor_profile.doctor_title) ? this.state.itemDoctor.doctor_profile.doctor_title : "";
        var sex = this.getSex(this.state.itemDoctor && this.state.itemDoctor.sex)

        return (
            <TouchableOpacity activeOpacity={1} onPress={() => this.showPopup(false)} style={styles.container}>
                <TouchableOpacity activeOpacity={1} style={styles.containerSub}>
                    <View style={{ marginHorizontal: 10, marginVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        <View style={{ width: 80, height: 80, borderRadius: 40, marginHorizontal: 10, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Image style={{ width: 80 - 2, height: 80 - 2, borderRadius: 40, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={(urlAvatar) ? { uri: (urlAvatar) } : require('../../../image/homepage/ic_doctor6.png')} />
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <Text style={{ color: OHConfig.textColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{name}</Text>
                            <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>Chuyên khoa: {this.getSpecialist(this.state.itemDoctor)}</Text>
                            {
                                (doctor_title && doctor_title != "") ? <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>Chức danh: {doctor_title}</Text> : null
                            }
                            <Text style={{ color: OHConfig.secondTextColor, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>Giới tính: {sex}</Text>
                        </View>
                    </View>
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

module.exports = OHDoctorDetailsPopup;
AppRegistry.registerComponent('OHDoctorDetailsPopup', () => OHDoctorDetailsPopup);
