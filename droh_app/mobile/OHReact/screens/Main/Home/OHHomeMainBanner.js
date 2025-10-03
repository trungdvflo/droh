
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
    RefreshControl,
    ListView
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var ViewPager = require('react-native-viewpager');
import Slideshow from 'react-native-slideshow';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var ViewPager = require('react-native-viewpager');
import Swiper from 'react-native-swiper-new';
import VideoPlayer from 'react-native-video-player';

var createReactClass = require('create-react-class');

var dataSourceJson = [];

const HEIGHT_VIDEO = (widthScreen * 4 / 7);

var OHHomeMainBanner = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            dataSource: [],
            isFirstLoad: true,
            isLoop: true,
            position: 0,
        };
    },

    componentWillMount: function () {
        this.getBannerJson();
    },

    componentDidMount: function () {

    },

    componentWillUnmount() {

    },

    componentWillReceiveProps: function (newProps) {
        this.getBannerJson();
    },

    async getBannerJson() {
        let result = await AsyncStorage.getItem('BANNERJSON');
        if (result) {
            dataSourceJson = JSON.parse(result);
            var dataSourceTmp = [];
            for (var i in dataSourceJson) {
                var dataSourceItemTmp = {};
                dataSourceItemTmp.url = dataSourceJson[i].banner.url;
                dataSourceItemTmp._id = dataSourceJson[i]._id;
                dataSourceTmp.push(dataSourceItemTmp);
            }
            this.setState({
                dataSource: dataSourceTmp,
                isFirstLoad: false,
            })
        }
    },

    onPressBanner: function (data) {
        try {
            this.props.onPressBanner(data._id);
        } catch (ex) {

        }
    },

    onChangePage: function () {
        if (this.player) {
            this.player.onStopPress();
        }
    },

    startVideo: function () {
        if (this.swiper) {
            this.swiper.stopautoplay();
        }
    },

    stopVideo: function () {
        if (this.swiper) {
            this.swiper.autoplay();
        }
    },

    render: function () {

        var viewBanner = [];

        viewBanner.push(<View style={{ width: widthScreen, height: HEIGHT_VIDEO }}>
            <VideoPlayer
                ref={(ref) => { this.player = ref }}
                thumbnail={require('../../../image/homepage/image_specialties/img_khoa_phong_benh.png')}
                resizeMode={'cover'}
                video={{ uri: (OHConfig.ohDomainData + "/introduction/khoaphongbenh/khoaphongbenh.mp4") }}
                loop={false}
                onStart={() => this.startVideo()}
                onStop={() => this.stopVideo()}
                onEnd={() => this.stopVideo()}
                endWithThumbnail={true}
                videoWidth={widthScreen}
                videoHeight={HEIGHT_VIDEO}
            />
        </View>)

        for (var i in this.state.dataSource) {
            viewBanner.push(
                <TouchableOpacity onPress={() => this.onPressBanner(this.state.dataSource[i])}>
                    <Image
                        source={{ uri: this.state.dataSource[i].url }}
                        style={styles.page} />
                </TouchableOpacity>)
        }

        if (this.state.isFirstLoad) {
            return (<View />);
        }
        return (
            <View style={styles.wrappScrollItem}>
                <Swiper
                    ref={(swiper) => { this.swiper = swiper }}
                    style={styles.wrapper}
                    autoplay={true}
                    loop={true}
                    autoplayTimeout={8}
                    containerStyle={{ width: Dimensions.get('window').width, height: HEIGHT_VIDEO }}
                    removeClippedSubviews={false}>
                    {viewBanner}
                </Swiper>
            </View>
        );
    },

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    wrappScrollItem: {
        width: widthScreen,
        height: HEIGHT_VIDEO,
        overflow: 'hidden',
        backgroundColor: 'white',
    },
    page: {
        width: widthScreen,
        height: HEIGHT_VIDEO
    },
    wrapper: {
        width: widthScreen,
        height: HEIGHT_VIDEO
    },
    slide1: {
        width: widthScreen,
        height: HEIGHT_VIDEO,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#9DD6EB',
    },
    slide2: {
        width: widthScreen,
        height: HEIGHT_VIDEO,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#97CAE5',
    },
    slide3: {
        width: widthScreen,
        height: HEIGHT_VIDEO,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#92BBD9',
    },
    text: {
        color: '#fff',
        fontSize: 30,
        fontWeight: 'bold',
    }
});

module.exports = OHHomeMainBanner;
AppRegistry.registerComponent('OHHomeMainBanner', () => OHHomeMainBanner);
