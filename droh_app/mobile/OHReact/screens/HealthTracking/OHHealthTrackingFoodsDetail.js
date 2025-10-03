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
    Animated,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';
import { SwipeListView } from 'react-native-swipe-list-view';

import OHHealthTrackingChart from './OHHealthTrackingChart';
import OHHealthTrackingFoodsSearch from './OHHealthTrackingFoodsSearch';
import OHHealthTrackingChartDetail from './OHHealthTrackingChartDetail';
import OHHealthTrackingFoodsMeal from './OHHealthTrackingFoodsMeal';
import OHHealthTrackingFoodsMealDetail from './OHHealthTrackingFoodsMealDetail';
import { getDateFormat, getTimeFormat } from './OHHealthTrackingHelper';

import OHLoading from '../../component/OHLoading';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingFoodsDetail extends Component {

    constructor(props) {
        super(props);

        this.dataMeal = ['BỮA SÁNG', 'BỮA TRƯA', 'BỮA TỐI', 'ĂN NHẸ'];
        this.dataMealEng = ['breakfast', 'lunch', 'dinner', 'snack'];
        this.userId = '';
        this.hasMore = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ sectionHeaderHasChanged: (row1, row2) => row1 !== row2, rowHasChanged: (row1, row2) => row1 !== row2 });
        this.state = {
            staticsSelected: "week",
            tabView: new Animated.Value(0),
            tabSelected: 0,
            listToday: [],
            listSchedule: [],
            listStatic: [],
            isShowChoiceMeal: false
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MH_CHI_TIET_AN_UONG,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chi tiết ăn uống');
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
            this.getListToday();
            this.getListSchedule();
            this.getListStatics();
        }, 800);
    }

    componentWillUnmount() {

    }

    reloadData = () => {
        this.pageCount = 1;
        this.hasMore = false;
        this.getListToday();
        this.getListSchedule();
        this.getListStatics();
    }

    getListToday = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/eats?limit=100';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListToday);
    }

    receivedListToday = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let temp = response.one_health_msg;
            let breakfast = [];
            let lunch = [];
            let dinner = [];
            let snack = [];
            temp.forEach(element => {
                if (element.type == 'breakfast') {
                    breakfast.push(element);
                } else if (element.type == 'lunch') {
                    lunch.push(element);
                } else if (element.type == 'dinner') {
                    dinner.push(element);
                } else if (element.type == 'snack') {
                    snack.push(element);
                }
            });
            let dataSorted = [];
            dataSorted = dataSorted.concat(breakfast);
            dataSorted = dataSorted.concat(lunch);
            dataSorted = dataSorted.concat(dinner);
            dataSorted = dataSorted.concat(snack);
            this.setState({
                listToday: dataSorted
            });
        } else {
            if(this.state.listToday.length == 1){
                this.setState({
                    listToday: []
                });
            }
        }
    }

    getListSchedule = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/schedule/eats?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListSchedule);
    }

    receivedListSchedule = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let temp = response.one_health_msg;
            let arrData = [];
            if (this.pageCount > 1) {
                arrData = this.state.listSchedule.concat(temp);
            } else {
                arrData = temp;
            }

            if (temp.length == 20) {
                this.hasMore = true;
            } else {
                this.hasMore = false;
            }
            this.setState({
                listSchedule: arrData
            });
        } else {
            this.hasMore = false;
        }
    }

    getListStatics = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/statistic/eats';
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
                listStatic: response.one_health_msg
            });
        }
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

    onPressRightButton = () => {
        this.setState({
            isShowChoiceMeal: !this.state.isShowChoiceMeal
        });
    }

    onPressChoiceMeal = (value, text) => {
        this.setState({
            isShowChoiceMeal: false
        });
        this.props.navigator.push({
            title: 'Thêm món ăn',
            name: 'OHHealthTrackingFoodsSearch',
            component: OHHealthTrackingFoodsSearch,
            passProps: {
                parameters: {
                    detailCallback: this.reloadData,
                    mainCallback: this.props.parameters.mainCallback,
                    meal: {
                        value: value,
                        text: text
                    }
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
                    type: 'foods'
                }
            }
        });
    }

    onPressTarget = () => {

    }

    onPressStatics = (key) => {
        this.setState({
            staticsSelected: key
        }, () => {
            this.getListStatics();
        });
    }

    loadMoreData = () => {
        if (this.state.listSchedule.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getListSchedule();
        }
    }

    deleteItem = (item) => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/food/eating/' + item._id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'DELETE', this.receivedDeleteData);
    }

    receivedDeleteData = (response) => {
        if (response.result == "true") {
            if(this.props.parameters.mainCallback){
                this.props.parameters.mainCallback();
            }
            this.reloadData();
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    }

    confirmDeleteItem = (item) => {
        let name = item.food.name;
        if (this.ohView) {
                    this.ohView.showAlert(
            "Thông báo",
            "Bạn có chắc muốn xoá món ăn '" + name + "'?",
            ["ĐỒNG Ý", "HỦY"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    this.deleteItem(item);
                }
            }
        );}
    }

    onPressItemSchedule = (id, stime, cal) => {
        let data = {
            id: id,
            time: stime,
            calo: cal
        };
        this.props.navigator.push({
            title: 'Danh sách bữa ăn',
            name: 'OHHealthTrackingFoodsMeal',
            component: OHHealthTrackingFoodsMeal,
            passProps: {
                parameters: {
                    data: data,
                    userId: this.userId
                }
            }
        });
    }

    onPressItemMeal = (item) => {
        this.props.navigator.push({
            title: 'Chi tiết bữa ăn',
            name: 'OHHealthTrackingFoodsMealDetail',
            component: OHHealthTrackingFoodsMealDetail,
            passProps: {
                parameters: {
                    data: item,
                    detailCallback: this.reloadData,
                    mainCallback: this.props.parameters.mainCallback
                }
            }
        });
    }

    onPressTabView1 = () => {
        this.setState({
            tabSelected: 0
        }, () => {

        });
        Animated.timing(this.state.tabView, {
            toValue: 0,
            duration: 200
        }).start();
    }

    onPressTabView2 = () => {
        this.setState({
            tabSelected: 1
        }, () => {

        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 2,
            duration: 200
        }).start();
    }


    renderHeader = () => {
        let chart = this.state.listSchedule;
        let data = null;
        let stime = '';
        let nowCalo = '';
        if (chart.length > 0) {
            data = chart[0];
            let id = chart[0]._id;
            let time = id.split("/"); // 08/08/2018
            if (time.length == 3) {
                let yyyy = parseInt(time[2]);
                let mmmm = parseInt(time[1]);
                let dddd = parseInt(time[0]);
                let dateee = new Date(yyyy, mmmm - 1, dddd);
                stime = getDateFormat(dateee.toISOString());
            }
            nowCalo = chart[0].totalCalories ? chart[0].totalCalories : '0';
        }

        let statics = this.state.listStatic;
        let cal = '0';
        let fat = '0';
        let cab = '0';
        let pro = '0';
        if (statics.length > 0) {
            cal = statics[0].totalCalories ? statics[0].totalCalories : '0';
            fat = statics[0].totalFat ? statics[0].totalFat : '0';
            cab = statics[0].totalCarb ? statics[0].totalCarb : '0';
            pro = statics[0].totalProtein ? statics[0].totalProtein : '0';
        }

        return (
            <View style={{ flexDirection: 'column', width: widthScreen }}>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>
                            {nowCalo}
                            <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{'calo'}</Text>
                        </Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="md-time" style={{ fontSize: 16, color: OHConfig.secondTextColor }} />
                    <Text style={{ marginLeft: 5, fontSize: 14, color: OHConfig.secondTextColor }}>{stime}</Text>
                </View>
                <OHHealthTrackingChart type={'foods'} data={data} />
                {
                    (this.userId == '') ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 50, paddingHorizontal: OHConfig.marginHorizontalApp, paddingBottom: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 30 }} onPress={() => { this.onPressDetail() }}>
                                <Icon name="md-stats" style={styles.itemIcon} />
                                <Text style={{ fontSize: 16, marginLeft: 10, color: OHConfig.OHColor }}>{'CHI TIẾT'}</Text>
                            </TouchableOpacity>
                            {/* <Text style={{ width: 1, height: 30, backgroundColor: OHConfig.borderColor }}></Text>
                    <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 30 }} onPress={() => { this.onPressTarget() }}>
                        <Icon name="md-trophy" style={styles.itemIcon} />
                        <Text style={{ fontSize: 16, marginLeft: 10, color: OHConfig.OHColor }}>{'MỤC TIÊU'}</Text>
                    </TouchableOpacity> */}
                        </View>
                    ) : null
                }
                {this.renderStatics()}
                <View style={{ flexDirection: 'column', width: widthScreen }}>
                    <View style={{ flex: 1, flexDirection: 'row', borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', borderColor: OHConfig.borderColor, borderRightWidth: 1, paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Calories'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>
                                {cal}
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'cal'}</Text>
                            </Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Carbohydrates'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>
                                {cab}
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'g'}</Text>
                            </Text>
                        </View>
                    </View>
                    <View style={{ flex: 1, flexDirection: 'row', borderColor: OHConfig.borderColor, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1 }}>
                        <View style={{ flex: 1, flexDirection: 'column', borderColor: OHConfig.borderColor, borderRightWidth: 1, paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Protein'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>
                                {pro}
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'g'}</Text>
                            </Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', paddingLeft: 20, paddingVertical: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }} numberOfLines={1}>{'Fats'}</Text>
                            <Text style={{ fontSize: 24, color: OHConfig.textColor }}>
                                {fat}
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'g'}</Text>
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center', marginTop: 20 }}>
                    <View style={{ width: widthScreen, height: 40, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <TouchableOpacity style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                            <Text style={{ color: (this.state.tabSelected == 0) ? OHConfig.secondTextColor : OHConfig.OHColor, fontSize: 18 }}>
                                {"HÔM NAY"}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                            <Text style={{ color: (this.state.tabSelected == 1) ? OHConfig.secondTextColor : OHConfig.OHColor, fontSize: 18 }}>
                                {"LỊCH TRÌNH"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: widthScreen, height: 3, backgroundColor: OHConfig.backgroundColor, alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        <Animated.View style={{ width: widthScreen / 2, height: 3, marginLeft: this.state.tabView, backgroundColor: OHConfig.secondTextColor }} />
                    </View>
                </View>
                {
                    (this.state.tabSelected == 0 && this.state.listToday.length == 0) ? (
                        <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginVertical: 40 }}>
                            <Text style={{ fontSize: 16, color: '#c19ff9' }}>{'Chưa có bữa ăn'}</Text>
                        </View>
                    ) : null
                }
                {
                    (this.state.tabSelected == 1) ? (
                        <View style={{ flexDirection: 'row', paddingVertical: 15, backgroundColor: OHConfig.backgroundColor }}>
                            <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Thời gian'}</Text>
                            <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Carbs'}</Text>
                            <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Protein'}</Text>
                            <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Fat'}</Text>
                            <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{'Calo'}</Text>
                        </View>
                    ) : null
                }
                {
                    (this.state.tabSelected == 1 && this.state.listSchedule.length == 0) ? (
                        <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginVertical: 40 }}>
                            <Text style={{ fontSize: 16, color: '#c19ff9' }}>{'Chưa có lịch trình'}</Text>
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderStatics = () => {
        let staticsSelected = this.state.staticsSelected;
        let styleWeekSelected = { fontSize: 12, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let styleWeek = { fontSize: 12, color: OHConfig.OHColor };

        return (
            <View style={{ flexDirection: 'column', width: widthScreen, paddingVertical: 10 }}>
                <Text style={{ marginLeft: 20, marginTop: 20, fontSize: 18, color: OHConfig.textColor }}>{'THỐNG KÊ'}</Text>
                <View style={{ flex: 1, flexDirection: 'row', marginVertical: 10 }}>
                    <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('all') }} >
                        <Text style={staticsSelected == 'all' ? styleWeekSelected : styleWeek}>{'TẤT CẢ'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('week') }} >
                        <Text style={staticsSelected == 'week' ? styleWeekSelected : styleWeek}>{'TUẦN'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('month') }} >
                        <Text style={staticsSelected == 'month' ? styleWeekSelected : styleWeek}>{'THÁNG'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('three_month') }} >
                        <Text style={staticsSelected == 'three_month' ? styleWeekSelected : styleWeek}>{'3THÁNG'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('six_month') }} >
                        <Text style={staticsSelected == 'six_month' ? styleWeekSelected : styleWeek}>{'6THÁNG'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => { this.onPressStatics('year') }} >
                        <Text style={staticsSelected == 'year' ? styleWeekSelected : styleWeek}>{'NĂM'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderFooter = () => {
        if (this.hasMore == false || this.state.listSchedule.length < 20) {
            return null;
        }
        return (
            <OHLoading />
        );
    }

    renderTodayHiddenItem = (data, secId, rowId, rowMap) => {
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

    renderTodayItem = (data, sectionID, rowID) => {
        let food = (data && data.food) ? data.food : null;
        let name = (food && food.name) ? food.name : '';
        let wei = (data && data.ration) ? (data.ration + 'g') : '';
        let cal = (data && data.calories) ? (data.calories + 'cal') : '';

        return (
            <View style={{ backgroundColor: 'white' }}>
                <TouchableOpacity style={{ flexDirection: 'column', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'white' }}
                    onPress={() => { this.onPressItemMeal(data) }}>
                    <Text style={{ color: OHConfig.textColor, fontSize: 16, fontWeight: 'bold' }}>{name}</Text>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{wei}</Text>
                        <Text style={{ color: OHConfig.OHColor, fontSize: 14 }}>{cal}</Text>
                    </View>
                </TouchableOpacity >
            </View>
        );
    }

    renderTodaySectionHeader = (data, sectionID) => {
        return (
            <Text style={{ color: OHConfig.secondTextColor, fontSize: 16, padding: 10, backgroundColor: OHConfig.backgroundColor }}>{sectionID}</Text>
        );
    }

    renderTodayData = (dataList) => {
        var data = {};
        var sectionIds = [];
        dataList.map((item) => {
            let index = this.dataMealEng.indexOf(item.type);
            let type = this.dataMeal[index];
            if (sectionIds.indexOf(type) === -1) {
                sectionIds.push(type);
                data[type] = [];
            }
            data[type].push(item);
        });
        return { data, sectionIds };
    }

    renderToday = () => {
        let disLeft = false;
        if (this.userId != '') {
            disLeft = true;
        }

        let dataSource = this.ds.cloneWithRowsAndSections([]);
        if (this.state.listToday.length > 0) {
            let { data, sectionIds } = this.renderTodayData(this.state.listToday);
            dataSource = this.ds.cloneWithRowsAndSections(data, sectionIds);
        }

        return (
            <SwipeListView
                disableRightSwipe={true}
                disableLeftSwipe={disLeft}
                dataSource={dataSource}
                renderHeader={this.renderHeader}
                renderSectionHeader={this.renderTodaySectionHeader}
                renderRow={this.renderTodayItem}
                renderHiddenRow={this.renderTodayHiddenItem}
                keyExtractor={(item, index) => `${index}`}
                rightOpenValue={-64}
                enableEmptySections={true}
                removeClippedSubviews={false}
            />
        );
    }

    renderScheduleItem = (rowData, sectionID, rowID) => {
        let id = rowData._id;
        let time = id.split("/"); // 08/08/2018
        let stime = '';
        if (time.length == 3) {
            let yyyy = parseInt(time[2]);
            let mmmm = parseInt(time[1]);
            let dddd = parseInt(time[0]);
            let dateee = new Date(yyyy, mmmm - 1, dddd);
            stime = getDateFormat(dateee.toISOString());
        }

        let cal = rowData.totalCalories ? rowData.totalCalories + 'cal' : '0cal';
        let fat = rowData.totalFat ? rowData.totalFat + 'g' : '0g';
        let cab = rowData.totalCarb ? rowData.totalCarb + 'g' : '0g';
        let pro = rowData.totalProtein ? rowData.totalProtein + 'g' : '0g';
        return (
            <TouchableOpacity style={{ flex: 1, flexDirection: 'row', paddingVertical: 15, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}
                onPress={() => { this.onPressItemSchedule(id, stime, cal) }}>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }} numberOfLines={1}>{stime}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{cab}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{pro}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{fat}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{cal}</Text>
            </TouchableOpacity>
        );
    }

    renderSchedule = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listSchedule);
        return (
            <ListView
                dataSource={dataSource}
                renderHeader={this.renderHeader}
                renderRow={(rowData, sectionID, rowID) => this.renderScheduleItem(rowData, sectionID, rowID)}
                renderFooter={this.renderFooter}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
                removeClippedSubviews={false}
            />
        );
    }

    renderMainData = () => {
        let tabSelected = this.state.tabSelected;
        if (tabSelected == 0) {
            return this.renderToday();
        } else if (tabSelected == 1) {
            return this.renderSchedule();
        }
        return null;
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {this.renderMainData()}

                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={this.state.isShowChoiceMeal}
                    onRequestClose={() => { }}>
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                        <View style={{ padding: 20, width: 280, height: 300, backgroundColor: 'white', borderRadius: 10 }}>
                            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 18, color: OHConfig.textColor, marginVertical: 20 }}>{'Chọn bữa ăn'}</Text>
                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressChoiceMeal('breakfast', 'BỮA SÁNG')}>
                                        <Image style={{ width: 50, height: 50, tintColor: OHConfig.OHColor }} source={require("../../image/healthtracking/coffee.png")} />
                                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginTop: 5 }}>{'BỮA SÁNG'}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressChoiceMeal('lunch', 'BỮA TRƯA')}>
                                        <Image style={{ width: 50, height: 50, tintColor: OHConfig.OHColor }} source={require("../../image/healthtracking/spaguetti.png")} />
                                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginTop: 5 }}>{'BỮA TRƯA'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flexDirection: 'row', marginTop: 20 }}>
                                    <TouchableOpacity style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressChoiceMeal('dinner', 'BỮA TỐI')}>
                                        <Image style={{ width: 50, height: 50, tintColor: OHConfig.OHColor }} source={require("../../image/healthtracking/turkey.png")} />
                                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginTop: 5 }}>{'BỮA TỐI'}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressChoiceMeal('snack', 'ĂN NHẸ')}>
                                        <Image style={{ width: 50, height: 50, tintColor: OHConfig.OHColor }} source={require("../../image/healthtracking/banana.png")} />
                                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginTop: 5 }}>{'ĂN NHẸ'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <TouchableOpacity style={{ position: 'absolute', top: 10, right: 10 }} onPress={() => {
                                this.setState({
                                    isShowChoiceMeal: !this.state.isShowChoiceMeal
                                });
                            }}>
                                <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../image/socialnetwork/ic_close_red.png")} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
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
    },
});
