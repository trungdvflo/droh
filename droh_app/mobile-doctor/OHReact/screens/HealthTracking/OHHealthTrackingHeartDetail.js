import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    ListView,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';
import { SwipeListView } from 'react-native-swipe-list-view';

import OHHealthTrackingChart from './OHHealthTrackingChart';
import OHHealthTrackingHeartAdd from './OHHealthTrackingHeartAdd';
import OHHealthTrackingChartDetail from './OHHealthTrackingChartDetail';
import { getDateFormat, getTimeFormat } from './OHHealthTrackingHelper';

import OHLoading from '../../component/OHLoading';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

export default class OHHealthTrackingHeartDetail extends Component {

    constructor(props) {
        super(props);

        this.userId = '';
        this.hasMore = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            listData: []
        };
    }

    componentWillMount() {
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chi tiết nhịp tim');
        //--------------------------------------------------------------------------
        if (this.props.parameters.userId) {
            this.userId = this.props.parameters.userId;
        }
        if (this.userId == '') {
            this.overwriteNavBar();
        }
    }

    componentDidMount() {
        this.ohView.showProgressBar();
        setTimeout(() => {
            this.getListData();
        }, 800);
    }

    componentWillUnmount() {

    }

    overwriteNavBar = () => {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/healthtracking/ic_add_2.png");
            route.onRightButtonPress = this.onPressRightButton;
            navigator.replaceAtIndex(route, 1);
        }
    }

    reloadData = () => {
        this.pageCount = 1;
        this.hasMore = false;
        this.getListData();
    }

    getListData = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/heartbeat?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListData);
    }

    receivedListData = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let temp = response.one_health_msg;
            let arrData = [];
            if (this.pageCount > 1) {
                arrData = this.state.listData.concat(temp);
            } else {
                arrData = temp;
            }

            if (temp.length == 20) {
                this.hasMore = true;
            } else {
                this.hasMore = false;
            }

            this.setState({
                listData: arrData
            });
        } else {
            this.hasMore = false;
            if (this.state.listData.length == 1) {
                this.setState({
                    listData: []
                });
            }
        }
    }

    deleteItem = (item) => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/heartbeat/' + item._id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'DELETE', this.receivedDeleteData);
    }

    receivedDeleteData = (response) => {
        if (response.result == "true") {
            if (this.props.parameters.mainCallback) {
                this.props.parameters.mainCallback();
            }
            this.reloadData();
        } else {
            this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );
        }
    }

    onPressRightButton = () => {
        this.props.navigator.push({
            title: 'Thêm chỉ số nhịp tim',
            name: 'OHHealthTrackingHeartAdd',
            component: OHHealthTrackingHeartAdd,
            passProps: {
                parameters: {
                    detailCallback: this.reloadData,
                    mainCallback: this.props.parameters.mainCallback
                }
            }
        });
    }

    onPressEdit = (item) => {
        if (this.userId == '') {
            this.props.navigator.push({
                title: 'Cập nhật nhịp tim',
                name: 'OHHealthTrackingHeartAdd',
                component: OHHealthTrackingHeartAdd,
                passProps: {
                    parameters: {
                        itemData: item,
                        detailCallback: this.reloadData,
                        mainCallback: this.props.parameters.mainCallback
                    }
                }
            });
        }else {
            let note = (item.note && item.note != '') ? item.note : '';
            if (note != '') {
                this.ohView.showAlert(
                    "Ghi chú",
                    note,
                    ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );
            }
        }
    }

    onPressDetail = () => {
        this.props.navigator.push({
            title: 'Biểu đồ chi tiết',
            name: 'OHHealthTrackingChartDetail',
            component: OHHealthTrackingChartDetail,
            passProps: {
                parameters: {
                    type: 'heart'
                }
            }
        });
    }

    loadMoreData = () => {
        if (this.hasMore && this.state.listData.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getListData();
        }
    }

    confirmDeleteItem = (item) => {
        let rate = item.heartBeat + 'bpm';

        this.ohView.showAlert(
            "Thông báo",
            "Bạn có chắc muốn xoá nhịp tim '" + rate + "'?",
            ["ĐỒNG Ý", "HUỶ"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.deleteItem(item);
                }
            }
        );
    }

    renderHeader = () => {
        let stime = '';
        let rate = '';
        let data = this.state.listData;
        if (data && data.length > 0) {
            let temp = data[0];
            stime = getDateFormat(temp.createdAt);
            rate = temp.heartBeat;
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ flexDirection: 'column', width: widthScreen }}>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>
                                {rate}
                                <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'bpm'}</Text>
                            </Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="md-time" style={{ fontSize: 16, color: OHConfig.secondTextColor }} />
                        <Text style={{ marginLeft: 5, fontSize: 14, color: OHConfig.secondTextColor }}>{stime}</Text>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'row' }}>
                        <Text style={{ flex: 1 }}></Text>
                        <Text style={{ fontSize: 10, marginRight: 5, color: OHConfig.secondTextColor }}>{stime}</Text>
                    </View>
                    <OHHealthTrackingChart type={'heart'} data={data} />
                    {
                        (this.userId == '') ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', height: 50, paddingHorizontal: OHConfig.marginHorizontalApp, paddingBottom: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 30 }} onPress={() => { this.onPressDetail() }}>
                                    <Icon name="md-stats" style={styles.itemIcon} />
                                    <Text style={{ fontSize: 16, marginLeft: 10, color: OHConfig.OHColor }}>{'CHI TIẾT'}</Text>
                                </TouchableOpacity>
                            </View>
                        ) : null
                    }
                </View>

                <View style={{ flexDirection: 'column', width: widthScreen, paddingTop: 10 }}>
                    <Text style={{ marginLeft: 20, marginTop: 20, fontSize: 18, color: OHConfig.textColor }}>{'LỊCH TRÌNH'}</Text>
                    <View style={{ flexDirection: 'row', marginTop: 10, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Thời gian'}</Text>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Nhịp tim'}</Text>
                    </View>
                </View>
            </View>
        );
    }

    renderFooter = () => {
        if (this.hasMore == false || this.state.listData.length < 20) {
            return null;
        }
        return (
            <OHLoading />
        );
    }

    renderItemData = (item, sectionID, rowID) => {
        let sdate = item.createdAt ? getDateFormat(item.createdAt) : '';
        let stime = item.createdAt ? getTimeFormat(item.createdAt) : '';
        let rate = item.heartBeat ? (item.heartBeat + 'bpm') : '';

        return (
            <View style={{ backgroundColor: 'white', paddingVertical: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <TouchableOpacity style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }} onPress={() => this.onPressEdit(item)}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{sdate}</Text>
                        <Text style={{ fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center' }}>{stime}</Text>
                    </View>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{rate}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    renderHiddenItem = (data, secId, rowId, rowMap) => {
        return (
            <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'red' }}
                onPress={() => {
                    rowMap[`${secId}${rowId}`].closeRow();
                    this.confirmDeleteItem(data)
                }}>
                <Icon name="md-trash" style={{ fontSize: 24, color: 'white', marginRight: 20 }} />
            </TouchableOpacity>
        );
    }

    renderListData = () => {
        let disLeft = false;
        if (this.userId != '') {
            disLeft = true;
        }
        let dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <SwipeListView
                disableRightSwipe={true}
                disableLeftSwipe={disLeft}
                dataSource={dataSource}
                renderHeader={this.renderHeader}
                renderRow={this.renderItemData}
                renderHiddenRow={this.renderHiddenItem}
                keyExtractor={(item, index) => `${index}`}
                rightOpenValue={-64}
                renderFooter={this.renderFooter}
                enableEmptySections={true}
                onEndReached={this.loadMoreData} // SwipeListView error onEndReached
                onEndReachedThreshold={100}
                removeClippedSubviews={false}
            />
        );
    }

    render() {
        return (
            <OHView ref={(ref) => { this.ohView = ref }}>
                <View style={styles.container}>
                    {this.renderListData()}
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        width: widthScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    }
});
