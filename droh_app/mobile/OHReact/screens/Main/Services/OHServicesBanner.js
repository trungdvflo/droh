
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

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var ViewPager = require('react-native-viewpager');
import Slideshow from 'react-native-slideshow';
import AsyncStorage from '@react-native-community/async-storage';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var dataSourceJson = [];

var OHServicesBanner = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            dataSource: [],
            isFirstLoad: true,
            isLoop: true,
            position: 0,
            interval: null,
        };
    },

    componentWillMount: function () {
        this.getBannerJson();
        this.setState({
            interval: setInterval(() => {
                this.setState({
                    position: this.state.position === this.state.dataSource.length - 1 ? 0 : this.state.position + 1
                });
            }, 5000)
        });
    },

    componentDidMount: function () {

    },

    componentWillUnmount() {
        clearInterval(this.state.interval);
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
            var count = 0;
            for (var i in dataSourceJson) {
                if (data.image.url === dataSourceJson[i].banner.url && count == data.index) {
                    this.props.onPressBanner(dataSourceJson[i]._id);
                }
                count++;
            }
        } catch (ex) {

        }
    },

    render: function () {
        if (this.state.isFirstLoad) {
            return (<View />);
        }
        return (
            <View style={styles.wrappScrollItem}>
                <Slideshow
                    dataSource={this.state.dataSource}
                    position={this.state.position}
                    onPositionChanged={position => this.setState({ position })}
                    height={(widthScreen * 2 / 7)}
                    width={widthScreen}
                    scrollEnabled={false}
                    onPress={this.onPressBanner} />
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
        height: (widthScreen * 2 / 7),
        width: widthScreen,
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor,
        overflow: 'hidden',
        backgroundColor: 'white',
    },
});

module.exports = OHServicesBanner;
AppRegistry.registerComponent('OHServicesBanner', () => OHServicesBanner);
