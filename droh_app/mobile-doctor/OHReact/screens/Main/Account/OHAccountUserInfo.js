/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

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
    NativeModules,
    DatePickerAndroid,
    Text
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
var ImagePicker = require('react-native-image-picker');

var InfoDoctor = require('./InfoDoctor');
var InfoPersonal = require('./InfoPersonal');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHNavigation = require('../../../controls/OHNavigation');
var OHSelect = require('../../../component/OHSelect');
var OHView = require('../../../component/OHView');
var OHContext = require('../../../controls/OHContext');
var ScrollableTabView = require('react-native-scrollable-tab-view');
import TimerMixin from 'react-timer-mixin';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var backgroundTab = "white";
var TabLineStyle = { backgroundColor: OHConfig.OHColor, height: 5 };
var ColorTextTabSelected = OHConfig.OHColor;
var ColorTextTabUnSelected = OHConfig.textColor;

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var options = {
    title: 'Chọn ảnh đại diện',
    maxWidth: 768,
    maxHeight: 1080,
    allowsEditing: true,
    rotation: 0,
    storageOptions: {
        skipBackup: true,
        path: 'images'
    }
};

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHAccountUserInfo = createReactClass({
    mixins: [TimerMixin],
    getInitialState: function () {
        return {
            avatarBase64: '',
            avatarUrl: this.props.parameters.avatarUrl,
            dataUserInfo: {},
            loading: true,
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Thông tin người dùng');
        //--------------------------------------------------------------------------

        this.getUserInfoFromDatabase();
        try {
            let { navigator } = this.props;
            if (navigator) {
                let currentRoute = navigator.navigationContext.currentRoute;
                if (navigator && navigator.navigationContext && currentRoute) {
                    this.setTimeout(
                        () => {
                            navigator.replace(currentRoute);
                        },
                        250
                    );
                }
            }
        } catch (ex) {
            OHModel.ShowFullLog("OHRegisterDoctorStepOne.js-OHRegisterDoctorStepOne-componentWillMount-ex: " + JSON.stringify(ex), true);
        }
    },

    getDoctorProfile: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/users/' + result + "?user=" + result;
        //     var _body = {};
        //     OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedDoctorProfile)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/users/' + result + "?user=" + result;
                var _body = {};
                OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedDoctorProfile)
        } catch(e) {
            // error reading value
        }
    },

    onDataReceivedDoctorProfile: function (responseData) {
        if (responseData.result == "true") {
            this.setState({
                loading: false
            }, () => {
                var arrayList = responseData.one_health_msg;
                var profile = arrayList[0];
                OHModel.setDatabaseUserInfoObject(profile, null);
                this.getUserInfoFromDatabase();
            });
        }
    },

    getUserInfoFromDatabase: function () {
        OHModel.getDatabaseUserInfoObject((result) => {
            if (this.infoPersonal) {
                this.infoPersonal.updateInfoUser(result);
            } else {
                this.setState({
                    dataUserInfo: result
                });
            }
            if (this.infoDoctor) {
                this.infoDoctor.updateInfoUser(result);
            } else {
                this.setState({
                    dataUserInfo: result
                });
            }
            if (this.state.loading) {
                this.getDoctorProfile();
            }
        });
    },

    onPressChangeAvatar: function () {
        ImagePicker.showImagePicker(options, (response) => {
            if (response.data) {
                this.setState({
                    avatarBase64: 'data:image/png;base64,' + response.data
                }, () => {
                    this.sendMsgToBackendAvatar();
                });
            }
        });
    },

    sendMsgToBackendAvatar: async function () {
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/images';
        //     var _body = {
        //         "image": {
        //             "type": 1,
        //             "data": this.state.avatarBase64,
        //             "user": {
        //                 "id": result
        //             }
        //         }
        //     };
        //     OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedAvatar)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/images';
                var _body = {
                    "image": {
                        "type": 1,
                        "data": this.state.avatarBase64,
                        "user": {
                            "id": result
                        }
                    }
                };
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedAvatar)
        } catch(e) {
            // error reading value
        }
    },

    onDataReceivedAvatar: function (responseData) {
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                this.setState({
                    avatarUrl: responseData.one_health_msg.url,
                }, () => {
                    OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities, diploma, intro, certificate, certificate_img) => {
                        var data = {
                            username: username,
                            first_name: firstname,
                            last_name: lastname,
                            sex: sex,
                            email: email,
                            birthday: birthday,
                            type: type,
                            address: address,
                            ward: {
                                ward_id: ward
                            },
                            district: {
                                district_id: district
                            },
                            province: {
                                province_id: province
                            },
                            status: status,
                            avatar: {
                                url: this.state.avatarUrl
                            },
                            created_time: createdTime,
                            modified_time: modifiedTime,
                            doctor_profile: {
                                graduation_year: graduationYear,
                                doctor_title: doctorTitle,
                                diploma_img: JSON.parse(diplomaImg),
                                specialities: JSON.parse(specialities),
                                diploma: diploma,
                                intro: intro,
                                practice_certificate: certificate,
                                practice_certificate_img: JSON.parse(certificate_img)
                            },
                        }
                        OHModel.setDatabaseUserInfoObject(data, null);
                    })
                });
                OHReactToNative.broadcastData("reloadMain", "{}");
                this.setTimeout(() => {
                    OHReactToNative.broadcastData("updateStatusOnline", "{}");
                }, 1000);

            }
        }
    },

    validateUserinfo: function () {
        var descError = "";
        if (!this.state.firstname) {
            this.setState({
                error: "Tên không được để trống",
            });
            descError = "Tên không được để trống";
            return descError;
        }
        if (!this.state.lastname) {
            this.setState({
                error: "Họ không được để trống",
            });
            descError = "Họ không được để trống";
            return descError;
        }
        return true;
    },

    async onPressSave() {
        var errorDesc = this.validateUserinfo();
        if (errorDesc == true) {
            this.sendMsgToBackendSave();
        } else {
            this.showToastMSG(errorDesc);
        }
    },

    sendMsgToBackendSave: async function (body) {
        if (this.ohView) {
            this.ohView.showProgressBar("Đang cập nhật thông tin");
        }
        // AsyncStorage.getItem("ID").then((result) => {
        //     var url = OHConfig.ohDomain + '/users/' + result;
        //     OHModel.sendMsgToBackend(url, body, 'PUT', this.onDataReceivedSave)
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                var url = OHConfig.ohDomain + '/users/' + result;
                OHModel.sendMsgToBackend(url, body, 'PUT', this.onDataReceivedSave)
        } catch(e) {
            // error reading value
        }
    },

    onDataReceivedSave: function (responseData) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true") {
            let one_health_msg = responseData.one_health_msg;
            OHModel.setDatabaseUserInfoObject(one_health_msg, (result) => {
                if (result && result == true) {
                    if (this.ohView) {
                        this.setTimeout(() => {
                            this.ohView.showAlert(
                                "Thành công",
                                "Thông tin cá nhân của bạn đã được cập nhật.",
                                ["ĐỒNG Ý"],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) {
                                        OHContext.finishActivity("OHAccountUserInfoRoot", {});
                                    }
                                });
                        }, 600);
                    }
                    this.getUserInfoFromDatabase();
                    this.setTimeout(() => {
                        OHReactToNative.broadcastData("reloadMain", "{}");
                        this.setTimeout(() => {
                            OHReactToNative.broadcastData("updateStatusOnline", "{}");
                        }, 1000);
                    }, 1000);
                }
            });
        } else {
            this.showToastMSG(responseData.error.description);
        }
    },

    showToastMSG(msg) {
        if (this.ohView) {
            this.ohView.showAlertBarMessage(msg);
        }
    },

    renderAvatar: function () {
        return (
            <View style={{ backgroundColor: 'white' }}>
                <TouchableOpacity
                    style={{
                        backgroundColor: 'white',
                        width: widthScreen,
                        height: 70,
                        borderBottomWidth: 1,
                        borderTopWidth: 1,
                        borderColor: '#cccccc',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    onPress={this.onPressChangeAvatar}>
                    <View style={{ flex: 1, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{"Thay đổi ảnh đại diện"}</Text>
                    </View>
                    <Image
                        style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }}
                        source={(this.state.avatarUrl && this.state.avatarUrl != '') ? { uri: this.state.avatarUrl } : require('../../../image/avatar/ic_avatar2.jpg')} />
                    <View style={{ width: 24, height: 24, borderColor: OHConfig.OHColor, marginHorizontal: OHConfig.marginHorizontalApp / 2, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ width: 16, height: 16, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {this.renderAvatar()}
                <ScrollableTabView
                    style={styles.container}
                    tabBarUnderlineStyle={TabLineStyle}
                    tabBarBackgroundColor={backgroundTab}
                    tabBarActiveTextColor={ColorTextTabSelected}
                    tabBarInactiveTextColor={ColorTextTabUnSelected}
                    locked={Platform.OS === 'android' ? true : false}
                >
                    <View style={{ flex: 1 }} tabLabel="THÔNG TIN CÁ NHÂN">
                        <InfoPersonal ref={ref => { this.infoPersonal = ref; }} dataUserInfo={this.state.dataUserInfo} sendMsgToBackendSave={this.sendMsgToBackendSave} navigator={this.props.navigator} showToast={this.showToastMSG} />
                    </View>
                    <View style={{ flex: 1 }} tabLabel="THÔNG TIN BÁC SĨ">
                        <InfoDoctor ref={ref => { this.infoDoctor = ref; }} dataUserInfo={this.state.dataUserInfo} />
                    </View>
                </ScrollableTabView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: OHConfig.backgroundColor
    },
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start'
    },
});

module.exports = OHAccountUserInfo;
AppRegistry.registerComponent('OHAccountUserInfo', () => OHAccountUserInfo);
