import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    ImageBackground,
    Dimensions,
    ScrollView,
    Keyboard,
    ListView,
    TouchableWithoutFeedback
} from 'react-native';
import { Text, Button } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
import StarRating from 'react-native-star-rating';
import Icon from 'react-native-vector-icons/Ionicons';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import OHGridView from '../../../component/OHGridView';
var OHSpecialtiesTextList = require('./OHSpecialtiesTextList');
var OHNavigation = require('../../../controls/OHNavigation');
var OHConfig = require('../../../controls/OHConfig');
var OHModel = require('../../../controls/OHModel');
var OHView = require('../../../component/OHView');
var OHDoctorDetailsPopup = require('./OHDoctorDetailsPopup');
var createReactClass = require('create-react-class');
var OHContext = require('../../../controls/OHContext');
var OHSocialNetworkViewPhoto = require('../SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var OHDoctorDetail = createReactClass({

    doctorId: '',
    pageCount: 1,

    getInitialState: function () {
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            isLoading: false,
            profile: (this.props.parameters.doctor ? this.props.parameters.doctor : null),
            isFromMap: (this.props.parameters.isFromMap ? true : false),
            question: []
        };
    },

    componentWillMount: function () {
        this.setDoctorID();
    },

    componentDidMount: function () {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "updateDoctorDetail",
                "broadCastFunc": this.updateDoctorDetail
            },
            {
                "broadCastName": "busyCall",
                "onReceivedBroadCast": this.busyCall
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "updateDoctorDetail",
                "onReceivedBroadCast": this.updateDoctorDetail
            },
            {
                "broadCastName": "busyCall",
                "onReceivedBroadCast": this.busyCall
            }
        ]);

        Keyboard.dismiss();

        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.getDoctorProfile();
            this.getQuestionDoctor();
        }, 800);
    },

    busyCall: function (message) {
        var message = JSON.parse(message);
        setTimeout(() => {
            if (this.ohView) {
                if (this.ohView) {
                    this.ohView.showAlert(
                    message.title,
                    message.text,
                    ["Đồng Ý"],
                    (selectedIndex) => {
                        console.log("OHDoctorDetail - Press Ok")
                    })}
            }
        }, 1000);
    },

    updateDoctorDetail: function () {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.getDoctorProfile();
        }, 500);
    },

    overwriteNavBar: function () {
        let { navigator } = this.props;
        let currentRoute = navigator.navigationContext.currentRoute;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.title = 'Thông tin bác sĩ'; //OHModel.getDisplayName(this.state.profile);
            // route.title = "DQV";
            // route.passProps.parameters.doctor = this.state.profile
            // if(Platform.OS == "ios")
            navigator.replace(route);
        }
    },

    onPressSpecialties: function (item) {
        let specList = OHSpecialtiesTextList.listSpecialties;
        let specData = null;
        for (let i = 0; i < specList.length; i++) {
            if (specList[i].code == item.code) {
                specData = specList[i];
            }
        }
        if (specData) {
            this.props.navigator.push({
                title: specData.text,
                name: 'OHSpecialtyDetails',
                component: require('./OHSpecialtyDetails'),
                passProps: {
                    parameters: {
                        data: specData
                    }
                },
            });
        }
    },

    onPressAvatar: function () {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(0);
        }
    },

    onPressItemSub: function (item) {
        this.props.navigator.push({
            title: "Câu hỏi",
            name: 'OHNewFeedDetails',
            component: require('../NewFeed/OHNewFeedDetails'),
            passProps: {
                parameters: {
                    item: item,
                    fromScreen: "DoctorDetail"
                }
            },
        });
    },

    setDoctorID: function () {
        var doctor = this.props.parameters.doctor;
        if (this.props.parameters.id) {
            this.doctorId = this.props.parameters.id
        } else if (doctor) {
            this.doctorId = doctor._id;
        } else {
            this.doctorId = this.props.parameters.doctor._id;
        }
    },

    async getDoctorProfile() {
        let result = await AsyncStorage.getItem('ID');
        if (result) {
            var url = OHConfig.ohDomain + '/users/' + this.doctorId + "?user=" + result;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedDoctorProfile)
        }
    },

    onDataReceivedDoctorProfile: function (responseData) {
        if (responseData.result == "true") {
            var arrayList = responseData.one_health_msg;
            var profile = arrayList[0];
            console.log({ profile });
            this.setState({
                isLoading: false,
                profile: profile,
            })
            this.overwriteNavBar()
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    getQuestionDoctor: function () {
        var url = OHConfig.ohDomain + '/question-answer/replier/' + this.doctorId + '?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedQuestionDoctor);
    },

    onDataReceivedQuestionDoctor: function (responseData) {
        if (responseData.result == "true" && responseData.one_health_msg
            && responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
            var arrayList = responseData.one_health_msg.list;
            let arrayTemp = [];
            if (this.pageCount > 1) {
                arrayTemp = this.state.question.concat(arrayList);
            } else {
                arrayTemp = arrayList;
            }

            setTimeout(() => {
                this.setState({
                    isLoading: false,
                    question: arrayTemp
                });
            }, 500);
        }
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    },

    getPromotion: function (mode) {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomain + '/invoices/checkCallChat?doctorid=' + this.doctorId;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (responseData) => this.onDataReceivedPromotion(responseData, mode));
    },

    onDataReceivedPromotion: function (responseData, mode) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        let originPrice = "";
        let discountPrice = "";
        let totalPrice = "";

        if (responseData.result == "true" && responseData.one_health_msg) {
            var objectData = responseData.one_health_msg;
            if (mode == 0) { // 0 call
                if (objectData.invoiceCallPrePay && objectData.invoiceCallPrePay.promotion) {
                    originPrice = OHModel.formatNumberToMoney(objectData.invoiceCallPrePay.originCredit) + 'đ';
                    discountPrice = OHModel.formatNumberToMoney(objectData.invoiceCallPrePay.discountCredit) + 'đ';
                    totalPrice = OHModel.formatNumberToMoney(objectData.invoiceCallPrePay.totalCredit) + 'đ';
                    if (objectData.invoiceCallPrePay.usePromotion &&
                        objectData.invoiceCallPrePay.usePromotion.discountType &&
                        objectData.invoiceCallPrePay.usePromotion.discountType == "percent" &&
                        objectData.invoiceCallPrePay.usePromotion.discount) {
                        discountPrice = objectData.invoiceCallPrePay.usePromotion.discount + "%";
                    }
                } else if (objectData.invoiceCallPostPaid && objectData.invoiceCallPostPaid.promotion) {
                    originPrice = OHModel.formatNumberToMoney(objectData.invoiceCallPostPaid.originCredit) + 'đ';
                    discountPrice = OHModel.formatNumberToMoney(objectData.invoiceCallPostPaid.discountCredit) + 'đ';
                    totalPrice = OHModel.formatNumberToMoney(objectData.invoiceCallPostPaid.totalCredit) + 'đ';
                    if (objectData.invoiceCallPostPaid.usePromotion &&
                        objectData.invoiceCallPostPaid.usePromotion.discountType &&
                        objectData.invoiceCallPostPaid.usePromotion.discountType == "percent" &&
                        objectData.invoiceCallPostPaid.usePromotion.discount) {
                        discountPrice = objectData.invoiceCallPostPaid.usePromotion.discount + "%";
                    }
                }
                setTimeout(() => {
                    this.onPressCall(originPrice, discountPrice, totalPrice);
                }, 500);
            } else if (mode == 1) { // 1 chat
                if (objectData.invoiceChatPrePay && objectData.invoiceChatPrePay.promotion) {
                    originPrice = OHModel.formatNumberToMoney(objectData.invoiceChatPrePay.originCredit) + 'đ';
                    discountPrice = OHModel.formatNumberToMoney(objectData.invoiceChatPrePay.discountCredit) + 'đ';
                    totalPrice = OHModel.formatNumberToMoney(objectData.invoiceChatPrePay.totalCredit) + 'đ';
                } else if (objectData.invoiceChatPostPaid && objectData.invoiceChatPostPaid.promotion) {
                    originPrice = OHModel.formatNumberToMoney(objectData.invoiceChatPostPaid.originCredit) + 'đ';
                    discountPrice = OHModel.formatNumberToMoney(objectData.invoiceChatPostPaid.discountCredit) + 'đ';
                    totalPrice = OHModel.formatNumberToMoney(objectData.invoiceChatPostPaid.totalCredit) + 'đ';
                }
                setTimeout(() => {
                    this.onPressChat(originPrice, discountPrice, totalPrice);
                }, 500);
            }
        }
    },

    loadMoreData: function () {
        console.log("OHDoctorDetail - loadMoreData");
        if (this.state.question.length >= 10) {
            this.pageCount = this.pageCount + 1;
            this.getQuestionDoctor();
        }
    },

    onPressImage(index) {
        if (this.refs.viewPhoto1) {
            this.refs.viewPhoto1.showModal();
            this.refs.viewPhoto1.loadImage(index);
        }
    },

    renderSectionItem: function (icon, text) {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                <Icon name={icon} style={styles.itemIcon} />
                <Text style={{ marginLeft: 5, color: '#7f7f7f', fontSize: 14, marginVertical: 10 }}>{text}</Text>
            </View>
        );
    },

    renderItem: function (text) {
        return (
            <View style={{ backgroundColor: 'white', width: widthScreen, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                <Text style={{ color: '#4c4c4c', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 12, fontSize: 14 }}>{text}</Text>
            </View>
        );
    },

    renderItemLicence: function (jdata) {

        var itemData = [];
        itemData.push(jdata);

        var arrItem = [];
        var index = 0;
        for (var i in itemData) {
            let imageURL = (itemData[i] && itemData[i].url) ? (itemData[i].url) : "";
            arrItem.push(<ItemImage key={index} index={index} navigator={this.props.navigator} image={imageURL} onPressImage={(index) => this.onPressImage(index)} />);
            index++;
        }
        return (
            <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                <View style={{ marginHorizontal: 20, marginVertical: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    },

    renderRate: function (rate) {
        return (
            <TouchableOpacity onPress={() => this.onPressRatingList()}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 50 }}>
                    <StarRating
                        disabled={true}
                        maxStars={5}
                        rating={rate ? rate.rate : 4}
                        starColor={'gold'}
                        emptyStarColor={'gold'}
                        starSize={20}
                        starStyle={{ marginRight: 5 }}
                    />
                    <Text style={[styles.textShadow, { fontSize: 14, color: 'white' }]}>{'('}</Text>
                    <Text style={[styles.textShadow, { fontSize: 14, color: 'white' }]}>{rate ? rate.count : 0}</Text>
                    <Image style={{ width: 12, height: 12, tintColor: 'white' }} source={require('../../../image/avatar/ic_avatar1.png')} />
                    <Text style={[styles.textShadow, { fontSize: 14, color: 'white' }]}>{')'}</Text>
                </View>
            </TouchableOpacity>

        );
    },

    getSenderInfo: function (item) {
        var result = "";
        if (item.sender) {
            var sex = "";
            switch (item.sender.sex) {
                case 1:
                    sex = "Nam";
                    break;
                case 2:
                    sex = "Nữ";
                    break;
                case 3:
                    sex = "Kxđ";
                    break;
                default:
                    sex = "Kxđ";
                    break;
            }

            var dateNow = new Date();
            var yearNow = dateNow.getFullYear();
            var dateBD = new Date(item.sender.birthday);
            var yearBD = dateBD.getFullYear();
            var yearOld = yearNow - yearBD;
            result = sex + " " + yearOld + "t đã hỏi"
        } else {
            result = "";
        }
        return result;
    },

    renderQuestionItem: function (item, index) {
        var headerName = this.getSenderInfo(item);
        var headerTime = OHModel.getCountDateToNow((new Date(item.question_time)).getTime());
        let paddRight = 0;
        if (index == (this.state.question.length - 1)) {
            paddRight = 10;
        }
        return (
            <View style={{ width: 250, backgroundColor: 'white', paddingVertical: 10, paddingLeft: 10, paddingRight: paddRight }}>
                <TouchableWithoutFeedback onPress={() => this.onPressItemSub(item)}>
                    <View style={{ height: 160, padding: 10, flexDirection: 'column', borderColor: OHConfig.borderColor, borderWidth: 1, borderRadius: 5 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 13 }}>{headerName}</Text>
                            <Text style={{ color: OHConfig.secondTextColor, fontSize: 13 }}>{headerTime}</Text>
                        </View>
                        <Text numberOfLines={5} style={{ color: OHConfig.textColor, paddingVertical: 10, fontSize: 16 }}>{(item.question) ? item.question : ""}</Text>
                    </View>
                </TouchableWithoutFeedback>
            </View>
        );
    },

    renderQuestionList: function () {
        var dataSource = this.ds.cloneWithRows(this.state.question);
        return (
            <ListView
                horizontal={true}
                dataSource={dataSource}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => index}
                renderRow={(rowData, sectionID, rowID, higlightRow) => this.renderQuestionItem(rowData, rowID)}
                style={{ flex: 1 }}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    },

    renderProfile: function (profile) {
        if (profile != null) {
            var title = OHModel.getDoctorTitle(profile);
            var specialities = profile.doctor_profile.specialities;
            var experience = null;
            var graduation = profile.doctor_profile.graduation_year;
            if (graduation && graduation > 0) {
                var year = (OHModel.getCurrentYear() - graduation);
                if (year > 0) {
                    experience = year + " năm";
                }
            }
            var doctorProfile = profile.doctor_profile;

            return (
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    {(title != "") ? (
                        <View>
                            {this.renderSectionItem("md-school", "CHỨC DANH")}
                            {this.renderItem(title)}
                        </View>
                    ) : null}

                    {(specialities != null && specialities.length > 0) ? (
                        <View>
                            {this.renderSectionItem("md-medkit", "CHUYÊN KHOA")}
                            <OHGridView numberOfRows={1} data={specialities} onPressItem={(data) => this.onPressSpecialties(data)} />
                        </View>
                    ) : null}

                    {(doctorProfile.practice_certificate != null && doctorProfile.practice_certificate.length > 0 &&
                        doctorProfile.practice_certificate_img != null && doctorProfile.practice_certificate_img.url) ? (
                            <View>
                                {this.renderSectionItem("md-ribbon", "CHỨNG CHỈ HÀNH NGHỀ")}
                                {this.renderItem(doctorProfile.practice_certificate)}
                                {this.renderItemLicence(doctorProfile.practice_certificate_img)}
                            </View>
                        ) : (doctorProfile.practice_certificate != null && doctorProfile.practice_certificate.length > 0) ? (
                            <View>
                                {this.renderSectionItem("md-ribbon", "CHỨNG CHỈ HÀNH NGHỀ")}
                                {this.renderItem(doctorProfile.practice_certificate)}
                            </View>
                        ) : (doctorProfile.practice_certificate_img != null && doctorProfile.practice_certificate_img.url) ? (
                            <View>
                                {this.renderSectionItem("md-ribbon", "CHỨNG CHỈ HÀNH NGHỀ")}
                                {this.renderItemLicence(doctorProfile.practice_certificate_img)}
                            </View>
                        ) : null}

                    {(experience != null) ? (
                        <View>
                            {this.renderSectionItem("md-calendar", "KINH NGHIỆM")}
                            {this.renderItem(experience)}
                        </View>
                    ) : null}

                    {(doctorProfile.work_at != null && doctorProfile.work_at.length > 0) ? (
                        <View>
                            {this.renderSectionItem("md-home", "NƠI LÀM VIỆC")}
                            {this.renderItem(doctorProfile.work_at)}
                        </View>
                    ) : null}

                    {(profile.province != null && profile.province.vi_name) ? (
                        <View>
                            {this.renderSectionItem("md-pin", "ĐỊA CHỈ:")}
                            {this.renderItem(profile.province.vi_name)}
                        </View>
                    ) : null}

                    {(doctorProfile.intro != null && doctorProfile.intro.length > 0) ? (
                        <View>
                            {this.renderSectionItem("md-information-circle", "GIỚI THIỆU")}
                            {this.renderItem(doctorProfile.intro)}
                        </View>
                    ) : null}

                    {(this.state.question.length > 0) ? (
                        <View>
                            {this.renderSectionItem("md-text", "TRẢ LỜI CÂU HỎI")}
                            {this.renderQuestionList()}
                            <View style={{ height: 20 }}></View>
                        </View>
                    ) : null}

                </View>
            );
        }
    },

    showAlertUpdateAccount: function () {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Thất bại",
            "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để được tiếp tục.",
            ["ĐỒNG Ý", "HỦY"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    // this.props.navigator.push({
                    //     title: "Thông tin cá nhân",
                    //     name: 'OHAccountUserInfo',
                    //     component: require('../Account/OHAccountUserInfo'),
                    //     passProps:{
                    //         parameters:{
                    //
                    //         }
                    //     },
                    // });
                    OHContext.startActivity("OHAccountUserInfoRoot", {});
                }
                else {

                }
            }
        );}
    },

    onPressRatingList: function () {
        this.props.navigator.push({
            title: "Chấm điểm bác sĩ",
            name: 'OHRatingList',
            component: require('../../RatingDoctor/OHRatingList'),
            passProps: {
                parameters: {
                    doctorId: this.doctorId
                }
            },
        });
    },

    onPressCall: function (originPrice, discountPrice, totalPrice) {
        var me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                me.OHDoctorDetailsPopup.onPressCall(originPrice, discountPrice, totalPrice);
                me.OHDoctorDetailsPopup.showPopup(true);
            } else {
                me.showAlertUpdateAccount();
            }
        });
    },

    onPressChat: function (originPrice, discountPrice, totalPrice) {
        var me = this;
        OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, province, avatar) => {
            if (firstname && firstname != "" && lastname && lastname != "") {
                me.OHDoctorDetailsPopup.onPressChat(originPrice, discountPrice, totalPrice);
                me.OHDoctorDetailsPopup.showPopup(true);
            } else {
                me.showAlertUpdateAccount();
            }
        });
    },

    onPressRegister: function () {
        console.log("onPressRegister");
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var doctorId = this.props.parameters.doctor._id;
        var url = OHConfig.ohDomain + '/schedules/users/' + doctorId;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedDoctorSchedule);
    },

    onDataReceivedDoctorSchedule: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true") {
            if (responseData.one_health_msg.length > 0) {
                let doctor = responseData.one_health_msg[0];
                this.props.parameters.mainCallback(doctor);
                this.props.navigator.popN(2);
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        } else {
            this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
        }
    },

    renderButton: function () {
        return (
            <View style={{ flexDirection: 'row', position: "absolute", bottom: 0, left: 0, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'white', backgroundColor: 'rgba(255, 255, 255, 0.7)' }}>
                <TouchableOpacity onPress={() => this.getPromotion(0)} style={{ flex: 1, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 25, height: 25, margin: 5 }} source={require('../../../image/chat/ic_video_call_textcolor.png')} />
                    <Text style={{ color: OHConfig.textColor }}>{"Gọi Video"}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.getPromotion(1)} style={{ flex: 1, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1, borderColor: 'white' }}>
                    <Image style={{ width: 25, height: 25, margin: 5 }} source={require('../../../image/chat/ic_chat_textcolor.png')} />
                    <Text style={{ color: OHConfig.textColor }}>{"Chat"}</Text>
                </TouchableOpacity>
            </View>
        );
    },

    renderButtonAppointment: function () {
        if (this.state.isFromMap) {
            return (
                <View style={{ width: widthScreen, backgroundColor: OHConfig.backgroundColor, borderTopWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Button block
                        style={{
                            borderRadius: 5,
                            margin: OHConfig.marginHorizontalApp,
                            backgroundColor: OHConfig.OHColor
                        }}
                        onPress={() => this.onPressRegister()}>
                        <Text style={{ color: OHConfig.textColorButton }}>{'ĐẶT LỊCH KHÁM'}</Text>
                    </Button>
                </View>
            )
        } else {
            return null;
        }
    },

    renderModalAvatar: function (dataProfile) {
        let avatarURL = (dataProfile.avatar && dataProfile.avatar.url) ? (dataProfile.avatar.url) : "";
        var imagesShow = [];
        imagesShow.push({ url: avatarURL });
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
        return (
            <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataAvatar} token={""} />
        );
    },

    renderModalLicence: function (dataProfile) {
        let doctorProfile = dataProfile.doctor_profile;
        if (doctorProfile && doctorProfile.practice_certificate_img) {
            imagesShow = [];
            var listData = [];
            listData.push(doctorProfile.practice_certificate_img);
            for (var i in listData) {
                let temp = listData[i];
                imagesShow.push({ url: temp.url });
            }
            var dataLicence = {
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
        if (dataLicence) {
            return (
                <OHSocialNetworkViewPhoto ref="viewPhoto1" data={dataLicence} token={""} />
            );
        } else {
            return null;
        }
    },

    render: function () {
        var avatar = OHModel.getAvatar(this.props.parameters.doctor ? this.props.parameters.doctor : this.state.profile);
        let dataProfile = this.state.profile;
        if (dataProfile == null) {
            return null;
        }
        let fullname = OHModel.getFullName(dataProfile);

        return (
            <OHView style={styles.container} ref={ref => { this.ohView = ref; }}>
                <ScrollView style={{ flex: 1 }}>
                    <ImageBackground style={styles.cover} source={avatar} blurRadius={(Platform.OS === 'android') ? 7 : 20}>
                        <TouchableOpacity onPress={() => this.onPressAvatar()}>
                            <Image style={styles.avatar} resizeMode={'cover'} source={avatar} />
                        </TouchableOpacity>
                        <Text style={[styles.textShadow, styles.fullname]}>{fullname}</Text>
                        {this.renderRate(dataProfile.rate)}
                        {OHModel.isDoctor(dataProfile) ? this.renderButton() : null}
                    </ImageBackground>
                    {OHModel.isDoctor(dataProfile) ? this.renderProfile(dataProfile) : null}
                </ScrollView>

                {OHModel.isDoctor(dataProfile) ? <OHDoctorDetailsPopup ref={ref => { this.OHDoctorDetailsPopup = ref; }} itemDoctor={this.state.profile} navigator={this.props.navigator} /> : null}
                {this.renderModalAvatar(dataProfile)}
                {this.renderModalLicence(dataProfile)}
                {this.renderButtonAppointment()}
            </OHView>
        );
    }
});

var ItemImage = createReactClass({
    render: function () {
        let { image } = this.props;
        return (
            <TouchableOpacity key={"t1" + this.props.index} style={{ width: 70, height: 70, marginHorizontal: 5 }} onPress={() => this.props.onPressImage(this.props.index)}>
                {
                    image ? (
                        <Image key={"i1" + this.props.index} style={{ width: 70, height: 70 }} resizeMode={'contain'} source={{ uri: image }} />
                    ) : null
                }
            </TouchableOpacity>);
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
    },
    cover: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: widthScreen,
        height: (widthScreen * 2 / 3 + 50)
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: OHConfig.OHColor
    },
    fullname: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginVertical: 10
    },
    textShadow: {
        backgroundColor: 'transparent',
        textShadowColor: 'rgba(0, 0, 0, 0.50)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 2
    },
    itemIcon: {
        marginLeft: OHConfig.marginHorizontalApp,
        fontSize: 20,
        width: 20,
        height: 22,
        color: "#9f9f9f",
        marginTop: 10,
        marginBottom: 10
    }
});

module.exports = OHDoctorDetail;
AppRegistry.registerComponent('OHDoctorDetail', () => OHDoctorDetail);
