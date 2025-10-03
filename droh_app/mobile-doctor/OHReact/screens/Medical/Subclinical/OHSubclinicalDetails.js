/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:45 AM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    Image,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
var OHInputText = require('../../../component/OHInputText');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHSubclinicalDetails = createReactClass({
    doctorID: 0,

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            listPhysic: [],
            name: '',
            old: 0,
            sex: -1,
            address: ''
        };
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillMount: function () {
        tracker.trackScreenView('Chỉ định cận lâm sàng - Xem chi tiết');
        //--------------------------------------------------------------------------

        this.sendMsgToBackendSubclinicalDetails();
    },

    sendMsgToBackendSubclinicalDetails: function () {
        var id = "";
        if (this.props.parameters && this.props.parameters.id) {
            id = this.props.parameters.id;
        }
        var url = OHConfig.ohDomain + '/paraclinical/' + id;
        var _body = {};
        console.log("[React] _body: " + JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSubclinicalDetails);
    },

    onDataReceivedSubclinicalDetails: function (responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg[0]) {
                this.setState({
                    itemSubclinicalDetails: responseData.one_health_msg[0],
                    listPhysic: responseData.one_health_msg[0].Subclinical
                });
                this.getInfoPatient(responseData.one_health_msg[0].patient._id);
            }
        }
    },

    getInfoPatient() {
        try {
            OHModel.sendMsgToBackend(OHConfig.ohDomain + '/users/' + this.props.parameters.userId, null, "GET", this.onReceiveResponseInfoPatient);
        } catch (ex) {
            OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-getInfoPatient-ex: " + JSON.stringify(ex), true);
        }
    },

    onReceiveResponseInfoPatient(responseData) {
        let { one_health_msg, result } = responseData;
        OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-onReceiveResponseInfoPatient-typeof: " + (typeof one_health_msg));
        if (result == 'true') {
            let item = one_health_msg.length > 0 ? one_health_msg[0] : one_health_msg;

            let olds = "";
            let durationTime = OHModel.durationDate(OHModel.getTimeFormServer(item.birthday ? item.birthday : null).getTime(), OHModel.getCurrentTotalMiliSeconds());
            if (durationTime.year > 0) {
                olds = durationTime.year + " tuổi";
            } else if (durationTime.month > 0) {
                olds = durationTime.month + " tháng tuổi";
            } else {
                olds = durationTime.day + " ngày tuổi";
            }

            this.setState({
                name: OHModel.getFullName(item),
                old: olds,
                sex: item.sex,
                address: item.address
            });
        }
    },

    showAlertError(msg, callBack = null) {
        if (this.ohView) {
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-showAlertError-indexSelected: " + indexSelected);
                if (callBack) {
                    callBack(indexSelected);
                }
            })
        } else {

        }
    },

    renderInfoPatient() {
        OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-renderInfoPatient");
        return (
            <View >
                <TexboxKeyValue
                    listTextBox={[
                        { title: "Họ Tên: ", value: this.state.name },
                        { title: "Tuổi: ", value: this.state.old },
                        { title: "Giới Tính: ", value: OHModel.getNameSex(this.state.sex) },
                        { title: "Địa Chỉ: ", value: this.state.address }
                    ]}
                />
            </View>
        );
    },

    onResponseSubclinicalName(responseData) {
        let { error, one_health_msg, result } = responseData;
        if (result == 'true') {
            this.showAlertError("Chỉ định cận lâm sàng thành công", (index) => {
                this.props.navigator.popToTop();
            });
        } else {
            this.showAlertError(error.description);
        }
    },

    onPressResult(item) {
        if (this.props.navigator) {
            this.props.navigator.push({
                title: "Kết quả CLS",
                name: 'OHSubclinicalResult',
                component: require('./OHSubclinicalResult'),
                passProps: {
                    parameters: {
                        id: item._id
                    }
                },
            });
        }
    },

    renderButton: function () {
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.status && this.state.itemSubclinicalDetails.status == 5) {
            return (<View style={{ marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity onPress={() => this.onPressResult(this.state.itemSubclinicalDetails)} style={{ height: 50, width: 200, backgroundColor: 'white', borderWidth: 1, marginHorizontal: 5, borderColor: OHConfig.secondTextColor, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ width: 30, height: 30, margin: 10, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../../image/subclinical/ic_result.png')} />
                    <Text style={{ color: OHConfig.textColor, backgroundColor: 'transparent' }}>{"Xem kết quả"}</Text>
                </TouchableOpacity>
            </View>);
        }
    },

    render() {
        OHModel.ShowFullLog("OHSubclinicalDetails.js-OHSubclinicalDetails-render");
        var nameSubclinical = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0]) {
            if (this.state.itemSubclinicalDetails.services[0].vi_name) {
                nameSubclinical = this.state.itemSubclinicalDetails.services[0].vi_name.trim();
            } else if (this.state.itemSubclinicalDetails.services[0].en_name) {
                nameSubclinical = this.state.itemSubclinicalDetails.services[0].en_name.trim();
            } else if (this.state.itemSubclinicalDetails.services[0].insurance_name) {
                nameSubclinical = this.state.itemSubclinicalDetails.services[0].insurance_name.trim();
            }
        }

        var nameSubclinicalGroup = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.services && this.state.itemSubclinicalDetails.services[0].vi_group_name) {
            nameSubclinicalGroup = this.state.itemSubclinicalDetails.services[0].vi_group_name;
        }

        var note = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.note) {
            note = this.state.itemSubclinicalDetails.note;
        }

        var code = "";
        if (this.state.itemSubclinicalDetails && this.state.itemSubclinicalDetails.simple_code) {
            code = this.state.itemSubclinicalDetails.simple_code;
        }

        return (
            <OHView ref={ref => {
                this.ohView = ref;
            }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>THÔNG TIN BỆNH NHÂN</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', flex: 1, paddingVertical: 10 }}>
                        <TexboxKeyValue
                            listTextBox={[
                                { title: "Họ Tên: ", value: this.state.name },
                                { title: "Tuổi: ", value: this.state.old },
                                { title: "Giới Tính: ", value: OHModel.getNameSex(this.state.sex) },
                                { title: "Địa Chỉ: ", value: this.state.address }
                            ]}
                        />
                    </View>
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>CHỈ ĐỊNH CẬN LÂM SÀNG</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', paddingVertical: 5 }}>
                        <View style={{
                            flexDirection: 'row',
                            paddingHorizontal: OHConfig.marginHorizontalApp,
                            paddingVertical: 5,
                            justifyContent: 'space-between'
                        }}>
                            <Text style={{ color: OHConfig.secondTextColor }}>
                                {"Loại:"}
                            </Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, textAlign: 'right' }}>
                                {nameSubclinicalGroup}
                            </Text>
                        </View>
                        <View style={{
                            flexDirection: 'row',
                            paddingHorizontal: OHConfig.marginHorizontalApp,
                            paddingVertical: 5,
                            justifyContent: 'space-between'
                        }}>
                            <Text style={{ color: OHConfig.secondTextColor }} >
                                {"Tên:"}
                            </Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, textAlign: 'right' }}>
                                {nameSubclinical}
                            </Text>
                        </View>
                    </View>
                    {
                        (note != "") ? (
                            <View>
                                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>DẶN DÒ</Text>
                                </View>
                                <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                                    <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{note}</Text>
                                </View>
                            </View>
                        ) : null
                    }
                    <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14 }}>MÃ CẬN LÂM SÀNG</Text>
                    </View>
                    <View style={{ backgroundColor: 'white', paddingVertical: 10 }}>
                        <Text style={{ marginHorizontal: OHConfig.marginHorizontalApp, color: OHConfig.textColor }}>{code}</Text>
                    </View>
                    {this.renderButton()}
                </KeyboardAwareScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerView: {
        flex: 1,
        backgroundColor: 'white',
        alignItems: 'stretch',
        flexDirection: 'column'
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let { parameters, navigator, REACT_DEFAULT } = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHSubclinicalDetails',
                name: 'OHSubclinicalDetails',
                component: OHSubclinicalDetails,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor} />
            );
        } else if (navigator) {
            return <OHSubclinicalDetails navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
