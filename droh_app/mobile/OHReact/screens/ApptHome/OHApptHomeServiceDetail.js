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
    Keyboard,
    Platform
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { Item, Input } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import OHLoading from '../../component/OHLoading';
import MyWebView from 'react-native-webview-autoheight';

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

export default class OHApptHomeServiceDetail extends Component {

    constructor(props) {
        super(props);

        this.state = {
            isLoading: true,
            data: null,
            refreshing: false
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Lấy máu tại nhà - Chi tiết dịch vụ');
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_SERVICE_DETAIL, { note: FacebookAppEventKeys.LMTN })
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        setTimeout(() => {
            this.getData();
        }, 800);
    }

    componentWillUnmount() {

    }

    getData = () => {
        let url = OHConfig.ohDomainTakeBlood + '/take_blood/service/' + this.props.parameters.service._id;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedService);
    }

    receivedService = (response) => {
        if (response.result == "true" && response.one_health_msg) {
            let arrResponse = response.one_health_msg;
            this.setState({
                isLoading: false,
                data: arrResponse,
                refreshing: false
            });
        } else {
            this.setState({
                isLoading: false,
                refreshing: false
            });
        }
    }

    reloadData = () => {
        this.setState({
            refreshing: true
        }, () => {
            this.getData();
        });
    }

    renderImageBanner = () => {
        return (
            <View style={{ zIndex:1, width: widthScreen }}>
                <Image style={{ width: widthScreen, height: widthScreen * 4 / 7, resizeMode: 'cover' }} source={{ uri: (this.state.data && this.state.data.service_img && this.state.data.service_img.url) ? this.state.data.service_img.url : "" }} />
            </View>
        );
    }

    renderInfo = () => {

        var type = "";
        let totalCredit = "";
        let originCredit = "";
        if (this.state.data && this.state.data.type) {
            if (this.state.data.type == 1) {
                type = "Tại nhà";
            } else if (this.state.data.type == 2) {
                type = "Tại phòng khám";
            }
        }

        if (this.state.data) {
            totalCredit = this.state.data.totalCredit ? OHModel.formatNumberToMoney(this.state.data.totalCredit) + "đ" : '0đ';
        }

        if (this.state.data) {
            originCredit = this.state.data.originCredit ? OHModel.formatNumberToMoney(this.state.data.originCredit) + "đ" : '0đ';
        }

        var area = "";
        if (this.state.data && this.state.data.area) {
            area = this.state.data.area;
        }

        return (
            <View style={{ zIndex:1, flexDirection: 'column', backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>{'THÔNG TIN DỊCH VỤ'}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên dịch vụ:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{(this.state.data && this.state.data.title) ? this.state.data.title : ""}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Giá:'}</Text>
                    <Text style={{ color: OHConfig.colorCancel, fontSize: 14 }}>{totalCredit}</Text>
                    {
                        (originCredit != '' && originCredit != totalCredit) ? (
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, textDecorationLine: 'line-through', marginLeft: 10 }}>{originCredit}</Text>
                        ) : null
                    }
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Loại dịch vụ:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{type}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Đơn vị cung cấp:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{(this.state.data && this.state.data.provider && this.state.data.provider.name) ? this.state.data.provider.name : ""}</Text>
                </View>
                {/* <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Khu vực:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{area}</Text>
                </View> */}
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 5 }}>
                    <Text style={{ width: 120, fontSize: 14, color: OHConfig.secondTextColor }}>{'Địa chỉ:'}</Text>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{(this.state.data && this.state.data.provider && this.state.data.provider.address) ? this.state.data.provider.address : ""}</Text>
                </View>
            </View>
        );
    }

    renderDetails = () => {
        if (this.state.data && this.state.data.content) {
            let htmlData = this.state.data.content;

            let srcURL = { html: htmlData };
            if (Platform.OS === 'android') {
                htmlData = htmlData.replace(/<br>/g, '');
                srcURL = { html: htmlData, baseUrl: '' }
            }

            return (
                <View>
                    <View style={{zIndex:1, backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', fontSize: 14 }}>{'MÔ TẢ CHI TIẾT'}</Text>
                    </View>
                    <View style={{ backgroundColor: "white", borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                        <MyWebView
                            source={srcURL}
                            startInLoadingState={true}
                            style={{ width: widthScreen - OHConfig.marginHorizontalApp, marginLeft: OHConfig.marginHorizontalApp / 2, marginVertical: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}
                        />
                    </View>
                </View>
            );
        }
    }

    pullToRefresh = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.refreshing}
                onRefresh={this.reloadData}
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
            <ScrollView style={{ flex: 1 }} refreshControl={this.pullToRefresh()}>
                <OHNullScreen text={'Không tìm thấy dịch vụ!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    renderMain = () => {
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <ScrollView refreshControl={this.pullToRefresh()}>
                    {this.renderImageBanner()}
                    {this.renderInfo()}
                    {this.renderDetails()}
                </ScrollView>
            </View>
        );
    }

    render() {
        let view = null;
        if (this.state.data) {
            view = this.renderMain();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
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
        backgroundColor: OHConfig.backgroundColor,
        width: widthScreen
    },
    itemIcon: {
        fontSize: 26,
        color: OHConfig.OHColor
    }
});
