import React, { Component } from "react";
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ImageBackground,
    ScrollView,
    Text,
    ListView,
    RefreshControl,
    Animated,
    Keyboard,
    Platform
} from "react-native";

import Icon from "react-native-vector-icons/Ionicons";
import { Item, Input } from "native-base";
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";

import OHLoading from "../../component/OHLoading";
import OHApptHospitalRegisterUngBuou from "./OHApptHospitalRegisterUngBuou";
import OHApptHospitalSearch from './OHApptHospitalSearch';

var OHReactToNative = require("../../native/OHReactToNative");
var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHNavigation = require("../../controls/OHNavigation");
var OHModel = require("../../controls/OHModel");
var OHNullScreen = require("../../component/OHNullScreen");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);
import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHospitalSpecial extends Component {
    constructor(props) {
        super(props);

        this.itemSelected = null;
        this.profile = props.parameters.profile;
        this.hospital = props.parameters.hospital;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            isLoading: true,
            listData: []
        };
    }

    componentWillMount() {
        tracker.trackScreenView("Đặt lịch khám tại bệnh viện - Màn hình chuyên khoa");
        AppEventsLogger.logEvent(FacebookAppEventKeys.DLKBV_MH_BENH_VIEN, { note: FacebookAppEventKeys.DLKBV + ', ' + FacebookAppEventKeys.MH })
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        this.ohView.showProgressBar();

        setTimeout(() => {
            this.getListData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() { }

    getListData = () => {
        var url = OHConfig.ohDomain + "/other_hos/specialities?source=" + this.hospital.key;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", this.receivedListData);
    };

    receivedListData = response => {
        this.ohView.hideProgressBar();

        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let arrTemp = response.one_health_msg;
            this.setState({
                isLoading: false,
                listData: arrTemp
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    };

    // check before
    getCheckBefore = () => {
        this.ohView.showProgressBar();

        let profileId = this.profile._id ? this.profile._id : (this.profile.profileId ? this.profile.profileId : '');
        let url = OHConfig.ohDomain + '/other_hos/schedule_appointments/check-before?source=' + this.hospital.key + '&profile=' + profileId;
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedCheckBefore);
    }

    receivedCheckBefore = (response) => {
        this.ohView.hideProgressBar();
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.ub_profile_code) {
            setTimeout(() => {
                let ubProfileCode = response.one_health_msg.ub_profile_code;
                this.props.navigator.push({
                    title: "Đặt lịch khám",
                    name: "OHApptHospitalRegisterUngBuou",
                    component: OHApptHospitalRegisterUngBuou,
                    passProps: {
                        parameters: {
                            profile: this.profile,
                            hospital: this.hospital,
                            special: this.itemSelected,
                            ubProfileCode: ubProfileCode
                        }
                    }
                });
            }, 500);
        } else {
            setTimeout(() => {
                let mess = 'Không thể kết nối đến hệ thống!';
                if (response.error && response.error.message) {
                    mess = response.error.message;

                    if(this.ohView !== null){
            this.ohView.showAlertView(
                        "Thông báo",
                        mess,
                        ["CẬP NHẬT", "HỦY"],
                        selectedIndex => {
                            if (selectedIndex == 0) {
                                this.props.navigator.push({
                                    title: 'Cập nhật mã hồ sơ',
                                    name: 'OHApptHospitalSearch',
                                    component: OHApptHospitalSearch,
                                    passProps: {
                                        parameters: {
                                            profile: this.profile,
                                            hospital: this.hospital,
                                            searchCallback: this.messageResult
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
                    if(this.ohView !== null){
            this.ohView.showAlertView(
                        "Thông báo",
                        mess,
                        ["ĐÓNG"],
                        selectedIndex => {
                            if (selectedIndex == 0) {}
                        },
                        false,
                        null,
                        true
                    );
                }
                }
            }, 500);
        }
    }

    messageResult = () => {
        setTimeout(() => {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thông báo",
                'Đã cập nhật hồ sơ!',
                ["TIẾP TỤC"],
                selectedIndex => {
                    if (selectedIndex == 0) {
                        this.getCheckBefore();
                    }
                },
                false,
                null,
                true
            );
            }
        }, 500);
    };
    //----------------------------------

    onPressItem = itemData => {
        this.itemSelected = itemData;
        if (itemData.ung_buou_code) {
            this.getCheckBefore();
        } else {
            this.props.navigator.push({
                title: "Đặt lịch khám",
                name: "OHApptHospitalRegisterUngBuou",
                component: OHApptHospitalRegisterUngBuou,
                passProps: {
                    parameters: {
                        profile: this.profile,
                        hospital: this.hospital,
                        special: itemData
                    }
                }
            });
        }
    };

    renderItem = (item, sectionID, rowID) => {
        let space = { marginTop: 20 };
        if (rowID == this.state.listData.length - 1) {
            space = { marginVertical: 20 };
        }
        return (
            <View style={[{ marginHorizontal: 20, borderRadius: 10, backgroundColor: OHConfig.OHColor }, space]}  >
                <TouchableOpacity style={{ flex: 1, flexDirection: "column", alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 10 }}
                    onPress={() => this.onPressItem(item)} >
                    <Text style={{ fontSize: 16, color: 'white' }}>{item.name}</Text>
                </TouchableOpacity>
            </View>
        );
    };

    renderListView = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) =>
                    this.renderItem(rowData, sectionID, rowID)
                }
                enableEmptySections={true}
            />
        );
    };

    renderLoading = () => {
        return <OHLoading type={2} text={"Đang tải dữ liệu ..."} />;
    };

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", "#4d4d4d", "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    };

    renderEmpty = () => {
        return (
            <ScrollView
                style={{ flex: 1 }}
                refreshControl={this.renderRefreshControl()}
            >
                <OHNullScreen
                    text={"Không tìm thấy dữ liệu!"}
                    backgroundColor={"white"}
                />
            </ScrollView>
        );
    };

    render() {
        let view = [];
        if (this.state.listData.length > 0) {
            view.push(this.renderListView());
        } else if (this.state.isLoading === false) {
            view.push(this.renderEmpty());
        } else {
            view.push(this.renderLoading());
        }
        return (
            <OHView
                ref={ref => {
                    this.ohView = ref;
                }}
                style={styles.container}
            >
                {view}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
        width: widthScreen
    },
    icon: {
        fontSize: 12,
        width: 30,
        color: OHConfig.secondTextColor
    }
});
