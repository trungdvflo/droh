/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/18/17
 * Time: 3:41 PM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    Text,
    FlatList
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHSocialNetworkViewPhoto = require('../SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var ItemImage = require('../../../component/ItemImage');
var OHFloatingLabel = require('../../../component/OHFloatingLabel');
var OHSelect = require('../../../component/OHSelect');
var OHSelectCheckBox = require('../../../component/OHSelectCheckBox');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var InfoDoctor = createReactClass({

    getDefaultProps: function () {
        return {
            dataUserInfo: {}
        };
    },

    getInitialState: function () {
        let listyear = [];
        let thisYear = OHModel.getCurrentDate().getFullYear();
        for (let i = 1900; i <= thisYear; i++) {
            listyear.push({ text: i, value: i, id: i });
        }
        return {
            dataUserInfo: this.props.dataUserInfo,
            listYear: listyear
        };
    },

    componentWillReceiveProps(newProps = {}) {
        if (newProps.dataUserInfo && newProps.dataUserInfo != this.props.dataUserInfo) {
            this.setState({
                dataUserInfo: newProps.dataUserInfo
            });
        }
    },

    componentWillMount: function () {
        tracker.trackScreenView('Thông tin bác sĩ');
        //--------------------------------------------------------------------------
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    updateInfoUser: function (dataInfo) {
        OHModel.ShowFullLog("InfoDoctor.js-InfoDoctor-updateInfoUser-dataInfo: " + JSON.stringify(dataInfo));
        this.setState({
            dataUserInfo: dataInfo
        });
    },

    getValueSelectedDoctorTitle(title) {
        if (title) {
            for (const item of OHConfig.doctorTitleList) {
                if (item.text == title) {
                    return item.value;
                }
            }
        }
        return -1;
    },

    onPressImage(type, index) {
        if (type == '1') {
            if (this.refs.viewPhoto1) {
                this.refs.viewPhoto1.showModal();
                this.refs.viewPhoto1.loadImage(index);
            }
        } else if (type == '2') {
            if (this.refs.viewPhoto2) {
                this.refs.viewPhoto2.showModal();
                this.refs.viewPhoto2.loadImage(index);
            }
        }
    },

    getImageUrl: function (url) {
        let result = url;
        if (url.indexOf(OHConfig.ohDomainData) == -1) {
            result = OHConfig.ohDomainData + "/" + url;
        }
        return result;
    },

    renderBoxImage(diplomaImg, type) {
        if (diplomaImg.length == 0) {
            return null;
        }

        return (
            <FlatList
                horizontal={true}
                keyExtractor={(item, index) => item.id}
                data={diplomaImg}
                renderItem={({ item, index }) => <ItemImage key={item.id} id={item.id} base64={item.url} onPressImage={() => this.onPressImage(type, index)} />}
            />
        )
    },

    renderSectionItem: function (text) {
        return (
            <Text style={{ color: OHConfig.textColorPlaceHolder, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 16 }}>{text}</Text>
        );
    },

    renderItem: function (text) {
        return (
            <View style={{ backgroundColor: 'white', borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                <Text style={{ color: OHConfig.textColor, marginVertical: 12, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{text}</Text>
            </View>
        );
    },

    render() {

        let { dataUserInfo } = this.state;
        var specialitiesText = "";

        try {
            var specialities = JSON.parse(dataUserInfo.specialities);

            for (var i in specialities) {
                if (specialitiesText == "") {
                    specialitiesText = "- " + specialities[i].name;
                } else {
                    specialitiesText = specialitiesText
                        + "\n- " + specialities[i].name;
                }
            }
        } catch (ex) {
            specialitiesText = "";
        }

        var graduationYear = (dataUserInfo && dataUserInfo.graduationYear) ? parseInt(dataUserInfo.graduationYear) : -1;

        var doctor_title = (dataUserInfo && dataUserInfo.doctorTitle) ? dataUserInfo.doctorTitle : "";

        var diploma = (dataUserInfo && dataUserInfo.diploma) ? dataUserInfo.diploma : null;
        var intro = (dataUserInfo && dataUserInfo.intro) ? dataUserInfo.intro : null;
        var work_at = (dataUserInfo && dataUserInfo.work_at) ? dataUserInfo.work_at : null;

        let diplomaImg = [];
        if (dataUserInfo && dataUserInfo.diplomaImg) {
            diplomaImg = OHModel.parseJsonStringToJson(dataUserInfo.diplomaImg);
        }

        let certificate = (dataUserInfo && dataUserInfo.certificate) ? dataUserInfo.certificate : "";
        let certificate_img = (dataUserInfo && dataUserInfo.certificateImg) ? OHModel.parseJsonStringToJson(dataUserInfo.certificateImg) : null;
        let certificateImg = [];
        if (certificate_img != null && certificate_img != "") {
            certificateImg.push(certificate_img);
        }

        // --- Show modal image ------
        if (certificateImg.length > 0) {
            let imagesShow1 = [];
            imagesShow1.push({ url: certificateImg[0].url });
            var dataCertificateImg = {
                data: {
                    data: {
                        liked: 0,
                        like_count: 0,
                        comment_count: 0
                    }
                },
                images: imagesShow1
            };
        }
        // --- End show modal image -----
        // --- Show modal image ------
        if (diplomaImg.length > 0) {
            var imagesShow2 = [];
            for (var i in diplomaImg) {
                let temp = diplomaImg[i];
                imagesShow2.push({ url: this.getImageUrl(temp.url) });
            }
            var dataDiplomaImg = {
                data: {
                    data: {
                        liked: 0,
                        like_count: 0,
                        comment_count: 0
                    }
                },
                images: imagesShow2
            };
        }
        // --- End show modal image -----


        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <View style={{ backgroundColor: 'white', paddingBottom: 20 }}>
                        <View
                            style={{
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginTop: 20
                            }}>
                            {this.renderSectionItem("Chức Danh")}
                            {this.renderItem(doctor_title)}
                        </View>
                        <View
                            style={{
                                width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginTop: 20,
                            }}>
                            {this.renderSectionItem("Chuyên Khoa")}
                            {this.renderItem(specialitiesText)}
                        </View>
                        <View
                            style={{
                                width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginTop: 20
                            }}
                        >
                            <OHSelect ref={ref => { this.selectYearGraduation = ref; }} isTouch={false} text={'Năm Tốt Nghiệp'} valueSelected={graduationYear} list={this.state.listYear} navigator={this.props.navigator} onSelected={(v) => { }} />
                        </View>
                        {
                            (certificate != "") ? (
                                <View
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                        marginHorizontal: OHConfig.marginHorizontalApp,
                                        marginTop: 20
                                    }}>
                                    {this.renderSectionItem("Mã Số Hành Nghề")}
                                    {this.renderItem(certificate)}
                                </View>
                            ) : null
                        }
                        {
                            (certificateImg.length > 0) ? (
                                <View>
                                    <Text style={{
                                        marginTop: 20,
                                        marginHorizontal: OHConfig.marginHorizontalApp,
                                        color: OHConfig.secondTextColor,
                                        fontSize: 16
                                    }}>{'Hình Ảnh Chứng Chỉ Hành Nghề:'}</Text>
                                    <View
                                        style={{
                                            backgroundColor: 'transparent',
                                            borderColor: OHConfig.borderColor,
                                            paddingVertical: 5,
                                            paddingHorizontal: OHConfig.marginHorizontalApp
                                        }}>
                                        {this.renderBoxImage(certificateImg, '1')}
                                    </View>
                                </View>
                            ) : null
                        }
                        {
                            (diploma) ? (
                                <View
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                        marginHorizontal: OHConfig.marginHorizontalApp,
                                        marginTop: 20
                                    }}>
                                    {this.renderSectionItem("Chứng Nhận Tốt Nghiệp")}
                                    {this.renderItem(diploma)}
                                </View>
                            ) : null
                        }

                        {(diplomaImg.length > 0) ? (
                            <View>
                                <Text style={{
                                    marginTop: 20,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    color: OHConfig.secondTextColor,
                                    fontSize: 16
                                }}>{'Hình Ảnh Chứng Nhận Tốt Nghiệp:'}</Text>
                                <View
                                    style={{
                                        backgroundColor: 'transparent',
                                        borderColor: OHConfig.borderColor,
                                        paddingVertical: 5,
                                        paddingHorizontal: OHConfig.marginHorizontalApp,
                                    }}>
                                    {this.renderBoxImage(diplomaImg, '2')}
                                </View>
                            </View>) : null
                        }

                        {(work_at) ? (
                            <View
                                style={{
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginTop: 20
                                }}>
                                <OHFloatingLabel
                                    ref={ref => { this.ohFloatingAddress = ref; }}
                                    style={{
                                        width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    }}
                                    disabled={true}
                                    value={work_at}
                                    placeHolder={"Nơi làm việc"} />
                            </View>) : null}
                        {(intro) ? (
                            <View
                                style={{
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginTop: 20
                                }}>
                                {this.renderSectionItem("Giới thiệu")}
                                {this.renderItem(intro)}
                            </View>) : null}
                    </View>
                </KeyboardAwareScrollView>
                {
                    (certificateImg.length > 0) ?
                        <OHSocialNetworkViewPhoto ref="viewPhoto1" data={dataCertificateImg} token={""} />
                        : null
                }
                {
                    (diplomaImg.length > 0) ?
                        <OHSocialNetworkViewPhoto ref="viewPhoto2" data={dataDiplomaImg} token={""} />
                        : null
                }
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = InfoDoctor;
AppRegistry.registerComponent('InfoDoctor', () => InfoDoctor);
