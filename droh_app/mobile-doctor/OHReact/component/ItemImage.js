/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/20/17
 * Time: 3:45 PM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Image,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    ViewPropTypes
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var widthImageItem = 70;
var heightImageItem = 70;

var createReactClass = require('create-react-class');

var ItemImage = createReactClass({

    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {};
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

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

    onPressImage(base64) {
        if(this.props.onPressImage){
            this.props.onPressImage(base64);
        }
    },

    render:function(){
        let {base64}=this.props;
        let isLocal = false;
        if(this.props && this.props.isLocal){
            isLocal = true;
        }
        if (base64 && isLocal == false) {
            if (base64.indexOf(OHConfig.ohDomainData) == -1) {
                base64 = OHConfig.ohDomainData+"/"+ base64
                if(base64.indexOf('data:image/png;base64,') == -1 && !base64.startsWith('http')){
                    base64 = 'data:image/png;base64,'+base64;
                }
            } else {
                if (base64.indexOf('data:image/png;base64,') == -1 && !base64.startsWith('http')) {
                    base64 = 'data:image/png;base64,'+base64;
                }
            }
        } else if (base64 && isLocal == true) {
            if(base64.indexOf('data:image/png;base64,') == -1){
                base64 = 'data:image/png;base64,'+base64;
            }
        }
        OHModel.ShowFullLog("ItemImage.js-ItemImage-render-base64: "+ base64);
        return(
            <View
                style={{
                    width:widthImageItem,
                    height:heightImageItem,
                    borderRadius:5,
                    borderColor:OHConfig.borderColor,
                    marginRight: 5
                }}>
                {
                    base64 ? (
                        <TouchableOpacity
                            style={{...StyleSheet.absoluteFillObject,}}
                            onPress={() => this.onPressImage(base64)}>
                            <Image
                                style={{
                                    ...StyleSheet.absoluteFillObject,
                                    width:widthImageItem,
                                    height:heightImageItem
                                }}
                                resizeMode={'contain'}
                                source={{uri:base64}}
                            />
                        </TouchableOpacity>
                    ): (
                        <TouchableOpacity
                            style={{...StyleSheet.absoluteFillObject,}}
                            onPress={this.onPressAddImage}
                        >
                            <Image
                                style={{width:widthImageItem,height:heightImageItem}}
                                source={require('../image/authenregisdoctor/ic_add.png')}
                                resizeMode={'contain'}
                            />
                        </TouchableOpacity>
                    )
                }
                {
                    base64 && this.props.onPressDeleteImage ? (
                        <TouchableOpacity
                            style={{
                                position:'absolute',
                                right:0,
                                top:0,
                                width:20,
                                height:20
                            }}
                            onPress={this.onPressDeleteImage}
                        >
                            <Image
                                style={{
                                    flex:1,
                                    width:20,
                                    height:20
                                }}
                                source={require('../image/authenregisdoctor/ic_delete.png')}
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
});

module.exports = ItemImage;
AppRegistry.registerComponent('ItemImage', () => ItemImage);
