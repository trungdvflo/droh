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

var OHNavigation = require('../../../controls/OHNavigation');

var OHMyHealthChatHis = require('./OHMyHealthChatHis');
var OHChatMainNew = require('../../Chat/OHChatMainNew');

var OHMyHealthChatHisNavigator = createReactClass({

    getInitialState: function() {
        return {
            width: this.props.width,
            height: this.props.height,
            showMain: true,
            title: "Chat",
            showContent: false
        };
    },

    getDefaultProps: function () {
        return {
            showContent: false,
        }
    },

    componentDidMount: function() {
        if(this.props.dataNoti){
            var name = "Chat";
            var urlAvatar = "";
            try {
                var dataReact = this.props.dataNoti;
                var extra = JSON.parse(dataReact.extra);
                name = (extra.name) ? extra.name : "Chat";
                urlAvatar = (extra.avatar) ? extra.avatar : "";
            } catch (e) {

            }
            if(urlAvatar) {
                this.props.changeAvatar(urlAvatar);
            }
            this.setState({
                showMain: false,
                dataChat: this.props.dataNoti,
                title: name
            });
        }

    },

    componentWillReceiveProps: function(newProps){
        if(this.props.width !== newProps.width){
            this.setState({
                width: newProps.width
            })
        }
        if(this.props.height !== newProps.height){
            this.setState({
                height: newProps.height
            })
        }
        if(this.props.dataNoti !== newProps.dataNoti && newProps.dataNoti != "") {
            var name = "Chat";
            var urlAvatar = "";
            try {
                var dataReact = newProps.dataNoti;
                var extra = JSON.parse(dataReact.extra);
                name = (extra.name) ? extra.name : "Chat";
                urlAvatar = (extra.avatar) ? extra.avatar : "";
            } catch (e) {

            }
            if(urlAvatar) {
                this.props.changeAvatar(urlAvatar);
            }

            this.setState({
                title: name,
                showMain: false,
                dataChat: newProps.dataNoti
            })
        }
        if(this.props.showContent !== newProps.showContent){
            if(!newProps.showContent) {
                // this.onPressBack();
                this.setState({
                    showContent: newProps.showContent,
                    showMain: true,
                })
            } else {
                this.setState({
                    showContent: newProps.showContent
                })
            }
        }
        // } else if(newProps.dataNoti) {
        //     var name = "Chat";
        //     var urlAvatar = "";
        //     try {
        //         var dataReact = newProps.dataNoti;
        //         var extra = JSON.parse(dataReact.extra);
        //         name = (extra.name) ? extra.name : "Chat";
        //         urlAvatar = (extra.avatar) ? extra.avatar : "";
        //     } catch (e) {
        //
        //     }
        //     if(urlAvatar) {
        //         this.props.changeAvatar(urlAvatar);
        //     }
        //
        //     this.setState({
        //         title: name
        //     })
        // }

    },

    startActivityChatHeads: function(data, item){
        var name = "Chat";
        var urlAvatar = "";
        try {
            var dataReact = data;
            var extra = JSON.parse(dataReact.extra);
            name = (extra.name) ? extra.name : "Chat";
            urlAvatar = (extra.avatar) ? extra.avatar : "";
        } catch (e) {

        }
        if(urlAvatar) {
            this.props.changeAvatar(urlAvatar);
        }
        this.setState({
            title: name,
            showMain: false,
            dataChat: data
        });
    },

    onPressBack: function(){
        // this.props.dataNoti = "";
        this.props.onPressBack();
        this.setState({
            title: "Chat",
            showMain: true
        });
    },

    render: function() {
        return (
            <View style={{width: this.state.width, height: this.state.height, borderRadius: 7, justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                {
                    (!this.state.showMain) ? (
                        <View style={{width: this.state.width, height: 50, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                            <TouchableOpacity style={{width: 50, height: 50, justifyContent: 'center', alignItems: 'center'}} onPress={this.onPressBack}>
                                <Image source={require('../../../image/navigation/ic_back_gray.png')} resizeMode="contain" style={{width: 20, height: 20, marginVertical: 0}} />
                            </TouchableOpacity>
                            <Text numberOfLines={1} style={{flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', textAlign: "center", textAlignVertical: "center", fontSize: 18, backgroundColor: "transparent", color: OHConfig.textColor}}>{this.state.title}</Text>
                            <View style={{width: 50, height: 50}}/>
                        </View>
                    ) : null
                }
                <View style={{width: widthScreen * 2, height: this.state.height - ((this.state.showMain) ? 0 : 50), marginLeft: (this.state.showMain ? 0 : -widthScreen), flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                    <OHMyHealthChatHis chatheads={true} showContent={this.state.showContent} startActivityChatHeads={this.startActivityChatHeads} />
                    {
                        (!this.state.showMain) ? (
                            <OHChatMainNew chatheads={true} parameters={JSON.stringify(this.state.dataChat)} width={this.state.width} height={this.state.height} navigator={this.props.navigator}/>
                        ) : null
                    }
                </View>
            </View>
        );
        // return (
        //   <View style={{width: this.state.width, height: this.state.height, justifyContent: 'flex-start', alignItems: 'flex-start'}}>
        //       <View style={{width: this.state.width, height: 50, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
        //           {
        //               (!this.state.showMain) ? (
        //                   <TouchableOpacity onPress={this.onPressBack} style={{width: 50, height: 50, justifyContent: 'center', alignItems: 'center'}}>
        //                       <Image source={require('../../../image/navigation/ic_back_gray.png')} resizeMode="contain" style={{width: 20, height: 20, marginVertical: 0}} />
        //                   </TouchableOpacity>
        //               ) : (
        //                   <View style={{width: 50, height: 50}}/>
        //               )
        //           }
        //           <Text style={{flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', textAlign: "center", textAlignVertical: "center", fontSize: 18, backgroundColor: "transparent", color: OHConfig.textColor}}>{this.state.title}</Text>
        //           <View style={{width: 50, height: 50}}/>
        //       </View>
        //       <View style={{width: widthScreen * 2, height: this.state.height - 50, marginLeft: (this.state.showMain ? 0 : -widthScreen), flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
        //           <OHMyHealthChatHis chatheads={true} startActivityChatHeads={this.startActivityChatHeads} />
        //           {
        //               (!this.state.showMain) ? (
        //                   <OHChatMainNew chatheads={true} parameters={JSON.stringify(this.state.dataChat)} width={this.state.width} height={this.state.height} navigator={this.props.navigator}/>
        //               ) : null
        //           }
        //       </View>
        //   </View>
        // );
    },

});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  containerSub: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "white",
  },
});

module.exports = OHMyHealthChatHisNavigator;
AppRegistry.registerComponent('OHMyHealthChatHisNavigator', () => OHMyHealthChatHisNavigator);
