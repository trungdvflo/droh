import React, {Component} from 'react';
import {
    AppRegistry,
    View,
    Dimensions,
    Text,
    StyleSheet,
    TouchableWithoutFeedback,
    Image,
    Modal,
    Platform
} from 'react-native';

import PropTypes from 'prop-types';
import { ImageBackground } from '../../../../../custom_node_modules/react-native-vector-icons/lib/react-native';

var createReactClass = require('create-react-class');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHContext = require('../../../../controls/OHContext');
var OHConfig = require('../../../../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import CameraRollPicker from 'react-native-camera-roll-picker';

var OHSocialNetworkCameraRoll = createReactClass({

    num: 0,

    propTypes : {

    },

    getInitialState: function() {
        return {
            selected: [],
            selected: this.props.parameters.selected
        };
    },

    componentWillMount: function() {
        this.num = (this.props.parameters.selected) ? this.props.parameters.selected.length : 0;
        this.overwriteNavBar();
    },

    componentWillReceiveProps: function(newProps){
        // if(this.props.data !== newProps.data){
        //     this.setState({
        //         data: newProps.data
        //     })
        // }
    },

    overwriteNavBar: function() {
        let {navigator} = this.props;
        let currentRoute = navigator.navigationContext.currentRoute;
        if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
            currentRoute.onRightButtonPress = this.onRightButtonPress;
            currentRoute.onLeftButtonPress = this.onLeftButtonPress;
            currentRoute.rightButtonIcon = require("../../../../image/socialnetwork/ic_tick.png");
            currentRoute.title = "Chọn ảnh";
        }
    },

    onLeftButtonPress: function() {
        if(this.props.navigator) {
            this.props.navigator.pop();
        }
    },

    onRightButtonPress: function() {
        this.props.parameters.openPicker(this.state.selected);
        if(this.props.navigator) {
            this.props.navigator.pop();
        }
    },

    getSelectedImages(images, current) {
      this.num = images.length;
      this.setState({
        selected: images,
      });
      console.log(current);
      console.log(this.state.selected);
    },

    render() {
        let typeAsset = Platform.OS == 'ios' ? 'all' : 'Photos';
        return (
            <View style={{flex: 1}}>
                <CameraRollPicker
                    scrollRenderAheadDistance={500}
                    initialListSize={1}
                    pageSize={3}
                    removeClippedSubviews={false}
                    groupTypes='SavedPhotos'
                    batchSize={5}
                    maximum={this.props.parameters.maxFiles}
                    selected={this.state.selected}
                    //assetType='Photos'
                    assetType= {typeAsset}
                    imagesPerRow={3}
                    imageMargin={5}
                    callback={this.getSelectedImages.bind(this)} />
                <View style={{width: widthScreen, height: 50,  flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderTopWidth: 1, borderColor: OHConfig.borderColor}}>
                    <Text style={{fontSize: 20}}>
                        {this.num + "/" + this.props.parameters.maxFiles}
                    </Text>
                </View>
            </View>
        )
    },
});

const styles = StyleSheet.create({
    imageContainer: {
        width: widthScreen,
        height: widthScreen,
    },

    img: {
        flex: 1,
        width: null,
        height: null,
    },
    textContainer: {
        padding: 16,
        paddingTop: 0,
        paddingBottom: 8
    }
});
module.exports = OHSocialNetworkCameraRoll;
AppRegistry.registerComponent('OHSocialNetworkCameraRoll', () => OHSocialNetworkCameraRoll);
