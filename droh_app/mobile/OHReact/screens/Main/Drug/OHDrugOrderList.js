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

import Icon from 'react-native-vector-icons/Ionicons';
import { Item, Input } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import OHLoading from '../../../component/OHLoading';
import OHDrugOrderDetail from './OHDrugOrderDetail';

var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHNullScreen = require('../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHDrugOrderList extends Component {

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
        AppEventsLogger.logEvent(FacebookAppEventKeys.DHTDT_DS_DA_DAT,{note:FacebookAppEventKeys.DHTDT + ', ' + FacebookAppEventKeys.DS}) 
        tracker.trackScreenView('Đặt hàng theo đơn thuốc - Danh sách đã đặt');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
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

    getListData = () => {
        var url = OHConfig.ohDomain + '/api/prescription/list?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListData);
    }

    receivedListData = (response) => {
        if (response.result == "true" && response.one_health_msg && 
            response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            var arrResponse = response.one_health_msg.list;
            let arrTemp = [];
            if (this.pageCount > 1) {
                arrTemp = this.state.listData.concat(arrResponse);
            } else {
                arrTemp = arrResponse;
            }

            if(arrResponse.length == 20){
                this.hasMore = true;
            } else {
                this.hasMore = false;
            }
            
            this.setState({
                isLoading: false,
                listData: arrTemp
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
            title: 'Chi tiết đơn hàng',
            name: 'OHDrugOrderDetail',
            component: OHDrugOrderDetail,
            passProps: {
                parameters: {
                    id: itemData._id,
                    mainCallback: this.getListData
                }
            }
        });
    }

    renderItem = (item, sectionID, rowID) => {
        let headerTime = (item.created_time) ? OHModel.convertTime(new Date(item.created_time).getTime()) : "";
        let code = item.code ? item.code : "";
        let status = "";
        let colorStatus = OHConfig.colorCreate;    // lime
        if (item && item.pres_status_new) {
            if (item.pres_status_new == 'draft') {
                status = "Chờ nhập thuốc";
                colorStatus = OHConfig.colorCreate;     // lime
            } else if (item.pres_status_new == 'wait_confirm') {
                status = "Chờ xác nhận";
                colorStatus = OHConfig.colorConfirm;    // Green
            } else if (item.pres_status_new == 'confirmed') {
                status = "Đã xác nhận";
                colorStatus = OHConfig.colorWait;       // Blue Sky
            } else if (item.pres_status_new == 'delivery') {
                status = "Chờ giao hàng";
                colorStatus = OHConfig.colorDelivery;    // Purpil
            } else if (item.pres_status_new == 'done') {
                status = "Hoàn thành";
                colorStatus = OHConfig.colorFinish;     // Blue
            } else if (item.pres_status_new == 'cancel') {
                status = "Hủy";
                colorStatus = OHConfig.colorCancel;    // Red
            } else if (item.pres_status_new == 'refund') {
                status = "Đã hoàn tiền";
                colorStatus = OHConfig.colorRefund;    // orange
            }
        }

        let paddBottom = 0;
        if(rowID == this.state.listData.length - 1){
            paddBottom = 30;
        }

        return (
            <View style={{ paddingBottom: paddBottom, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp}} 
                    onPress={() => this.onPressItem(item)}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 16 }}>{'Mã đơn hàng:'}</Text>
                            <Text style={{ color: OHConfig.colorCancel, fontSize: 16 }}>{code}</Text>
                        </View>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center'}}>
                            <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 16 }}>{"Ngày đặt:"}</Text>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 16 }}>{headerTime}</Text>
                        </View>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center'}}>
                            <Text style={{ width: 110, color: OHConfig.secondTextColor, fontSize: 16 }}>{"Trạng thái:"}</Text>
                            <Text style={{ color: colorStatus, fontSize: 16 }}>{status}</Text>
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
                enableEmptySections={true}
                refreshControl={this.renderRefreshControl()}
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
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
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
        fontSize: 20,
        width: 20,
        height: 20,
        color: OHConfig.OHColor
    }
});
