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
    ListView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import NetInfo from "@react-native-community/netinfo";
import OHMapDirections from '../../component/OHMapDirections';
import Communications from 'react-native-communications';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHMapCallOut = require('../../component/OHMapCallOut');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

import MapView from 'react-native-maps';

const DEFAULT_PADDING = { top: 120, right: 80, bottom: 80, left: 80 };

const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc,

const GOOGLE_MAPS_APIKEY = OHConfig.googleApiKey;


export default class OHApptHomeMap extends Component {

    constructor(props) {
        super(props);

        this.shipperData = this.props.parameters.shipperData;

        this.ontheway = { latitude: 10.828080, longitude: 106.675064 };
        this.destination = { latitude: parseFloat(this.shipperData.lat), longitude: parseFloat(this.shipperData.lng) };

        this.timerId = null;
        this.lastClickTime = 0;
        this.myLocation = DEFAULT_LOCATION;
        this.region = {             // Location Default : Hospital Hong Duc
            latitude: 10.8338229,
            longitude: 106.6636453,
            latitudeDelta: 0.05,     // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
            longitudeDelta: 0.03
        };

        this.state = {
            driverPhone: '1234567890',
            markers: [{
                id: 1,
                latlng: this.ontheway,
                title: 'Nhân viên',
                description: 'Đang trên đường đến lấy máu',
                avatar: ''
            }, {
                id: 2,
                latlng: this.destination,
                title: 'Người dùng',
                description: 'Địa điểm người dùng',
                avatar: ''
            }]
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Lấy máu tại nhà - Bản đồ');
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_BAN_DO, { note: FacebookAppEventKeys.LMTN })
        //-------------------------------------------------------------------------
    }

    componentDidMount() {
        if (Platform.OS === 'android') {
            OHReactToNative.checkLocationAppPermission((result) => {
                if (!result) {
                    this.myLocation = DEFAULT_LOCATION;
                }
            });
        }
        //-----------------------------------------------------------------------------------------
        setTimeout(() => {
            try {
                navigator.geolocation.getCurrentPosition((position) => {
                    console.log("getCurrentPosition - finish : " + JSON.stringify(position));
                    this.myLocation = { latitude: position.coords.latitude, longitude: position.coords.longitude };
                    //------------------------------------------------------------------------------------------------
                    let newRegion = {             // Location Default : Hospital Hong Duc
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        latitudeDelta: 0.05,     // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
                        longitudeDelta: 0.03
                    };
                    this.region = newRegion;
                    //------------------------------------------------------------------------------------------------

                }, (error) => {
                    console.log("getCurrentPosition - error : " + JSON.stringify(error));
                    this.myLocation = DEFAULT_LOCATION;
                });
            } catch (error) {
                this.myLocation = DEFAULT_LOCATION;
            }

            // this.fitAllMarkers();
            this.getLocationTracking();

            this.timerId = setInterval(() => {
                this.getLocationTracking();
            }, 15000);
        }, 2000);
    }

    componentWillUnmount() {
        if (this.timerId) {
            clearInterval(this.timerId);
        }
    }

    getLocationTracking = () => {
        var url = OHConfig.ohDomainTakeBlood + '/take_blood/locus/shipper/location/' + this.shipperData.shipper;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onReceivedLocationTracking);
    }

    onReceivedLocationTracking = (responseData) => {
        if (responseData.result == "true" && responseData.one_health_msg) {
            let resData = responseData.one_health_msg;
            this.ontheway = {
                latitude: resData.lat,
                longitude: resData.lng
            }
            let arrMarker = this.state.markers;
            for (let i in arrMarker) {
                if (i == 0) {
                    arrMarker[i].latlng = this.ontheway;
                    break; //Stop this loop, we found it!
                }
            }
            this.setState({
                markers: arrMarker
            }, () => {
                this.fitAllMarkers();
            });
        } else {

        }
    }

    onPressCallout = (marker) => {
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
    }

    onRegionChangeComplete = (region) => {
        console.log("onRegionChangeComplete : " + JSON.stringify(region));
        this.region = region;
    }

    clearCallOutMarker = () => {
        for (let i = 0; i < this.state.markers.length; i++) {
            this[`marker + ${i}`].hideCallout();
        }
    }

    fitAllMarkers = () => {
        let mk = this.state.markers;
        let listMarker = [];
        for (let i = 0; i < mk.length; i++) {
            let item = {
                latitude: mk[i].latlng.latitude,
                longitude: mk[i].latlng.longitude
            };
            listMarker.push(item);
        }
        if (listMarker.length > 1) {
            this.map.fitToCoordinates(listMarker, {
                edgePadding: DEFAULT_PADDING,
                animated: true,
            });
        }
    }

    onPressMarker = (marker) => {
        this.map.animateToCoordinate(marker.latlng, 500);
    }

    onPressMyLocation = () => {
        this.map.animateToCoordinate(this.myLocation, 500);
    }

    onPressPhoneCall = () => {
        Communications.phonecall(this.state.driverPhone, true);
    }

    onPressPhoneChat = () => {
        Communications.textWithoutEncoding(this.state.driverPhone, '');
    }

    render() {
        let shipperInfo = this.shipperData.shipper_info;
        let vehicle = (shipperInfo && shipperInfo.shipper_info && shipperInfo.shipper_info.vehicle) ? shipperInfo.shipper_info.vehicle : null;
        let license_plate = (vehicle && vehicle.license_plate) ? vehicle.license_plate.toUpperCase() : '';
        let fullname = OHModel.getFullName(shipperInfo);
        let avatar = (shipperInfo && shipperInfo.avatar && shipperInfo.avatar.url) ? shipperInfo.avatar.url : '';
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={styles.container}>
                    <MapView
                        provider={MapView.PROVIDER_GOOGLE}
                        ref={ref => { this.map = ref; }}
                        style={styles.map}
                        region={this.region}
                        onRegionChangeComplete={(region) => { this.onRegionChangeComplete(region) }}
                        showsUserLocation={false}
                        showsCompass={false}
                        showsMyLocationButton={false}>
                        {this.state.markers.map((marker, i) => (
                            <MapView.Marker
                                ref={ref => { this[`marker + ${i}`] = ref; }}
                                key={marker.id}
                                coordinate={marker.latlng}
                                onPress={() => this.onPressMarker(marker)}
                                image={marker.id == 1 ? require('../../image/home/pin_blood.png') : require('../../image/home/pin_orange.png')}
                            >
                                <MapView.Callout tooltip={true} onPress={() => { this.onPressCallout(marker) }}>
                                    <OHMapCallOut bubbleStyle={styles.bubble} arrowStyle={styles.arrow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>{marker.title}</Text>
                                            <Text style={{ color: '#FFF', fontSize: 12 }} numberOfLines={1}>{marker.description}</Text>
                                        </View>
                                    </OHMapCallOut>
                                </MapView.Callout>
                            </MapView.Marker>
                        ))}
                        <OHMapDirections
                            origin={this.ontheway}
                            destination={this.destination}
                            apikey={GOOGLE_MAPS_APIKEY}
                            strokeWidth={6}
                            strokeColor={OHConfig.OHColor}
                        />
                    </MapView>
                    <View style={{ position: 'absolute', right: 10, bottom: 10 }}>
                        <TouchableOpacity onPress={() => { this.onPressMyLocation() }}>
                            <Image style={{ width: 50, height: 50 }} source={require('../../image/home/ic_my_location.png')} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{ width: widthScreen, backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingTop: 10, paddingBottom: 20 }}>
                        <TouchableOpacity style={{ height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: OHConfig.OHColor, justifyContent: 'center', alignItems: 'center' }}>
                            <Image style={{ width: 48, height: 48, borderRadius: 24 }} resizeMode={'cover'} source={(avatar != '') ? { uri: avatar } : require('../../image/avatar/ic_avatar1.png')} />
                        </TouchableOpacity>
                        <View style={{ flex: 1, flexDirection: 'column', marginHorizontal: 10 }}>
                            <Text style={{ color: OHConfig.textColor, fontSize: 16, fontWeight: 'bold' }}>{license_plate}</Text>
                            <Text style={{ color: OHConfig.textColor, fontSize: 14 }} numberOfLines={1} >{fullname}</Text>
                        </View>
                        <TouchableOpacity onPress={() => this.onPressPhoneCall()}>
                            <Icon name="md-call" style={{ fontSize: 40, width: 50, color: OHConfig.secondTextColor }} />
                        </TouchableOpacity>
                        <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => this.onPressPhoneChat()}>
                            <Icon name="md-chatboxes" style={{ fontSize: 40, width: 50, color: OHConfig.secondTextColor }} />
                        </TouchableOpacity>
                    </View>
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    map: {
        flex: 1
    },
    bubble: {
        width: 200,
        flexDirection: 'row',
        alignSelf: 'flex-start',
        backgroundColor: OHConfig.OHColor,
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 6,
        borderColor: '#fff',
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

