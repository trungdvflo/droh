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
    RefreshControl,
    Modal,
    TouchableHighlight
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../component/OHLoading';
import OHTogglePanel from '../../component/OHTogglePanel';
import { autoRemoveReminder } from '../Main/Reminder/functions';
import Communications from 'react-native-communications';

import OHApptHomeRateList from "./OHApptHomeRateList";
import OHApptHomeMap from "./OHApptHomeMap";
import StarRating from 'react-native-star-rating';

var moment = require('moment');
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var OHSocialNetworkViewPhoto = require('../Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHomeHistoryDetail extends Component {

    constructor(props) {
        super(props);

        this.state = {
            isLoading: true,
            data: null,
            token: ''
        }
    }

    async componentWillMount() {
        tracker.trackScreenView('Lấy máu tại nhà - Chi tiết đặt lịch');
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_CHI_TIET_DAT_LICH, { note: FacebookAppEventKeys.LMTN })
        //-----------------------------------------------------------------------
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            this.setState({
                token: result
            });
        }
    }

    componentDidMount() {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "reloadTakeBlood",
                "broadCastFunc": this.getData
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "reloadTakeBlood",
                "onReceivedBroadCast": this.getData
            }
        ]);

        setTimeout(() => {
            this.getData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() {

    }

    getData = () => {
        var url = OHConfig.ohDomainTakeBlood + '/order/' + this.props.parameters.item._id + '?checkinvoice=true';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedData);
    }

    onDataReceivedData = (responseData) => {
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let resData = responseData.one_health_msg[0];
            this.setState({
                isLoading: false,
                data: resData
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    onPressMap = (itemData) => {
        let appointInfo = itemData.takeblood_info;
        this.props.navigator.push({
            title: "BẢN ĐỒ",
            name: "OHApptHomeMap",
            component: OHApptHomeMap,
            passProps: {
                parameters: {
                    shipperData: appointInfo,
                    patientLocation: {
                        latitude: appointInfo.lat,
                        longitude: appointInfo.lng
                    }
                }
            }
        });
    }

    onPressCancel = () => {
        if (this.ohView !== null) {
            this.ohView.showAlertView(
                "Thông báo",
                'Bạn có chắc chắn muốn hủy lịch hẹn?',
                ["ĐỒNG Ý", "THOÁT"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.sendCancel();
                    }
                },
                false,
                null,
                true
            );
        }
    }

    onPressPhoneCall = (phone) => {
        Communications.phonecall(phone, true);
    }

    onPressPhoneChat = (phone) => {
        Communications.textWithoutEncoding(phone, '');
    }

    onPressRate = (item) => {
        let newData = {
            shipper: {
                order: item._id,
                shipper_info: item.takeblood_info.shipper_info
            }
        };
        OHContext.startActivity("OHApptHomeRatingRoot", newData);
    }

    onPressRatingList = (itemData) => {
        let appointInfo = itemData.takeblood_info;
        this.props.navigator.push({
            title: "Đánh giá nhân viên",
            name: "OHApptHomeRateList",
            component: OHApptHomeRateList,
            passProps: {
                parameters: {
                    shipper: appointInfo.shipper
                }
            }
        });
    }

    sendCancel = () => {
        this.ohView.showProgressBar();

        let url = OHConfig.ohDomainTakeBlood + '/take_blood/order/' + this.props.parameters.item._id + '?order_status=cancel&cancel_by=user';
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.onDataReceivedCancel);
    }

    onDataReceivedCancel = (responseData) => {
        this.ohView.hideProgressBar();

        if (responseData.result == "true") {
            if (this.props.parameters && this.props.parameters.callbackHistoryList) {
                this.props.parameters.callbackHistoryList();
            }
            autoRemoveReminder(this.props.parameters.item._id);
            setTimeout(() => {
                if (this.ohView !== null) {
                    this.ohView.showAlertView(
                        "Thông báo",
                        "Bạn đã hủy lịch hẹn thành công!",
                        ["ĐỒNG Ý"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.getData();
                            }
                        },
                        false,
                        null,
                        true
                    );
                }
            }, 500);
        } else {
            let message = 'Không thể kết nối đến hệ thống.';
            if (responseData.error && responseData.error.message) {
                message = responseData.error.message;
            }
            setTimeout(() => {
                if (this.ohView !== null) {
                    this.ohView.showAlertView(
                        "Thông báo",
                        message,
                        ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        },
                        false,
                        null,
                        true
                    );
                }
            }, 500);
        }
    }

    renderPatientInfo = (item) => {
        let itemData = (item && item.profile) ? item.profile : null;
        if (itemData == null) {
            return null;
        }
        let fullname = (itemData.name) ? itemData.name : '';
        let sex = (itemData.sex && itemData.sex == 'female') ? "Nữ" : "Nam";
        let yearold = itemData.birthday ? OHModel.getYearOld(itemData.birthday) : "";
        let phone = (itemData.phone && itemData.phone != 'false') ? itemData.phone : '';
        if (phone == '') {
            phone = (itemData.phones && itemData.phones.length > 0) ? itemData.phones[0] : '';
        }

        return (
            <View style={{ flexDirection: 'column' }} >
                <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                    <Icon name="md-person" style={styles.icon} />
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{fullname}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <Icon name="md-calendar" style={styles.icon} />
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{yearold}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                    <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{sex}</Text>
                </View>
                {
                    (phone != '') ? (
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <Icon name="md-call" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{phone}</Text>
                        </View>
                    ) : null
                }
                <View style={{ width: widthScreen, height: 10 }}></View>
            </View>
        );
    }

    renderShipperInfo = (item) => {
        let itemData = (item && item.takeblood_info && item.takeblood_info.shipper_info) ? item.takeblood_info.shipper_info : null;
        if (itemData == null) {
            return null;
        }
        let avatar = (itemData.avatar && itemData.avatar.url) ? { uri: itemData.avatar.url } : require('../../image/avatar/ic_doctor6.png');
        let fullname = OHModel.getFullName(itemData);
        let sex = (itemData.sex && itemData.sex == 'female') ? "Nữ" : "Nam";
        let yearold = itemData.birthday ? OHModel.getYearOld(itemData.birthday) : "";
        let phone = (itemData.username) ? itemData.username : '';
        let address = itemData.address ? itemData.address : '';
        let license = '';
        let bike = '';
        let rate = 4;
        let count = 0;
        if (itemData.shipper_info) {
            let shipInfo = itemData.shipper_info;
            license = (shipInfo.vehicle && shipInfo.vehicle.license_plate) ? shipInfo.vehicle.license_plate : '';
            bike = (shipInfo.vehicle && shipInfo.vehicle.vehicle_name) ? shipInfo.vehicle.vehicle_name : '';
            rate = (shipInfo.rating && shipInfo.rating.rate) ? shipInfo.rating.rate : 4;
            count = (shipInfo.rating && shipInfo.rating.count) ? shipInfo.rating.count : 0;
        }
        let isShowRate = (item.takeblood_info.feedback && item.takeblood_info.feedback.rating) ? false : true;

        return (
            <View style={{ flexDirection: 'column', paddingBottom: 10 }} >
                <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'THÔNG TIN NHÂN VIÊN LẤY MÁU'}</Text>
                <View style={{ flexDirection: 'row' }}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, fontWeight: 'bold' }}>{fullname}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <Icon name="md-calendar" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{yearold}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{sex}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <Icon name="md-call" style={styles.icon} />
                            <Text style={{ color: OHConfig.textColor, fontSize: 14 }}>{phone}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <Icon name="md-pin" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{address}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/appthospital/ic_vespa.png')} />
                            <Text style={{ flex: 1, marginLeft: 10, color: OHConfig.textColor, fontSize: 14 }}>{bike + ' (' + license + ')'}</Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginLeft: 10, marginTop: 10, marginRight: 20 }}>
                        <TouchableOpacity onPress={() => this.onPressRatingList(item)}>
                            <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: OHConfig.OHColor, alignItems: 'center', justifyContent: 'center' }}>
                                    <Image style={{ width: 50, height: 50, borderRadius: 25 }} source={avatar} />
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
                                    <StarRating
                                        disabled={true}
                                        maxStars={5}
                                        rating={rate}
                                        starColor={'gold'}
                                        emptyStarColor={'gold'}
                                        starSize={14}
                                        starStyle={{ marginRight: 5 }}
                                    />
                                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'('}</Text>
                                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{count}</Text>
                                    <Image style={{ width: 12, height: 12, tintColor: OHConfig.secondTextColor }} source={require('../../image/avatar/ic_avatar1.png')} />
                                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{')'}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
                            <TouchableOpacity onPress={() => this.onPressPhoneCall(phone)}>
                                <Icon name="md-call" style={{ fontSize: 30, color: OHConfig.OHColor }} />
                            </TouchableOpacity>
                            <TouchableOpacity style={{ marginLeft: 30 }} onPress={() => this.onPressPhoneChat(phone)}>
                                <Icon name="md-chatboxes" style={{ fontSize: 30, color: OHConfig.OHColor }} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={{ width: widthScreen, height: 10 }}></View>
                {
                    (item.status == 5 && isShowRate) ? (
                        <View style={{ flexDirection: 'column', backgroundColor: 'white' }}>
                            <Button block style={{ marginHorizontal: 20, marginBottom: 20, marginTop: 10, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressRate(item)}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'ĐÁNH GIÁ NHÂN VIÊN'}</Text>
                            </Button>
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderFeedBack = (item) => {
        let feedback = (item && item.takeblood_info && item.takeblood_info.feedback && item.takeblood_info.feedback.rating) ? item.takeblood_info.feedback : null;
        if (feedback == null) {
            return null;
        }
        let rate = feedback.rating ? feedback.rating : 0;
        let content = feedback.content ? feedback.content : '';
        let image = feedback.list_img ? feedback.list_img : [];

        // --- Show modal image ------
        let dataShow = {};
        if (image.length > 0) {
            var imagesShow = [];
            var listData = image;
            for (var i in listData) {
                let temp = listData[i];
                imagesShow.push({ url: temp + "?oh_token=" + this.state.token });
            }
            dataShow = {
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
            <View style={{ flexDirection: 'column', paddingBottom: 40 }} >
                <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'ĐÁNH GIÁ CỦA BẠN'}</Text>
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                        <Icon name="md-ribbon" style={styles.icon} />
                        <StarRating
                            disabled={true}
                            maxStars={5}
                            rating={rate}
                            starColor={'gold'}
                            emptyStarColor={'gold'}
                            starSize={18}
                            starStyle={{ marginRight: 5 }}
                        />
                    </View>
                    {
                        (content != '') ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                                <Icon name="md-text" style={styles.icon} />
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{content}</Text>
                            </View>
                        ) : null
                    }
                    {
                        (image.length > 0) ? (
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 5 }}>
                                <Icon name="md-image" style={styles.icon} />
                                {this.renderImage(image)}
                                <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataShow} token={""} />
                            </View>
                        ) : null
                    }
                </View>
                <View style={{ width: widthScreen, height: 10 }}></View>
            </View>
        );
    }

    onPressImage = (index) => {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    }

    renderImage = (images) => {
        var arrItem = [];
        for (let i = 0; i < images.length; i++) {
            let url = images[i];
            arrItem.push(
                <View style={{ width: 80, height: 80, borderRadius: 5, borderColor: OHConfig.borderColor, marginHorizontal: 5 }}>
                    <TouchableOpacity onPress={() => { this.onPressImage(i) }}>
                        <Image style={{ width: 80, height: 80 }} resizeMode={'cover'} source={{ uri: url + "?oh_token=" + this.state.token }} />
                    </TouchableOpacity>
                </View>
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

    renderMain = () => {
        let itemData = this.state.data;
        let appointTime = (itemData.takeblood_info && itemData.takeblood_info.time_appointment) ? itemData.takeblood_info.time_appointment : '';
        let appointDate = (itemData.takeblood_info && itemData.takeblood_info.date_appointment) ? moment(new Date(itemData.takeblood_info.date_appointment)).format("DD/MM/YYYY") : '';
        let address = (itemData.takeblood_info && itemData.takeblood_info.address) ? itemData.takeblood_info.address : '';
        let serviceName = (itemData.service && itemData.service.title) ? itemData.service.title : '';
        let code = (itemData.code) ? itemData.code : '';

        let status = "";
        let colorStatus = OHConfig.colorCreate;         // green
        if (itemData.status) {
            if (itemData.status == 1) {
                status = "Mới tạo";
                colorStatus = OHConfig.colorCreate;     // green
            } else if (itemData.status == 2) {
                status = "Đã đăng ký";
                colorStatus = OHConfig.colorConfirm;    // sky
            } else if (itemData.status == 3 || itemData.status == 4 || itemData.status == 6) {
                status = "Đã hủy";
                colorStatus = OHConfig.colorCancel;     // red
            } else if (itemData.status == 5) {
                status = "Đã hoàn thành";
                colorStatus = OHConfig.colorFinish;     // purpil
            }
        }

        let shipperInfo = (itemData.takeblood_info && itemData.takeblood_info.shipper_info) ? itemData.takeblood_info.shipper_info : null;

        return (
            <View style={{ flex: 1 }} >
                <ScrollView style={{ width: widthScreen }}>
                    <View style={{ flexDirection: 'column', borderBottomWidth: 1, borderColor: OHConfig.borderColor }} >
                        <OHTogglePanel title='THÔNG TIN BỆNH NHÂN'>
                            {this.renderPatientInfo(itemData)}
                        </OHTogglePanel>
                    </View>
                    <View style={{ flexDirection: 'column' }} >
                        <Text style={{ paddingVertical: 10, paddingHorizontal: 20, fontSize: 14, color: OHConfig.secondTextColor, backgroundColor: OHConfig.backgroundColor }}>{'THÔNG TIN LỊCH HẸN'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <Icon name="md-barcode" style={styles.icon} />
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Mã đăng ký"}</Text>
                                <Text style={{ flex: 1, color: OHConfig.colorCancel, fontSize: 16 }}>{code}</Text>
                            </View>
                        </View>
                        {
                            (serviceName != '') ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                                    <Icon name="md-medkit" style={styles.icon} />
                                    <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Dịch vụ"}</Text>
                                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{serviceName}</Text>
                                    </View>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <Icon name="md-analytics" style={styles.icon} />
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Trạng thái"}</Text>
                                <Text style={{ flex: 1, color: colorStatus, fontSize: 16 }}>{status}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <Icon name="md-calendar" style={styles.icon} />
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Ngày hẹn"}</Text>
                                <Text style={{ flex: 1, color: OHConfig.colorCreate, fontSize: 16 }}>{appointDate}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <Icon name="md-time" style={styles.icon} />
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Giờ hẹn"}</Text>
                                <Text style={{ flex: 1, color: OHConfig.colorCreate, fontSize: 16 }}>{appointTime}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10 }}>
                            <Icon name="md-pin" style={styles.icon} />
                            <View style={{ flex: 1, flexDirection: 'column', paddingVertical: 5, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                                <Text style={{ color: OHConfig.secondTextColor, fontSize: 14 }}>{"Địa chỉ lấy máu"}</Text>
                                <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 16 }}>{address}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 30 }}></View>
                    </View>
                    {
                        this.renderShipperInfo(itemData)
                    }
                    {
                        this.renderFeedBack(itemData)
                    }
                </ScrollView>
                {
                    (itemData.status == 1) ? (
                        <View style={{ flexDirection: 'column', backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                            <Button block style={{ marginHorizontal: 20, marginBottom: 20, marginTop: 10, backgroundColor: OHConfig.colorCancel }} onPress={() => this.onPressCancel()}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'HỦY LỊCH HẸN'}</Text>
                            </Button>
                        </View>
                    ) : (
                            (itemData.status == 2 && shipperInfo != null) ? (
                                <View style={{ flexDirection: 'column', backgroundColor: 'white', borderColor: OHConfig.borderColor, borderTopWidth: StyleSheet.hairlineWidth }}>
                                    <Button block style={{ margin: 20, marginTop: 20, backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressMap(itemData)}>
                                        <Text style={{ fontSize: 16, color: 'white' }}>{'BẢN ĐỒ LỊCH TRÌNH'}</Text>
                                    </Button>
                                </View>
                            ) : null
                        )
                }
            </View>
        );
    }

    refresh = () => {
        this.getData();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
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

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    render() {
        let view = null;
        if (this.state.data) {
            view = this.renderMain();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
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
    }
});
