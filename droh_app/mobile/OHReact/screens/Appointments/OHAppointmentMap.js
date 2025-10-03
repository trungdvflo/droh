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
  UIManager
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import NetInfo from "@react-native-community/netinfo";

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHMapCallOut = require('../../component/OHMapCallOut');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

import TimerMixin from 'react-timer-mixin';
import MapView from 'react-native-maps';
var { GooglePlacesAutocomplete } = require('react-native-google-places-autocomplete');

const DEFAULT_PADDING = { top: 120, right: 80, bottom: 80, left: 80 };

const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc,

var OHAppointmentMap = createReactClass({
  lastClickTime: 0,
  mixins: [TimerMixin],
  isShowCalloutMarkerSearch: false,
  itemSpecSelected: null,
  myLocation: DEFAULT_LOCATION,
  locationSearch: DEFAULT_LOCATION,
  markerSearch: null,
  region: {             // Location Default : Hospital Hong Duc
    latitude: 10.8338229,
    longitude: 106.6636453,
    latitudeDelta: 0.05,     // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
    longitudeDelta: 0.03
  },

  getInitialState: function () {
    return {
      isOpenListSpec: false,
      listSpec: [],
      markers: []
    };
  },

  componentWillMount: function () {
    tracker.trackScreenView('Đặt lịch khám - Bản đồ');
    AppEventsLogger.logEvent(FacebookAppEventKeys.DLK_BAN_DO,{note: FacebookAppEventKeys.DLK});
    //--------------------------------------------------------------------------

    if (Platform.OS === 'android') {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }

    //------- GET Specialities List ---------------------------------------------------------------------------------------------
    OHModel.sendMsgToBackend(OHConfig.ohDomain + "/specialities?showAll=1", null, 'GET', (data) => {
      OHModel.ShowFullLog("OHAppointmentMap - componentWillMount - specialities : " + JSON.stringify(data));
      if (data.result && data.one_health_msg && data.one_health_msg.length > 0) {
        let list = data.one_health_msg;
        let listSpec = [];
        listSpec.push({ text: 'Tất cả các chuyên khoa', value: 0 });
        let i = 0;
        for (const item of list) {
          listSpec.push({ text: item.name, value: item._id });
          i++;
        }

        this.setState({
          listSpec: listSpec
        });
      }
    });
  },

  componentDidMount: function () {
    if (Platform.OS === 'android') {
      OHReactToNative.checkLocationAppPermission((result) => {
        if (!result) {
          this.myLocation = DEFAULT_LOCATION;
          this.locationSearch = DEFAULT_LOCATION;
          this.sendMsgToBackendListDoctorByLatLng();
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
          this.sendMsgToBackendListDoctorByLatLng();
        }, (error) => {
          console.log("getCurrentPosition - error : " + JSON.stringify(error));
          this.myLocation = DEFAULT_LOCATION;
          this.locationSearch = DEFAULT_LOCATION;
          this.sendMsgToBackendListDoctorByLatLng();
        });
      } catch (error) {
        this.myLocation = DEFAULT_LOCATION;
        this.locationSearch = DEFAULT_LOCATION;
        this.sendMsgToBackendListDoctorByLatLng();
      }
    }, 2000);
  },

  componentWillUnmount: function () {
    
  },

  componentWillUpdate: function () {
    //LayoutAnimation.easeInEaseOut();
  },

  /*overwriteNavBar: function(){
      let {navigator, parameters} = this.props;
      if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
          var route = navigator.navigationContext.currentRoute;
          route.rightButtonIcon = require("../../image/home/ic_menu_1.png");
          route.onRightButtonPress = this.onRightButtonPress;
      }
  },*/

  // GET list doctor by lat,lng
  sendMsgToBackendListDoctorByLatLng: function () {
    this.ohView.showProgressBar();
    this.setTimeout(() => {
      var url = OHConfig.ohDomain + '/schedules/available';
      var _body = {
        "lat": this.locationSearch.latitude,
        "lng": this.locationSearch.longitude
      };
      OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListDoctorByLatLng);
    }, 200);
  },

  onDataReceivedListDoctorByLatLng: function (responseData) {
    this.ohView.hideProgressBar();
    console.log("OHAppointmentMap - onDataReceivedListDoctorByLatLng : " + JSON.stringify(responseData));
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
            doctorInfo: listDoctor[i]
          };
          listMarker.push(itemMarker);
        }
        this.setState({
          markers: listMarker
        }, () => {
          this.fitAllMarkers();
        });
      } else {
        this.setState({
          markers: []
        }, () => {
          this.fitAllMarkers();
        });
      }
    } else {

    }
  },

  // GET list doctor by lat,lng, speciality
  sendMsgToBackendListDoctorByLatLngSpeciality: function () {
    this.ohView.showProgressBar();
    this.setTimeout(() => {
      var url = OHConfig.ohDomain + '/schedules/available';
      var _body = {
        "lat": this.locationSearch.latitude,
        "lng": this.locationSearch.longitude,
        "speciality": this.itemSpecSelected.value
      };
      OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedListDoctorByLatLngSpeciality);
    }, 200);
  },

  onDataReceivedListDoctorByLatLngSpeciality: function (responseData) {
    this.ohView.hideProgressBar();
    console.log("OHAppointmentMap - onDataReceivedListDoctorByLatLngSpeciality : " + JSON.stringify(responseData));
    if (responseData.result == "true") {
      if (responseData.one_health_msg && responseData.one_health_msg.length > 0) {
        let listDoctor = responseData.one_health_msg;
        let listMarker = [];
        for (let i = 0; i < listDoctor.length; i++) {
          let itemMarker = {
            id: i,
            latlng: { latitude: listDoctor[i].lat, longitude: listDoctor[i].lng },
            title: "BS. " + OHModel.getFullName(listDoctor[i]),
            description: this.itemSpecSelected.text,
            avatar: (listDoctor[i].avatar && listDoctor[i].avatar.url) ? listDoctor[i].avatar.url : "",
            doctorInfo: listDoctor[i]
          };
          listMarker.push(itemMarker);
        }
        this.setState({
          markers: listMarker
        }, () => {
          this.fitAllMarkers();
        });
      } else {
        this.setState({
          markers: []
        }, () => {
          this.fitAllMarkers();
        });
      }
    }
  },

  // Right Button Press
  //onRightButtonPress: function(){

  //},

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

      this.sendMsgToBackendListDoctorByLatLng();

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
        this.props.navigator.push({
          title: marker.title,
          name: 'OHDoctorDetail',
          component: require('../Main/Home/OHDoctorDetail'),
          passProps: {
            parameters: {
              doctor: marker.doctorInfo,
              isFromMap: true,
              mainCallback: this.props.parameters.mainCallback
            }
          },
        });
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

  // Open List Specialities
  onOpenSpecPress: function () {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring); // init effect slide animation

    this.setState({
      isOpenListSpec: !this.state.isOpenListSpec
    });
  },

  // Choice Item Speciality
  onItemSpecPress: function (value, text) {
    NetInfo.fetch().then(state => {
      if (state.isConnected) {
        this.itemSpecSelected = { text: text, value: value };
        this.clearCallOutMarker();
        this.onOpenSpecPress();
        this.sendMsgToBackendListDoctorByLatLngSpeciality();
      } else {
        this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
      }
    });
  },

  clearCallOutMarker: function () {
    for (let i = 0; i < this.state.markers.length; i++) {
      this[`marker + ${i}`].hideCallout();
    }
    console.log('clearCallOutMarker :');
  },

  renderListSpec: function () {
    var arrayData = [];
    var listData = this.state.listSpec;
    for (var i = 0; i < listData.length; i++) {
      let value = listData[i].value;
      let text = listData[i].text;
      let bgColor = { backgroundColor: '#FFF' };
      if (this.itemSpecSelected && this.itemSpecSelected.value == value) {
        bgColor = { backgroundColor: '#CCC' };
      }
      arrayData.push(
        <TouchableOpacity key={listData[i].value} onPress={() => { this.onItemSpecPress(value, text) }}>
          <Text style={[bgColor,
            {
              width: widthScreen,
              paddingHorizontal: OHConfig.marginHorizontalApp,
              paddingVertical: 10,
              color: OHConfig.textColor,
              fontSize: 14
            }]} >{listData[i].text}</Text>
        </TouchableOpacity>
      );
    }
    console.log("renderListSpec() + " + arrayData.length);
    return (
      <View style={{ paddingVertical: 10 }}>
        {arrayData}
      </View>
    );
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
    // this.map.animateToCoordinate(this.myLocation, 500);
    this.locationSearch = this.myLocation;
    this.sendMsgToBackendListDoctorByLatLng();
  },

  render() {
    console.log("render() + " + JSON.stringify(this.state.listSpec));
    var heightBox = this.state.isOpenListSpec ? { height: 300 } : { height: 0 };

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
            showsMyLocationButton={false}
          >
            {this.state.markers.map((marker, i) => (
              <MapView.Marker
                ref={ref => { this[`marker + ${i}`] = ref; }}
                key={marker.id}
                coordinate={marker.latlng}
                onPress={() => this.onPressMarker(marker)}
                image={require('../../image/home/pin_blue.png')}
              >
                <MapView.Callout tooltip={true} onPress={() => { this.onCallOutPress(marker) }}>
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
                          source={(marker.avatar != '') ? { uri: marker.avatar } : require('../../image/avatar/ic_doctor6.png')} />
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
                    <OHMapCallOut bubbleStyle={styles.bubble} arrowStyle={styles.arrow}>
                      <View>
                        <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{this.markerSearch.title}</Text>
                        <Text style={{ color: '#FFF', fontSize: 12 }} numberOfLines={1}>{this.markerSearch.description}</Text>
                      </View>
                    </OHMapCallOut>
                  </MapView.Callout>
                </MapView.Marker>
              ) : (null)
            }
          </MapView>
          <View style={{
            position: 'absolute',
            right: 10,
            bottom: 80
          }}>
            <TouchableOpacity onPress={() => { this.onPressMyLocation() }}>
              <Image style={{ width: 50, height: 50 }} source={require('../../image/home/ic_my_location.png')} />
            </TouchableOpacity>
          </View>
          <View style={{
            position: 'absolute',
            left: 0,
            bottom: 20,
            width: widthScreen,
            alignItems: 'center',
          }}>

            <View style={{
              backgroundColor: '#FFF',
              width: widthScreen - 20,
              borderWidth: 1,
              borderRadius: 5,
              borderColor: OHConfig.borderColor
            }}>

              <View style={{
                height: 50,
                alignItems: 'center',
                justifyContent: 'center',
                borderBottomWidth: 1,
                borderColor: OHConfig.borderColor,
                marginBottom: 2
              }}>
                <TouchableOpacity onPress={() => { this.onOpenSpecPress() }}>
                  <View style={{ flexDirection: 'row' }}>
                    <View style={{ width: widthScreen - 80, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 }}>
                      <Text numberOfLines={1} style={{ color: OHConfig.textColor, fontSize: 14 }}>
                        {(this.itemSpecSelected) ? ('CHUYÊN KHOA: ' + this.itemSpecSelected.text) : 'CHUYÊN KHOA'}
                      </Text>
                    </View>
                    <View>
                      <Image style={{ width: 25, height: 25 }} source={
                        (this.state.isOpenListSpec ? require('../../image/home/ic_down.png') : require('../../image/home/ic_up.png'))
                      } />
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
              <View style={heightBox}>
                <ScrollView style={{ marginBottom: 5 }}>
                  {this.renderListSpec()}
                </ScrollView>
              </View>

            </View>
          </View>
          <GooglePlacesAutocomplete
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
              // available options: https://developers.google.com/places/web-service/autocomplete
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

module.exports = OHAppointmentMap;
AppRegistry.registerComponent('OHAppointmentMap', () => OHAppointmentMap);
