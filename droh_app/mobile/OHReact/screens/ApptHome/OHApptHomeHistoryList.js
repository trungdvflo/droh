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
    ListView,
    RefreshControl,
    Animated,
    Keyboard
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { Item, Input } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import OHLoading from '../../component/OHLoading';
import OHApptHomeHistoryDetail from './OHApptHomeHistoryDetail';

var moment = require('moment');
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHomeHistoryList extends Component {

    constructor(props) {
        super(props);

        this.hasMore = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            isLoading: true,
            listData: []
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Lấy máu tại nhà - Danh sách lịch hẹn');
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_DS_LICH_HEN, { note: FacebookAppEventKeys.LMTN })
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "reloadTakeBlood",
                "broadCastFunc": this.getListData
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "reloadTakeBlood",
                "onReceivedBroadCast": this.getListData
            }
        ]);

        setTimeout(() => {
            this.getListData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() {

    }

    getListData = async () => {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            let url = OHConfig.ohDomainTakeBlood + '/order?category_type=take_blood&user=' + result + '&page=' + this.pageCount;
            let _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListData);
        }
    }

    receivedListData = (response) => {
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            var arrResponse = response.one_health_msg;
            let arrTemp = [];
            if (this.pageCount > 1) {
                arrTemp = this.state.listData.concat(arrResponse);
            } else {
                arrTemp = arrResponse;
            }

            if (arrResponse.length == 20) {
                this.hasMore = true;
            } else {
                this.hasMore = false;
            }

            this.setState({
                isLoading: false,
                listData: arrTemp
            });
        } else if (response.result == "true" && response.one_health_msg &&
            response.one_health_msg.length == 0 && this.pageCount == 1) {
            this.setState({
                isLoading: false,
                listData: []
            });
        } else {
            this.hasMore = false;
            this.setState({
                isLoading: false
            });
        }
    }

    loadMoreData = () => {
        if (this.state.listData.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getListData();
        }
    }

    refresh = () => {
        this.pageCount = 1;
        this.getListData();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    onPressItem = (itemData) => {
        this.props.navigator.push({
            title: 'Chi tiết lịch hẹn',
            name: 'OHApptHomeHistoryDetail',
            component: OHApptHomeHistoryDetail,
            passProps: {
                parameters: {
                    item: itemData,
                    callbackHistoryList: this.refresh
                }
            }
        });
    }

    renderItem = (item, sectionID, rowID) => {
        let headerTime = (item.created_time) ? OHModel.getCountDateToNow((new Date(item.created_time)).getTime()) : "";
        let appointTime = (item.takeblood_info && item.takeblood_info.time_appointment) ? item.takeblood_info.time_appointment : '';
        let appointDate = (item.takeblood_info && item.takeblood_info.date_appointment) ? moment(new Date(item.takeblood_info.date_appointment)).format("DD/MM/YYYY") : '';
        let code = item.code ? item.code : '';
        let service = (item.service && item.service.title) ? item.service.title : '';

        let status = "";
        let colorStatus = OHConfig.colorCreate;         // green
        if (item && item.status) {
            if (item.status == 1) {
                status = "Mới tạo";
                colorStatus = OHConfig.colorCreate;     // green
            } else if (item.status == 2) {
                status = "Đã đăng ký";
                colorStatus = OHConfig.colorConfirm;    // sky
            } else if (item.status == 3 || item.status == 4 || item.status == 6) {
                status = "Đã hủy";
                colorStatus = OHConfig.colorCancel;     // red
            } else if (item.status == 5) {
                status = "Đã hoàn thành";
                colorStatus = OHConfig.colorFinish;     // purpil
            }
        }

        let paddBottom = 10;
        if (this.state.listData.length > 10 && rowID == this.state.listData.length - 1) {
            paddBottom = 30;
        }

        return (
            <View style={{ width: widthScreen, paddingTop: 10, paddingBottom: paddBottom, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) }} onPress={() => this.onPressItem(item)}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ width: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Mã đăng ký:"}</Text>
                            <Text style={{ color: OHConfig.colorCancel, fontSize: 14 }}>{code}</Text>
                        </View>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ width: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Dịch vụ:"}</Text>
                            <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{service}</Text>
                        </View>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ width: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Trạng thái:"}</Text>
                            <Text style={{ color: colorStatus, fontSize: 14 }}>{status}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ width: 100, color: OHConfig.secondTextColor, fontSize: 14 }}>{"Lịch hẹn:"}</Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{appointTime + ', ' + appointDate}</Text>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{headerTime}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    renderListView = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1, margin: 0, padding: 0 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                renderFooter={this.renderFooter}
                refreshControl={this.renderRefreshControl()}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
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

    renderRefreshControl = () => {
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
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1, width: widthScreen, height: heightScreen, flexDirection: 'column' }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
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
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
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
        fontSize: 26,
        color: OHConfig.OHColor
    }
});
