import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Dimensions,
    Text,
    StyleSheet,
    TouchableWithoutFeedback,
    Image,
    TouchableHighlight,
    TouchableOpacity,
    Platform,
    Modal,
    AppState,
    CameraRoll,
    Alert,
    ActivityIndicator
} from 'react-native';

const { width, height } = Dimensions.get('window');
import PropTypes from 'prop-types';
import AsyncStorage from '@react-native-community/async-storage';
import RNFetchBlob from 'react-native-fetch-blob';

var createReactClass = require('create-react-class');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var ViewPager = require('react-native-viewpager');
var OHButton = require('../../../../component/OHButton');
var OHConfig = require('../../../../controls/OHConfig');
var OHContext = require('../../../../controls/OHContext');
var OHModel = require('../../../../controls/OHModel');
var OHReactToNative = require('../../../../native/OHReactToNative');

import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import Icon from 'react-native-vector-icons/EvilIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

import ImageViewer from 'react-native-image-zoom-viewer';

var TimerMixin = require('react-timer-mixin');

var OHSocialNetworkViewPhoto = createReactClass({

    token: "",

    index: 0,

    mixins: [TimerMixin],

    propTypes: {

    },

    getInitialState: function () {

        var data = this.props.data;

        return {
            images: data.images,
            page: 0,
            isLike: data.data.liked,
            likes: data.data.like_count,
            comments: data.data.comment_count,
            data: this.props.data,
            widthPhoto: 0,
            heightPhoto: 0,
            imageSize: [],
            locked: false,
            modalVisible: false,
        };
    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.data !== newProps.data) {
            this.setState({
                data: newProps.data,
                images: newProps.data.images,
                isLike: newProps.data.data.liked,
                likes: newProps.data.data.like_count,
                comments: newProps.data.data.comment_count,
            })
        }
    },

    async componentWillMount() {
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            this.token = result;
        }
    },

    componentWillUnmount: function () {

    },

    componentDidMount: function () {
        AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                console.log('state active');
            }
            if (state === 'background') {
                console.log('background');
                this.onPressClose();
            }
        });
    },

    enterBackground: function () {
        this.onPressClose();
    },

    onPressClose: function () {
        this.setState({
            modalVisible: false,
        });
    },

    renderButtonClose: function () {
        return (
            <View style={{ position: 'absolute', top: 40, left: 20, width: 35, height: 35 }}>
                <TouchableOpacity style={{ width: 35, height: 35 }} onPress={() => { this.onPressClose() }} >
                    <Image style={{ width: 20, height: 20 }} source={require('../../../../image/system/ic_close_1.png')} />
                </TouchableOpacity>
            </View>
        );
    },

    onPressLike: function () {
        this.sendMsgToBackendLike();
    },

    sendMsgToBackendLike: function () {
        var postId = (this.state.data && this.state.data.data && this.state.data.data._id) ? this.state.data.data._id : "";
        var url = OHConfig.ohDomainSocialNetwork + '/api/post/like_unlike/' + postId;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedLike)
    },

    onDataReceivedLike: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && (responseData.one_health_msg.action != null) && responseData.one_health_msg.action == "like") {
                this.setState({
                    isLike: true,
                    likes: (responseData && responseData.one_health_msg && responseData.one_health_msg.count != null) ? responseData.one_health_msg.count : (this.state.likes + 1)
                })
            } else {
                this.setState({
                    isLike: false,
                    likes: (responseData && responseData.one_health_msg && responseData.one_health_msg.count != null) ? responseData.one_health_msg.count : (this.state.likes - 1)
                })
            }
            var dataReload = {
                data: (this.state.data && this.state.data.data) ? this.state.data.data : {},
                one_health_msg: responseData.one_health_msg,
                type: "like"
            }
            OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
            OHReactToNative.broadcastData("reloadLikeNewsFeed", JSON.stringify(dataReload));
        } else {
        }
    },

    onPressComment: function () {
        this.setState({
            modalVisible: false,
        });
    },

    showModal: function () {
        this.setState({
            modalVisible: true,
        });
    },

    loadImage: function (index) {
        // if(this.refs.imageViewer) {
        //     this.refs.imageViewer.loadImage(index);
        // }
        this.index = index;
    },

    saveImage: function (uri) {
        if (Platform.OS === 'android') {
            RNFetchBlob.config({
                fileCache: true,
                appendExt: 'png'
            }).fetch('GET', uri).then((res) => {
                CameraRoll.saveToCameraRoll(res.path())
                    .then(Alert.alert('Thành công', 'Hình ảnh đã được lưu vào thiết bị!'))
                    .catch(err => console.log('err:', err))
            });
        } else {
            CameraRoll.saveToCameraRoll(uri).then(Alert.alert('Thành công', 'Hình ảnh đã được lưu vào thiết bị!'))
        }
    },

    renderLikeComment: function () {
        return (
            <View style={styles.buttonContainer}>
                <OHButton name={this.state.isLike ? (this.state.likes + ' Thích') : (this.state.likes + ' Thích')} onPress={this.onPressLike} icon={<SimpleLineIcons name='heart' size={20} color={this.state.isLike ? OHConfig.liked : OHConfig.like} />} color={this.state.isLike ? OHConfig.liked : OHConfig.like} />
                <OHButton name={this.state.comments + ' Bình luận'} onPress={this.onPressComment} icon={<SimpleLineIcons name='bubble' size={20} color={OHConfig.like} />} color={OHConfig.like} />
            </View>
        );
    },

    render: function () {
        return (
            <Modal visible={this.state.modalVisible} transparent={true} animationType="fade" onRequestClose={() => { }}>
                <ImageViewer
                    ref="imageViewer"
                    index={this.index}
                    imageUrls={this.state.images}
                    onSwipeDown={() => { this.onPressClose() }}
                    enableSwipeDown={true}
                    onSave={uri => this.saveImage(uri)}
                    menuContext={{
                        saveToLocal: "Lưu ảnh về máy",
                        cancel: "Hủy"
                    }}
                    enablePreload={true}
                    loadingRender={() => (
                        <ActivityIndicator
                            style={{ justifyContent: "center", alignSelf: "center" }}
                            size="large"
                            color="#FFFFFF"
                        />
                    )}
                />
                {this.renderButtonClose()}
            </Modal>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black'
    },
    page: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: widthScreen,
        height: heightScreen
    },
    viewPager: {

    },
    button: {
        padding: 10,
    },
    likeText: {
        fontSize: 12,
        color: OHConfig.textColor
    },
    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        height: 40,
        width: 230,
        position: 'absolute',
        bottom: 0,
        left: 10
    },
});
module.exports = OHSocialNetworkViewPhoto;
AppRegistry.registerComponent('OHSocialNetworkViewPhoto', () => OHSocialNetworkViewPhoto);
