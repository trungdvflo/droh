import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    Linking
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner, ListItem, CheckBox } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import StarRating from 'react-native-star-rating';
import MapView from 'react-native-maps';
import Slideshow from 'react-native-slideshow';
import OHFitnessRateDetail from './OHFitnessRateDetail';
import OHFitnessTrainingSchedule from './OHFitnessTrainingSchedule';
import call from 'react-native-phone-call';

var OHReactToNative = require('../../native/OHReactToNative');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');
var OHMapCallOut = require('../../component/OHMapCallOut');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

const DEFAULT_PADDING = { top: 120, right: 80, bottom: 80, left: 80 };
const DEFAULT_LOCATION = { latitude: 10.8338229, longitude: 106.6636453 }; // Location Default : Hospital Hong Duc,

var OHFitnessRoomDetail = createReactClass({

    mixins: [TimerMixin],
    region: {                       // Location Default : Hospital Hong Duc
        latitude: 10.8338229,
        longitude: 106.6636453,
        latitudeDelta: 0.01,        // ZOOM : 0.5 = city, 0.05 = district, 0.01 = street
        longitudeDelta: 0.01
    },

    getInitialState: function () {
        return {
            isLike: false,
            dataSource: [],
            position: 0,
            interval: null
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_CHI_TIET_PHONG_TAP,{note:FacebookAppEventKeys.MH + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('DrFitness - Màn hình chi tiết phòng tập');
        //---------------------------------------------------------------------------
        this.overwriteNavBar();
        this.setState({
            interval: setInterval(() => {
                this.setState({
                    position: this.state.position === this.state.dataSource.length - 1 ? 0 : this.state.position + 1
                });
            }, 10000)
        });
    },

    componentDidMount: function () {
        let data1 = {};
        data1.url = "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg";
        let temp = [];
        temp.push(data1);

        let data2 = {};
        data2.url = "http://www.cfyc.com.vn/images_server/themes/celebration/img/club/desktop/hcmc/TDC/phong-tap-gym-thu-duc-tphcm.jpg";
        temp.push(data2);

        let data3 = {};
        data3.url = "https://gymlocal.vn/wp-content/uploads/phong-tap-gym-quan-ha-dong.jpg";
        temp.push(data3);
        this.setState({
            dataSource: temp
        })
    },

    componentWillUnmount: function () {

    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            if (this.state.isLike) {
                route.rightButtonIcon = require("../../image/newfeedpage/ic_heart_red.png");
            } else {
                route.rightButtonIcon = require("../../image/newfeedpage/ic_heart_gray.png");
            }
            route.onRightButtonPress = this.onRightButtonPress;
            if (parameters && parameters.fromScreen) {
                if (parameters.fromScreen == "FitnessMain") {
                    navigator.replaceAtIndex(route, 1);
                } else if (parameters.fromScreen == "FitnessRoomLike") {
                    navigator.replaceAtIndex(route, 2);
                }
            }
        }
    },

    onRightButtonPress: function () {
        this.setState({
            isLike: !this.state.isLike
        }, () => {
            this.overwriteNavBar();
        });
    },

    onPressBanner: function () {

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

    showErrorMessageOpenMaps: function (mapsName) {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Thông báo",
            "Thiết bị của bạn chưa cài đặt " + mapsName + ".",
            ["ĐỒNG Ý"],
            (selectedIndex) => {
                if (selectedIndex == 0) {

                }
            }
        );}
    },

    onPressDirection: function () {
        let Me = this;
        let source = "10.842629, 106.655508";
        let destiny = DEFAULT_LOCATION.latitude + ',' + DEFAULT_LOCATION.longitude;

        if (Platform.OS === 'ios') {
            let mapLink = `http://maps.apple.com/?saddr=${source}&daddr=${destiny}`;
            Linking.canOpenURL('http://maps.apple.com/').then((result) => {
                if (result) {
                    Linking.openURL(mapLink).catch(err => console.error('Error open maps', err));
                } else {
                    Me.showErrorMessageOpenMaps('Apple Maps');
                }
            }).catch(() => {
                Me.showErrorMessageOpenMaps('Apple Maps');
            });
        } else {
            let mapLink = `http://maps.google.com/maps?saddr=${source}&daddr=${destiny}`;
            Linking.canOpenURL('http://maps.google.com/maps').then((result) => {
                if (result) {
                    Linking.openURL(mapLink).catch(err => console.error('Error open maps', err));
                } else {
                    Me.showErrorMessageOpenMaps('Google Maps');
                }
            }).catch(() => {
                Me.showErrorMessageOpenMaps('Google Maps');
            });
        }
    },

    onPressCallFitnessRoom: function () {
        const args = {
            number: '19001851', // String value with the number to call
            prompt: false // Optional boolean property. Determines if the user should be prompt prior to the call
        };
        call(args).catch(console.error);
    },

    onPressRateDetail: function () {
      this.props.navigator.push({
          title: "Danh sách đánh giá",
          name: 'OHFitnessRateDetail',
          component: OHFitnessRateDetail,
          passProps: {
              parameters: {

              }
          },
      });
    },

    onPressMarker: function (marker) {
        this.map.animateToCoordinate(marker.latlng, 500);
    },

    onRegionChangeComplete: function (region) {
        console.log("onRegionChangeComplete : " + JSON.stringify(region));
        // if (this.placeMarker) {
        //     this.placeMarker.showCallout();
        // }
    },

    render() {

        //
        let marker = {
            id: 0,
            latlng: DEFAULT_LOCATION,
            title: "DrFitness - Amazing Health",
            description: "Gym, Yoga, Dance",
            image: "http://drfitness.vn/wp-content/uploads/2017/10/slice1.jpg",
            avgRate: 4,
            countRate: 18
        };

        return (
            <OHView useAlertBar={false} ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={styles.wrappScrollItem}>
                            <Slideshow
                                dataSource={this.state.dataSource}
                                position={this.state.position}
                                onPositionChanged={position => this.setState({ position })}
                                height={(widthScreen / 2)}
                                width={widthScreen}
                                scrollEnabled={false}
                                onPress={this.onPressBanner} />
                        </View>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'THÔNG TIN PHÒNG TẬP'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', padding: 20 }}>
                            <Text style={{ color: OHConfig.textColor }} numberOfLines={1}>{'DrFitness'}</Text>
                            <Text style={{ color: OHConfig.textColor }} numberOfLines={1}>{'Gym, Yoga, Dance, EMS, Sauna, ...'}</Text>
                            <Text style={{ color: OHConfig.textColor, fontSize: 14 }} numberOfLines={1}>{'32/2 Thong nhat, P10, Q.Go vap'}</Text>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'ĐÁNH GIÁ'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginVertical: 12 }}>
                            <StarRating
                                disabled={true}
                                maxStars={5}
                                rating={4}
                                starColor={'gold'}
                                emptyStarColor={'gold'}
                                starSize={24}
                                starStyle={{ marginRight: 5 }}
                            />
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'('}</Text>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{34}</Text>
                            <Image style={{ width: 12, height: 12 }} source={require('../../image/avatar/ic_avatar1.png')} />
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{')'}</Text>
                            <Text style={{ flex: 1 }}></Text>
                            <TouchableOpacity onPress={() => { this.onPressRateDetail() }}>
                                <Text style={{ color: OHConfig.OHColor, fontSize: 14 }}>{"XEM CHI TIẾT"}</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'TIỆN ÍCH'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', paddingHorizontal: 20 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Image style={{ width: 50, height: 50 }} source={require('../../image/home/ic_car.png')} />
                                <Text style={{ color: OHConfig.textColor, marginLeft: 5, tintColor: '#ccc' }} numberOfLines={1}>{'Bãi đậu xe'}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Image style={{ width: 50, height: 50 }} source={require('../../image/home/ic_car.png')} />
                                <Text style={{ color: OHConfig.textColor, marginLeft: 5 }} numberOfLines={1}>{'Khăn tập'}</Text>
                            </View>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'GIỚI THIỆU'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', padding: 20 }}>
                            <Text>{'Đã thành lập được 5 năm'}</Text>
                            <Text>{'Thiết bị hiện đại'}</Text>
                            <Text>{'Phòng tập sang trọng, thoáng mát'}</Text>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'ĐỊA ĐIỂM'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column', padding: 20, height: 300 }}>
                            <Text style={{ color: OHConfig.textColor, fontSize: 14, marginBottom: 5 }} numberOfLines={1}>{'32/2 Thong nhat, P10, Q.Go vap'}</Text>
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
                                <MapView.Marker
                                    ref={ref => { this.placeMarker = ref }}
                                    coordinate={marker.latlng}
                                    onPress={() => this.onPressMarker(marker)}
                                    image={require('../../image/home/pin_gym.png')}
                                >
                                    <MapView.Callout tooltip={true} onPress={() => { }}>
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
                            </MapView>
                            <View style={{ flexDirection: 'row', marginTop: 10 }}>
                                <Button block style={{ flex: 1, backgroundColor: OHConfig.OHColor, marginRight: 5 }} onPress={() => this.onPressDirection()}>
                                    <Text style={{ color: 'white' }}>{'Chỉ đường'}</Text>
                                </Button>
                                <Button block style={{ flex: 1, backgroundColor: OHConfig.OHColor, marginLeft: 5 }} onPress={() => this.onPressCallFitnessRoom()}>
                                    <Text style={{ color: 'white' }}>{'Gọi phòng tập'}</Text>
                                </Button>
                            </View>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <Button block style={{
                    marginHorizontal: OHConfig.marginHorizontalApp,
                    marginVertical: OHConfig.marginHorizontalApp,
                    backgroundColor: OHConfig.OHColor
                }} onPress={() => this.onPressMySchedule()}>
                    <Text style={{ color: 'white' }}>{'XEM LỊCH TẬP'}</Text>
                </Button>
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    title: {
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 10, color: '#7f7f7f',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        fontSize: 14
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
    wrappScrollItem: {
        height: (widthScreen / 2),
        width: widthScreen,
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor,
        overflow: 'hidden',
        backgroundColor: 'white',
    },
});

module.exports = OHFitnessRoomDetail;
AppRegistry.registerComponent('OHFitnessRoomDetail', () => OHFitnessRoomDetail);
