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
    TextInput
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Button, Spinner, Switch } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-community/async-storage';

import ImagePicker from 'react-native-image-crop-picker';
import RNFetchBlob from 'react-native-fetch-blob';
import ImageResizer from 'react-native-image-resizer';

var OHSocialNetworkViewPhoto = require('../Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

const DEFAULT_WEIGHT = 100;

export default class OHHealthTrackingFoodsAdd extends Component {

    constructor(props) {
        super(props);

        this.state = {
            itemData: null,
            weight: '100',
            mealText: '',
            mealValue: '',
            images: []
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_THEM_AN_UONG,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Thêm ăn uống');
        //--------------------------------------------------------------

        let meal = this.props.parameters.meal;
        this.setState({
            mealValue: meal.value,
            mealText: meal.text
        })
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    onPressSave = () => {
        this.ohView.showProgressBar();
        setTimeout(() => {
            this.addData();
        }, 500);
    }

    addData = () => {
        let mess = '';
        if (this.state.weight == '') {
            mess = 'Vui lòng nhập khẩu phần ăn!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.weight);
            if (result == false) {
                mess = 'Vui lòng nhập khẩu phần là số nguyên!';
            } else {
                let weight = parseInt(this.state.weight);
                if (weight <= 0) {
                    mess = 'Vui lòng nhập khẩu phần ăn là số dương!';
                }
            }
        }
        if (mess != '') {
            this.ohView.hideProgressBar();
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", mess, ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
            return;
        }

        let meal = this.state.mealValue;
        let foodId = this.props.parameters.data._id;
        let wei = this.state.weight;

        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/food/eating?type=' + meal + '&food=' + foodId + '&ration=' + wei;
        this.uploadData(url);
    }

    postDataNoImage = (url) => {
        var method = 'POST';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, method, (response) => this.receivedAddData(response));
    }

    receivedAddData = (response) => {
        if (response.result == "true") {
            if (this.props.parameters.mainCallback) {
                this.props.parameters.mainCallback();
            }
            if (this.props.parameters.detailCallback) {
                this.props.parameters.detailCallback();
            }
            this.props.navigator.pop();
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    }

    uploadData = (url) => {
        let images = this.state.images;
        if (images.length > 0) { // image
            var files = [];
            //Resize
            var imagesResize = [];
            for (var i in images) {
                var filePath = images[i].path ? images[i].path : images[i].uri;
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

    uploadImage = async (files, url) => {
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
                        if (this.props.parameters.mainCallback) {
                            this.props.parameters.mainCallback();
                        }
                        if (this.props.parameters.detailCallback) {
                            this.props.parameters.detailCallback();
                        }
                        this.props.navigator.pop();
                    } else {
                        if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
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

    onChangeTextWeight = (text) => {
        this.setState({
            weight: text
        });
    }

    onPressAddImage = () => {
        OHReactToNative.checkPhotoEnabled((resultPhoto) => {
            if (resultPhoto) {
                ImagePicker.openPicker({
                    multiple: true,
                    maxFiles: 5,
                    mediaType: "photo"
                }).then(images => {
                    this.setState({
                        images: images
                    });
                });
            } else {
                if (this.ohView) {
                    if (this.ohView) {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Bạn chưa mở quyền truy cập Photo. Hãy vào cài đặt để bật tính năng này.",
                        ["CÀI ĐẶT", "HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                OHReactToNative.gotoSettingPermission();
                            }
                        }
                    );}
                }
            }
        });
    }

    onPressDeleteImage = (index) => {
        let temp = this.state.images;
        temp.splice(index, 1);
        this.setState({
            images: temp
        });
    }

    onPressImage = (index) => {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    }

    renderImage = () => {
        var arrItem = [];
        for (let i = 0; i < this.state.images.length; i++) {
            let item = this.state.images[i];
            let url = '';
            if (item.path) {
                url = item.path;
            } else {
                url = item;
            }
            arrItem.push(
                <View style={{ width: 80, height: 80, borderRadius: 5, borderColor: OHConfig.borderColor, marginRight: 10 }}>
                    <TouchableOpacity onPress={() => {
                        if (item.url) {
                            this.onPressImage(i);
                        }
                    }}>
                        <Image style={{ width: 80, height: 80 }} resizeMode={'cover'} source={{ uri: url }} />
                    </TouchableOpacity>
                    <TouchableOpacity style={{ position: 'absolute', right: 2, top: 2, width: 25, height: 25 }} onPress={() => this.onPressDeleteImage(i)} >
                        <Image style={{ flex: 1, width: 25, height: 25 }} source={require('../../image/healthtracking/ic_delete.png')} resizeMode={'contain'} />
                    </TouchableOpacity>
                </View>
            );
        }
        if (arrItem.length < 5) {
            arrItem.push(
                <TouchableOpacity onPress={() => this.onPressAddImage()} >
                    <Image style={{ width: 80, height: 80 }} source={require('../../image/healthtracking/ic_add.png')} resizeMode={'contain'} />
                </TouchableOpacity>
            );
        }
        return (
            <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                <View style={{ marginVertical: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    }

    renderData = () => {
        let data = this.props.parameters.data;
        let buttonName = (this.props.parameters.updateMeal ? 'CẬP NHẬT' : 'THÊM');
        let name = '';
        let carb = '';
        let fat = '';
        let fat_baohoa = '';
        let xo = '';
        let protein = '';
        let calo = '';
        if (data) {
            name = data.name;
            let { weight } = this.state;
            if (weight != '') {
                let wei = parseInt(weight);

                carb = ((wei / DEFAULT_WEIGHT) * parseInt(data.carb)).toFixed(2) + 'g';
                fat = ((wei / DEFAULT_WEIGHT) * parseInt(data.fat)).toFixed(2) + 'g';
                protein = ((wei / DEFAULT_WEIGHT) * parseInt(data.protein)).toFixed(2) + 'g';
                calo = ((wei / DEFAULT_WEIGHT) * parseInt(data.calo)).toFixed(2) + 'cal';
                if (data.xo) {
                    xo = ((wei / DEFAULT_WEIGHT) * parseInt(data.xo)).toFixed(2) + 'g';
                }
                if (data.fat_baohoa) {
                    fat_baohoa = ((wei / DEFAULT_WEIGHT) * parseInt(data.fat_baohoa)).toFixed(2) + 'g';
                }
            }
        }

        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, width: 120 }}>{'BỮA ĂN: '}</Text>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{this.state.mealText}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, width: 120 }}>{'KHẨU PHẦN: '}</Text>
                    <View style={{ width: 150, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                        <TextInput
                            style={{ flex: 1, fontSize: 16, paddingHorizontal: 10 }}
                            underlineColorAndroid={'transparent'}
                            maxLength={4}
                            keyboardType={'numeric'}
                            value={this.state.weight}
                            onChangeText={(text) => { this.onChangeTextWeight(text) }}
                        />
                        <Text style={{ marginRight: 10, fontSize: 16, color: OHConfig.textColor }}>{'g'}</Text>
                    </View>
                </View>
                <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: 20, marginTop: 20 }} >
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>{'HÌNH ẢNH MÓN ĂN'}</Text>
                    {this.renderImage()}
                </View>
                <Button block style={{ backgroundColor: OHConfig.OHColor, margin: 20 }}
                    onPress={() => this.onPressSave()}>
                    <Text style={{ color: 'white' }}>{buttonName}</Text>
                </Button>
                <View style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'GIÁ TRỊ DINH DƯỠNG'}</Text>
                </View>
                <View style={{ flexDirection: 'column', padding: 20 }}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ flex: 1, fontSize: 16, fontWeight: 'bold', color: OHConfig.textColor }}>{name}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'CARB'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{carb}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'CHẤT BÉO'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{fat}</Text>
                    </View>
                    {
                        (xo != '' || fat_baohoa != '') ? (
                            <View style={{ flexDirection: 'row', marginTop: 8 }}>
                                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{xo != '' ? 'CHẤT XƠ' : (fat_baohoa != '' ? 'CHẤT BÉO BÃO HÒA' : '')}</Text>
                                <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{xo != '' ? xo : (fat_baohoa != '' ? fat_baohoa : '')}</Text>
                            </View>
                        ) : null
                    }
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'PROTEIN'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{protein}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14 }}>{'CALO'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{calo}</Text>
                    </View>
                </View>
            </View>

        );
    }

    render() {
        // --- Show modal image ------
        if (this.state.images && this.state.images.length > 0) {
            var imagesShow = [];
            var listData = this.state.images;
            for (var i in listData) {
                let temp = listData[i];
                imagesShow.push({ url: temp });
            }
            var dataAvatar = {
                data: {
                    data: {
                        liked: 0,
                        like_count: 0,
                        comment_count: 0
                    }
                },
                images: imagesShow
            };
        }
        // --- End show modal image -----

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen }}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        {this.renderData()}
                    </KeyboardAwareScrollView>
                </ScrollView>
                {
                    (this.state.images && this.state.images.length > 0) ? (
                        <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataAvatar} token={""} />
                    ) : null
                }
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
    itemIcon: {
        fontSize: 26,
        color: OHConfig.OHColor
    }
});
