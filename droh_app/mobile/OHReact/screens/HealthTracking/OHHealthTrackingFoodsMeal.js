import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    TextInput,
    ListView,
    RefreshControl
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Button, Spinner, Switch } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { SwipeListView } from 'react-native-swipe-list-view';
import OHLoading from '../../component/OHLoading';

import OHHealthTrackingFoodsMealDetail from './OHHealthTrackingFoodsMealDetail';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingFoodsMeal extends Component {

    constructor(props) {
        super(props);

        this.userId = '';
        this.dataMeal = ['BỮA SÁNG', 'BỮA TRƯA', 'BỮA TỐI', 'ĂN NHẸ'];
        this.dataMealEng = ['breakfast', 'lunch', 'dinner', 'snack'];
        this.ds = new ListView.DataSource({ sectionHeaderHasChanged: (row1, row2) => row1 !== row2, rowHasChanged: (row1, row2) => row1 !== row2 });
        this.state = {
            isLoading: true,
            listData: []
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_DS_BUA_AN,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.DS})
        tracker.trackScreenView('Theo dõi sức khoẻ - Danh sách bữa ăn');
        //--------------------------------------------------------------------------
        if (this.props.parameters.userId) {
            this.userId = this.props.parameters.userId;
        }
    }

    componentDidMount() {
        this.ohView.showProgressBar();
        setTimeout(() => {
            this.getListMeal();
        }, 800);
    }

    componentWillUnmount() {

    }

    getListMeal = () => {
        let data = this.props.parameters.data;

        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/eats?time=' + data.id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListMeal);
    }

    receivedListMeal = (response) => {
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
                listData: dataSorted,
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    deleteItem = (item) => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/food/eating/' + item._id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'DELETE', this.receivedDeleteData);
    }

    receivedDeleteData = (response) => {
        if (response.result == "true") {
            this.getListMeal();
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

    onPressItemMeal = (item) => {
        this.props.navigator.push({
            title: 'Chi tiết bữa ăn',
            name: 'OHHealthTrackingFoodsMealDetail',
            component: OHHealthTrackingFoodsMealDetail,
            passProps: {
                parameters: {
                    data: item
                }
            }
        });
    }

    renderHeader = () => {
        let data = this.props.parameters.data;
        return (
            <View style={{ flexDirection: 'column', marginVertical: 10 }}>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginTop: 10 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor, width: 110 }}>{'NGÀY: '}</Text>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{data.time}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 10 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor, width: 110 }}>{'TỔNG CALO: '}</Text>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{data.calo}</Text>
                </View>
            </View>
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

    renderListView = () => {
        let dataSource = this.ds.cloneWithRowsAndSections([]);
        if (this.state.listData.length > 0) {
            let { data, sectionIds } = this.renderTodayData(this.state.listData);
            dataSource = this.ds.cloneWithRowsAndSections(data, sectionIds);
        }

        return (
            <SwipeListView
                disableRightSwipe={true}
                disableLeftSwipe={false}
                renderHiddenRow={this.renderTodayHiddenItem}
                dataSource={dataSource}
                renderSectionHeader={this.renderTodaySectionHeader}
                renderRow={this.renderTodayItem}
                keyExtractor={(item, index) => `${index}`}
                rightOpenValue={-64}
                enableEmptySections={true}
                removeClippedSubviews={false}
            />
        );
    }

    onRefresh = () => {
        this.getListMeal();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.onRefresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu...'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    render() {
        let view = [];
        if (this.state.listData.length > 0) {
            view.push(this.renderListView());
        } else if (this.state.isLoading === false) {
            view.push(this.renderEmpty());
        } else {
            view.push(this.renderLoading());
        }
        return (
            <OHView style={styles.container} ref={ohView => this.ohView = ohView}>
                {this.renderHeader()}
                {view}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    }
});
