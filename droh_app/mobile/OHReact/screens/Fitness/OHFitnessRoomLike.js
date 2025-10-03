import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    ListView,
    RefreshControl,
    ImageBackground
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner, ListItem, CheckBox } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../component/OHLoading';

var OHReactToNative = require('../../native/OHReactToNative');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var page = 1;

var OHFitnessRoomLike = createReactClass({

    mixins: [TimerMixin],
    isLoadingFooter: false,

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            arrayData: [],
            isLoading: true,
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_PHONG_TAP_UA_THICH,{note:FacebookAppEventKeys.FT + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('DrFitness - Màn hình phòng tập ưa thích');
        //---------------------------------------------------------------------------
        page = 1;
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            //this.sendMsgToBackendListData();
        }, 800);

        let data1 = {
            id: 0,
            title: "DrFitness - Amazing Health",
            description: "Gym, Yoga, Dance",
            image: "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg",
            address: '32/2 Thong nhat, P10, Q.Go vap',
            avgRate: 4,
            countRate: 18
        };
        let data2 = {
            id: 0,
            title: "Gym club Thủ Đức",
            description: "Gym, Yoga, Dance",
            image: "http://www.cfyc.com.vn/images_server/themes/celebration/img/club/desktop/hcmc/TDC/phong-tap-gym-thu-duc-tphcm.jpg",
            address: '125 Võ văn ngân, P2, Q.Thủ đức',
            avgRate: 4,
            countRate: 18
        };
        let data3 = {
            id: 0,
            title: "Gym quận 5",
            description: "Gym, Yoga, Dance",
            image: "https://gymlocal.vn/wp-content/uploads/phong-tap-gym-quan-ha-dong.jpg",
            address: '2 Nguyễn văn cừ, P4, Q.5',
            avgRate: 4,
            countRate: 18
        };
        let arrData = [];
        arrData.push(data1);
        arrData.push(data2);
        arrData.push(data3);
        this.setState({
            arrayData: arrData,
            isLoading: false
        });
    },

    componentWillUnmount: function () {

    },

    sendMsgToBackendListData: function (page = 1) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/fitness/like/list?limit=10&page=' + page;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListData);
    },

    onDataReceivedListData: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        this.isLoadingFooter = false;
        if (responseData.result == "true") {
            if (responseData && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let newData = [];
                if (page > 1) {
                    newData = this.state.arrayData.concat(responseData.one_health_msg);
                } else {
                    newData = responseData.one_health_msg;
                }

                if (responseData.one_health_msg.length == 10) {
                    this.isLoadingFooter = true;
                }

                this.setState({
                    arrayData: newData,
                    isLoading: false
                });
            } else {
                this.setState({
                    isLoading: false
                });
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    },

    onPressItem: function (data) {
        this.props.navigator.push({
            title: "Chi tiết phòng tập",
            name: 'OHFitnessRoomDetail',
            component: require('./OHFitnessRoomDetail'),
            passProps: {
                parameters: {
                    fromScreen: "FitnessRoomLike"
                }
            },
        });
    },

    loadMoreData: function () {
        if (this.state.arrayData.length >= 10 && this.isLoadingFooter == true) {
            page = page + 1;
            this.sendMsgToBackendListData(page);
            this.setState({
                isLoading: false
            });
        }
    },

    refresh: function () {
        page = 1;
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        }, () => {
            this.sendMsgToBackendListData();
        });
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    },

    renderRefreshControl() {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderFooter: function () {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có phòng tập'} />
            </ScrollView>
        );
    },

    renderListItem: function () {
        let datasource = this.ds.cloneWithRows(this.state.arrayData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={datasource}
                renderRow={this.renderItem}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={300}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
            />
        );
    },

    renderItem: function (data, sectionID, rowID) {
        let space = { marginTop: 10 };
        if(rowID == this.state.arrayData.length - 1){
            space = { marginVertical: 10 };
        }
        return (
            <View style={[{ borderBottomWidth: 1, borderColor: OHConfig.backgroundColor, marginHorizontal: 10}, space]}>
                <ImageBackground style={styles.imageItem} source={{ uri: data.image }} >
                    <TouchableWithoutFeedback onPress={() => this.onPressItem(data)}>
                        <View style={styles.viewItem}>
                            <Text style={{ color: "white", fontWeight: 'bold' }} numberOfLines={1}>{data.title}</Text>
                            <Text style={{ color: "white", fontWeight: 'bold' }} numberOfLines={1}>{data.description}</Text>
                            <Text style={{ color: "white", fontWeight: 'bold', fontSize: 14 }} numberOfLines={1}>{data.address}</Text>
                        </View>
                    </TouchableWithoutFeedback>
                </ImageBackground>
            </View>
        );
    },

    render() {
        let view = null;
        if (this.state.arrayData.length > 0) {
            view = this.renderListItem();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    imageItem: {
        width: widthScreen,
        height: 200,
        resizeMode: 'stretch'
    },
    viewItem: {
        flex: 1,
        width: widthScreen,
        height: 200,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
    }
});

module.exports = OHFitnessRoomLike;
AppRegistry.registerComponent('OHFitnessRoomLike', () => OHFitnessRoomLike);