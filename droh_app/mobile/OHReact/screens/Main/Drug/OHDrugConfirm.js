import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHDrugOrderDetail from './OHDrugOrderDetail';

import RNFetchBlob from 'react-native-fetch-blob';
import ImageResizer from 'react-native-image-resizer';
import Geocoder from 'react-native-geocoder';
import OHGeocoder from '../../../component/OHGeocoder';

var OHButtonConfirm = require('../../../component/OHButtonConfirm');
var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHModel = require('../../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHDrugConfirm extends Component {

    constructor(props) {
        super(props);
        this.lat = 0;
        this.lng = 0;
        this.state = {
            disableConfirm: false,
            user: null
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DHTDT_XAC_NHAN,{note:FacebookAppEventKeys.DHTDT})
        tracker.trackScreenView('Đặt hàng theo đơn thuốc - Xác nhận');
        //-----------------------------------------------------------------------
    }

    componentDidMount() {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            let user = {
                first_name: firstname,
                last_name: lastname,
                username: username,
                sex: sex,
                birthday: birthday,
                email: email,
                address: address,
                ward: parseInt(ward),
                district: parseInt(district),
                province: parseInt(province)
            };
            this.setState({
                user: user
            });
        });

        let address = this.props.parameters.address;
        console.log("getLatLngFromAddress: " + JSON.stringify(address));
        Geocoder.geocodeAddress(address).then(res => {
            console.log("1 - getLatLngFromAddress - data : " + JSON.stringify(res));
            if (res.length > 0) {
                this.lat = parseFloat(res[0].position.lat.toFixed(7));
                this.lng = parseFloat(res[0].position.lng.toFixed(7));
            } else {
                this.getLocationFromAPI();
            }
            this.ohView.hideProgressBar();
        }).catch(err => {
            console.log("1 - getLatLngFromAddress - err : " + err);
            this.ohView.hideProgressBar();
            this.getLocationFromAPI();
        });
    }

    componentWillUnmount() {

    }

    getLocationFromAPI = () => {
        let { address } = this.props.parameters;
        OHGeocoder.init(OHConfig.googleApiKey, { language: "en" });
        OHGeocoder.from(address).then((json) => {
            console.log('2 - getLatLngFromAddress - data : ' + JSON.stringify(json));
            if (json && json.results && json.results.length > 0 && json.results[0].geometry && json.results[0].geometry.location) {
                let location = json.results[0].geometry.location;
                this.lat = parseFloat(location.lat.toFixed(7));
                this.lng = parseFloat(location.lng.toFixed(7));
            }
        }).catch(error => {
            console.log("2 - getLatLngFromAddress - err : " + err);
        });
    }

    closeForm = () => {
        this.props.navigator.popToTop();
    }

    gotoDetail = (_id) => {
        this.props.navigator.push({
            title: "Chi tiết đơn hàng",
            name: 'OHDrugOrderDetail',
            component: OHDrugOrderDetail,
            passProps: {
                parameters: {
                    id: _id,
                    callbackDrug: this.closeForm
                }
            }
        });
    }

    uploadImage = async (files, url) => {
        console.log("uploadImage : " + url);
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            RNFetchBlob.fetch('POST', url, { 'Content-Type': 'multipart/form-data', "oh_token": result }, files)
                .uploadProgress((written, total) => {
                    console.log('uploaded', written / total);
                })
                .progress((received, total) => {
                    console.log('progress', received / total);
                })
                .then((resp) => {
                    this.ohView.hideProgressBar();
                    let rsData = JSON.parse(resp.data);
                    if (rsData && rsData.result && rsData.result == 'true') {
                        AppEventsLogger.logEvent(FacebookAppEventKeys.NHA_THUOC_DTT_THANH_CONG,{note:FacebookAppEventKeys.DTT}) 
                        tracker.trackEvent('Nhà thuốc', 'Đặt toa thuốc thành công');
                        if(this.ohView !== null){
            this.ohView.showAlertView(
                            "Thành công",
                            "Bạn đã đặt giao hàng theo toa thuốc thành công.",
                            ["XEM CHI TIẾT", "ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) {
                                    let _id = ((rsData.one_health_msg && rsData.one_health_msg._id) ? rsData.one_health_msg._id : '');
                                    this.gotoDetail(_id);
                                } else if (selectedIndex == 1) {
                                    this.props.navigator.popToTop();
                                }
                            },
                            false,
                            null,
                            true
                        );}
                    } else {
                        let mess = 'Không thể kết nối đến hệ thống!';
                        if (rsData && rsData.error && rsData.error.message && (typeof rsData.error.message === 'string')) {
                            mess = rsData.error.message;
                        }
                        if (this.ohView) {
                    this.ohView.showAlert("Thông báo", mess, ["ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) { }
                            }
                        );}
                    }
                })
                .catch((err) => {
                    console.log('error ', err);
                    this.ohView.hideProgressBar();
                    if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );}
                });
        }
    }

    uploadData = (url) => {
        let { images } = this.props.parameters;
        if (images && images.length > 0) { // image
            var files = [];
            //Resize
            var imagesResize = [];
            for (var i in images) {
                var filePath = images[i].uri ? images[i].uri : images[i].path;
                var widthResize = 750;
                var widthImage = (images[i] != null && images[i].width != null) ? images[i].width : 750;
                var heightImage = (images[i] != null && images[i].height != null) ? images[i].height : 1334;
                var heightResize = (widthResize * heightImage) / widthImage;

                ImageResizer.createResizedImage(filePath, widthResize, heightResize, 'PNG', 100).then((response) => {
                    imagesResize.push(response);
                    if (imagesResize.length == images.length) {
                        files = imagesResize.map((file) => {
                            var genUUID = OHModel.generateUUID();
                            var data = file.path ? RNFetchBlob.wrap(file.path) : ((file.uri) ? RNFetchBlob.wrap(file.uri) : "");
                            return {
                                name: 'file',
                                filename: genUUID + '.png',
                                data: data
                            }
                        });
                        this.uploadImage(files, url);
                    }
                }).catch((err) => {
                    imagesResize.push([]);
                    if (imagesResize.length == images.length) {
                        files = imagesResize.map((file) => {
                            var genUUID = OHModel.generateUUID()
                            var data = file.path ? RNFetchBlob.wrap(file.path) : ((file.uri) ? RNFetchBlob.wrap(file.uri) : "");
                            return {
                                name: 'file',
                                filename: genUUID + '.png',
                                data: data
                            }
                        });
                        this.uploadImage(files, url);
                    }
                });
            }
        } else {
            this.postDataNoImage(url);
        }
    }

    postDataNoImage = (url) => {
        var method = 'POST';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, method, (response) => this.receivedAddData(response));
    }

    receivedAddData = (response) => {
        this.ohView.hideProgressBar();

        if (response.result == "true") {
            AppEventsLogger.logEvent(FacebookAppEventKeys.NHA_THUOC_DTT_THANH_CONG,{note:FacebookAppEventKeys.DTT})
            tracker.trackEvent('Nhà thuốc', 'Đặt toa thuốc thành công');
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thành công",
                "Bạn đã đặt giao hàng theo toa thuốc thành công.",
                ["XEM CHI TIẾT", "ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        let _id = ((response.one_health_msg && response.one_health_msg._id) ? response.one_health_msg._id : '');
                        this.gotoDetail(_id);
                    } else if (selectedIndex == 1) {
                        this.props.navigator.popToTop();
                    }
                },
                false,
                null,
                true
            );}
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    }

    sendMsgToBackendConfirm = () => {
        this.ohView.showProgressBar();
        let { address, province, district, ward, note, listDrug } = this.props.parameters;
        let addressId = {
            "wardId": ward.toString(),
            "districtId": district.toString(),
            "provinceId": province.toString()
        }
        let info = {
            "first_name": this.state.user.first_name ? this.state.user.first_name : "",
            "last_name": this.state.user.last_name ? this.state.user.last_name : "",
            "phone": this.state.user.username ? this.state.user.username : "",
            "sex": this.state.user.sex ? this.state.user.sex : "",
            "birthday": this.state.user.birthday ? this.state.user.birthday : "",
            "email": this.state.user.email ? this.state.user.email : "",
            "address": this.state.user.address ? this.state.user.address : "",
            "ward": this.state.user.ward ? this.state.user.ward.toString() : "",
            "district": this.state.user.district ? this.state.user.district.toString() : "",
            "province": this.state.user.province ? this.state.user.province.toString() : ""
        };
        let latlng = {
            "lat": this.lat,
            "lng": this.lng
        }
        let url = OHConfig.ohDomain + '/api/prescription?drugList=' + encodeURIComponent(JSON.stringify(listDrug)) + '&latlng=' + encodeURIComponent(JSON.stringify(latlng)) + '&note=' + encodeURIComponent(note) + '&address=' + encodeURIComponent(address) + '&info=' + encodeURIComponent(JSON.stringify(info)) + '&addressId=' + encodeURIComponent(JSON.stringify(addressId));
        this.uploadData(url);
    }

    onPressNext = () => {
        if (this.state.disableConfirm == false) {
            this.setState({
                disableConfirm: true
            }, () => {
                this.sendMsgToBackendConfirm();
            });
        }
    }

    renderImage = () => {
        let { images } = this.props.parameters;
        if(images && images.length == 0){
            return null;
        }

        var arrItem = [];
        for (let i = 0; i < images.length; i++) {
            let url = images[i].uri ? images[i].uri : images[i].path;
            arrItem.push(
                <View style={{ width: 140, height: 100, borderRadius: 10, overflow: 'hidden', marginRight: 10 }}>
                    <Image style={{ width: 140, height: 100 }} resizeMode={'cover'} source={{ uri: url }} />
                </View>
            );
        }
        return (
            <View style={{ flexDirection: 'column' }}>
                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'HÌNH ẢNH TOA THUỐC'}</Text>
                <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                    <View style={{ margin: 20, flexDirection: 'row' }}>
                        {arrItem}
                    </View>
                </ScrollView>
            </View>
        );
    }

    renderItemDrug = (item, index) => {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{(index + 1)}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{item.name}</Text>
                <Text style={{ width: 80, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{item.quantity}</Text>
            </View>
        );
    }

    renderListDrug = () => {
        let view = [];
        let index = 0;
        let data = this.props.parameters.listDrug;
        if (data && data.length == 0) {
            return null;
        }

        data.forEach(element => {
            view.push(this.renderItemDrug(element, index));
            index++;
        });
        return (
            <View style={{ flexDirection: 'column' }}>
                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor, marginBottom: 10, backgroundColor: OHConfig.backgroundColor }}>{'THUỐC NGOÀI TOA'}</Text>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                    <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'STT'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên thuốc'}</Text>
                    <Text style={{ width: 80, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Số lượng'}</Text>
                </View>
                {view}
            </View>
        );
    }

    render() {
        let name = "";
        let phone = "";
        let sex = "";
        let old = "";
        if (this.state.user) {
            name = OHModel.getFullName(this.state.user);
            phone = this.state.user.username ? this.state.user.username : "";
            sex = this.state.user.sex ? OHModel.getNameSex(this.state.user.sex) : "";
            old = this.state.user.birthday ? OHModel.getYearOld(this.state.user.birthday) : "";
        }
        let { address, note } = this.props.parameters;

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingBottom: 20 }}>
                        {this.renderImage()}
                        {this.renderListDrug()}
                        <View style={{ flexDirection: 'column' }} >
                            <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'THÔNG TIN NGƯỜI ĐẶT'}</Text>
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <Icon name="md-person" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{name}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                                <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{sex}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                                <Icon name="md-calendar" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{old}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5, marginBottom: 10 }}>
                                <Icon name="md-call" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{phone}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'column' }} >
                            <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'ĐỊA CHỈ GIAO HÀNG'}</Text>
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                <Icon name="md-pin" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{address}</Text>
                            </View>
                        </View>
                        {
                            (note != '') ? (
                                <View style={{ flexDirection: 'column' }} >
                                    <Text style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor, color: OHConfig.secondTextColor, fontSize: 14 }}>{'GHI CHÚ'}</Text>
                                    <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                        <Icon name="md-document" style={styles.icon} />
                                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{note}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                    </View>
                </ScrollView>
                <View style={{ padding: 20, backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                    <OHButtonConfirm disabled={this.state.disableConfirm} textColor={'white'} text={'XÁC NHẬN'} style={{ backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor) }} onPress={() => this.onPressNext()} />
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor,
    },
});
