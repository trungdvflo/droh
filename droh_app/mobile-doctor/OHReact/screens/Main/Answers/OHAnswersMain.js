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
    Text,
    RefreshControl,
    ListView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Label, Tab, Tabs, ScrollableTab } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';

var ScrollableTabView = require('react-native-scrollable-tab-view');
var OHView = require('../../../component/OHView');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHQuestionItem = require('./OHQuestionItem');
var backgroundTab = OHConfig.OHColor;
var TabLineStyle = { backgroundColor: 'white', height: 5 };
var ColorTextTabSelected = 'white';
var ColorTextTabUnSelected = 'white';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNullScreen = require('../../../component/OHNullScreen');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAnswersMain = createReactClass({
    getInitialState: function () {
        return {
            heightTab: 0,
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Danh sách câu hỏi');
        //--------------------------------------------------------------------------

        this.overwriteNavBar();
    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            // route.overrideRightElement = this.renderRightElement();
            // iOS need replace current route
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            if (Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    onRightButtonPress: function () {
        this.pushNotiPage();
    },

    pushNotiPage: function () {
        this.props.navigator.push({
            title: "Thông báo",
            name: 'OHNotiMain',
            component: require('../Noti/OHNotiMain'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    render() {
        return (
            <OHView>
                <ScrollableTabView
                    style={styles.container}
                    ref={ref => { this.scrollableTabView = ref; }}
                    tabBarUnderlineStyle={TabLineStyle}
                    tabBarBackgroundColor={backgroundTab}
                    tabBarActiveTextColor={ColorTextTabSelected}
                    tabBarInactiveTextColor={ColorTextTabUnSelected}
                    locked={true}
                >
                    <View style={{ flex: 1 }} tabLabel="Chưa trả lời">
                        <ListQuestionView
                            navigator={this.props.navigator}
                            type={1}
                        />
                    </View>
                    <View style={{ flex: 1 }} tabLabel="Đã trả lời">
                        <ListQuestionView
                            navigator={this.props.navigator}
                            type={2}
                        />
                    </View>
                </ScrollableTabView>
            </OHView>
        );
    },
});


var ListQuestionView = createReactClass({

    pageCount: 1,
    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getDefaultProps: function () {
        return {
        };
    },

    getInitialState: function () {
        return {
            dataSource: [],
            UserID: 0,
            isLoading: true,
            isRefresh: false
        };
    },

    componentWillMount: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.setState({
        //         UserID: result
        //     }, () => {
        //         this.getQuestionForDoctor();
        //     });
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.setState({
                    UserID: result
                }, () => {
                    this.getQuestionForDoctor();
                });
        } catch(e) {
            // error reading value
        }
    },

    getQuestionForDoctor() {
        try {

            // 1 : Mới tạo , 2 : Đã Duyẹt , 3 : Đã Trả lời, 4 : Hủy ( Không trả lời)
            var status = (this.props.type == 1) ? 2 : 3;

            var searchoption = {};
            if (this.props.type == 1) {
                searchoption = {
                    search_option: {
                        status: status,
                        doctor: {
                            id: this.state.UserID
                        }
                    }
                };
                this.setState({
                    isLoading: true
                });
                OHModel.sendMsgToBackend(OHConfig.ohDomain + '/question-answer/find?sort_field=question_time&page=' + this.pageCount, searchoption, "POST", this.onReceiveResponse, (error) => {
                    this.setState({
                        isLoading: false,
                        isRefresh: false
                    });
                });
            } else if (this.props.type == 2) {
                searchoption = {
                    search_option: {
                        status: status,
                        replier: this.state.UserID
                    }
                };
                this.setState({
                    isLoading: true
                });
                OHModel.sendMsgToBackend(OHConfig.ohDomain + '/question-answer/find?sort_field=answer_time&page=' + this.pageCount, searchoption, "POST", this.onReceiveResponse, (error) => {
                    this.setState({
                        isLoading: false,
                        isRefresh: false
                    });
                });
            }
        } catch (ex) {
            this.setState({
                isLoading: false,
                isRefresh: false
            });
            OHModel.ShowFullLog("OHAnswersMain.js-OHAnswersMain-getQuestionForDoctor-ex: " + JSON.stringify(ex), true);
        }
    },

    onReceiveResponse(response) {
        try {
            if (response.result) {
                let arrData = response.one_health_msg;
                let arrTemp = [];
                if (this.pageCount > 1) {
                    arrTemp = this.state.dataSource.concat(arrData);
                } else {
                    arrTemp = arrData;
                }
                this.setState({
                    dataSource: arrTemp,
                    isLoading: false,
                    isRefresh: false
                });
            }
        } catch (ex) {
            this.setState({
                isLoading: false,
                isRefresh: false
            });
            OHModel.ShowFullLog("OHAnswersMain.js-OHAnswersMain-onReceiveResponse-ex: " + JSON.stringify(ex), true);
        }
    },

    onCallback() {
        this.getQuestionForDoctor();
    },

    onClick(data) {
        try {
            if (this.props.navigator) {
                this.props.navigator.push({
                    title: "Trả lời câu hỏi",
                    name: 'OHAnswersQuestion',
                    component: require('./OHAnswersQuestion'),
                    passProps: {
                        parameters: {
                            data: data,
                            callback: this.onCallback,
                            type: this.props.type
                        }
                    },
                });
            } else {
                OHModel.ShowFullLog("OHAnswersMain.js-OHAnswersMain-navigator is null", true);
            }
        } catch (ex) {
            OHModel.ShowFullLog("OHAnswersMain.js-OHAnswersMain--ex: " + JSON.stringify(ex), true);
        }
    },

    onRefresh() {
        this.pageCount = 1;
        this.setState({
            isRefresh: true,
            isLoading: true
        }, () => {
            this.getQuestionForDoctor();
        });
        setTimeout(() => {
            this.setState({
                isRefresh: false,
                isLoading: false
            });
        }, 10000);
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getQuestionForDoctor();
        }
    },

    renderRefreshControl() {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isRefresh}
                onRefresh={this.onRefresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderLoading: function () {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    renderEmpty: function () {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen}} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có câu hỏi'} />
            </ScrollView>
        );
    },

    renderListView: function () {
        let data = this.ds.cloneWithRows(this.state.dataSource);
        return (
            <ListView
                style={{ flex: 1, marginTop: 10 }}
                dataSource={data}
                renderRow={(rowData) => <OHQuestionItem itemData={rowData} onClick={this.onClick} />}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    render() {
        let view = [];
        if(this.state.dataSource.length > 0){
            view.push(this.renderListView());
        } else if(this.state.isLoading == true){
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
        }
        return (
            <View style={styles.container}>
                {view}
            </View>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
        width: widthScreen,
    },
    containerItem: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
        width: widthScreen,
        marginVertical: 10,
    },
    containerSub: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    defaultStyle: {
        backgroundColor: 'white',
        padding: 5,
    },
});

module.exports = OHAnswersMain;
AppRegistry.registerComponent('OHAnswersMain', () => OHAnswersMain);
