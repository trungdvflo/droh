/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Dimensions,
    ScrollView,
    RefreshControl,
    ListView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../component/OHLoading';

var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHQuestionItem = require('./OHQuestionItem');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHNullScreen = require('../../../component/OHNullScreen');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAnswersHistoryUser = createReactClass({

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
        //         this.getQuestionHistory();
        //     });
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.setState({
                    UserID: result
                }, () => {
                    this.getQuestionHistory();
                });
          } catch(e) {
            // error reading value
          }
    },

    getQuestionHistory() {
        let senderId = this.props.parameters.sender._id;
        var _url = OHConfig.ohDomain + '/question-answer/replier/' + this.state.UserID + '?sender=' + senderId + '&page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(_url, _body, "GET", (response) => {
            if (response.result && response.one_health_msg
                && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
                let arrData = response.one_health_msg.list;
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
            } else {
                this.setState({
                    isLoading: false,
                    isRefresh: false
                });
            }
        });
    },

    onRefresh() {
        this.pageCount = 1;
        this.setState({
            isRefresh: true,
            isLoading: true
        }, () => {
            this.getQuestionHistory();
        });
        setTimeout(() => {
            this.setState({
                isRefresh: false,
                isLoading: false
            });
        }, 10000);
    },

    onClick(data) {
        try {
            if (this.props.navigator) {
                this.props.navigator.push({
                    title: "Lịch sử câu hỏi",
                    name: 'OHAnswersQuestion',
                    component: require('./OHAnswersQuestion'),
                    passProps: {
                        parameters: {
                            data: data
                        }
                    },
                });
            } else { }
        } catch (ex) { }
    },

    loadMoreData: function () {
        if (this.state.dataSource.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getQuestionHistory();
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
        if (this.state.dataSource.length > 0) {
            view.push(this.renderListView());
        } else if (this.state.isLoading == true) {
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
        marginVertical: 10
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

module.exports = OHAnswersHistoryUser;
AppRegistry.registerComponent('OHAnswersHistoryUser', () => OHAnswersHistoryUser);
