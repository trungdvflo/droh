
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
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHNotiDetails = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            isLoading: false,
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    renderIcon: function (item, index) {
        var icon = null;
        switch (item.type) {
            case "1":
                icon = require('../../../image/notipage/ic_info.png');
                break;
            case "2":
                icon = require('../../../image/notipage/ic_video_call_textcolor.png');
                break;
            case "3":
                icon = require('../../../image/notipage/ic_chat_textcolor.png');
                break;
            case "5":
                icon = require('../../../image/notipage/ic_visit_doctor_gray.png');
                break;
            case "6":
                icon = require('../../../image/notipage/ic_cashin_textcolor.png');
                break;
            case "7":
                icon = require('../../../image/notipage/ic_cashin_textcolor.png');
                break;
            case "8":
                icon = require('../../../image/notipage/ic_meste.png');
                break;
            case "11":
                icon = require('../../../image/notipage/ic_question_gray.png');
                break;
            case "13":
                icon = require('../../../image/notipage/ic_visit_doctor_gray.png');
                break;
            case "14":
                icon = require('../../../image/notipage/ic_meste.png');
                break;
            case "17":
                icon = require('../../../image/notipage/ic_cashin_textcolor.png');
                break;
            case "21":
                icon = require('../../../image/notipage/ic_cashin_textcolor.png');
                break;
            default:
                icon = require('../../../image/notipage/ic_info.png');
                break;
        }

        return (
            <View key={"v4" + index} style={{ width: 25, height: 25, marginRight: 10, borderRadius: 15, borderWidth: 1, borderColor: OHConfig.textColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image key={"i1" + index} style={{ width: 20, height: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={icon} />
            </View>
        )
    },

    renderListInfo: function () {

        var title = "";
        var body = "";
        var date = "";

        if (this.props.parameters && this.props.parameters.item && this.props.parameters.item.title) {
            title = this.props.parameters.item.title;
        }

        if (this.props.parameters && this.props.parameters.item && this.props.parameters.item.extra) {
            var extra = this.props.parameters.item.extra;
            if (typeof extra === "string") {
                extra = extra.replaceAll("'", "\"");
                extra = JSON.parse(extra);
            }
            if (extra && extra.data) {
                body = extra.data.body;
            }
        }

        if (this.props.parameters && this.props.parameters.item && this.props.parameters.item.time) {
            date = OHModel.convertTime(this.props.parameters.item.time);
        }

        return (
            <View>
                <ScrollView>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>TIÊU ĐỀ</Text>
                    </View>
                    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', backgroundColor: 'white' }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{title}</Text>
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>NỘI DUNG</Text>
                    </View>
                    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', backgroundColor: 'white' }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{body}</Text>
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THỜI GIAN</Text>
                    </View>
                    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', backgroundColor: 'white' }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: OHConfig.textColor, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>{date}</Text>
                    </View>
                </ScrollView>
            </View>
        );
    },

    render() {
        return (
            <View style={styles.containerSub}>
                {this.renderListInfo()}
            </View>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHNotiDetails;
AppRegistry.registerComponent('OHNotiDetails', () => OHNotiDetails);
