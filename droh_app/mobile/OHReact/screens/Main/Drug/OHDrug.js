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

import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHDrugAddressInfo from './OHDrugAddressInfo';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var ImagePicker = require('react-native-image-picker');

var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHModel = require('../../../controls/OHModel');
var OHReactToNative = require('../../../native/OHReactToNative');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var options = {
    title: 'Chọn ảnh đơn thuốc',
    rotation: 0,
    quality: 0.5,
    storageOptions: {
        skipBackup: true,
        path: 'images'
    }
};

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHDrug extends Component {

    constructor(props) {
        super(props);

        this.lastTime = 0;
        this.state = {
            images: [],
            listDrug: [],
            nameDrug: '',
            quantityDrug: ''
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent('DHTDT-Man hinh chinh',{note: FacebookAppEventKeys.DHTDT}); 
        tracker.trackScreenView('Đặt hàng theo đơn thuốc - Màn hình chính');
        //-----------------------------------------------------------------------

    }

    componentDidMount() {
        
    }

    componentWillUnmount() {

    }

    onPressNext = () => {
        let meee = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                meee.gotoNextScreen();
            } else {
                meee.ohView.showAlert(
                    "Thông báo",
                    "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
                    ["ĐỒNG Ý", "HỦY"],
                    selectedIndex => {
                        if (selectedIndex == 0) {
                            OHContext.startActivity("OHAccountUserInfoRoot", {});
                        } else {
                        }
                    }
                );
            }
        });
    }

    gotoNextScreen = () => {
        if (this.state.images.length > 0 || this.state.listDrug.length > 0) {
            this.props.navigator.push({
                title: "Địa chỉ giao thuốc",
                name: 'OHDrugAddressInfo',
                component: OHDrugAddressInfo,
                passProps: {
                    parameters: {
                        images: this.state.images,
                        listDrug: this.state.listDrug
                    }
                }
            });
        } else {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thông báo",
                'Vui lòng thêm hình ảnh toa thuốc!',
                ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                },
                false,
                null,
                true
            );}
        }
    }

    onPressAddImage = () => {
        // check double
        let d = new Date();
        if (d.getTime() - this.lastTime < 2000) {
            return;
        }
        this.lastTime = d.getTime();
        // end check double

        ImagePicker.showImagePicker(options, (response) => {
            console.log("[React] response image: " + response);
            if (response && response.data) {
                let temp = this.state.images;
                temp.push(response);
                this.setState({
                    images: temp
                });
            } else if (response && response.error) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    "Thông báo",
                    "Bạn chưa mở quyền truy cập hình ảnh. Hãy vào cài đặt để bật tính năng này.",
                    ["CÀI ĐẶT", "HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHReactToNative.gotoSettingPermission();
                        }
                    }
                );}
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

    onPressAddDrug = () => {
        if (this.state.nameDrug.trim().length == '') {
            this.ohView.showAlertBarMessage('Vui lòng nhập tên thuốc!');
            return;
        }
        if (this.state.quantityDrug.trim().length == '') {
            this.ohView.showAlertBarMessage('Vui lòng nhập số lượng thuốc!');
            return;
        }
        let item = {
            'name': this.state.nameDrug,
            'quantity': this.state.quantityDrug
        };
        let data = this.state.listDrug;
        data.push(item);
        this.setState({
            listDrug: data,
            nameDrug: '',
            quantityDrug: ''
        });
    }

    onPressDeleteDrug = (index) => {
        let temp = this.state.listDrug;
        temp.splice(index, 1);
        this.setState({
            listDrug: temp
        });
    }

    renderImage = () => {
        var arrItem = [];
        for (let i = 0; i < this.state.images.length; i++) {
            let url = this.state.images[i].uri ? this.state.images[i].uri : this.state.images[i].path;
            arrItem.push(
                <View style={{ width: 140, height: 100, borderRadius: 10, overflow: 'hidden', marginRight: 10 }}>
                    <Image style={{ width: 140, height: 100 }} resizeMode={'cover'} source={{ uri: url }} />
                    <TouchableOpacity style={{ position: 'absolute', left: 0, bottom: 0, width: 140, height: 30, alignItems: 'center', justifyContent: 'center' }}
                        onPress={() => this.onPressDeleteImage(i)} >
                        <View style={{ borderRadius: 14, backgroundColor: OHConfig.colorCancel, paddingHorizontal: 10, paddingBottom: 3 }}>
                            <Text style={{ fontSize: 14, color: 'white' }}>{'Xóa ảnh'}</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                <View style={{ marginVertical: 10, flexDirection: 'row', paddingHorizontal: 20 }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    }

    renderItemDrug = (item, index) => {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{(index + 1)}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{item.name}</Text>
                <Text style={{ width: 80, fontSize: 14, color: OHConfig.textColor, textAlign: 'center' }}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => this.onPressDeleteDrug(index)} >
                    <View style={{ width: 60, height: 30, borderRadius: 15, paddingBottom: 2, backgroundColor: OHConfig.colorCancel, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 14, color: 'white' }}>{'Xóa'}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    renderListDrug = () => {
        let view = [];
        let index = 0;
        let data = this.state.listDrug;
        if (data && data.length == 0) {
            return null;
        }

        data.forEach(element => {
            view.push(this.renderItemDrug(element, index));
            index++;
        });
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 5, borderBottomColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                    <Text style={{ width: 50, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'STT'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên thuốc'}</Text>
                    <Text style={{ width: 80, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Số lượng'}</Text>
                    <Text style={{ width: 60, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Xóa'}</Text>
                </View>
                {view}
            </View>
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <KeyboardAwareScrollView style={{ width: widthScreen }} keyboardShouldPersistTaps='always'>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center' }}>{'Chỉ cần gửi hình toa thuốc cho chúng tôi, các Dược sĩ của DR.OH sẽ liên hệ với bạn trong vòng 1 giờ.'}</Text>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, marginTop: 10, textAlign: 'center' }}>{'Giờ làm việc của chúng tôi từ 8 giờ sáng đến 8 giờ tối tất cả các ngày trong tuần.'}</Text>
                        </View>
                        <View style={{ flexDirection: 'column' }} >
                            <Text style={{ paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'HÌNH ẢNH TOA THUỐC'}</Text>
                            {this.renderImage()}
                            {
                                (this.state.images.length < 5) ? (
                                    <View style={{ marginTop: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                        <TouchableOpacity onPress={() => this.onPressAddImage()} >
                                            <View style={{ width: 100, height: 30, borderRadius: 15, paddingBottom: 2, backgroundColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                                                <Text style={{ fontSize: 14, color: 'white' }}>{'Thêm ảnh'}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                ) : null
                            }

                            <View style={{ flexDirection: 'column', marginTop: 20 }}>
                                <Text style={{ paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor, marginBottom: 10, backgroundColor: OHConfig.backgroundColor }}>{'THÊM THUỐC NGOÀI TOA'}</Text>
                                {this.renderListDrug()}
                                {
                                    (this.state.listDrug.length < 10) ? (
                                        <View style={{ flexDirection: 'column', margin: 20 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                                                <TextInput
                                                    underlineColorAndroid={'transparent'}
                                                    placeholder={'Nhập tên thuốc'}
                                                    maxLength={100}
                                                    style={{ flex: 1, height: 40, borderColor: OHConfig.borderColor, borderWidth: 1 }}
                                                    onChangeText={(text) => this.setState({ nameDrug: text })}
                                                    value={this.state.nameDrug} />
                                                <TextInput
                                                    underlineColorAndroid={'transparent'}
                                                    placeholder={'Số lượng'}
                                                    keyboardType={'numeric'}
                                                    maxLength={5}
                                                    style={{ marginLeft: 5, width: 80, height: 40, borderColor: OHConfig.borderColor, borderWidth: 1 }}
                                                    onChangeText={(text) => this.setState({ quantityDrug: text })}
                                                    value={this.state.quantityDrug} />
                                            </View>
                                            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                                                <TouchableOpacity onPress={() => this.onPressAddDrug()} >
                                                    <View style={{ width: 60, height: 30, borderRadius: 15, paddingBottom: 2, backgroundColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                                                        <Text style={{ fontSize: 14, color: 'white' }}>{'Thêm'}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    ) : null
                                }
                            </View>

                        </View>
                    </View>
                </KeyboardAwareScrollView>
                <View style={{ padding: 20 }}>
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
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    }
});
