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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');

import VideoPlayer from 'react-native-video-player';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHSpecialtyDetails = createReactClass({

    getInitialState: function() {
        return {
            video: { width: undefined, height: undefined, duration: undefined },
            thumbnailUrl: undefined,
            videoUrl: undefined,
        };
    },

    componentWillMount: function () {

    },

    onPressCallDoctor: function() {
        this.props.navigator.push({
            title: "Gọi điện thoại",
            name: 'OHHomeCallDortor',
            component: require('./OHHomeCallDortor'),
            passProps:{
                parameters:{

                }
            },
        });
    },

    onPressItemSub: function(item) {
        if(item.url) {
            this.props.navigator.push({
                title: item.text,
                name: 'OHSpecialtyIntroduction',
                component: require('./OHSpecialtyIntroduction'),
                passProps:{
                    parameters:{
                        data: item
                    }
                },
            });
        }
    },

    renderVideo: function () {
        return (
            <VideoPlayer
                endWithThumbnail
                thumbnail={this.props.parameters.data.icon}
                resizeMode={'cover'}
                video={{ uri: this.props.parameters.data.url }}
                videoWidth={this.state.video.width}
                videoHeight={this.state.video.height}
                duration={this.state.video.duration/* I'm using a hls stream here, react-native-video
                  can't figure out the length, so I pass it here from the vimeo config */}
            />
        );
    },

    renderListItem: function() {
        var arrItem = [];
        var index = 0;
        for(var i in this.props.parameters.data.details) {
            arrItem.push(this.renderItem(this.props.parameters.data.details[i], index));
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
        if(item.type == "callDoctor") {
            return(
                this.renderCallDoctor(index)
            )
        } else {
            return(
                this.renderItemSub(item, index)
            )
        }
    },

    renderCallDoctor: function(index) {
        return (
            <TouchableOpacity key = {"to1" + index} onPress={() => this.onPressCallDoctor()}>
                <View key = {"v1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 5, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.OHColor, backgroundColor: OHConfig.OHColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 70}}>
                    <View key = {"v2" + index} style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                        <Image key = {"i1" + index} style={{width: 30, height: 30, marginHorizontal: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_video_call_white.png')} />
                        <Text key = {"t1" + index} style={{color: 'white' ,flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', fontSize: 20}}>{'Gọi điện thoại \ncho bác sĩ'}</Text>
                    </View>
                    <Image key = {"i2" + index} style={{width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_next_white.png')} />
                </View>
            </TouchableOpacity>
        );
    },

    renderItemSub: function(item, index) {
        return (
            <View key = {"v3" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), marginHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 15, marginTop: 8, borderWidth: 1, borderRadius: 5, borderColor: '#cccccc', backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                <TouchableOpacity key = {"to1" + index} onPress={() => this.onPressItemSub(item)}>
                    <View key = {"v1" + index} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                        <View key = {"v2" + index} style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                            <Image key = {"i1" + index} style={{width: 20, height: 20, marginHorizontal: 10, marginLeft: 15, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={item.icon} />
                            <Text key = {"t1" + index} style={{color: 'gray' ,flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{item.text}</Text>
                        </View>
                        <Image key = {"i1" + index} style={{width: 16, height: 16, marginHorizontal: 10, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    render() {
        return (
            <View style={styles.containerSub}>
                {this.renderVideo()}
                {this.renderListItem()}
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
        backgroundColor: OHConfig.backgroundColor,
        height: 150,
    },
});

module.exports = OHSpecialtyDetails;
AppRegistry.registerComponent('OHSpecialtyDetails', () => OHSpecialtyDetails);
