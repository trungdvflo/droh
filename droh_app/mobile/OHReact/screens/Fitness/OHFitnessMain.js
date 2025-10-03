import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import NetInfo from "@react-native-community/netinfo";
import MapView from 'react-native-maps';
import StarRating from 'react-native-star-rating';
import ActionButton from 'react-native-action-button';
import Icon from 'react-native-vector-icons/Ionicons';
import OHLoading from '../../component/OHLoading';
import OHFitnessTrainingSchedule from './OHFitnessTrainingSchedule';
import OHFitnessTrainingPackage from './OHFitnessTrainingPackage';

var OHReactToNative = require('../../native/OHReactToNative');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');
var OHMapCallOut = require('../../component/OHMapCallOut');
var { GooglePlacesAutocomplete } = require('react-native-google-places-autocomplete');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

const DATE_HEIGHT = 80;
const DEFAULT_PADDING = { top: 120, right: 80, bottom: 80, left: 80 };
const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc

var OHFitnessMain = createReactClass({

    mixins: [TimerMixin],
    lastClickTime: 0,
    isShowCalloutMarkerSearch: false,
    itemSpecSelected: null,
    myLocation: DEFAULT_LOCATION,
    locationSearch: DEFAULT_LOCATION,
    markerSearch: null,
    region: {                       // Location Default : Hospital Hong Duc
        latitude: 10.8338229,
        longitude: 106.6636453,
        latitudeDelta: 0.05,        // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
        longitudeDelta: 0.03
    },

    monthNames: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
    monthNamesShort: ['Thg 1', 'Thg 2', 'Thg 3', 'Thg 4', 'Thg 5', 'Thg 6', 'Thg 7', 'Thg 8', 'Thg 9', 'Thg 10', 'Thg 11', 'Thg 12'],
    dayNames: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
    dayNamesShort: ['CN', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'],
    // dayNamesShort: ['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'],

    getInitialState: function () {
        var currentDate = new Date();

        return {
            isLoading: true,
            isMap: true,
            minDate: currentDate,
            maxDate: currentDate,
            selected: "2018-04-02",
            items: {
                "2018-04-02": [{ "date": "2018-04-02", "time": "07:00 (120 phút)", "avgRate": 5, "countRate": 12, "category": "Gym", "placeName": "DrFitness", "address": '32/2 Thống nhất, P10, Q.Gò vấp', "image": "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg" }],
                "2018-04-03": [{ "date": "2018-04-03", "time": "10:00 (60 phút)", "avgRate": 4, "countRate": 1, "category": "Yoga", "placeName": "DrFitness", "address": '32/2 Thống nhất, P10, Q.Gò vấp', "image": "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg" },
                { "date": "2018-04-03", "time": "14:30 (45 phút)", "avgRate": 2, "countRate": 55, "category": "Bơi", "placeName": "Hồ bơi Gò vấp", "address": '132 Thống nhất, P11, Q.Gò vấp', "image": "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg" }],
                "2018-04-04": [{ "date": "2018-04-04", "time": "18:00 (90 phút)", "avgRate": 3, "countRate": 43, "category": "Dance", "placeName": "DrFitness", "address": '32/2 Thống nhất, P10, Q.Gò vấp', "image": "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg" }],
                "2018-04-05": [{ "date": "2018-04-05", "time": "Loading..." }]
            },
            markers: [],
            dataDate: []
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_CHINH,{note:FacebookAppEventKeys.FT})
        tracker.trackScreenView('DrFitness - Màn hình chính');
        //---------------------------------------------------------------------------
        this.overwriteNavBar();

        this.getDataDate();
    },

    componentDidMount: function () {
        //-----------------------------------------------------------------------------------------
        if (Platform.OS === 'android') {
            OHReactToNative.checkLocationAppPermission((result) => {
                if (!result) {
                    this.myLocation = DEFAULT_LOCATION;
                    this.locationSearch = DEFAULT_LOCATION;
                    //this.sendMsgToBackendListDoctorByLatLng();
                }
            });
        }
        //-----------------------------------------------------------------------------------------
        this.setTimeout(() => {
            try {
                navigator.geolocation.getCurrentPosition((position) => {
                    console.log("getCurrentPosition - finish : " + JSON.stringify(position));
                    this.myLocation = { latitude: position.coords.latitude, longitude: position.coords.longitude };
                    this.locationSearch = this.myLocation;
                    //------------------------------------------------------------------------------------------------
                    let newRegion = {             // Location Default : Hospital Hong Duc
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        latitudeDelta: 0.05,     // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
                        longitudeDelta: 0.03
                    };
                    this.region = newRegion;
                    //------------------------------------------------------------------------------------------------
                    //this.sendMsgToBackendListDoctorByLatLng();
                }, (error) => {
                    console.log("getCurrentPosition - error : " + JSON.stringify(error));
                    this.myLocation = DEFAULT_LOCATION;
                    this.locationSearch = DEFAULT_LOCATION;
                    //this.sendMsgToBackendListDoctorByLatLng();
                });
            } catch (error) {
                this.myLocation = DEFAULT_LOCATION;
                this.locationSearch = DEFAULT_LOCATION;
                //this.sendMsgToBackendListDoctorByLatLng();
            }
        }, 2000);

        //
        let itemMarker = {
            id: 0,
            latlng: DEFAULT_LOCATION,
            title: "DrFitness - Amazing Health",
            description: "Gym, Yoga, Dance",
            image: "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg",
            avgRate: 4,
            countRate: 18
        };
        let listMarkers = [];
        listMarkers.push(itemMarker);
        this.setState({
            markers: listMarkers
        });
    },

    componentWillUnmount: function () {

    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.leftButtonTitle = "filter";
            route.leftButtonIcon = require("../../image/navigation/ic_filter.png");
            if (this.state.isMap) {
                route.rightButtonIcon = require("../../image/servicepage/ic_bag.png");
            } else {
                route.rightButtonIcon = require("../../image/home/ic_map.png");
            }
            route.onRightButtonPress = this.onRightButtonPress;
            route.onLeftButtonPress = this.onLeftButtonPress;
            navigator.replaceAtIndex(route, 0);
        }
    },

    onRightButtonPress: function () {
        this.setState({
            isMap: !this.state.isMap
        }, () => {
            this.overwriteNavBar();
        });
    },

    onLeftButtonPress: function () {
        this.props.navigator.push({
            title: "Lọc phòng tập",
            name: 'OHFitnessFilter',
            component: require('./OHFitnessFilter'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    goToRoomDetail: function () {
        this.props.navigator.push({
            title: "Chi tiết phòng tập",
            name: 'OHFitnessRoomDetail',
            component: require('./OHFitnessRoomDetail'),
            passProps: {
                parameters: {
                    fromScreen: "FitnessMain"
                }
            },
        });
    },

    onSelectedDate: function (item) {
        this.setState({
            selected: item.date
        });

        this.goToRoomDetail();
    },

    // MAPS
    // Item Search Press
    onItemGooglePlacesPress: function (data, details) {
        if (details && details.geometry && details.geometry.location) {
            var lat = details.geometry.location.lat;
            var lng = details.geometry.location.lng;

            if (this.markerSearchRef) {
                this.markerSearchRef.hideCallout();  // Hide bubble call out old marker before show new marker .
            }

            this.isShowCalloutMarkerSearch = true; // is show call out marker search
            this.itemSpecSelected = null;          // clear speciality selected
            this.locationSearch = { latitude: lat, longitude: lng };

            this.markerSearch = {
                id: 0,
                latlng: { latitude: lat, longitude: lng },
                title: 'Địa chỉ bạn tìm',
                description: details.formatted_address
            };

            //this.sendMsgToBackendListDoctorByLatLng();

        }
    },

    // Bubble Doctor Press
    onCallOutPress: function (marker) {
        //------- catch double press ------------------------
        let d = new Date();
        if (d.getTime() - this.lastClickTime < 2000) {
            return;
        }
        this.lastClickTime = d.getTime();
        //------- end catch double press ---------------------
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                this.goToRoomDetail();
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        });
    },

    onRegionChangeComplete: function (region) {
        console.log("onRegionChangeComplete : " + JSON.stringify(region));
        // ----- show call out marker search ------
        if (this.isShowCalloutMarkerSearch) {
            this.isShowCalloutMarkerSearch = false;
            if (this.markerSearchRef) {
                this.markerSearchRef.showCallout();
            }
        }
    },

    clearCallOutMarker: function () {
        for (let i = 0; i < this.state.markers.length; i++) {
            this[`marker + ${i}`].hideCallout();
        }
        console.log('clearCallOutMarker :');
    },

    fitAllMarkers: function () {
        let mk = this.state.markers;
        let listMarker = [];
        for (let i = 0; i < mk.length; i++) {
            let item = {
                latitude: mk[i].latlng.latitude,
                longitude: mk[i].latlng.longitude
            };
            listMarker.push(item);
        }
        if (this.locationSearch) {
            listMarker.push(this.locationSearch);
        }
        if (listMarker.length == 1) {
            let item = {
                latitude: listMarker[0].latitude + 0.02,
                longitude: listMarker[0].longitude + 0.01
            };
            listMarker.push(item); // clone item
        }
        if (listMarker.length > 1) {
            this.map.fitToCoordinates(listMarker, {
                edgePadding: DEFAULT_PADDING,
                animated: true,
            });
        }
    },

    onPressMarker: function (marker) {
        this.map.animateToCoordinate(marker.latlng, 500);
    },

    onPressMyLocation: function () {
        this.locationSearch = this.myLocation;
        //this.sendMsgToBackendListDoctorByLatLng();
    },

    onPressBuyPackage: function () {
        this.props.navigator.push({
            title: "Các gói tập",
            name: 'OHFitnessTrainingPackage',
            component: OHFitnessTrainingPackage,
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPressRoomLike: function () {
        this.props.navigator.push({
            title: "Phòng tập ưa thích",
            name: 'OHFitnessRoomLike',
            component: require('./OHFitnessRoomLike'),
            passProps: {
                parameters: {

                }
            },
        });
    },

    onPressMySchedule: function () {
        this.props.navigator.push({
            title: "Lịch tập của tôi",
            name: 'OHFitnessTrainingSchedule',
            component: OHFitnessTrainingSchedule,
            passProps: {
                parameters: {

                }
            },
        });
    },

    // ---------- -------------- -------------- ----------------- ---------------------
    renderItem(item) {
        return (
            <View style={styles.item} >
                <TouchableOpacity style={{ flex: 1, flexDirection: 'column', justifyContent: 'center' }} onPress={() => this.onSelectedDate(item)} underlayColor="red">
                    <View style={{ flexDirection: 'row' }}>
                        <View style={{ flex: 1, flexDirection: 'column' }}>
                            <Text style={{ color: OHConfig.OHColor, fontSize: 16, fontWeight: 'bold' }}>{item.time ? item.time : ''}</Text>
                            <Text style={{ color: OHConfig.textColor, fontWeight: 'bold' }} numberOfLines={1}>{item.category ? item.category : ''}</Text>
                            <Text style={{ color: OHConfig.textColor }} numberOfLines={1}>{item.placeName ? item.placeName : ''}</Text>
                            <Text style={{ color: OHConfig.textColor, fontSize: 14 }} numberOfLines={1}>{item.address ? item.address : ''}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                <StarRating
                                    disabled={true}
                                    maxStars={5}
                                    rating={item.avgRate ? item.avgRate : 4}
                                    starColor={'gold'}
                                    emptyStarColor={'gold'}
                                    starSize={14}
                                    starStyle={{ marginRight: 5 }}
                                />
                                <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>{'('}</Text>
                                <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>{item.countRate ? item.countRate : 0}</Text>
                                <Image style={{ width: 10, height: 10 }} source={require('../../image/avatar/ic_avatar1.png')} />
                                <Text style={{ fontSize: 12, color: OHConfig.secondTextColor }}>{')'}</Text>
                            </View>
                        </View>
                        <View>
                            <Image style={{
                                width: 50,
                                height: 50,
                                borderRadius: 25,
                                borderWidth: 1,
                                borderColor: OHConfig.OHColor
                            }}
                                source={(item.image && item.image != '') ? { uri: item.image } : require('../../image/home/ic_no_image.png')} />
                        </View>
                    </View>
                </TouchableOpacity>
            </View >
        );
    },

    renderEmptyDate() {
        return (
            <View style={{ flex: 1, justifyContent: 'center' }}>
                <Text style={{ color: OHConfig.secondTextColor }}>{'Không có lịch tập'}</Text>
            </View>
        );
    },

    renderActionButton() {
        return (
            <ActionButton bgColor="rgba(0,0,0,0.25)" fixNativeFeedbackRadius={true} buttonColor="rgba(231,76,60,1)" offsetX={10} offsetY={10} spacing={15}>
                <ActionButton.Item size={50} nativeFeedbackRippleColor={'transparent'} buttonColor='#1abc9c' title="Mua gói tập" onPress={() => { this.onPressBuyPackage() }}>
                    <Icon name="md-cash" style={styles.actionButtonIcon} />
                </ActionButton.Item>
                <ActionButton.Item size={50} nativeFeedbackRippleColor={'transparent'} buttonColor='#ff66cc' title="Phòng tập ưa thích" onPress={() => { this.onPressRoomLike() }}>
                    <Icon name="md-heart" style={styles.actionButtonIcon} />
                </ActionButton.Item>
                <ActionButton.Item size={50} nativeFeedbackRippleColor={'transparent'} buttonColor='#3498db' title="Lịch tập của tôi" onPress={() => { this.onPressMySchedule() }}>
                    <Icon name="md-calendar" style={styles.actionButtonIcon} />
                </ActionButton.Item>
            </ActionButton>
        )
    },

    getDataDate: function () {
        let today = new Date();
        let date2 = new Date();
        let date3 = new Date();
        let date4 = new Date();
        let date5 = new Date();
        let date6 = new Date();
        let date7 = new Date();
        let date8 = new Date();

        date2.setDate(today.getDate() + 1);
        date3.setDate(today.getDate() + 2);
        date4.setDate(today.getDate() + 3);
        date5.setDate(today.getDate() + 4);
        date6.setDate(today.getDate() + 5);
        date7.setDate(today.getDate() + 6);
        date8.setDate(today.getDate() + 7);

        let weekday = ['CN', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'];
        let week1 = weekday[today.getDay()];
        let week2 = weekday[date2.getDay()];
        let week3 = weekday[date3.getDay()];
        let week4 = weekday[date4.getDay()];
        let week5 = weekday[date5.getDay()];
        let week6 = weekday[date6.getDay()];
        let week7 = weekday[date7.getDay()];
        let week8 = weekday[date8.getDay()];

        let data1 = { id: 1, 'week': week1, 'date_text': (today.getUTCDate() + '/' + (today.getUTCMonth() + 1)), 'date_value': today.toISOString(), 'selected': true };
        let data2 = { id: 2, 'week': week2, 'date_text': (date2.getUTCDate() + '/' + (date2.getUTCMonth() + 1)), 'date_value': date2.toISOString(), 'selected': false };
        let data3 = { id: 3, 'week': week3, 'date_text': (date3.getUTCDate() + '/' + (date3.getUTCMonth() + 1)), 'date_value': date3.toISOString(), 'selected': false };
        let data4 = { id: 4, 'week': week4, 'date_text': (date4.getUTCDate() + '/' + (date4.getUTCMonth() + 1)), 'date_value': date4.toISOString(), 'selected': false };
        let data5 = { id: 5, 'week': week5, 'date_text': (date5.getUTCDate() + '/' + (date5.getUTCMonth() + 1)), 'date_value': date5.toISOString(), 'selected': false };
        let data6 = { id: 6, 'week': week6, 'date_text': (date6.getUTCDate() + '/' + (date6.getUTCMonth() + 1)), 'date_value': date6.toISOString(), 'selected': false };
        let data7 = { id: 7, 'week': week7, 'date_text': (date7.getUTCDate() + '/' + (date7.getUTCMonth() + 1)), 'date_value': date7.toISOString(), 'selected': false };
        let data8 = { id: 8, 'week': week8, 'date_text': (date8.getUTCDate() + '/' + (date8.getUTCMonth() + 1)), 'date_value': date8.toISOString(), 'selected': false };

        this.setState({
            dataDate: [data1, data2, data3, data4, data5, data6, data7, data8]
        });
    },

    onPressDate: function (date) {
        let temp = this.state.dataDate;
        temp.forEach(element => {
            element.selected = false;
            if (element.id == date.id) {
                element.selected = true;
            }
        });
        this.setState({
            dataDate: temp
        });
    },

    renderDateItem: function (item) {
        return (
            <View style={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginBottom: 5 }}>{item.week}</Text>
                <TouchableOpacity style={{ padding: 5, backgroundColor: (item.selected ? OHConfig.OHColor : 'white'), borderRadius: 15 }} onPress={() => this.onPressDate(item)}>
                    <Text style={{ fontSize: 14, color: (item.selected ? 'white' : OHConfig.textColor) }}>{item.date_text}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    renderDate: function () {
        if (this.state.dataDate.length > 0) {
            let arrData = this.state.dataDate;
            let arrItem = [];
            for (let i = 0; i < arrData.length; i++) {
                arrItem.push(this.renderDateItem(arrData[i]));
            }
            return (
                <View style={{ width: widthScreen, height: DATE_HEIGHT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}>
                    {arrItem}
                </View>
            );
        } else {
            return null;
        }
    },

    renderMain: function () {
        return (
            <View style={{ flex: 1, flexDirection: 'column', width: widthScreen, backgroundColor: 'white' }}>
                {this.renderDate()}
                {
                    this.state.isMap ? (<View style={{
                        position: 'absolute',
                        width: widthScreen,
                        height: heightScreen - DATE_HEIGHT,
                        left: 0,
                        top: DATE_HEIGHT
                    }}>
                        <MapView
                            provider={MapView.PROVIDER_GOOGLE}
                            ref={ref => { this.map = ref; }}
                            style={styles.map}
                            region={this.region}
                            onRegionChangeComplete={(region) => { this.onRegionChangeComplete(region) }}
                            showsUserLocation={true}
                            showsCompass={false}
                            showsMyLocationButton={false}
                        >
                            {this.state.markers.map((marker, i) => (
                                <MapView.Marker
                                    ref={ref => { this[`marker + ${i}`] = ref; }}
                                    key={marker.id}
                                    coordinate={marker.latlng}
                                    onPress={() => this.onPressMarker(marker)}
                                    image={require('../../image/home/pin_gym.png')}
                                >
                                    <MapView.Callout tooltip={true} onPress={() => { this.onCallOutPress(marker) }}>
                                        <OHMapCallOut bubbleStyle={styles.bubble} arrowStyle={styles.arrow}>
                                            <View style={{ flexDirection: 'row' }}>
                                                <View>
                                                    <Image style={{
                                                        width: 50,
                                                        height: 50,
                                                        borderRadius: 25,
                                                        marginRight: 10,
                                                        borderWidth: 1,
                                                        borderColor: '#FFF'
                                                    }}
                                                        source={(marker.image && marker.image != '') ? { uri: marker.image } : require('../../image/home/ic_no_image.png')} />
                                                </View>
                                                <View style={{ flexDirection: 'column' }}>
                                                    <Text style={{ color: '#FFF', fontWeight: 'bold' }} numberOfLines={1}>{marker.title}</Text>
                                                    <Text style={{ color: '#FFF' }} numberOfLines={1}>{marker.description}</Text>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                                                        <StarRating
                                                            disabled={true}
                                                            maxStars={5}
                                                            rating={marker.avgRate}
                                                            starColor={'gold'}
                                                            emptyStarColor={'gold'}
                                                            starSize={14}
                                                            starStyle={{ marginRight: 5 }}
                                                        />
                                                        <Text style={{ fontSize: 12, color: 'white' }}>{'('}</Text>
                                                        <Text style={{ fontSize: 12, color: 'white' }}>{marker.countRate}</Text>
                                                        <Image style={{ width: 10, height: 10, tintColor: 'white' }} source={require('../../image/avatar/ic_avatar1.png')} />
                                                        <Text style={{ fontSize: 12, color: 'white' }}>{')'}</Text>
                                                    </View>
                                                </View>
                                            </View>
                                        </OHMapCallOut>
                                    </MapView.Callout>
                                </MapView.Marker>
                            ))}
                            {
                                (this.markerSearch) ? (
                                    <MapView.Marker
                                        ref={ref => { this.markerSearchRef = ref; }}
                                        key={this.markerSearch.id}
                                        coordinate={this.markerSearch.latlng}
                                        onPress={() => this.onPressMarker(this.markerSearch)}
                                        image={require('../../image/home/pin.png')}
                                    >
                                        <MapView.Callout tooltip={true}>
                                            <OHMapCallOut bubbleStyle={styles.bubbleSearch} arrowStyle={styles.arrowSearch}>
                                                <View>
                                                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{this.markerSearch.title}</Text>
                                                    <Text style={{ color: '#FFF' }} numberOfLines={1}>{this.markerSearch.description}</Text>
                                                </View>
                                            </OHMapCallOut>
                                        </MapView.Callout>
                                    </MapView.Marker>
                                ) : (null)
                            }
                        </MapView>
                    </View>) : null
                }
                {
                    this.state.isMap ? (<View style={{
                        position: 'absolute',
                        width: widthScreen,
                        right: 13,
                        bottom: 80,
                        alignItems: 'flex-end'
                    }}>
                        <TouchableOpacity onPress={() => { this.onPressMyLocation() }}>
                            <Image style={{ width: 50, height: 50 }} source={require('../../image/home/ic_my_location.png')} />
                        </TouchableOpacity>
                    </View>) : null
                }
                {
                    (this.state.isMap) ? (<GooglePlacesAutocomplete
                        ref={ref => { this.ggplaces = ref; }}
                        placeholder='Nhập địa chỉ'
                        minLength={10} // minimum length of text to search
                        autoFocus={false}
                        fetchDetails={true}
                        onPress={(data, details = null) => { this.onItemGooglePlacesPress(data, details) }}
                        getDefaultValue={() => {
                            return ''; // text input default value
                        }}
                        query={{
                            key: OHConfig.googleApiKey,
                            language: 'vn', // language of the results
                            types: 'address', // default: 'geocode'
                        }}
                        styles={{
                            description: {
                                fontWeight: 'bold',
                            },
                            predefinedPlacesDescription: {
                                color: '#1faadb',
                            },
                            container: {
                                backgroundColor: '#00000000',
                                position: 'absolute',
                                left: 0,
                                top: DATE_HEIGHT,
                                width: widthScreen
                            },
                            textInputContainer: {
                                height: 55,
                                backgroundColor: '#00000000',
                                borderTopWidth: 0,
                                borderBottomWidth: 0
                            },
                            textInput: {
                                height: 45,
                                borderWidth: 1,
                                borderColor: OHConfig.borderColor,
                                paddingRight: 35
                            },
                            listView: {
                                backgroundColor: '#FFF',
                                marginLeft: 8,
                                marginRight: 8,
                                borderRadius: 5,
                                borderWidth: 1,
                                borderColor: OHConfig.borderColor,
                            },
                            loader: {
                                marginRight: 8
                            }
                        }}
                        currentLocation={false}
                        currentLocationLabel="Current location"
                        nearbyPlacesAPI='GooglePlacesSearch'
                        GoogleReverseGeocodingQuery={{}}
                        GooglePlacesSearchQuery={{
                            rankby: 'distance',
                            types: 'food',
                        }}
                        filterReverseGeocodingByTypes={['locality', 'administrative_area_level_3']}
                        enablePoweredByContainer={false}
                        renderRightButton={() =>
                            <TouchableOpacity onPress={() => this.ggplaces.setAddressText('')} style={{ position: 'absolute', top: 18, right: 18 }}>
                                <Image style={{ width: 22, height: 22 }} source={require('../../image/home/ic_delete.png')} />
                            </TouchableOpacity>
                        }
                    />) : null
                }
                {
                    this.renderActionButton()
                }
            </View>
        );
    },

    render() {
        return (
            <OHView useAlertBar={false} ref={ref => { this.ohView = ref; }}>
                {this.renderMain()}
            </OHView>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: OHConfig.backgroundColor,
    },
    item: {
        backgroundColor: 'white',
        flex: 1,
        justifyContent: 'center',
        borderRadius: 5,
        padding: 10,
    },
    map: {
        flex: 1
    },
    bubble: {
        backgroundColor: OHConfig.OHColor
    },
    arrow: {
        borderTopColor: OHConfig.OHColor
    },
    bubbleSearch: {
        backgroundColor: OHConfig.OHColor
    },
    arrowSearch: {
        borderTopColor: OHConfig.OHColor
    },
    actionButtonIcon: {
        fontSize: 20,
        height: 22,
        color: 'white',
    },
});

module.exports = OHFitnessMain;
AppRegistry.registerComponent('OHFitnessMain', () => OHFitnessMain);
