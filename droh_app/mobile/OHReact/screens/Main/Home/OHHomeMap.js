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
    LayoutAnimation,
    UIManager,
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHMapCallOut = require('../../../component/OHMapCallOut');
var OHView = require('../../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';    

import TimerMixin from 'react-timer-mixin';
import MapView from 'react-native-maps';
var { GooglePlacesAutocomplete } = require('react-native-google-places-autocomplete');

const DEFAULT_PADDING = { top: 120, right: 80, bottom: 80, left: 80 };

const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc,

var OHHomeMap = createReactClass({
    lastClickTime: 0,
    mixins: [TimerMixin],
    myLocation: DEFAULT_LOCATION,
    locationSearch: DEFAULT_LOCATION,
    filterSelected: 'TẤT CẢ',
    region: {             // Location Default : Hospital Hong Duc
        latitude: 10.8338229,
        longitude: 106.6636453,
        latitudeDelta: 0.05,     // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
        longitudeDelta: 0.03
    },

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            searchMarkers: [],
            backupMarkers: [],
            markers: [],
            isOpenFilter: false,
            isShowSearch: false
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.HOME_BAN_DO)
        tracker.trackScreenView('Home - Bản đồ');
        //-------------------------------------------------------------------------

        if (Platform.OS === 'android') {
            UIManager.setLayoutAnimationEnabledExperimental(true);
        }

        this.overwriteNavBar();
    },

    componentDidMount: function () {

        if (Platform.OS === 'android') {
            OHReactToNative.checkLocationAppPermission((result) => {
                if (!result) {
                    this.myLocation = DEFAULT_LOCATION;
                    this.locationSearch = DEFAULT_LOCATION;
                    this.sendMsgToBackendListPlace();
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
                    this.sendMsgToBackendListPlace();
                }, (error) => {
                    console.log("getCurrentPosition - error : " + JSON.stringify(error));
                    this.myLocation = DEFAULT_LOCATION;
                    this.locationSearch = DEFAULT_LOCATION;
                    this.sendMsgToBackendListPlace();
                });
            } catch (error) {
                this.myLocation = DEFAULT_LOCATION;
                this.locationSearch = DEFAULT_LOCATION;
                this.sendMsgToBackendListPlace();
            }
        }, 2000);
    },

    componentWillUnmount: function () {

    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.onSearchTab = this.onSearchTab;
            route.onFocusTab = this.onFocusTab;
            route.onChangeTextTab = this.onChangeTextTab;
            route.afterDeleteTab = this.afterDeleteTab;
            route.onCancelTab = this.onCancelTab;
            route.searchBoxTitle = true;
            route.placeholder = 'Nhập tên bệnh viện, nhà thuốc ...';
            navigator.replaceAtIndex(route, 1);
        }
    },

    onFocusTab: function () {
        this.setTimeout(() => {
            this.searchLocal('');
            this.setState({
                isShowSearch: true,
                isOpenFilter: false
            });
        }, 200);
    },

    onSearchTab: function () {
        this.searchLocal('');
    },

    onChangeTextTab: function (text) {
        this.searchLocal(text);
    },

    afterDeleteTab: function () {
        this.searchLocal('');
    },

    onCancelTab: function () {
        this.setTimeout(() => {
            this.setState({
                isShowSearch: false
            });
            this.searchLocal('');
        }, 300);
    },

    searchLocal: function (text) {
        let dataFilter = [];
        let textSearch = text.toUpperCase();
        for (let i = 0; i < this.state.backupMarkers.length; i++) {
            let item = this.state.backupMarkers[i];
            let name = item.title.toUpperCase();
            let check = name.search(textSearch);
            if (check > -1 || text == '') {
                dataFilter.push(item);
            }
        }

        this.setState({
            searchMarkers: dataFilter
        });
    },

    // GET list place by lat,lng
    sendMsgToBackendListPlace: function () {
        this.ohView.showProgressBar();
        this.setTimeout(() => {
            var url = OHConfig.ohDomain + '/schedules/available';
            var _body = {
                "lat": this.locationSearch.latitude,
                "lng": this.locationSearch.longitude
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListPlace);
        }, 200);
    },

    onDataReceivedListPlace: function (responseData) {
        this.ohView.hideProgressBar();
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let listDoctor = responseData.one_health_msg;
                let listMarker = [];
                for (let i = 0; i < listDoctor.length; i++) {
                    let itemMarker = {
                        id: i,
                        latlng: { latitude: listDoctor[i].lat, longitude: listDoctor[i].lng },
                        title: "BS. " + OHModel.getFullName(listDoctor[i]),
                        description: listDoctor[i].doctor_profile.doctor_title,
                        avatar: (listDoctor[i].avatar && listDoctor[i].avatar.url) ? listDoctor[i].avatar.url : "",
                        doctorInfo: listDoctor[i],
                        type: 'TẤT CẢ'
                    };
                    listMarker.push(itemMarker);
                }
                this.setState({
                    backupMarkers: listMarker,
                    markers: listMarker
                }, () => {
                    this.fitAllMarkers();
                });
            } else {
                this.setState({
                    backupMarkers: [],
                    markers: []
                }, () => {
                    this.fitAllMarkers();
                });
            }
        } else {

        }
    },

    // Bubble Doctor Press
    onPressCallout: function (marker) {
        //------- catch double press ------------------------
        let d = new Date();
        if (d.getTime() - this.lastClickTime < 2000) {
            return;
        }
        this.lastClickTime = d.getTime();
        //------- end catch double press ---------------------
        NetInfo.fetch().then(state => {
            if (state.isConnected) {

            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        });
    },

    onRegionChangeComplete: function (region) {
        console.log("onRegionChangeComplete : " + JSON.stringify(region));
    },

    clearCallOutMarker: function () {
        for (let i = 0; i < this.state.markers.length; i++) {
            this[`marker + ${i}`].hideCallout();
        }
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
        this.sendMsgToBackendListPlace();
    },

    // Open List Filter
    onPressToggleFilter: function () {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.spring); // init effect slide animation
        this.setState({
            isOpenFilter: !this.state.isOpenFilter
        });
    },

    onPressItemFilter: function (value) {
        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                this.filterSelected = value;
                this.clearCallOutMarker();
                this.onPressToggleFilter();

                let dataFilter = [];
                for (let i = 0; i < this.state.backupMarkers.length; i++) {
                    let item = this.state.backupMarkers[i];
                    if (item.type == value || value == 'TẤT CẢ') {
                        dataFilter.push(item);
                    }
                }

                this.setTimeout(() => { // setTimeout important 
                    this.setState({
                        markers: dataFilter
                    }, () => {
                        this.fitAllMarkers();
                    });
                }, 500);
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        });
    },

    renderItemFilter: function (value) {
        let bgColor = { backgroundColor: '#FFF' };
        if (this.filterSelected && this.filterSelected == value) {
            bgColor = { backgroundColor: '#CCC' };
        }
        return (
            <TouchableOpacity onPress={() => { this.onPressItemFilter(value) }}>
                <Text style={[bgColor, { width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 12, color: OHConfig.textColor, fontSize: 14 }]} >
                    {value}
                </Text>
            </TouchableOpacity>
        );
    },

    renderListFilter: function () {
        let arrData = [];
        arrData.push(this.renderItemFilter('TẤT CẢ'));
        arrData.push(this.renderItemFilter('Bệnh viện'));
        arrData.push(this.renderItemFilter('Phòng khám'));
        arrData.push(this.renderItemFilter('Nhà thuốc'));
        return (
            <View style={{ paddingVertical: 10 }}>
                {arrData}
            </View>
        );
    },

    onPressItemSearch: function (item) {
        let arrData = [];
        arrData.push(item);
        this.setTimeout(() => {
            this.setState({
                markers: arrData,
                isShowSearch: false
            }, () => {
                this.fitAllMarkers();
            });
        }, 500);
    },

    renderItemSearch: function (item) {
        return (
            <TouchableOpacity onPress={() => { this.onPressItemSearch(item) }}>
                <Text style={{ width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 15, color: OHConfig.textColor, fontSize: 14, borderBottomWidth: 1, borderColor: OHConfig.backgroundColor }} >
                    {item.title}
                </Text>
            </TouchableOpacity>
        );
    },

    renderListSearch: function () {
        let dataSource = this.ds.cloneWithRows(this.state.searchMarkers);
        return (
            <ListView
                dataSource={dataSource}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => index}
                renderRow={(item) => this.renderItemSearch(item)}
                style={{ flex: 1 }}
            />
        );
    },

    render() {
        let heightBox = this.state.isOpenFilter ? { height: 200 } : { height: 0 };
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={styles.container}>
                    <MapView
                        provider={MapView.PROVIDER_GOOGLE}
                        ref={ref => { this.map = ref; }}
                        style={styles.map}
                        region={this.region}
                        onRegionChangeComplete={(region) => { this.onRegionChangeComplete(region) }}
                        showsUserLocation={true}
                        showsCompass={false}
                        showsMyLocationButton={false}>
                        {this.state.markers.map((marker, i) => (
                            <MapView.Marker
                                ref={ref => { this[`marker + ${i}`] = ref; }}
                                key={marker.id}
                                coordinate={marker.latlng}
                                onPress={() => this.onPressMarker(marker)}
                                image={require('../../../image/home/pin_blue.png')}
                            >
                                <MapView.Callout tooltip={true} onPress={() => { this.onPressCallout(marker) }}>
                                    <OHMapCallOut>
                                        <View style={{ flexDirection: 'row' }}>
                                            <View>
                                                <Image style={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: 20,
                                                    marginRight: 10,
                                                    borderWidth: 1,
                                                    borderColor: '#FFF'
                                                }}
                                                    source={(marker.avatar != '') ? { uri: marker.avatar } : require('../../../image/avatar/ic_doctor6.png')} />
                                            </View>
                                            <View>
                                                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{marker.title}</Text>
                                                <Text style={{ color: '#FFF', fontSize: 12 }} numberOfLines={1}>{marker.description}</Text>
                                            </View>
                                        </View>
                                    </OHMapCallOut>
                                </MapView.Callout>
                            </MapView.Marker>
                        ))}
                    </MapView>
                    <View style={{ position: 'absolute', right: 10, bottom: 80 }}>
                        <TouchableOpacity onPress={() => { this.onPressMyLocation() }}>
                            <Image style={{ width: 50, height: 50 }} source={require('../../../image/home/ic_my_location.png')} />
                        </TouchableOpacity>
                    </View>
                    <View style={{ position: 'absolute', left: 0, bottom: 10, width: widthScreen, alignItems: 'center' }}>
                        <View style={{ backgroundColor: '#FFF', width: widthScreen - 20, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor }}>
                            <View style={{ height: 50, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, marginBottom: 2 }}>
                                <TouchableOpacity onPress={() => { this.onPressToggleFilter() }}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <View style={{ width: widthScreen - 80, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 }}>
                                            <Text numberOfLines={1} style={{ color: OHConfig.textColor, fontSize: 14 }}>
                                                {this.filterSelected}
                                            </Text>
                                        </View>
                                        <View>
                                            <Image style={{ width: 25, height: 25 }} source={
                                                (this.state.isOpenFilter ? require('../../../image/home/ic_down.png') : require('../../../image/home/ic_up.png'))
                                            } />
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={heightBox}>
                                <ScrollView style={{ marginBottom: 5 }}>
                                    {this.renderListFilter()}
                                </ScrollView>
                            </View>
                        </View>
                    </View>
                    {
                        (this.state.isShowSearch) ? (
                            <View style={{ position: 'absolute', top: 0, left: 0, backgroundColor: 'white' }}>
                                {this.renderListSearch()}
                            </View>
                        ) : null
                    }
                </View>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    map: {
        flex: 1
    },
    bubble: {
        width: 300,
        flexDirection: 'row',
        alignSelf: 'flex-start',
        backgroundColor: OHConfig.OHColor,
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 6,
        borderColor: '#aaaaaa',
        borderWidth: 1,
    },
    arrow: {
        backgroundColor: 'transparent',
        borderWidth: 16,
        borderColor: 'transparent',
        borderTopColor: OHConfig.OHColor,
        alignSelf: 'center',
        marginTop: -32,
        marginBottom: -15,  // Space between Arrow bubble & Pin marker
    },
});

module.exports = OHHomeMap;
AppRegistry.registerComponent('OHHomeMap', () => OHHomeMap);
