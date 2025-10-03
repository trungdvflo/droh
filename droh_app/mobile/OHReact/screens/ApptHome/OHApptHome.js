import React, { Component } from "react";
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ImageBackground,
    ScrollView,
    Text,
    ListView,
    RefreshControl,
    Animated,
    Keyboard,
    Platform,
} from "react-native";

import AsyncStorage from '@react-native-community/async-storage';
import CalendarStrip from 'react-native-calendar-strip';
import viLocale from 'moment/locale/vi';
import moment from 'moment';

import Icon from "react-native-vector-icons/Ionicons";
import { Item, Input, Button } from "native-base";
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";

import OHApptHomeUser from "./OHApptHomeUser";
import OHApptHomeAddress from "./OHApptHomeAddress";
import OHApptHomeConfirm from './OHApptHomeConfirm';
import OHApptHomeHistoryList from "./OHApptHomeHistoryList";
import OHApptHomeServiceDetail from "./OHApptHomeServiceDetail";

import MapView from 'react-native-maps';
const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc,

import Geocoder from 'react-native-geocoder';
import OHGeocoder from '../../component/OHGeocoder';

var OHReactToNative = require("../../native/OHReactToNative");
var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHModel = require("../../controls/OHModel");
var OHMapCallOut = require('../../component/OHMapCallOut');

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHome extends Component {
    constructor(props) {
        super(props);

        this.region = {                 // Location Default : Hospital Hong Duc
            latitude: 10.8338229,
            longitude: 106.6636453,
            latitudeDelta: 0.01,        // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
            longitudeDelta: 0.01
        };
        this.datesBlacklist = [{
            start: moment(0),   // the "beginning of time", in Unix time
            end: moment()       // today
        }];
        this.lBadge = false;
        this.minDate = OHModel.getTomorrow();
        this.maxDate = OHModel.getNextDay(14);
        this.state = {
            isLoading: false,
            service: [],
            serviceSelected: null,
            profile: null,
            address: '',
            timeList: [],
            timeText: '',
            errorMess: '',
            latlng: DEFAULT_LOCATION
        };
    }

    componentWillMount() {
        tracker.trackScreenView("Lấy máu tại nhà - Màn hình chọn thời gian");
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_MH_CHON_THOI_GIAN, { note: FacebookAppEventKeys.LMTN + ', ' + FacebookAppEventKeys.MH })
        //--------------------------------------------------------------------------
        OHModel.registerListenerBroadCast([
            {
                broadCastName: "leftBadge",
                onReceivedBroadCast: this.leftBadge
            },
            {
                broadCastName: "updateApptHome",
                onReceivedBroadCast: this.updateApptHome
            }
        ]);

        this.overwriteNavBar();
    }

    async componentDidMount() {
        //---------------------------------------------------------------------------------
        let result3 = await AsyncStorage.getItem('LEFT_BADGE');
        if (result3 && result3 != "") {
            this.leftBadge(result3);
        }

        setTimeout(() => {
            this.sendMsgToBackendProfiles();
            this.getListService();
            this.checkProfile();

            // if (this.calendar) {
            //     this.calendar.setSelectedDate(this.minDate);
            // }
        }, 800);
    }

    componentWillUnmount() {

    }

    overwriteNavBar() {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;

            route.leftBadge = this.lBadge;
            route.leftButtonTitle = "menu";
            route.leftButtonIcon = require("../../image/home/ic_menu.png");
            route.onLeftButtonPress = this.onLeftButtonPress;

            route.rightButtonIcon = require("../../image/foundation/ic_history.png");
            route.onRightButtonPress = this.onPressRightButton;

            navigator.replace(route);
        }
    }

    onLeftButtonPress = () => {
        OHReactToNative.broadcastData("openDrawer", "{}");
    }

    onPressRightButton = () => {
        this.props.navigator.push({
            title: "Lịch sử lấy máu",
            name: "OHApptHomeHistoryList",
            component: OHApptHomeHistoryList,
            passProps: {
                parameters: {}
            }
        });
    }

    leftBadge = (result) => {
        let data = JSON.parse(result);
        if (data && data.count && data.count > 0) {
            this.lBadge = true;
        } else {
            this.lBadge = false;
        }
        this.overwriteNavBar();
    }

    checkProfile = () => {
        let meee = this;
        OHModel.getDatabaseUserInfo(async (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {

            } else {
                meee.ohView.showAlert(
                    "Thông báo",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
                    ["ĐỒNG Ý", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHContext.startActivity("OHAccountUserInfoRoot", { fromApptHome: true });
                        } else {

                        }
                    }
                );
            }
        });
    }

    updateApptHome = () => {
        this.sendMsgToBackendProfiles();
    }

    sendMsgToBackendProfiles = () => {
        var url = OHConfig.ohDomain + "/profiles";
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedProfiles);
    }

    onDataReceivedProfiles = (responseData) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
            let listUser = responseData.one_health_msg.list;
            let userMe = null;
            for (let i = 0; i < listUser.length; i++) {
                let temp = listUser[i];
                if (temp.relationship == 'owner') {
                    userMe = temp;
                }
            }
            if (userMe) {
                this.setState({
                    profile: userMe,
                    isLoading: false
                }, () => {
                    this.getAddressFromProfile(userMe);
                });
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    getListTime = (dateTemp) => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomainTakeBlood + '/take_blood/times?appoint_date=' + encodeURIComponent(dateTemp.toISOString());
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListTime);
    }

    receivedListTime = (response) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let arrTemp = response.one_health_msg;
            this.setState({
                timeList: arrTemp,
                timeText: '',
                errorMess: ''
            });
        } else {
            let mess = '';
            if (response.error && response.error.message) {
                mess = response.error.message;
            }
            this.setState({
                timeList: [],
                timeText: '',
                errorMess: mess
            });
        }
    }

    getListService = () => {
        var url = OHConfig.ohDomainTakeBlood + '/take_blood/service';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListService);
    }

    receivedListService = (response) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let arrTemp = response.one_health_msg;
            this.setState({
                service: arrTemp,
                serviceSelected: arrTemp[0],
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    updateProfile = (profile) => {
        this.setState({
            profile: profile
        }, () => {
            this.getAddressFromProfile(profile);
        });
    }

    updateAddress = (location) => {
        this.setState({
            address: location.description
        }, () => {
            this.getLocationFromAddress();
        });
    }

    onPressNext = () => {
        if (this.state.profile == null) {
            this.ohView.showAlert(
                "Thông báo",
                "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
                ["ĐỒNG Ý", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        OHContext.startActivity("OHAccountUserInfoRoot", { fromApptHome: true });
                    } else {

                    }
                }
            );
            return;
        }
        if (this.state.timeText == '') {
            this.ohView.showAlertBarMessage("Vui lòng chọn thời gian lấy máu!");
            return;
        }
        if (this.state.serviceSelected == null) {
            this.ohView.showAlertBarMessage("Vui lòng chọn dịch vụ!");
            return;
        }

        this.props.navigator.push({
            title: "Xác nhận thông tin",
            name: "OHApptHomeConfirm",
            component: OHApptHomeConfirm,
            passProps: {
                parameters: {
                    service: this.state.serviceSelected,
                    profile: this.state.profile,
                    address: this.state.address,
                    latlng: this.state.latlng,
                    apptDate: this.calendar.getSelectedDate(),
                    timeText: this.state.timeText
                }
            }
        });
    }

    onPressChangePatient = () => {
        this.props.navigator.push({
            title: "Danh sách hồ sơ",
            name: "OHApptHomeUser",
            component: OHApptHomeUser,
            passProps: {
                parameters: {
                    callbackProfile: this.updateProfile
                }
            }
        });
    }

    onPressChangeAddress = () => {
        this.props.navigator.push({
            title: "Tìm địa chỉ",
            name: "OHApptHomeAddress",
            component: OHApptHomeAddress,
            passProps: {
                parameters: {
                    callbackAddress: this.updateAddress
                }
            }
        });
    }

    onPressTime = (item) => {
        this.setState({
            timeText: item
        });
    }

    onPressChoiceService = (item) => {
        this.setState({
            serviceSelected: item
        });
    }

    onPressDetailService = (item) => {
        this.props.navigator.push({
            title: "Chi tiết dịch vụ",
            name: "OHApptHomeServiceDetail",
            component: OHApptHomeServiceDetail,
            passProps: {
                parameters: {
                    service: item
                }
            }
        });
    }

    onDateSelected = (dataDate) => {
        this.getListTime(dataDate);
    }

    refresh = () => {
        this.setState({
            isLoading: true
        }, () => {
            this.sendMsgToBackendProfiles();
            this.getListService();
        });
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

    renderTimeItem = (item) => {
        var colorBG = '#f2f2f2';
        var colorText = OHConfig.textColor;
        if (this.state.timeText == item) {
            colorBG = OHConfig.OHColor;
            colorText = "white";
        }
        return (
            <TouchableOpacity onPress={() => this.onPressTime(item)} style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colorBG, borderRadius: 15, height: 30, paddingHorizontal: 10, marginHorizontal: 5, marginBottom: 10 }}>
                <Text style={{ textAlign: 'center', fontSize: 14, color: colorText }}>{item}</Text>
            </TouchableOpacity>
        );
    }

    renderTime = () => {
        var view = [];
        for (var i = 0; i < this.state.timeList.length; i++) {
            view.push(this.renderTimeItem(this.state.timeList[i]));
        }
        if (view.length > 0) {
            return (
                <View style={{ flex: 1, flexDirection: 'row', paddingHorizontal: 10, paddingBottom: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    {view}
                </View>
            );
        } else if (this.state.errorMess != '') {
            return (
                <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 10 }}>
                    <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{this.state.errorMess}</Text>
                </View>
            );
        } else {
            return null;
        }
    }

    getAddressFromProfile = (profile) => {
        let address = '';
        if (profile.location) {
            let loc = profile.location;
            address = loc.address ? (loc.address + " ") : "";
            address += (loc.ward && loc.ward.vi_name) ? (loc.ward.vi_name + " ") : "";
            address += (loc.district && loc.district.vi_name) ? (loc.district.vi_name + " ") : "";
            address += (loc.province && loc.province.vi_name) ? (loc.province.vi_name + " ") : "";
        } else {
            if (profile.address) {
                address += profile.address;
            }
            if (profile.textWard) {
                address += ' ' + profile.textWard;
            }
            if (profile.textDistrict) {
                address += ' ' + profile.textDistrict;
            }
            if (profile.textProvince) {
                address += ' ' + profile.textProvince;
            }
        }
        this.setState({
            address: address
        }, () => {
            this.getLocationFromAddress();
        });
    }

    getLocationFromAddress = () => {
        if (this.placeMarker) {
            this.placeMarker.hideCallout();
        }
        //----------------------------------------------------------------------
        let { address } = this.state;
        console.log("getLatLngFromAddress: " + JSON.stringify(address));
        Geocoder.geocodeAddress(address).then(res => {
            console.log("1 - getLatLngFromAddress - data : " + JSON.stringify(res));
            if (res.length > 0) {
                let lat = parseFloat(res[0].position.lat.toFixed(7));
                let lng = parseFloat(res[0].position.lng.toFixed(7));
                this.setState({
                    latlng: { latitude: lat, longitude: lng }
                }, () => {
                    setTimeout(() => {
                        this.map.animateToCoordinate(this.state.latlng, 500);
                        this.region = {
                            latitude: lat,
                            longitude: lng,
                            latitudeDelta: 0.01,        // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
                            longitudeDelta: 0.01
                        };
                        if (this.placeMarker) {
                            this.placeMarker.showCallout();
                        }
                    }, 500);
                });
            } else {
                this.getLocationFromAPI();
            }
        }).catch(err => {
            console.log("1 - getLatLngFromAddress - err : " + err);
            this.getLocationFromAPI();
        });
    }

    getLocationFromAPI = () => {
        let { address } = this.state;
        OHGeocoder.init(OHConfig.googleApiKey, { language: "en" });
        OHGeocoder.from(address).then((json) => {
            console.log('2 - getLatLngFromAddress - data : ' + JSON.stringify(json));
            if (json && json.results && json.results.length > 0 && json.results[0].geometry && json.results[0].geometry.location) {
                let location = json.results[0].geometry.location;
                let lat = parseFloat(location.lat.toFixed(7));
                let lng = parseFloat(location.lng.toFixed(7));
                this.setState({
                    latlng: { latitude: lat, longitude: lng }
                }, () => {
                    setTimeout(() => {
                        this.map.animateToCoordinate(this.state.latlng, 500);
                        this.region = {
                            latitude: lat,
                            longitude: lng,
                            latitudeDelta: 0.01,        // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
                            longitudeDelta: 0.01
                        };
                        if (this.placeMarker) {
                            this.placeMarker.showCallout();
                        }
                    }, 500);
                });
            }
        }).catch(error => {
            console.log("2 - getLatLngFromAddress - err : " + err);
        });
    }

    onRegionChangeComplete = (region) => {
        console.log("onRegionChangeComplete : " + JSON.stringify(region));
    }

    onPressMarker = (marker) => {
        this.map.animateToCoordinate(marker.latlng, 500);
    }

    renderPatient = () => {
        let fullname = '';
        let sex = '';
        let yearold = '';
        let phone = '';

        let { profile } = this.state;
        if (profile) {
            fullname = OHModel.getFullName(profile);
            sex = profile.sex ? OHModel.getNameSex(profile.sex) : "";
            yearold = profile.birthday ? OHModel.getYearOld(profile.birthday) : "";
            phone = (profile.phone && profile.phone != 'false') ? profile.phone : '';
            if (phone == '') {
                phone = (profile.phones && profile.phones.length > 0) ? profile.phones[0] : '';
            }
        } else {
            return null;
        }

        let marker = {
            id: 0,
            latlng: this.state.latlng,
            title: fullname,
            description: this.state.address
        };

        return (
            <View style={{ width: widthScreen }}>
                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'THÔNG TIN BỆNH NHÂN'}</Text>
                <View style={{ flexDirection: 'column', paddingVertical: 10, paddingHorizontal: 10 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon name="md-person" style={styles.icon} />
                                </View>
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14, fontWeight: 'bold' }} numberOfLines={1}>{fullname}</Text>
                            </View>
                            {
                                (sex.trim() != "") ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                        <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                            <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                                        </View>
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex}</Text>
                                    </View>
                                ) : null
                            }
                            {
                                (yearold.trim() != "") ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                        <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                            <Icon name="md-calendar" style={styles.icon} />
                                        </View>
                                        <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{yearold}</Text>
                                    </View>
                                ) : null
                            }
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon name="md-call" style={styles.icon} />
                                </View>
                                <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                            </View>
                        </View>
                        <View style={{ marginLeft: 10 }}>
                            <TouchableOpacity onPress={() => this.onPressChangePatient()} >
                                <View style={{ alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: OHConfig.OHColor, paddingHorizontal: 10, paddingVertical: 5 }}>
                                    <Text style={{ fontSize: 14, color: 'white', marginRight: 5 }}>{'THAY ĐỔI'}</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={{ width: '100%', height: 5, marginTop: 5, borderTopWidth: 1, borderColor: OHConfig.borderColor }}></View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-pin" style={styles.icon} />
                            </View>
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={2} >{this.state.address}</Text>
                        </View>
                        <View style={{ marginLeft: 10 }}>
                            <TouchableOpacity onPress={() => this.onPressChangeAddress()} >
                                <View style={{ alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: OHConfig.OHColor, paddingHorizontal: 10, paddingVertical: 5 }}>
                                    <Text style={{ fontSize: 14, color: 'white', marginRight: 5 }}>{'THAY ĐỔI'}</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'column', marginTop: 10, height: 250 }}>
                        <MapView
                            provider={MapView.PROVIDER_GOOGLE}
                            ref={ref => { this.map = ref; }}
                            style={{ flex: 1 }}
                            region={this.region}
                            onRegionChangeComplete={(region) => { this.onRegionChangeComplete(region) }}
                            showsUserLocation={false}
                            showsCompass={false}
                            showsMyLocationButton={false}
                        >
                            <MapView.Marker
                                ref={ref => { this.placeMarker = ref }}
                                coordinate={marker.latlng}
                                onPress={() => this.onPressMarker(marker)}
                                image={require('../../image/home/pin_orange.png')}
                            >
                                <MapView.Callout tooltip={true} onPress={() => { }}>
                                    <OHMapCallOut bubbleStyle={styles.bubble} arrowStyle={styles.arrow}>
                                        <View style={{ flexDirection: 'column' }}>
                                            <Text style={{ color: '#FFF', fontWeight: 'bold' }} numberOfLines={1}>{marker.title}</Text>
                                            <Text style={{ color: '#FFF' }} numberOfLines={1}>{marker.description}</Text>
                                        </View>
                                    </OHMapCallOut>
                                </MapView.Callout>
                            </MapView.Marker>
                        </MapView>
                    </View>
                </View>
            </View>
        );
    }

    renderService = () => {
        let service = this.state.service;
        if (service.length == 0) {
            return null;
        }
        let itemView = [];
        for (let i = 0; i < service.length; i++) {
            let item = service[i];
            let _id = item._id ? item._id : '';
            let title = item.title ? item.title : '';
            let price = item.totalCredit ? (OHModel.formatNumberToMoney(item.totalCredit) + 'đ') : '0đ';
            itemView.push(
                <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}>
                    <TouchableOpacity style={{ flex: 1, flexDirection: 'column', marginRight: 5 }}
                        onPress={() => this.onPressChoiceService(item)} >
                        <View style={{ flex: 1, flexDirection: 'row' }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-medkit" style={styles.icon} />
                            </View>
                            <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{title}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                            <View style={{ width: 40, alignItems: 'center', justifyContent: 'center' }}>
                                <Icon name="md-cash" style={styles.icon} />
                            </View>
                            <Text style={{ fontSize: 14, color: OHConfig.colorCancel }}>{price}</Text>
                            <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => this.onPressDetailService(item)}>
                                <Text style={{ fontSize: 14, color: OHConfig.OHColor, borderColor: OHConfig.OHColor, borderBottomWidth: 1 }}>{'Xem chi tiết'}</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                    {
                        (this.state.serviceSelected && this.state.serviceSelected._id == _id) ? (
                            <Image style={{ width: 24, height: 24, tintColor: OHConfig.OHColor }} source={require('../../image/payment/ic_tick.png')} />
                        ) : null
                    }
                </View>
            );
        }
        return (
            <View style={{ width: widthScreen }}>
                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'DANH SÁCH DỊCH VỤ'}</Text>
                <View style={{ flexDirection: 'column' }}>
                    {itemView}
                </View>
            </View>
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ flex: 1, width: widthScreen }} refreshControl={this.renderRefreshControl()}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingBottom: 40 }}>
                        {this.renderPatient()}
                        <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'THỜI GIAN LẤY MÁU'}</Text>
                        <View style={{ paddingHorizontal: 10 }}>
                            <CalendarStrip
                                ref={ref => { this.calendar = ref; }}
                                daySelectionAnimation={{ type: 'border', duration: 200, borderWidth: 2, borderHighlightColor: OHConfig.OHColor }}
                                style={{ height: 120, paddingTop: 10 }}
                                calendarHeaderStyle={{ color: OHConfig.secondTextColor }}
                                calendarColor={'white'}
                                dateNumberStyle={{ color: OHConfig.secondTextColor }}
                                dateNameStyle={{ color: OHConfig.OHColor }}
                                highlightDateNumberStyle={{ color: OHConfig.secondTextColor }}
                                highlightDateNameStyle={{ color: OHConfig.OHColor }}
                                minDate={this.minDate}
                                maxDate={this.maxDate}
                                datesBlacklist={this.datesBlacklist}
                                onDateSelected={(data) => this.onDateSelected(data)}
                            />
                        </View>
                        {this.renderTime()}
                        {this.renderService()}
                    </View>
                </ScrollView>
                <View style={{ padding: 20, borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                    <Button block style={{ backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                        <Text style={{ fontSize: 16, color: 'white' }}>{'TIẾP TỤC'}</Text>
                    </Button>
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
    icon: {
        fontSize: 20,
        color: OHConfig.secondTextColor
    },
    bubble: {
        backgroundColor: OHConfig.OHColor
    },
    arrow: {
        borderTopColor: OHConfig.OHColor
    },
});
