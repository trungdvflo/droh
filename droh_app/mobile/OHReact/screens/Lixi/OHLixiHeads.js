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
    TextInput,
    ListView,
    Animated,
    Text,
    TouchableWithoutFeedback
} from 'react-native';

var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHView = require('../../component/OHView');
var TimerMixin = require('react-timer-mixin');

const widthFactor = Dimensions.get('window').width / 375;
const heightFactor = (Dimensions.get('window').height - 75) / 667;

import Interactable from 'react-native-interactable';

var createReactClass = require('create-react-class');

var timeDrag = -1;

var OHLixiHeads = createReactClass({

    mixins: [TimerMixin],

    keyFace: 0,
    _face1Scale: new Animated.Value(1),

    getInitialState: function () {
        return {
            initChatheads: { x: 140 * widthFactor, y: 260 * heightFactor },
            topShowKeyboard: 0,
        };
    },

    componentWillMount: function(){
        timeDrag = -1;
    },


    onPressLixi: async function () {
        var Me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                OHContext.startActivity("OHLixiRoot", {});
            } else {
                Me.ohView.showAlert(
                    "Thất bại",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để được tiếp tục.",
                    ["ĐỒNG Ý", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHContext.startActivity("OHAccountUserInfoRoot", {});
                        }
                        else {

                        }
                    }
                );
            }
        })
    },

    renderAvatar() {
        return (
          <View style={{ justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ justifyContent: 'center', alignItems: 'center', width: 60, height: 60}}>
                  <Image key={"i1" + this.keyFace} style={{ width: 58, height: 58, overflow:'hidden'}} resizeMode={'stretch'} source={require('../../image/lixi/icon_lixi.png')} />
              </View>
              {/* {this.renderBadge()} */}
          </View>
        );
    },

    renderBadge() {
        return (
            <View style={{ position: 'absolute', flexDirection: 'row', justifyContent: 'center', right: 2, top: 0, height: 18, width: 18, }}>
                {
                    (this.state.badgeMess != null && this.state.badgeMess > 0) ? (<View style={{ flexDirection: 'row', justifyContent: 'center', height: 18, width: 18, borderRadius: 9, backgroundColor: 'red' }}>
                        <Text style={{ backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', textAlign: 'center', alignSelf: 'center', fontSize: 11 }}>{this.state.badgeMess}</Text>
                    </View>) : null
                }
            </View>
        )

    },

    onStopInteraction: function (event) {
        const x = event.nativeEvent.x;
        const y = event.nativeEvent.y;
        if (x > -10 && x < 10 && y < 210 * heightFactor && y > 190 * heightFactor) {
            
        } else {
            if (Platform.OS === "android") {
                var d = new Date();
                var n = d.getTime();
                if (n - timeDrag < 600) {
                    this.onPressLixi()
                }
            }
        }
    },

    onDragInteraction: function (event) {
        var d = new Date();
        var n = d.getTime();
        timeDrag = n;
    },

    renderFace() {
        return (
            <View key={"v1" + this.keyFace} style={styles.frame} pointerEvents='box-none'>
                {
                    <Interactable.View key={"v2" + this.keyFace}
                        style={{ marginTop: this.state.topShowKeyboard }}
                        ref={el => this.interactableCh = el}
                        snapPoints={[
                            { x: -150 * widthFactor, y: 0 }, { x: -150 * widthFactor, y: -150 * heightFactor }, { x: -150 * widthFactor, y: 150 * heightFactor }, { x: -150 * widthFactor, y: -320 * heightFactor }, { x: -150 * widthFactor, y: 290 * heightFactor },
                            { x: 150 * widthFactor, y: 0 }, { x: 150 * widthFactor, y: 150 * heightFactor }, { x: 150 * widthFactor, y: -150 * heightFactor }, { x: 150 * widthFactor, y: -320 * heightFactor }, { x: 150 * widthFactor, y: 290 * heightFactor }]}
                        initialPosition={this.state.initChatheads}
                        dragWithSpring={{ tension: 2000, damping: 0.5 }}
                        onStop={(event) => this.onStopInteraction(event)}
                        onDrag={(event) => this.onDragInteraction(event)}
                    >
                        <TouchableWithoutFeedback key={"twf1" + this.keyFace} onPress={() => {
                            this.onPressLixi();
                        }}>
                            {this.renderAvatar()}
                        </TouchableWithoutFeedback>
                    </Interactable.View>
                }
            </View>
        );
    },

    render() {
        return (
                <View style={styles.container} pointerEvents='box-none'>
                    {
                        this.renderFace()
                    }
                    <OHView style={{flex:1, backgroundColor:'transparent'}} ref={ref => { this.ohView = ref; }} >
                    </OHView>
                </View>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
        //backgroundColor: "red"
    },
    head: {
        width: 64,
        height: 64,
    },
    headSub: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 62,
        height: 62,
        //borderRadius: 30,
        //borderWidth: 1,
        //borderColor: '#dddddd',
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 0
        },
        shadowRadius: 3,
        shadowOpacity: 0.8,
        elevation: 4,
    },
    frame: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        left: 0,
    },
});

module.exports = OHLixiHeads;
AppRegistry.registerComponent('OHLixiHeads', () => OHLixiHeads);
