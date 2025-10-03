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

import OHLoading from '../../component/OHLoading';
import OHApptHospitalHistoryDetail from './OHApptHospitalHistoryDetail';
import OHPickerView from '../../component/OHPickerView';

var moment = require('moment');
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHApptHospitalHistoryList extends Component {

    constructor(props) {
        super(props);

        this.hospitalData = [];
        this.listStatus = ['Tất cả', 'Chờ đăng ký', 'Đã thanh toán', 'Đã đăng ký', 'Đã hoàn thành', 'Đăng ký thất bại', 'Đã hoàn tiền'];
        this.listStatusEng = ['', 'draft', 'paid', 'registed', 'done', 'fail', 'refund'];
        this.listHospital = ['Tất cả'];
        this.listHospitalKey = [''];
        this.hasMore = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            isLoading: true,
            listData: [],
            pickerVisible: false,
            pickerList: [],
            pickerType: 0,
            hospitalSelected: 'Tất cả',
            hospitalCode: '',
            statusSelected: 'Tất cả',
            statusCode: ''
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DKBV_DS_DA_DAT_KHAM,{note:FacebookAppEventKeys.DKBV + ', ' + FacebookAppEventKeys.DS})
        tracker.trackScreenView('Đặt khám tại bệnh viện - Danh sách đã đặt khám');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        setTimeout(() => {
            this.getListData();
            this.getListHospital();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() {

    }

    getListHospital = () => {
        var url = OHConfig.ohDomain + '/other_hos/sources';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListHospital);
    }

    receivedListHospital = (response) => {
        if (response.result == "true" && response.one_health_msg
            && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            arrTemp.forEach(element => {
                this.listHospital.push(element.name);
                this.listHospitalKey.push(element.key);
            });
            this.hospitalData = arrTemp;
        } else {

        }
    }

    getListData = () => {
        let hos = '';
        if (this.state.hospitalCode != '') {
            hos = '&source=' + this.state.hospitalCode;
        }
        let stt = '';
        if (this.state.statusCode != '') {
            stt = '&status=' + this.state.statusCode;
        }
        var url = OHConfig.ohDomain + '/other_hos/schedule_appointments?page=' + this.pageCount + hos + stt;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListData);
    }

    receivedListData = (response) => {
        if (response.result == "true" && response.one_health_msg
            && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            var arrResponse = response.one_health_msg.list;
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
            response.one_health_msg.list && response.one_health_msg.list.length == 0 && this.pageCount == 1) {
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
            title: 'Chi tiết đặt khám',
            name: 'OHApptHospitalHistoryDetail',
            component: OHApptHospitalHistoryDetail,
            passProps: {
                parameters: {
                    item: itemData,
                    hospital: this.hospitalData,
                    callbackHistoryList: this.refresh
                }
            }
        });
    }

    onPressPicker = (index) => {
        this.pageCount = 1;
        if (this.state.pickerType == 0) {     // hospital
            this.setState({
                hospitalSelected: this.listHospital[index],
                hospitalCode: this.listHospitalKey[index],
                pickerVisible: false,
                isLoading: true
            }, () => {
                this.getListData();
            });
        } else {    // status
            this.setState({
                statusSelected: this.listStatus[index],
                statusCode: this.listStatusEng[index],
                pickerVisible: false,
                isLoading: true
            }, () => {
                this.getListData();
            });
        }
    }

    renderItem = (item, sectionID, rowID) => {
        let headerTime = (item.created_time) ? OHModel.getCountDateToNow((new Date(item.created_time)).getTime()) : "";
        let appointDate = moment(new Date(item.appoint_date)).format("DD/MM/YYYY");
        let hospital = (item.source && item.source.name) ? (item.source.name) : '';

        let status = "";
        let colorStatus = OHConfig.colorCreate;    // lime
        if (item && item.status) {
            if (item.status == "draft") {
                status = "Chờ đăng ký";
                colorStatus = OHConfig.colorCreate;    // lime
            } else if (item.status == "paid") {
                status = "Đã thanh toán";
                colorStatus = OHConfig.colorConfirm;    // Green
            } else if (item.status == "registed") {
                status = "Đã đăng ký";
                colorStatus = OHConfig.colorWait;    // Blue Sky
            } else if (item.status == "done") {
                status = "Đã hoàn thành";
                colorStatus = OHConfig.colorFinish;    // Blue
            } else if (item.status == "fail") {
                status = "Đăng ký thất bại";
                colorStatus = OHConfig.colorCancel;    // red
            } else if (item.status == "cancel") {
                status = "Đã hủy";
                colorStatus = OHConfig.colorCancel;    // red
            } else if (item.status == "expire") {
                status = "Đã hết hạn";
                colorStatus = OHConfig.colorExpire;    // pink red
            } else if (item.status == "refund") {
                status = "Đã hoàn tiền";
                colorStatus = OHConfig.colorRefund;    // orange
            }
        }

        let paddBottom = 10;
        if (rowID == this.state.listData.length - 1) {
            paddBottom = 30;
        }

        return (
            <View style={{ width: widthScreen, paddingTop: 10, paddingBottom: paddBottom, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ width: widthScreen - (OHConfig.marginHorizontalApp * 2) }} onPress={() => this.onPressItem(item)}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ marginBottom: 5 }}>
                            <Text numberOfLines={3} style={{ color: OHConfig.textColor, fontSize: 16 }}>{hospital}</Text>
                        </View>
                        <View style={{ marginBottom: 5, flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Trạng thái: "}</Text>
                            <Text style={{ color: colorStatus, fontSize: 14 }}>{status}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Ngày khám: "}</Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{appointDate}</Text>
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
                renderHeader={this.renderHeader}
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
                {this.renderHeader()}
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    renderFilter = () => {
        return (
            <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}>
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Bệnh viện'}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderWidth: 1, borderColor: OHConfig.borderColor }}>
                        <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 40 }} onPress={() => { this.setState({ pickerList: this.listHospital, pickerType: 0, pickerVisible: true }) }}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }} numberOfLines={1}>{this.state.hospitalSelected}</Text>
                        </TouchableOpacity>
                        <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.setState({ pickerList: this.listHospital, pickerType: 0, pickerVisible: true }) }} />
                    </View>
                </View>
                <View style={{ flex: 1, flexDirection: 'column', marginLeft: 20 }}>
                    <Text style={{ marginBottom: 5, fontSize: 16, color: OHConfig.secondTextColor }}>{'Trạng thái'}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderWidth: 1, borderColor: OHConfig.borderColor }}>
                        <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 40 }} onPress={() => { this.setState({ pickerList: this.listStatus, pickerType: 1, pickerVisible: true }) }}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }} numberOfLines={1}>{this.state.statusSelected}</Text>
                        </TouchableOpacity>
                        <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.setState({ pickerList: this.listStatus, pickerType: 1, pickerVisible: true }) }} />
                    </View>
                </View>
            </View>
        );
    }

    renderHeader = () => {
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>
                    {'BỘ LỌC'}
                </Text>
                {this.renderFilter()}
                <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>
                    {'DANH SÁCH ĐẶT KHÁM'}
                </Text>
            </View>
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
                <OHPickerView
                    visible={this.state.pickerVisible}
                    data={this.state.pickerList}
                    onClose={() => {
                        this.setState({ pickerVisible: false })
                    }}
                    onSelect={(index) => this.onPressPicker(index)}
                />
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
