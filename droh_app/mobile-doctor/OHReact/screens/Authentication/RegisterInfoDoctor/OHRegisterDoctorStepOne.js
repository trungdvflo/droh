/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/10/17
 * Time: 10:03 AM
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
    Image,
    Platform
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { InputGroup, ListItem, CheckBox, Picker, Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from 'react-native-datepicker';
import Moment from 'moment';
import TimerMixin from 'react-timer-mixin';
import Ionicon from 'react-native-vector-icons/Ionicons'

var ImagePicker = require('react-native-image-picker');
var OHInputText = require('../../../component/OHInputText');
var OHSelect = require('../../../component/OHSelect');
var OHNavigation = require('../../../controls/OHNavigation');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHView = require('../../../component/OHView');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');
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
var OHRegisterDoctorStepOne = createReactClass({
    mixins: [TimerMixin],

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            first_name: '',
            last_name: '',
            showError: false,
            descError: "",
            birthday: "",
            sex: -1,
            avatarBase64: '',
            province: -1,
            district: -1,
            ward: -1,
            textProvince: "",
            textDistrict: "",
            textWard: "",
            listProvince: [],
            listDistrict: [],
            listWard: [],
            address: "",

        };
    },

    componentWillMount: function () {
        try {
            let { navigator } = this.props;
            if (navigator) {
                OHModel.overwriteNavBar(navigator);
                let currentRoute = navigator.navigationContext.currentRoute;
                if (navigator && navigator.navigationContext && currentRoute) {
                    currentRoute.onRightButtonPress = this.onRightButtonPress;
                    currentRoute.rightButtonTitle = 'Tiếp';
                    this.setTimeout(
                        () => {
                            navigator.replace(currentRoute);
                        },
                        250
                    );
                }
            } else {
            }
        } catch (ex) {
            OHModel.ShowFullLog("OHRegisterDoctorStepOne.js-OHRegisterDoctorStepOne-componentWillMount-ex: " + JSON.stringify(ex), true);
        }
    },

    onRightButtonPress: function () {
        try {
            if (!this.state.avatarBase64) {
                this.showAlertError("Bạn cần thêm hình vào", this.onPressImage);
            } else if (!this.state.last_name || this.state.last_name.length <= 0) {
                this.showAlertError("Họ không được để trống", this.lNameInput._root.focus);
            } else if (!this.state.first_name || this.state.first_name.length <= 0) {
                this.showAlertError("Tên không được để trống", this.fNameInput._root.focus);
            } else if (this.state.sex == -1) {
                this.showAlertError("Bạn cần chọn giới tính");
            } else if (!this.state.birthday) {
                this.showAlertError("Bạn cần chọn ngày sinh");
            } else if (this.props.navigator) {
                this.props.navigator.push({
                    title: "Đăng ký thông tin bác sĩ",
                    name: 'OHRegisterDoctorStepTwo',
                    component: require('./OHRegisterDoctorStepTwo'),
                    passProps: {
                        parameters: {
                            first_name: this.state.first_name,
                            last_name: this.state.last_name,
                            sex: this.state.sex,
                            birthday: this.state.birthday,
                            avatarBase64: this.state.avatarBase64,
                            address: this.state.address,
                            province: this.state.province,
                            district: this.state.district,
                            ward: this.state.ward,
                        }
                    },
                });
            } else {
                OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onPressView navigator is null", true);
                Toast.show({
                    text: "Navigator is null",
                    position: 'center',
                });
            }
        } catch (ex) {
            OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onPressView-ex: " + JSON.stringify(ex), true);
        }
    },

    componentDidMount: function () {
        setTimeout(() => {
            // this.sendMsgToBackendFindUser();
            this.getProvince();
        }, 500);
    },

    componentWillUnmount: function () {

    },

    onChangeTextFirstName(t) {
        this.setState({
            first_name: t,
        });
        if (this.state.showError == true) {
            this.setState({
                showError: false
            });
        }
    },
    onChangeTextLastName(t) {
        this.setState({
            last_name: t,
        });
        if (this.state.showError == true) {
            this.setState({
                showError: false
            });
        }
    },

    onChangeTextAddress(t) {
        this.setState({
            address: t,
        });
        if (this.state.showError == true) {
            this.setState({
                showError: false
            });
        }
    },

    showAlertError(msg, func) {
        if (this.ohView) {
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                if (indexSelected === 0) {
                    this.setTimeout(
                        () => {
                            if (func) func();
                        },
                        250
                    );
                }
                OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-showAlertError-indexSelected: " + indexSelected);
            })

        } else {

        }
    },

    onDateChangeBirthday: function (date) {
        try {
            this.setState({
                birthday: new Date(Moment(date, "DD/MM/YYYY")),
            });
        } catch (ex) {
            OHModel.ShowFullLog("OHRegisterDoctorStepOne.js-OHRegisterDoctorStepOne-onDateChangeBirthday-ex: " + JSON.stringify(ex), true);
        }
    },

    onPressImage: function () {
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

    // onPressImage(){
    // try{
    //     ImagePicker.showImagePicker(options, (response) => {
    //         if (response.data) {
    //             this.setState({
    //                 avatarBase64: 'data:image/png;base64,' + response.data
    //             });
    //         }
    //     });
    // } catch (ex){
    //     OHModel.ShowFullLog("OHRegisterDoctorStepOne.js-OHRegisterDoctorStepOne-onPressImage-ex: "+ JSON.stringify(ex),true);
    // }
    // },

    // events of address
    onSelectedProvince: function (value, text) {
        if (!this.state.listProvince || this.state.listProvince.length == 0) {
            this.ohView.showAlertBarMessage("Không có dữ liệu Tỉnh/Thành");
        } else {
            this.setState({
                province: value,
                textProvince: text,
                district: -1,
                textDistrict: "",
                ward: -1,
                textWard: ""
            });
            this.getDistrict(value)
        }
    },

    onSelectedDistrict: function (value, text) {
        if (!this.state.listDistrict || this.state.listDistrict.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Tỉnh/Thành");
        } else {
            this.setState({
                district: value,
                textDistrict: text,
                ward: -1,
                textWard: ""
            });
        }
        this.getWard(value);
    },

    onSelectedWard: function (value, text) {
        if (!this.state.listWard || this.state.listWard.length == 0) {
            this.ohView.showAlertBarMessage("Vui lòng chọn Quận/Huyện");
        } else {
            this.setState({
                ward: value,
                textWard: text
            });
        }
    },

    getProvince: function () {
        if (Platform.OS === "android" && this.ohView) {
            this.ohView.showProgressBar();
        }
        this.sendMsgToBackendProvince();
    },

    sendMsgToBackendProvince: function () {
        var url = OHConfig.ohDomain + '/provinces';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedProvince);
    },

    onDataReceivedProvince: function (responseData) {
        if (Platform.OS === "android" && this.ohView) {
            this.ohView.hideProgressBar();
        }
        var listProvince = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
                    listProvince.push({
                        province_id: responseData.one_health_msg[i].province_id,
                        vi_name: responseData.one_health_msg[i].vi_name,
                        en_name: responseData.one_health_msg[i].en_name,
                        code: responseData.one_health_msg[i].code,
                        text: responseData.one_health_msg[i].vi_name,
                        id: responseData.one_health_msg[i].province_id,
                        value: responseData.one_health_msg[i].province_id
                    })
                }
            }
        }
        this.setState({
            listProvince: listProvince,
        })
    },

    getDistrict: function (value) {
        this.sendMsgToBackendDistrict(value);
    },

    sendMsgToBackendDistrict: function (value) {
        var url = OHConfig.ohDomain + '/districts/find/province';
        var _body = {
            "data": {
                "province": {
                    "id": value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedDistrict);
    },

    onDataReceivedDistrict: function (responseData) {
        var listDistrict = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
                    listDistrict.push({
                        district_id: responseData.one_health_msg[i].district_id,
                        vi_name: responseData.one_health_msg[i].vi_name,
                        en_name: responseData.one_health_msg[i].en_name,
                        province_id: responseData.one_health_msg[i].province_id,
                        text: responseData.one_health_msg[i].vi_name,
                        id: responseData.one_health_msg[i].district_id,
                        value: responseData.one_health_msg[i].district_id
                    })
                }
            }
        }
        this.setState({
            listDistrict: listDistrict,
        })
    },

    getWard: function (value) {
        this.sendMsgToBackendWard(value);
    },

    sendMsgToBackendWard: function (value) {
        var url = OHConfig.ohDomain + '/wards/find/district';
        var _body = {
            "data": {
                "district": {
                    "id": value
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'POST', this.onDataReceivedWard);
    },

    onDataReceivedWard: function (responseData) {
        var listWard = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg) {
                for (var i in responseData.one_health_msg) {
                    listWard.push({
                        district_id: responseData.one_health_msg[i].province_id,
                        auto_suggest_code: responseData.one_health_msg[i].auto_suggest_code,
                        ward_id: responseData.one_health_msg[i].ward_id,
                        vi_name: responseData.one_health_msg[i].vi_name,
                        en_name: responseData.one_health_msg[i].en_name,
                        text: responseData.one_health_msg[i].vi_name,
                        id: responseData.one_health_msg[i].ward_id,
                        value: responseData.one_health_msg[i].ward_id
                    })
                }
            }
        }
        this.setState({
            listWard: listWard,
        })
    },

    render() {
        let { avatarBase64 } = this.state
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <Form>
                            <View style={{ backgroundColor: '#DADADA', borderRadius: 4, width: 120, height: 120, alignSelf: 'center', justifyContent: 'center', marginTop: 10 }}>
                                <TouchableOpacity
                                    style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}
                                    onPress={this.onPressImage}
                                >
                                    {avatarBase64 ? <Image
                                        style={styles.avatar}
                                        // resizeMode={'contain'}
                                        source={{ uri: avatarBase64 }} /> :
                                        <Ionicon name='ios-camera-outline' color='white' size={30} style={{ backgroundColor: 'transparent' }} />
                                    }
                                </TouchableOpacity>
                            </View>
                            <Item style={{ marginTop: 20, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                                <Label style={{ color: OHConfig.secondTextColor, fontSize: 16 }}>{'Họ '}<Label style={{ color: OHConfig.warnColor }}>{"*"}</Label></Label>
                                <Input getRef={(ref) => this.lNameInput = ref} style={{ color: OHConfig.textColor, fontSize: 16 }} maxLength={100} onChangeText={this.onChangeTextLastName} />
                            </Item>
                            <Item style={{ marginTop: 20, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                                <Label style={{ color: OHConfig.secondTextColor, fontSize: 16 }}>{'Tên '}<Label style={{ color: OHConfig.warnColor }}>{"*"}</Label></Label>
                                <Input getRef={(ref) => this.fNameInput = ref} style={{ color: OHConfig.textColor, fontSize: 16 }} maxLength={100} onChangeText={this.onChangeTextFirstName} />
                            </Item>
                            <View style={{ marginTop: 10, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginHorizontal: OHConfig.marginHorizontalApp }}>
                                <OHSelect
                                    text={'Giới tính'}
                                    highlightText={'*'}
                                    list={OHConfig.sexList}
                                    valueSelected={this.state.sex}
                                    navigator={this.props.navigator}
                                    onSelected={(v) => {
                                        this.setState({
                                            sex: v
                                        });
                                    }} />
                            </View>
                            <DatePicker
                                style={{
                                    backgroundColor: 'white',
                                    marginTop: 10,
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    marginHorizontal: OHConfig.marginHorizontalApp
                                }}
                                date={OHModel.formatDate(this.state.birthday)}
                                mode="date"
                                placeholder="Ngày sinh"
                                format="DD/MM/YYYY"
                                minDate="01/01/1900"
                                maxDate={OHModel.convertTime(OHModel.getCurrentTotalMiliSeconds(), "dd/MM/YYYY")}
                                confirmBtnText="Chọn"
                                cancelBtnText="Huỷ"
                                customStyles={{
                                    dateIcon: {
                                        position: 'absolute',
                                        left: 0,
                                        top: 4,
                                        marginLeft: 0
                                    },
                                    dateInput: {
                                        backgroundColor: 'transparent',
                                        marginLeft: 36
                                    }
                                    // ... You can check the source to find the other keys.
                                }}
                                onDateChange={(date) => this.onDateChangeBirthday(date)}
                            />
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <OHSelect text={'Tỉnh/Thành'} list={this.state.listProvince} valueSelected={this.state.province} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedProvince(v, t)} />
                            </View>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <OHSelect text={'Quận/Huyện'} list={this.state.listDistrict} valueSelected={this.state.district} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedDistrict(v, t)} />
                            </View>
                            <View style={{ flex: 1, marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 10 }}>
                                <OHSelect text={'Phường/Xã'} list={this.state.listWard} valueSelected={this.state.ward} navigator={this.props.navigator} onSelected={(v, t) => this.onSelectedWard(v, t)} />
                            </View>
                            <Item style={{ marginTop: 20, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                                <Label style={{ color: OHConfig.secondTextColor, fontSize: 16 }}>{'Số nhà, tên đường'}</Label>
                                <Input style={{ color: OHConfig.textColor, fontSize: 16 }} maxLength={100} onChangeText={this.onChangeTextAddress} />
                            </Item>
                            <Text
                                style={{
                                    flex: 1,
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    margin: OHConfig.marginHorizontalApp,
                                    color: OHConfig.secondTextColor,
                                    fontSize: 16,
                                    textAlign: 'center'
                                }}>{'Step 1/3'}</Text>
                        </Form>
                    </KeyboardAwareScrollView>
                </ScrollView>
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    avatar: {
        width: 120,
        height: 120,
        resizeMode: 'stretch',
        borderRadius: 5

    }
});

var OHNarBar = createReactClass({

    render: function () {
        let { parameters, navigator, REACT_DEFAULT } = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'Đăng ký thông tin bác sĩ',
                name: 'OHRegisterDoctorStepOne',
                component: OHRegisterDoctorStepOne,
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
            return <OHRegisterDoctorStepOne navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
