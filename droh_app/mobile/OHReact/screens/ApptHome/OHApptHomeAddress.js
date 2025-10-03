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

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHMapCallOut = require('../../component/OHMapCallOut');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

import MapView from 'react-native-maps';
var { GooglePlacesAutocomplete } = require('react-native-google-places-autocomplete');
import Geocoder from 'react-native-geocoder';

const DEFAULT_PADDING = { top: 120, right: 80, bottom: 80, left: 80 };

const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc,

const GOOGLE_MAPS_APIKEY = OHConfig.googleApiKey;
const origin = { latitude: 10.8338229, longitude: 106.6636453 };
const destination = { latitude: 10.812355, longitude: 106.677313 };
const ontheway = { latitude: 10.828080, longitude: 106.675064 };

export default class OHApptHomeAddress extends Component {

    constructor(props) {
        super(props);

        this.myAddress = '';
        this.myLocation = DEFAULT_LOCATION;

        this.region = {             // Location Default : Hospital Hong Duc
            latitude: 10.8338229,
            longitude: 106.6636453,
            latitudeDelta: 0.05,     // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
            longitudeDelta: 0.03
        };

        this.state = {
            markerSearch: null
        };
    }

    componentWillMount() {
        tracker.trackScreenView('Lấy máu tại nhà - Tìm địa chỉ');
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
                    Geocoder.geocodePosition({ lat: position.coords.latitude, lng: position.coords.longitude }).then(res => {
                        console.log("getAddressFromLatLng - data : " + JSON.stringify(res));
                        if (res.length > 0) {
                            this.myAddress = res[0].formattedAddress;
                        }
                    }).catch(err => {
                        console.log("getAddressFromLatLng - err : " + err);
                    });
                }, (error) => {
                    console.log("getCurrentPosition - error : " + JSON.stringify(error));
                    this.myLocation = DEFAULT_LOCATION;
                });
            } catch (error) {
                this.myLocation = DEFAULT_LOCATION;
            }
            this.map.animateToCoordinate(this.myLocation, 500);
        }, 2000);
    }

    componentWillUnmount() {

    }

    onPressNext = () => {
        this.props.parameters.callbackAddress(this.state.markerSearch);
        this.props.navigator.pop();
    }

    // Item Search Press
    onItemGooglePlacesPress = (data, details) => {
        if (details && details.geometry && details.geometry.location) {
            var lat = details.geometry.location.lat;
            var lng = details.geometry.location.lng;

            if (this.markerSearchRef) {
                this.markerSearchRef.hideCallout();  // Hide bubble call out old marker before show new marker .
            }

            let markerSearch = {
                id: 0,
                latlng: { latitude: lat, longitude: lng },
                title: 'Địa chỉ bạn tìm',
                description: details.formatted_address
            };

            this.setState({
                markerSearch: markerSearch
            }, () => {
                this.map.animateToCoordinate(markerSearch.latlng, 500);

                setTimeout(() => {
                    if (this.markerSearchRef) {
                        this.markerSearchRef.showCallout();
                    }
                }, 1000);
            });
        }
    }

    onRegionChangeComplete = (region) => {
        console.log("onRegionChangeComplete : " + JSON.stringify(region));
    }

    onPressMarker = (marker) => {
        this.map.animateToCoordinate(marker.latlng, 500);
    }

    onPressMyLocation = () => {
        if (this.myAddress != '') {
            let markerSearch = {
                id: 0,
                latlng: this.myLocation,
                title: 'Vị trí của bạn',
                description: this.myAddress
            };
            if (this.markerSearchRef) {
                this.markerSearchRef.hideCallout();  // Hide bubble call out old marker before show new marker .
            }
            this.setState({
                markerSearch: markerSearch
            }, () => {
                this.map.animateToCoordinate(markerSearch.latlng, 500);

                setTimeout(() => {
                    if (this.markerSearchRef) {
                        this.markerSearchRef.showCallout();
                    }
                }, 1000);
            });
        } else {
            this.map.animateToCoordinate(this.myLocation, 500);
        }
    }

    render() {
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
                        {
                            (this.state.markerSearch) ? (
                                <MapView.Marker
                                    ref={ref => { this.markerSearchRef = ref; }}
                                    key={this.state.markerSearch.id}
                                    coordinate={this.state.markerSearch.latlng}
                                    onPress={() => this.onPressMarker(this.state.markerSearch)}
                                    image={require('../../image/home/pin_orange.png')}
                                >
                                    <MapView.Callout tooltip={true}>
                                        <OHMapCallOut bubbleStyle={styles.bubble} arrowStyle={styles.arrow}>
                                            <View>
                                                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{this.state.markerSearch.title}</Text>
                                                <Text style={{ color: '#FFF', fontSize: 12 }} numberOfLines={1}>{this.state.markerSearch.description}</Text>
                                            </View>
                                        </OHMapCallOut>
                                    </MapView.Callout>
                                </MapView.Marker>
                            ) : (null)
                        }
                    </MapView>
                    <View style={{ position: 'absolute', right: 10, bottom: 10 }}>
                        <TouchableOpacity onPress={() => { this.onPressMyLocation() }}>
                            <Image style={{ width: 50, height: 50 }} source={require('../../image/home/ic_my_location.png')} />
                        </TouchableOpacity>
                    </View>
                    <GooglePlacesAutocomplete
                        ref={ref => { this.ggplaces = ref; }}
                        placeholder='Nhập địa chỉ'
                        minLength={8} // minimum length of text to search
                        autoFocus={false}
                        fetchDetails={true}
                        onPress={(data, details = null) => { this.onItemGooglePlacesPress(data, details) }}
                        getDefaultValue={() => {
                            return ''; // text input default value
                        }}
                        query={{
                            // available options: https://developers.google.com/places/web-service/autocomplete
                            key: GOOGLE_MAPS_APIKEY,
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
                                top: 0,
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
                        currentLocation={false} // Will add a 'Current location' button at the top of the predefined places list
                        currentLocationLabel="Current location"
                        nearbyPlacesAPI='GooglePlacesSearch' // Which API to use: GoogleReverseGeocoding or GooglePlacesSearch
                        GoogleReverseGeocodingQuery={{
                            // available options for GoogleReverseGeocoding API : https://developers.google.com/maps/documentation/geocoding/intro
                        }}
                        GooglePlacesSearchQuery={{
                            // available options for GooglePlacesSearch API : https://developers.google.com/places/web-service/search
                            rankby: 'distance',
                            types: 'food',
                        }}
                        filterReverseGeocodingByTypes={['locality', 'administrative_area_level_3']} // filter the reverse geocoding results by types - ['locality', 'administrative_area_level_3'] if you want to display only cities
                        enablePoweredByContainer={false}

                        renderRightButton={() =>
                            <TouchableOpacity onPress={() => this.ggplaces.setAddressText('')} style={{ position: 'absolute', top: 18, right: 18 }}>
                                <Image style={{ width: 22, height: 22 }} source={require('../../image/home/ic_delete.png')} />
                            </TouchableOpacity>
                        }
                    />
                </View>
                {
                    (this.state.markerSearch) ? (
                        <View style={{ padding: 20, backgroundColor: 'white' }}>
                            <Button block style={{ backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressNext()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'XÁC NHẬN ĐỊA CHỈ'}</Text>
                            </Button>
                        </View>
                    ) : null
                }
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
        width: 250,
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

