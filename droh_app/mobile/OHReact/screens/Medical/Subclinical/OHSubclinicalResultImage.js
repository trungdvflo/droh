/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:45 AM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    Image
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHSocialNetworkViewPhoto = require('../../Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var imageList = [];

var createReactClass = require('create-react-class');

var OHSubclinicalResultImage = createReactClass({
    doctorID: 0,

    getDefaultProps: function () {
        return {

        };
    },

    getInitialState: function () {
        return {
            imageList: [],
        };
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillMount: function () {
        imageList = [];
        console.log("this.props.parameters.images",this.props.parameters.images);
        if (this.props.parameters.images) {
            for (var i in this.props.parameters.images) {
                if (this.props.parameters.images[i] && this.props.parameters.images[i].url_mobile) {
                    this.sendMsgToBackendSubclinicalResultImage(this.props.parameters.images[i].url_mobile);
                }
            }
        }

    },

    sendMsgToBackendSubclinicalResultImage: function (url_mobile) {
        let is_medical_record =  this.props.parameters?.is_medical_record;
        var url = OHConfig.ohDomain + '/' + url_mobile;
        if(is_medical_record){
            url = OHConfig.ohDomainMedicalRecord + url_mobile;
            console.log("is_medical_record_image",url);
        }
        var _body = {};
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSubclinicalResultImage);
    },

    onDataReceivedSubclinicalResultImage: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.url) {
                imageList.push(responseData.one_health_msg.url)
                this.setState({
                    imageList: imageList
                });
            }
        }
    },

    onPressImage(index) {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    },

    renderModalImage: function () {
        var imagesShow = [];
        for (let i = 0; i < this.state.imageList.length; i++) {
            // if (this.state.imageList[i]) {
            //     imagesShow.push({ url: this.state.imageList[i] + "&is_debug=1"});
            // }
            if (this.state.imageList[i]) {
                imagesShow.push({ url: this.state.imageList[i]});
            }
        }
        console.log("renderModalImage___",imagesShow);
        var dataImage = {
            data: {
                data: {
                    liked: 0,
                    like_count: 0,
                    comment_count: 0
                }
            },
            images: imagesShow
        };
        return (
            <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataImage} token={""} />
        );
    },

    renderImageItem: function (index, url)  {
        return (
            <TouchableOpacity onPress={() => this.onPressImage(index)} style={{ height: 100, width: 100, margin: 10, borderWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Image style={{ width: 100, height: 100, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={{ uri: url }} />
            </TouchableOpacity>
        );
    },

    renderImage: function () {
        var view = [];
        for (let i = 0; i < this.state.imageList.length; i++) {
            if (this.state.imageList[i]) {
                view.push(this.renderImageItem(i, this.state.imageList[i]));
            }
        }
        return view;
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <ScrollView horizontal={true} style={{ flex: 1 }}>
                        {this.renderImage()}
                    </ScrollView>
                    {this.renderModalImage()}
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerView: {
        flex: 1,
        backgroundColor: 'white',
        alignItems: 'stretch',
        flexDirection: 'column'
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let { parameters, navigator, REACT_DEFAULT } = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHSubclinicalResultImage',
                name: 'OHSubclinicalResultImage',
                component: OHSubclinicalResultImage,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor} />
            );
        } else if (navigator) {
            return <OHSubclinicalResultImage navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
