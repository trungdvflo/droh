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
import OHHealthTrackingSugarAdd from './OHHealthTrackingSugarAdd';
import OHHealthTrackingChartDetail from './OHHealthTrackingChartDetail';
import OHHealthTrackingSugarTarget from './OHHealthTrackingSugarTarget';
import { getDateFormat, getTimeFormat } from './OHHealthTrackingHelper';
import OHLoading from '../../component/OHLoading';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

export default class OHHealthTrackingSugarDetail extends Component {

    constructor(props) {
        super(props);

        this.userId = '';
        this.hasMore = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            staticsSelected: "week",
            listData: [],
            staticsData: []
        };
    }

    componentWillMount() {
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chi tiết đường huyết');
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
            this.getListStatics();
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

    getListStatics = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/statistic/blood_sugar';
        if (this.state.staticsSelected == 'all') {
            url += '?time=all';
        } else if (this.state.staticsSelected == 'week') {

        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListStatics);
    }

    receivedListStatics = (response) => {
        if (response.result == "true" && response.one_health_msg) {
            this.setState({
                staticsData: response.one_health_msg
            });
        }
    }

    getListData = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/blood_sugar?page=' + this.pageCount;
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

    reloadData = () => {
        this.pageCount = 1;
        this.hasMore = false;
        this.getListData();
        this.getListStatics();
    }

    deleteItem = (item) => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/blood_sugar/' + item._id;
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
            title: 'Thêm chỉ số đường huyết',
            name: 'OHHealthTrackingSugarAdd',
            component: OHHealthTrackingSugarAdd,
            passProps: {
                parameters: {
                    detailCallback: this.reloadData,
                    mainCallback: this.props.parameters.mainCallback
                }
            }
        });
    }

    onPressDetail = () => {
        this.props.navigator.push({
            title: 'Biểu đồ chi tiết',
            name: 'OHHealthTrackingChartDetail',
            component: OHHealthTrackingChartDetail,
            passProps: {
                parameters: {
                    type: 'sugar'
                }
            }
        });
    }

    onPressTarget = () => {
        this.props.navigator.push({
            title: 'Mục tiêu đường huyết',
            name: 'OHHealthTrackingSugarTarget',
            component: OHHealthTrackingSugarTarget,
            passProps: {
                parameters: {

                }
            }
        });
    }

    onPressEdit = (item) => {
        if (this.userId == '') {
            this.props.navigator.push({
                title: 'Cập nhật đường huyết',
                name: 'OHHealthTrackingSugarAdd',
                component: OHHealthTrackingSugarAdd,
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

    onPressStatics = (key) => {
        this.setState({
            staticsSelected: key
        }, () => {
            this.getListStatics();
        });
    }

    loadMoreData = () => {
        if (this.hasMore && this.state.listData.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getListData();
        }
    }

    confirmDeleteItem = (item) => {
        let glucose = item.bloodSugar + 'mg/dL';

        this.ohView.showAlert(
            "Thông báo",
            "Bạn có chắc muốn xoá chỉ số đường huyết '" + glucose + "'?",
            ["ĐỒNG Ý", "HUỶ"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.deleteItem(item);
                }
            }
        );
    }

    renderHeader = () => {
        let statics = this.state.staticsData;
        let maxAfter = '';
        let minAfter = '';
        let mediumAfter = '';
        let maxBefore = '';
        let minBefore = '';
        let mediumBefore = '';
        if (statics.length > 0) { // after
            let meal = statics[0].meal;
            if (meal == 'after') {
                maxAfter = statics[0].max ? statics[0].max : '';
                minAfter = statics[0].min ? statics[0].min : '';
                mediumAfter = statics[0].medium ? statics[0].medium : '';
            } else {
                maxBefore = statics[0].max ? statics[0].max : '';
                minBefore = statics[0].min ? statics[0].min : '';
                mediumBefore = statics[0].medium ? statics[0].medium : '';
            }
        }
        if (statics.length > 1) { // before
            let meal = statics[1].meal;
            if (meal == 'after') {
                maxAfter = statics[1].max ? statics[1].max : '';
                minAfter = statics[1].min ? statics[1].min : '';
                mediumAfter = statics[1].medium ? statics[1].medium : '';
            } else {
                maxBefore = statics[1].max ? statics[1].max : '';
                minBefore = statics[1].min ? statics[1].min : '';
                mediumBefore = statics[1].medium ? statics[1].medium : '';
            }
        }

        let stime = '';
        let glucose = '';
        let data = this.state.listData;
        if (data && data.length > 0) {
            let temp = data[0];
            stime = getDateFormat(temp.createdAt);
            glucose = temp.bloodSugar;
        }

        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 12, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 12, color: OHConfig.OHColor };

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ flexDirection: 'column', width: widthScreen }}>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>
                                {glucose}
                                <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'mg/dL'}</Text>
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
                    <OHHealthTrackingChart type={'sugar'} data={data} />
                    {
                        (this.userId == '') ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', height: 50, paddingHorizontal: OHConfig.marginHorizontalApp, paddingBottom: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 30 }} onPress={() => { this.onPressDetail() }}>
                                    <Icon name="md-stats" style={styles.itemIcon} />
                                    <Text style={{ fontSize: 16, marginLeft: 10, color: OHConfig.OHColor }}>{'CHI TIẾT'}</Text>
                                </TouchableOpacity>
                                <Text style={{ width: 1, height: 30, backgroundColor: OHConfig.borderColor }}></Text>
                                <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 30 }} onPress={() => { this.onPressTarget() }}>
                                    <Icon name="md-trophy" style={styles.itemIcon} />
                                    <Text style={{ fontSize: 16, marginLeft: 10, color: OHConfig.OHColor }}>{'MỤC TIÊU'}</Text>
                                </TouchableOpacity>
                            </View>
                        ) : null
                    }
                </View>


                <View style={{ flexDirection: 'column', width: widthScreen, paddingVertical: 10 }}>
                    <Text style={{ marginLeft: 20, marginTop: 20, fontSize: 18, color: OHConfig.textColor }}>{'THỐNG KÊ'}</Text>
                    <View style={{ flex: 1, flexDirection: 'row', marginVertical: 10 }}>
                        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('all') }} >
                            <Text style={select == 'all' ? styleSelected : style}>{'TẤT CẢ'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('week') }} >
                            <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('month') }} >
                            <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('three_month') }} >
                            <Text style={select == 'three_month' ? styleSelected : style}>{'3THÁNG'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('six_month') }} >
                            <Text style={select == 'six_month' ? styleSelected : style}>{'6THÁNG'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('year') }} >
                            <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>


                <View style={{ flexDirection: 'column', width: widthScreen }}>
                    <View style={{ flex: 1, flexDirection: 'row', borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', borderColor: OHConfig.borderColor, borderRightWidth: 1, paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Phạm vi trước ăn'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>{minBefore + ' - ' + maxBefore}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Phạm vi sau ăn'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>{minAfter + ' - ' + maxAfter}</Text>
                        </View>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'row', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', borderColor: OHConfig.borderColor, borderRightWidth: 1, paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Trước ăn trung bình'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>
                                {mediumBefore}
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'mg/dL'}</Text>
                            </Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Sau ăn trung bình'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>
                                {mediumAfter}
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'mg/dL'}</Text>
                            </Text>
                        </View>
                    </View>
                </View>


                <View style={{ flexDirection: 'column', width: widthScreen, paddingTop: 10 }}>
                    <Text style={{ marginLeft: 20, marginTop: 20, fontSize: 18, color: OHConfig.textColor }}>{'LỊCH TRÌNH'}</Text>
                    <View style={{ flexDirection: 'row', marginTop: 10, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Thời gian'}</Text>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Đường huyết'}</Text>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Trạng thái'}</Text>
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
        let glucose = item.bloodSugar ? (item.bloodSugar + 'mg/dL') : '';
        let eat = item.meal ? item.meal : '';

        return (
            <View style={{ backgroundColor: 'white', paddingVertical: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <TouchableOpacity style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }} onPress={() => this.onPressEdit(item)}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{sdate}</Text>
                        <Text style={{ fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center' }}>{stime}</Text>
                    </View>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{glucose}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: (eat == 'after' ? '#c19ff9' : OHConfig.OHColor), textAlign: 'center' }}>{eat == 'after' ? 'Sau ăn' : 'Trước ăn'}</Text>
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
            <OHView ref={(ref) => { this.ohView = ref }} style={styles.container}>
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
