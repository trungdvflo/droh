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
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHApptsMain = createReactClass({

    listMyHealth: [
        {
            id: 0,
            text: "Lịch sử trả lời",
        },
        {
            id: 1,
            text: "Lịch sử cuộc gọi",
        },
        {
            id: 2,
            text: "Lịch sử tin nhắn",
        },
        {
            id: 3,
            text: "Hồ sơ của tôi",
        }
    ],

    getInitialState: function() {
        return {

        };
    },

    componentWillMount: function(){
        this.overwriteNavBar();
    },

    onPressItemSub: function(item) {
        OHModel.ShowFullLog("OHApptsMain.js-OHApptsMain-onPressItemSub-item: "+ JSON.stringify(item));
        let id = 0;
        if(item && item.id){
            id = item.id;
        }
        switch (id){
            case 0:
                this.props.navigator.push({
                    title: "Toa thuốc",
                    name: 'OHPrescriptionMain',
                    component: require('../../Medical/Prescription/OHPrescriptionMain'),
                    passProps:{
                        parameters:{
                            userId: "590bf77cc5ba02172cea5dcb",
                        }
                    },
                });
                break;
            case 1:
                this.props.navigator.push({
                    title: "Đặt câu hỏi cho bác sĩ",
                    name: 'OHPushQuestion',
                    component: require('../Home/OHPushQuestion'),
                    passProps:{
                        parameters:{

                        }
                    },
                });
                break;
            case 2:
                this.props.navigator.push({
                    title: "Chat",
                    name: 'OHChatMain',
                    component: require('../../Chat/OHChatMain'),
                    passProps:{
                        parameters:{
                            data:{
                                type:3,
                                extra:{
                                    name:'khoatest',
                                    to: '0979890254',
                                    from: '0938264764'
                                }
                            }
                        }
                    },
                });
                break;
        }
    },

    overwriteNavBar: function(){
        let {navigator, parameters} = this.props;
        if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
            var route = navigator.navigationContext.currentRoute;
            // route.overrideRightElement = this.renderRightElement();
            // iOS need replace current route
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            if(Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    renderListItem: function() {
        var arrItem = [];
        var index = 0;
        for(var i in this.listMyHealth) {
            arrItem.push(this.renderItem(this.listMyHealth[i], index));
            index++;
        }
        return (
            <ScrollView style={styles.container}>
                <View style={{marginVertical: 10}}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    },

    renderItem: function(item, index) {
        return (
            <View key = {"v3" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 15, marginTop: 8, borderWidth: 1, borderRadius: 5, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                <TouchableOpacity key = {"to1" + index} onPress={() => this.onPressItemSub(item)}>
                    <View key = {"v1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                        <View key = {"v2" + index} style={{marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                            <Text key = {"t1" + index} style={{color: 'gray' ,flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{item.text}</Text>
                        </View>
                        <Image key = {"i1" + index} style={{width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    rederBanner: function() {
        return(
            <View style={{width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start'}}>
                <Image style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', resizeMode: 'cover'}} source={require('../../../image/patientpage/img_patien.png')} />
                <View style={{position: 'absolute', top: 0, left: 0, width: widthScreen, height: (widthScreen / 2), backgroundColor: "transparent", flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end'}}>
                    <Text style={{color: 'white' , backgroundColor: "transparent", flexDirection: 'column', marginLeft: 15, marginBottom: 10, alignItems: 'flex-end', justifyContent: 'flex-end', fontSize: 24}}>{'My Health'}</Text>
                </View>
            </View>
        );
    },

    render() {

        return (
            <View style={styles.containerSub}>
                {this.rederBanner()}
                {this.renderListItem()}
            </View>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: "white",
    },
});

module.exports = OHApptsMain;
AppRegistry.registerComponent('OHApptsMain', () => OHApptsMain);
