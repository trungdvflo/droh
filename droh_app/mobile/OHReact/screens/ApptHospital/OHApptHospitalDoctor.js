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
    Keyboard,
    ListView,
    RefreshControl
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import OHLoading from '../../component/OHLoading';
import SearchBox from 'react-native-search-box';

var moment = require('moment');

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHContext = require('../../controls/OHContext');
var OHNullScreen = require('../../component/OHNullScreen');

import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalDoctor extends Component {

    constructor(props) {
        super(props);

        this.bkData = [];
        this.textSearch = '';
        this.pageCount = 1;
        this.hasMore = false;

        this.hospital = this.props.parameters.hospital;
        this.examAreaId = this.props.parameters.examAreaId;
        this.examTypeId = this.props.parameters.examTypeId;
        this.appointDate = this.props.parameters.appointDate;
        this.timeText = this.props.parameters.timeText;
        this.roomId = this.props.parameters.roomId;
        this.profile = this.props.parameters.profile;

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });

        this.state = {
            listData: [],
            isLoading: true
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Đặt lịch khám tại bệnh viện - Danh sách bác sĩ');
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLKBV_DS_BAC_SI, { note: FacebookAppEventKeys.DLKBV + ', ' + FacebookAppEventKeys.DS })
    }

    componentDidMount() {
        setTimeout(() => {
            this.getListDoctor();
        }, 800);
    }

    // doctor
    getListDoctor = () => {
        let ser = '';
        if (this.textSearch != '') {
            ser = '&name=' + encodeURIComponent(this.textSearch);
        }
        var url = OHConfig.ohDomain + '/other_hos/doctors?limit=100&source=' + this.hospital.key + '&exam_area=' + this.examAreaId + '&page=' + this.pageCount + ser;
        if (this.examTypeId != -1) {
            url += '&exam_type=' + encodeURIComponent(this.examTypeId);
        }
        if (this.appointDate != '') {
            let dateTemp = new Date(moment(this.appointDate, 'DD/MM/YYYY'));
            url += '&appoint_date=' + encodeURIComponent(dateTemp.toISOString());
        }
        if (this.timeText != '') {
            url += '&time=' + encodeURIComponent(this.timeText);
        }
        if (this.roomId !== -1) {
            url += '&room=' + encodeURIComponent(this.roomId);
        }
        if (this.profile) {
            let profileId = this.profile._id ? this.profile._id : (this.profile.profileId ? this.profile.profileId : '');
            url += '&profile=' + profileId;
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListDoctor);
    }

    receivedListDoctor = (response) => {
        if (response.result == "true" && response.one_health_msg
            && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            let arrRes = [];
            if (this.pageCount > 1) {
                arrRes = this.state.listData.concat(arrTemp);
            } else {
                arrRes = arrTemp;
            }

            if (arrTemp.length == 100) {
                this.hasMore = true;
            } else {
                this.hasMore = false;
            }

            this.bkData = arrRes;
            this.setState({
                listData: arrRes,
                isLoading: false
            });
        } else if (response.result == "true" && response.one_health_msg &&
            response.one_health_msg.length == 0 && this.page == 1) {
            this.bkData = [];
            this.setState({
                listData: [],
                isLoading: false
            });
        } else {
            this.hasMore = false;
            this.setState({
                isLoading: false
            });
        }
    }

    filterDoctor = () => {
        let searchText = this.textSearch;
        searchText = OHModel.removeDiacritics(searchText);
        let listNew = [];
        let listData = this.bkData;;
        for (let i = 0; i < listData.length; i++) {
            let fullText = listData[i].name;
            fullText = OHModel.removeDiacritics(fullText);
            if (fullText.search(searchText) > -1) {
                listNew.push(listData[i]);
            }
        }
        this.setState({
            listData: listNew
        });
    }

    onFocusTab = () => {

    }

    onSearchTab = () => {

    }

    onChangeTextTab = (text) => {
        this.pageCount = 1;
        this.textSearch = text;
        if (this._timer) clearTimeout(this._timer)
        this._timer = setTimeout(() => {
            this.filterDoctor();
        }, 600);
    }

    afterDeleteTab = () => {
        this.pageCount = 1;
        this.textSearch = "";
        this.filterDoctor();
    }

    onCancelTab = () => {
        this.pageCount = 1;
        this.textSearch = "";
        this.filterDoctor();
    }

    loadMoreData = () => {
        this.pageCount = 1;
        this.hasMore = false;

        // if (this.state.listData.length >= 100) {
        //     this.pageCount = this.pageCount + 1;
        //     this.getListDoctor();
        // }
    }

    refresh = () => {
        this.textSearch = "";
        this.pageCount = 1;
        this.getListDoctor();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    onPressNext = (itemData) => {
        this.props.parameters.callbackDoctor(itemData);
        this.props.navigator.pop();
    }

    renderItemData = (item) => {
        let name = item.name ? item.name : "";
        return (
            <TouchableOpacity onPress={() => { this.onPressNext(item) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 20 }}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Image style={{ width: 18, height: 18, marginRight: 10, tintColor: OHConfig.OHColor }} source={require('../../image/appthospital/ic_doctor.png')} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14, fontWeight: 'bold' }} numberOfLines={1}>{name}</Text>
                        </View>
                    </View>
                    <View style={{ marginLeft: 10 }}>
                        <TouchableOpacity onPress={() => this.onPressNext(item)} >
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: OHConfig.OHColor, paddingHorizontal: 10, paddingVertical: 5 }}>
                                <Text style={{ fontSize: 14, color: 'white', marginRight: 5 }}>{'CHỌN'}</Text>
                                <Image style={{ width: 12, height: 12, tintColor: 'white' }} source={require('../../image/homepage/ic_next.png')} />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderFooter = () => {
        if (this.hasMore == false || this.state.listData.length < 100) {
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

    renderListData = () => {
        let listData = this.state.listData;
        var dataSource = this.ds.cloneWithRows(listData);
        return (
            <ListView
                dataSource={dataSource}
                keyExtractor={(item, index) => index}
                renderRow={(item) => this.renderItemData(item)}
                style={{ flex: 1 }}
                renderFooter={this.renderFooter}
                refreshControl={this.renderRefreshControl()}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    }

    renderSearch = () => {
        return (
            <View style={{ width: widthScreen, borderRadius: 7, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: 'white' }}>
                <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <SearchBox
                        ref={ref => this.refTextSearch = ref}
                        placeholder="Tìm kiếm"
                        cancelTitle="Hủy"
                        marginLeftNon={true}
                        onSearch={this.onSearchTab}
                        onChangeText={this.onChangeTextTab}
                        afterDelete={this.afterDeleteTab}
                        onCancel={this.onCancelTab}
                        onFocus={this.onFocusTab}
                        backgroundColorInput={OHConfig.backgroundColor}
                        backgroundColor={"transparent"}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.textColor}
                        tintColorDelete={OHConfig.textColor}
                        titleCancelColor={OHConfig.textColor}
                    />
                </View>
            </View>
        );
    }

    render() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListData();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {this.renderSearch()}
                {view}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: 'column',
        backgroundColor: 'white'
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    }
});
