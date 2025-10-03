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

import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  
import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHApptHomeUser extends Component {
    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            listProfile: [],
            isLoading: true
        };
    }

    componentWillMount() {
        tracker.trackScreenView("Lấy máu tại nhà - Danh sách hồ sơ người thân");
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_DS_HSNT,{note:FacebookAppEventKeys.LMTN + ', ' + FacebookAppEventKeys.DS + ', ' + FacebookAppEventKeys.HSNT})
        //-----------------------------------------------------------------------------------------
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
        if (responseData.result == "true" && responseData.one_health_msg &&
            responseData.one_health_msg.list && responseData.one_health_msg.list.length > 0) {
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
            if(this.ohView !== null){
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

    onPressNext = (itemData) => {
        this.props.parameters.callbackProfile(itemData);
        this.props.navigator.pop();
    };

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
            />
        );
    };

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
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}  >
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
                        <TouchableOpacity onPress={() => { this.gotoRegisterInfo(); }} >
                            <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>
                                {"TẠI ĐÂY."}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {view}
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
