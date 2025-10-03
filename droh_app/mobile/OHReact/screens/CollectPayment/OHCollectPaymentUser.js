/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from "react";
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    Keyboard,
    ListView,
    Modal
} from "react-native";

import {
    Container,
    Header,
    Title,
    Content,
    Button,
    Item,
    Label,
    Input,
    Body,
    Left,
    Right,
    Form,
    Text,
    Spinner
} from "native-base";
import Icon from "react-native-vector-icons/Ionicons";
import OHLoading from "../../component/OHLoading";

var OHModel = require("../../controls/OHModel");
var OHConfig = require("../../controls/OHConfig");
var OHView = require("../../component/OHView");
var OHContext = require("../../controls/OHContext");
var OHNullScreen = require("../../component/OHNullScreen");
var OHAccountRelativePatientCode = require("../../screens/Main/Account/OHAccountRelativePatientCode");
import OHApptHospitalSearch from '../ApptHospital/OHApptHospitalSearch';

import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalUser extends Component {
    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.itemSelected = null;
        this.isUpdate = false;
        this.isHongDuc = false;
        this.isDrKhoa = false;
        this.isNhiDong = false;
        this.isUngBuou = false;
        this.allowEmptyCode = false;
        this.hospital = {};
        this.state = {
            listProfile: [],
            isLoading: true,
            isShowPC: false,
            dataPC: []
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLKBV_DS_HSNT, { note: FacebookAppEventKeys.DLKBV + ', ' + FacebookAppEventKeys.DS + ', ' + FacebookAppEventKeys.HSNT })
        tracker.trackScreenView(
            "Đặt lịch khám tại bệnh viện - Danh sách hồ sơ người thân"
        );
        //-----------------------------------------------------------------------------------------

        const { parameters } = this.props;
        if (parameters.hasOwnProperty("data")) {
            this.hospital = parameters.data.hospital;
        } else {
            this.hospital = parameters.hospital;
        }

        if (this.hospital && this.hospital.key && this.hospital.key === 'hong_duc') {
            this.isHongDuc = true;
        }
        if (this.hospital && this.hospital.key && this.hospital.key === 'drkhoa') {
            this.isDrKhoa = true;
        }
        if (this.hospital && this.hospital.key && this.hospital.key === 'ung_buou') {
            this.isUngBuou = true;
        }
        if (this.hospital && this.hospital.key && this.hospital.key === 'nhi_dong') {
            this.isNhiDong = true;

            if (this.hospital.allow_patient_empty && this.hospital.allow_patient_empty == true) {
                this.allowEmptyCode = true;
            }
        }
    }

    componentDidMount() {
        setTimeout(() => {
            this.sendMsgToBackendProfiles();
        }, 800);
    }

    sendMsgToBackendProfiles = () => {
        var url = OHConfig.ohDomain + "/profiles";
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", this.onDataReceivedProfiles);
    };

    onDataReceivedProfiles = responseData => {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (
            responseData.result == "true" &&
            responseData.one_health_msg &&
            responseData.one_health_msg.list &&
            responseData.one_health_msg.list.length > 0
        ) {
            this.setState({
                listProfile: responseData.one_health_msg.list,
                isLoading: false
            });
        } else {
            this.setState({
                listProfile: [],
                isLoading: false
            });
        }
    };

    gotoRegisterInfo = () => {
        this.props.navigator.push({
            title: "Đăng ký thông tin",
            name: "OHAccountRelativeAdd",
            component: require("../Main/Account/OHAccountRelativeAdd"),
            passProps: {
                parameters: {
                    userInfoCallback: this.messageResult,
                }
            }
        });
    };

    messageResult = profile => {
        this.sendMsgToBackendProfiles();

        setTimeout(() => {
            if (this.ohView !== null) {
                this.ohView.showAlertView(
                    "Thành công",
                    "Đã thêm hồ sơ!",
                    ["ĐỒNG Ý"],
                    selectedIndex => {
                        if (selectedIndex == 0) {

                        }
                    },
                    false,
                    null,
                    true
                );
            }
        }, 1000);
    };

    messageResult2 = profile => {
        this.sendMsgToBackendProfiles();

        setTimeout(() => {
            if (this.ohView !== null) {
                this.ohView.showAlertView(
                    "Thành công",
                    "Đã cập nhật hồ sơ!",
                    ["ĐỒNG Ý"],
                    selectedIndex => {
                        if (selectedIndex == 0) {

                        }
                    },
                    false,
                    null,
                    true
                );
            }
        }, 1000);
    };

    onPressNext = itemData => {
        this.itemSelected = itemData;
        this.isUpdate = false;

        let patCodeHongDuc = (itemData.his_profile && itemData.his_profile.patient_code && itemData.his_profile.patient_code != '') ? itemData.his_profile.patient_code : '';
        let patCodeDrKhoa = (itemData.drkhoa && itemData.drkhoa.patient_code && itemData.drkhoa.patient_code != '') ? itemData.drkhoa.patient_code : '';
        if (this.isHongDuc && patCodeHongDuc == '') {
            this.getCheckPatientCode();
        } else if (this.isDrKhoa && patCodeDrKhoa == '') {
            this.getCheckPatientCode();
        } else if (this.isNhiDong) {
            let patientCode = (itemData.nhi_dong && itemData.nhi_dong.patient_code && itemData.nhi_dong.patient_code != '') ? itemData.nhi_dong.patient_code : '';
            let yearold = OHModel.getYearOld(itemData.birthday, false, 18);

            if (patientCode == '' && this.allowEmptyCode == false) {
                if (this.ohView !== null) {
                    this.ohView.showAlertView(
                        "Thông báo",
                        'Hồ sơ chưa có mã bệnh nhân. Vui lòng cập nhật mã bệnh nhân để tiếp tục!',
                        ["CẬP NHẬT", "HỦY"],
                        selectedIndex => {
                            if (selectedIndex == 0) {
                                this.props.navigator.push({
                                    title: 'Cập nhật mã hồ sơ',
                                    name: 'OHApptHospitalSearch',
                                    component: OHApptHospitalSearch,
                                    passProps: {
                                        parameters: {
                                            profile: itemData,
                                            hospital: this.hospital,
                                            searchCallback: this.messageResult2
                                        }
                                    }
                                });
                            }
                        },
                        false,
                        null,
                        true
                    );
                }
            } else if (yearold.overLimit) {
                if (this.ohView !== null) {
                    this.ohView.showAlertView(
                        "Thông báo",
                        'Bệnh nhân phải nhỏ hơn 18 tuổi. Vui lòng cập nhật ngày sinh để tiếp tục!',
                        ["CẬP NHẬT", "HỦY"],
                        selectedIndex => {
                            if (selectedIndex == 0) {
                                this.props.navigator.push({
                                    title: 'Cập nhật thông tin',
                                    name: 'OHAccountRelativeAdd',
                                    component: require("../Main/Account/OHAccountRelativeAdd"),
                                    passProps: {
                                        parameters: {
                                            item: itemData,
                                            userInfoCallback: this.messageResult2
                                        }
                                    }
                                });
                            }
                        },
                        false,
                        null,
                        true
                    );
                }
            } else {
                this.gotoNextPage();
            }
        } else {
            this.gotoNextPage();
        }
    };

    gotoNextPage = () => {
        if (this.props.parameters.callbackProfile && this.itemSelected) {
            this.props.parameters.callbackProfile(this.itemSelected);
        }
        this.props.navigator.pop();
    }

    // check exist patient code
    getCheckPatientCode = () => {
        this.ohView.showProgressBar();

        let name = OHModel.getFullName(this.itemSelected);
        let sex = this.itemSelected.sex ? this.itemSelected.sex : "";
        let birthday = this.itemSelected.birthday ? this.itemSelected.birthday : "";
        let identity = this.itemSelected.identity_num ? this.itemSelected.identity_num : "";

        let url = OHConfig.ohDomain + '/profiles/check-info?';
        url += 'name=' + encodeURIComponent(name);
        url += '&birthday=' + encodeURIComponent(birthday);
        url += '&sex=' + (sex == 1 ? 'male' : 'female');
        if (identity != '') {
            url += '&identity_num=' + encodeURIComponent(identity);
        }
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedCheckPatientCode);
    }

    receivedCheckPatientCode = (response) => {
        this.ohView.hideProgressBar();

        if (response.result == "true" && response.one_health_msg) {
            let resData = response.one_health_msg;
            if (resData.length > 0) {
                setTimeout(() => {
                    this.setState({
                        isShowPC: true,
                        dataPC: resData
                    });
                }, 500);
            } else {
                if (this.isUpdate) {
                    setTimeout(() => {
                        if (this.ohView !== null) {
                            let mess = 'Không tìm thấy hồ sơ của bạn ở ';
                            if (this.isHongDuc) {
                                mess += 'bệnh viện đa khoa ' + this.hospital.name;
                            } else if (this.isDrKhoa) {
                                mess += 'phòng khám ' + this.hospital.name;
                            }
                            this.ohView.showAlertView(
                                "Thông báo",
                                mess,
                                ["ĐÓNG"],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) {

                                    }
                                }, false, null, true
                            );
                        }
                    }, 500);
                } else {
                    this.gotoNextPage();
                    this.updateProfileWithNewPatientCode("new");
                }
            }
        } else {
            let message = 'Không kết nối được với hệ thống!';
            if (response.error && response.error.message) {
                message = response.error.message;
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

    updateProfileWithNewPatientCode = (patCode) => {
        let address = '';
        let ward = '';
        let district = '';
        let province = '';
        if (this.itemSelected.location) {
            let loc = this.itemSelected.location;
            address = loc.address ? loc.address : "";
            ward = (loc.ward && loc.ward.ward_id) ? loc.ward.ward_id : "";
            district = (loc.district && loc.district.district_id) ? loc.district.district_id : "";
            province = (loc.province && loc.province.province_id) ? loc.province.province_id : "";
        }
        let method = 'PUT';
        let url = OHConfig.ohDomain + '/profiles/' + this.itemSelected._id;
        let _body = {
            "address": address,
            "province": province,
            "district": district,
            "ward": ward
        };
        if (this.isHongDuc) {
            _body.his_profile = {
                "patient_code": patCode
            };
        } else if (this.isDrKhoa) {
            _body.drkhoa = {
                "patient_code": patCode
            }
        }
        OHModel.sendMsgToBackend(url, _body, method, (response) => {
            // update profile
            if (response.result == "true") {
                this.sendMsgToBackendProfiles();
            }
        });
    }

    onPressUpdatePatientCode = (itemData) => {
        this.itemSelected = itemData;
        this.isUpdate = true;
        this.getCheckPatientCode();
    }

    onPressUpdatePatientCode2 = (itemData) => {
        this.props.navigator.push({
            title: 'Cập nhật mã hồ sơ',
            name: 'OHApptHospitalSearch',
            component: OHApptHospitalSearch,
            passProps: {
                parameters: {
                    profile: itemData,
                    hospital: this.hospital,
                    searchCallback: this.messageResult2
                }
            }
        });
    }

    onPressDelete = () => {
        this.setState({
            isShowPC: false
        }, () => {
            this.updateProfileWithNewPatientCode("");
        });
    }

    onPressSkip = (pat_code) => {
        this.setState({
            isShowPC: false
        }, () => {
            this.gotoNextPage();
            if (pat_code == '') {
                this.updateProfileWithNewPatientCode("new");
            }
        });
    }

    onPressSelected = (patCode) => {
        this.setState({
            isShowPC: false
        }, () => {
            this.updateProfileWithNewPatientCode(patCode);
        });
    }

    // ============= ============== ================= =============== ===========

    renderItemData = (item) => {
        let name = OHModel.getFullName(item);
        let relationship = OHModel.getRelationshipName(item.relationship);
        let sex = item.sex ? OHModel.getNameSex(item.sex) : "";
        let yearold = item.birthday ? OHModel.getYearOld(item.birthday) : "";
        let phone = (item.phone && item.phone != 'false') ? item.phone : '';
        if (phone == '') {
            phone = (item.phones && item.phones.length > 0) ? item.phones[0] : '';
        }

        let address = '';
        if (item.location) {
            let loc = item.location;
            address = loc.address ? (loc.address + " ") : "";
            address += (loc.ward && loc.ward.vi_name) ? (loc.ward.vi_name + " ") : "";
            address += (loc.district && loc.district.vi_name) ? (loc.district.vi_name + " ") : "";
            address += (loc.province && loc.province.vi_name) ? (loc.province.vi_name + " ") : "";
        }

        let patCodeHongDuc = (item.his_profile && item.his_profile.patient_code && item.his_profile.patient_code != '') ? item.his_profile.patient_code : '';
        let patCodeDrKhoa = (item.drkhoa && item.drkhoa.patient_code && item.drkhoa.patient_code != '') ? item.drkhoa.patient_code : '';
        let patCodeNhiDong = (item.nhi_dong && item.nhi_dong.patient_code && item.nhi_dong.patient_code != '') ? item.nhi_dong.patient_code : '';
        let patCodeUngBuou = (item.ung_buou && item.ung_buou.patient_code && item.ung_buou.patient_code != '') ? item.ung_buou.patient_code : '';

        return (
            <TouchableOpacity onPress={() => { this.onPressNext(item) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10 }}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Icon name="md-person" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14, fontWeight: 'bold' }} numberOfLines={1}>{name}</Text>
                        </View>
                        {
                            (sex.trim() != "") ? (
                                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                    <Icon name={sex == 'Nam' ? "md-male" : "md-female"} style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{sex}</Text>
                                </View>
                            ) : null
                        }
                        {
                            (yearold.trim() != "") ? (
                                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                    <Icon name="md-calendar" style={styles.icon} />
                                    <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{yearold}</Text>
                                </View>
                            ) : null
                        }
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Icon name="md-people" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{relationship}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Icon name="md-call" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }}>{phone}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Icon name="md-pin" style={styles.icon} />
                            <Text style={{ flex: 1, color: OHConfig.secondTextColor, fontSize: 14 }} numberOfLines={2} >{address}</Text>
                        </View>
                        {
                            (this.isHongDuc) ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Icon name="md-barcode" style={styles.icon} />
                                    {
                                        (patCodeHongDuc != '') ? (
                                            <Text style={{ color: OHConfig.colorCancel, fontSize: 14, marginRight: 10 }} >{patCodeHongDuc}</Text>
                                        ) : null
                                    }
                                    <TouchableOpacity style={{ borderRadius: 12, borderColor: OHConfig.OHColor, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 3 }}
                                        onPress={() => this.onPressUpdatePatientCode(item)}>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 14 }} >{'CẬP NHẬT'}</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null
                        }
                        {
                            (this.isDrKhoa) ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Icon name="md-barcode" style={styles.icon} />
                                    {
                                        (patCodeDrKhoa != '') ? (
                                            <Text style={{ color: OHConfig.colorCancel, fontSize: 14, marginRight: 10 }} >{patCodeDrKhoa}</Text>
                                        ) : null
                                    }
                                    <TouchableOpacity style={{ borderRadius: 12, borderColor: OHConfig.OHColor, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 3 }}
                                        onPress={() => this.onPressUpdatePatientCode(item)}>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 14 }} >{'CẬP NHẬT'}</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null
                        }
                        {
                            (this.isNhiDong) ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Icon name="md-barcode" style={styles.icon} />
                                    {
                                        (patCodeNhiDong != '') ? (
                                            <Text style={{ color: OHConfig.colorCancel, fontSize: 14, marginRight: 10 }} >{patCodeNhiDong}</Text>
                                        ) : null
                                    }
                                    <TouchableOpacity style={{ borderRadius: 12, borderColor: OHConfig.OHColor, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 3 }}
                                        onPress={() => this.onPressUpdatePatientCode2(item)}>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 14 }} >{'CẬP NHẬT'}</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null
                        }
                        {
                            (this.isUngBuou) ? (
                                <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                                    <Icon name="md-barcode" style={styles.icon} />
                                    {
                                        (patCodeUngBuou != '') ? (
                                            <Text style={{ color: OHConfig.colorCancel, fontSize: 14, marginRight: 10 }} >{patCodeUngBuou}</Text>
                                        ) : null
                                    }
                                    <TouchableOpacity style={{ borderRadius: 12, borderColor: OHConfig.OHColor, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 3 }}
                                        onPress={() => this.onPressUpdatePatientCode2(item)}>
                                        <Text style={{ color: OHConfig.OHColor, fontSize: 14 }} >{'CẬP NHẬT'}</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null
                        }
                    </View>
                    <View style={{ marginLeft: 10 }}>
                        <TouchableOpacity onPress={() => this.onPressNext(item)} >
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: OHConfig.OHColor, paddingHorizontal: 10, paddingVertical: 5 }}>
                                <Text style={{ fontSize: 14, color: 'white', marginRight: 5 }}>{'CHỌN'}</Text>
                                <Image style={{ width: 12, height: 12, tintColor: 'white' }} source={require('../../image/homepage/ic_next.png')} />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }}>
                <OHNullScreen text={"Chưa có hồ sơ"} backgroundColor={"white"} />
            </ScrollView>
        );
    };

    renderLoading = () => {
        return <OHLoading type={2} text={"Đang tải dữ liệu ..."} />;
    };

    renderListData = () => {
        let listData = this.state.listProfile;
        var dataSource = this.ds.cloneWithRows(listData);
        return (
            <ListView
                dataSource={dataSource}
                keyExtractor={(item, index) => index}
                renderRow={item => this.renderItemData(item)}
                style={{ flex: 1 }}
                enableEmptySections={true}
                removeClippedSubviews={false}
            />
        );
    };

    renderModalPatientCode = () => {
        let pat_code = '';
        if (this.isHongDuc) {
            pat_code = (this.itemSelected && this.itemSelected.his_profile && this.itemSelected.his_profile.patient_code && this.itemSelected.his_profile.patient_code != '') ? this.itemSelected.his_profile.patient_code : '';
        } else if (this.isDrKhoa) {
            pat_code = (this.itemSelected && this.itemSelected.drkhoa && this.itemSelected.drkhoa.patient_code && this.itemSelected.drkhoa.patient_code != '') ? this.itemSelected.drkhoa.patient_code : '';
        }
        return (
            <Modal
                animationType={'slide'}
                transparent={true}
                visible={this.state.isShowPC}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, marginTop: (Platform.OS == 'ios' ? 40 : 0), backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <View style={{ flex: 1, flexDirection: 'column', paddingTop: 20, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: 'white' }}>
                        <OHAccountRelativePatientCode data={this.state.dataPC} next={this.onPressSelected} hospital={this.hospital} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") ? 20 : 0 }}>
                            {
                                (pat_code != '') ? (
                                    <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, backgroundColor: OHConfig.colorCancel }}
                                        onPress={() => this.onPressDelete()}>
                                        <Text style={{ fontSize: 16, color: 'white' }}>{'XÓA MÃ'}</Text>
                                    </TouchableOpacity>
                                ) : null
                            }
                            <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, backgroundColor: OHConfig.OHColor }}
                                onPress={() => this.onPressSkip(pat_code)}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'BỎ QUA'}</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={{ position: 'absolute', top: 10, right: 20 }} onPress={() => { this.setState({ isShowPC: false }); }}>
                            <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../image/socialnetwork/ic_close_red.png")} />
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        );
    }


    render() {
        let view = null;
        if (this.state.listProfile.length > 0) {
            view = this.renderListData();
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView
                ref={ref => {
                    this.ohView = ref;
                }}
                style={styles.container}
            >
                <View
                    style={{
                        flexDirection: "column",
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                        backgroundColor: OHConfig.backgroundColor,
                        borderColor: OHConfig.borderColor,
                        borderBottomWidth: StyleSheet.hairlineWidth
                    }}
                >
                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>
                        {"⚬ Vui lòng chọn thông tin bệnh nhân."}
                    </Text>
                    <View style={{ flexDirection: "row", marginTop: 5 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.secondTextColor }}>
                            {"⚬ Hoặc đăng ký mới "}
                        </Text>
                        <TouchableOpacity
                            onPress={() => {
                                this.gotoRegisterInfo();
                            }}
                        >
                            <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>
                                {"TẠI ĐÂY."}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {view}
                {this.renderModalPatientCode()}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        width: widthScreen,
        flexDirection: "column",
        backgroundColor: "white"
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
    shadowView: {
        elevation: 4, // android
        shadowOffset: { width: 0, height: 4 }, // ios
        shadowColor: "#999", // ios
        shadowOpacity: 0.5 // ios
    }
});
