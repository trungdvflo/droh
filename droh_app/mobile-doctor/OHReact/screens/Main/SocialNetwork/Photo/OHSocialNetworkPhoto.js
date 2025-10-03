import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Dimensions,
    Text,
    StyleSheet,
    TouchableWithoutFeedback,
    Image,
    Modal,
} from 'react-native';

import PropTypes from 'prop-types';
import { ImageBackground } from '../../../../../custom_node_modules/react-native-vector-icons/lib/react-native';

import { CustomCachedImage, ImageCache } from "react-native-img-cache";
import ImageProgress from 'react-native-image-progress';
import * as Progress from 'react-native-progress';

var createReactClass = require('create-react-class');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHContext = require('../../../../controls/OHContext');
var OHConfig = require('../../../../controls/OHConfig');
var OHSocialNetworkViewPhoto = require('./OHSocialNetworkViewPhoto');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHSocialNetworkPhoto = createReactClass({

    propTypes: {
        openImages: PropTypes.func,
        imageCount: PropTypes.number,
        images: PropTypes.array,
        ratio: PropTypes.number
    },

    getInitialState: function () {
        return {
            modalVisible: false,
            data: this.props.data
        };
    },

    componentWillMount: function () {
        OHReactToNative.broadcastData("StopVideo", "{}");
    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.data !== newProps.data) {
            this.setState({
                data: newProps.data
            })
        }
    },

    getHeightImage: function (data) {
        let imageList = data.images;
        if (imageList.length == 1 && imageList[0].width && imageList[0].height) {
            let ratio = imageList[0].height / imageList[0].width;
            if (ratio > 2) {
                ratio = 2;
            } else if (ratio < 0.5) {
                ratio = 0.5;
            }
            return (widthScreen * ratio);
        } else {
            return widthScreen;
        }
    },

    openImages(index) {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    },

    renderImages() {
        const { imageCount, images } = this.props;

        switch (imageCount) {
            //1 image
            case 1:
                return (
                    <TouchableWithoutFeedback style={{ flex: 1 }} onPress={() => this.openImages(0)}>
                        <CustomCachedImage
                            component={ImageProgress}
                            style={styles.img}
                            source={{
                                uri: images[0].url + "?oh_token=" + this.props.token, headers: {
                                    "oh_token": this.props.token
                                }
                            }}
                            indicator={Progress.Pie}
                            indicatorProps={{
                                color: '#FFFFFF'
                            }} />
                    </TouchableWithoutFeedback>
                );
                break;

            case 2:
                return (
                    <View style={styles.imageContainer}>
                        <TouchableWithoutFeedback onPress={() => this.openImages(0)}>
                            <CustomCachedImage
                                component={ImageProgress}
                                source={{ uri: images[0].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                indicator={Progress.Pie}
                                indicatorProps={{
                                    color: '#FFFFFF'
                                }}
                                style={[styles.img, { marginBottom: 4 }]} />
                        </TouchableWithoutFeedback>
                        <TouchableWithoutFeedback onPress={() => this.openImages(1)}>
                            <CustomCachedImage
                                component={ImageProgress}
                                source={{ uri: images[1].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                indicator={Progress.Pie}
                                indicatorProps={{
                                    color: '#FFFFFF'
                                }}
                                style={styles.img} />
                        </TouchableWithoutFeedback>
                    </View>
                );
                break;
            case 3:
                return (
                    <View style={styles.imageContainer}>
                        <TouchableWithoutFeedback onPress={() => this.openImages(0)}>
                            <CustomCachedImage
                                component={ImageProgress}
                                source={{ uri: images[0].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                indicator={Progress.Pie}
                                indicatorProps={{
                                    color: '#FFFFFF'
                                }}
                                style={[styles.img, { marginBottom: 4 }]} />
                        </TouchableWithoutFeedback>
                        <View style={{ flexDirection: 'row', flex: 1 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(1)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[1].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(2)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[2].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2 }]} />
                            </TouchableWithoutFeedback>
                        </View>
                    </View>
                );
                break;
            case 4:
                return (
                    <View style={styles.imageContainer}>
                        <View style={{ flexDirection: 'row', flex: 1, marginBottom: 4 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(0)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[0].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(1)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[1].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2 }]} />
                            </TouchableWithoutFeedback>
                        </View>
                        <View style={{ flexDirection: 'row', flex: 1 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(2)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[2].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(3)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[3].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2 }]} />
                            </TouchableWithoutFeedback>
                        </View>
                    </View>
                );
                break;
            case 5:
                return (
                    <View style={styles.imageContainer}>
                        <View style={{ flexDirection: 'row', flex: 1, marginBottom: 4 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(0)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[0].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(1)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[1].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2 }]} />
                            </TouchableWithoutFeedback>
                        </View>
                        <View style={{ flexDirection: 'row', flex: 1 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(2)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[2].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(3)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[3].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2, marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(4)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[4].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2 }]} />
                            </TouchableWithoutFeedback>
                        </View>
                    </View>
                );
                break;
            default:
                return (
                    <View style={styles.imageContainer}>
                        <View style={{ flexDirection: 'row', flex: 1, marginBottom: 4 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(0)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[0].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(1)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[1].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2 }]} />
                            </TouchableWithoutFeedback>
                        </View>
                        <View style={{ flexDirection: 'row', flex: 1 }}>
                            <TouchableWithoutFeedback onPress={() => this.openImages(2)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[2].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(3)}>
                                <CustomCachedImage
                                    component={ImageProgress}
                                    source={{ uri: images[3].url + "?oh_token=" + this.props.token, headers: { "oh_token": this.props.token } }}
                                    indicator={Progress.Pie}
                                    indicatorProps={{
                                        color: '#FFFFFF'
                                    }}
                                    style={[styles.img, { marginLeft: 2, marginRight: 2 }]} />
                            </TouchableWithoutFeedback>
                            <TouchableWithoutFeedback onPress={() => this.openImages(4)}>
                                <ImageBackground style={[styles.img, { marginLeft: 2 }]} source={{
                                    uri: images[4].url + "?oh_token=" + this.props.token,
                                    headers: {
                                        "oh_token": this.props.token
                                    }
                                }}>
                                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.7)', justifyContent: 'center', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 18, color: 'white' }}>
                                            +{imageCount - 5}
                                        </Text>
                                    </View>
                                </ImageBackground>
                            </TouchableWithoutFeedback>
                        </View>
                    </View>
                );
        }
    },

    render() {
        const { imageCount } = this.props;
        const { images } = this.props;
        var imagesShow = [];
        for (var i in images) {
            imagesShow.push({
                url: images[i].url + "?oh_token=" + this.props.token,
            });
        }
        var data = {
            data: this.state.data,
            images: imagesShow
        }

        let heightBox = this.getHeightImage(this.state.data);
        return (
            <View style={{ width: widthScreen, height: heightBox }}>
                {(imageCount > 0) ? this.renderImages() : null}
                <OHSocialNetworkViewPhoto ref="viewPhoto" data={data} token={this.props.token} />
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
module.exports = OHSocialNetworkPhoto;
AppRegistry.registerComponent('OHSocialNetworkPhoto', () => OHSocialNetworkPhoto);
