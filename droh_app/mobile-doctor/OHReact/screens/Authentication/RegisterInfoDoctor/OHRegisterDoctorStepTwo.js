/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/10/17
 * Time: 1:20 PM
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
    Image
} from 'react-native';
import { InputGroup, ListItem, CheckBox, Picker, Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import DatePicker from 'react-native-datepicker';
import Moment from 'moment';
import TimerMixin from 'react-timer-mixin';
var ImagePicker = require('react-native-image-picker');
var OHInputText = require('../../../component/OHInputText');
var OHSelect = require('../../../component/OHSelect');
var OHSelectCheckBox = require('../../../component/OHSelectCheckBox');
var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var ItemImage = require('../../../component/ItemImage');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var widthImageItem = 50;
var heightImageItem = 40;
var maxLengthImage = 5;
var options = {
    title: 'Chọn ảnh',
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

var OHRegisterDoctorStepTwo = createReactClass({
    mixins: [TimerMixin],

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        let listyear = [];
        let thisYear = OHModel.getCurrentDate().getFullYear();
        OHModel.ShowFullLog("OHRegisterDoctorStepTwo.js-OHRegisterDoctorStepTwo-getInitialState-birthday: " + this.props.parameters.birthday);
        let date = new Date(this.props.parameters.birthday);
        for (let i = date.getFullYear(); i <= thisYear; i++) {
            listyear.push({ text: i, value: i, id: i });
        }
        return {
            first_name: this.props.parameters.first_name,
            last_name: this.props.parameters.last_name,
            sex: this.props.parameters.sex,
            birthday: this.props.parameters.birthday,
            dateConf: '',
            listImageBase64: [],
            listYear: listyear,
            listSpec: [],
            imageLicence: null,
            doctorTitle: -1,
            doctorYearGraduation: -1,
            avatarBase64: this.props.parameters.avatarBase64,
            address: this.props.parameters.address,
            province: this.props.parameters.province,
            district: this.props.parameters.district,
            ward: this.props.parameters.ward,
        };
    },

    componentWillMount: function () {
        try {
            let { navigator } = this.props;
            if (navigator) {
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
            }

            if (this.state.listSpec && this.state.listSpec.length == 0) {
                OHModel.sendMsgToBackend(OHConfig.ohDomain + "/specialities?showAll=1", null, 'GET', (data) => {
                    OHModel.ShowFullLog("OHRegisterDoctorStepTwo.js-OHRegisterDoctorStepTwo-sendMsgToBackend-data: " + JSON.stringify(data));
                    if (data.result && data.one_health_msg && data.one_health_msg.length > 0) {
                        let list = data.one_health_msg;
                        OHModel.ShowFullLog("OHRegisterDoctorStepTwo.js-OHRegisterDoctorStepTwo-list: " + JSON.stringify(list));
                        let listSpec = [];
                        let i = 0;
                        for (const item of list) {
                            listSpec.push({ text: item.name, value: item._id, id: i });
                            i++;
                        }
                        this.setState({
                            listSpec: listSpec
                        }, () => {
                            if (this.selectCheckSpecial) {
                                this.selectCheckSpecial.setList(listSpec);
                            }
                        });
                    }
                });
            }

        } catch (ex) {
            OHModel.ShowFullLog("OHRegisterDoctorStepTwo.js-OHRegisterDoctorStepTwo-componentWillMount-ex: " + JSON.stringify(ex), true);
        }
    },

    onRightButtonPress: function () {
        try {
            if (this.state.doctorTitle == -1) {
                this.showAlertError("Bạn cần thêm chức danh.");
            } else if (this.selectCheckSpecial.getListChecked() == 0) {
                this.showAlertError("Bạn cần chọn chuyên khoa.");
            } else if (this.selectYearGraduation.getValue().value == -1) {
                this.showAlertError("Bạn cần chọn năm tốt nghiệp.");
            } else if (this.inputLicence.getText().trim() == '') {
                this.showAlertError("Bạn cần thêm mã số hành nghề.");
            } else if (this.state.imageLicence == null) {
                this.showAlertError("Bạn cần thêm hình ảnh chứng chỉ hành nghề.");
            } else if (this.props.navigator) {
                this.props.navigator.push({
                    title: "Đăng ký thông tin bác sĩ",
                    name: 'OHRegisterDoctorStepThree',
                    component: require('./OHRegisterDoctorStepThree'),
                    passProps: {
                        parameters: {
                            first_name: this.state.first_name,
                            last_name: this.state.last_name,
                            sex: this.state.sex,
                            birthday: this.state.birthday,
                            listImageBase64: this.state.listImageBase64,
                            textLicence: this.inputLicence.getText(),
                            imageLicence: this.state.imageLicence,
                            cartificate: this.inputTextcartificate.getText(),
                            yearGraduation: this.selectYearGraduation.getValue(),
                            specialist: this.selectCheckSpecial.getListChecked(),
                            doctorTitle: this.selectDoctorTitle.getValue(),
                            avatarBase64: this.state.avatarBase64,
                            address: this.state.address,
                            province: this.state.province,
                            district: this.state.district,
                            ward: this.state.ward,
                        }
                    }
                });
            } else {
                OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onPressView navigator is null");
                Toast.show({
                    text: "Navigator is null",
                    position: 'center',
                });
            }
        } catch (ex) {
            OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onPressView-ex: " + JSON.stringify(ex), true);
        }
    },

    showAlertError(msg) {
        if (this.ohView) {
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHAuthSignPhone.js-OHAuthSignPhone-showAlertError-indexSelected: " + indexSelected);
            })
        } else {

        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    renderBoxImage() {
        try {
            let view = [];
            let { listImageBase64 } = this.state;
            for (let i in listImageBase64) {
                let item = listImageBase64[i];
                view.push(<ItemImage key={i} id={i} base64={item} isLocal={true} onPressDeleteImage={this.onPressDeleteImage} />);
            }
            if (listImageBase64.length < 5) {
                view.push(<ItemImage key={listImageBase64 ? listImageBase64.length : 0} id={0} onPressAddImage={this.onPressAddImage} />);
            }
            return view;
        } catch (ex) {
            OHModel.ShowFullLog("renderBoxImage error : " + JSON.stringify(ex), true);
        }
        return null;
    },

    renderBoxImageLicence() {
        try {
            let view = [];
            let { imageLicence } = this.state;
            if (imageLicence) {
                view.push(<ItemImage key={101} id={101} base64={imageLicence} isLocal={true} onPressDeleteImage={this.onPressDeleteImageLicence} />);
            } else {
                view.push(<ItemImage key={100} id={100} onPressAddImage={this.onPressAddImageLicence} />);
            }
            return view;
        } catch (ex) {
            OHModel.ShowFullLog("renderBoxImageLicence error : " + JSON.stringify(ex), true);
        }
        return null;
    },

    onPressDeleteImage(id) {
        try {
            let { listImageBase64 } = this.state;
            if (listImageBase64) {
                listImageBase64.splice(parseInt(id), 1);
                this.setState({
                    listImageBase64: listImageBase64
                });
            }
        } catch (ex) {
            OHModel.ShowFullLog("onPressDeleteImage error: " + JSON.stringify(ex), true);
        }
    },

    onPressAddImage() {
        try {
            ImagePicker.showImagePicker(options, (response) => {
                let { listImageBase64 } = this.state;
                if (response.data) {
                    listImageBase64.push(response.data)
                    this.setState({
                        listImageBase64: listImageBase64
                    });
                }
            });
        } catch (ex) {
            OHModel.ShowFullLog("onPressAddImage error : " + JSON.stringify(ex), true);
        }
    },

    onPressDeleteImageLicence() {
        try {
            this.setState({
                imageLicence: null
            });
        } catch (ex) {
            OHModel.ShowFullLog("onPressDeleteImageLicence error: " + JSON.stringify(ex), true);
        }
    },

    onPressAddImageLicence() {
        try {
            ImagePicker.showImagePicker(options, (response) => {
                if (response.data) {
                    this.setState({
                        imageLicence: response.data
                    });
                }
            });
        } catch (ex) {
            OHModel.ShowFullLog("onPressAddImageLicence error : " + JSON.stringify(ex), true);
        }
    },

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style={styles.container}>
                            <View
                                style={{
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginTop: 20
                                }}
                            >
                                <OHSelect ref={ref => { this.selectDoctorTitle = ref; }} valueSelected={this.state.doctorTitle} text={'Chức Danh'} highlightText={'*'} list={OHConfig.doctorTitleList} navigator={this.props.navigator} onSelected={(v) => { this.setState({ doctorTitle: v }) }} />
                            </View>

                            <View
                                style={{
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginTop: 5
                                }}
                            >
                                <OHSelectCheckBox ref={ref => { this.selectCheckSpecial = ref; }} text={'Chuyên Khoa'} highlightText={'*'} listCheckBox={this.state.listSpec} navigator={this.props.navigator} onSelected={(v) => { }} />
                            </View>
                            <View
                                style={{
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginTop: 5
                                }}
                            >
                                <OHSelect ref={ref => { this.selectYearGraduation = ref; }} valueSelected={this.state.doctorYearGraduation} text={'Năm Tốt Nghiệp'} highlightText={'*'} list={this.state.listYear} navigator={this.props.navigator} onSelected={(v) => { this.setState({ doctorYearGraduation: v }) }} />
                            </View>
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 5, }}>
                                <Label style={{ color: OHConfig.textColor }}>{'Mã Số Hành Nghề: '}</Label>
                                <Label style={{ color: 'red' }}>{'*'}</Label>
                            </View>
                            <OHInputText
                                ref={ref => { this.inputLicence = ref; }}
                                style={{
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginVertical: 10,
                                    paddingHorizontal: 10,
                                    backgroundColor: OHConfig.backgroundColor,
                                    color: OHConfig.textColor,
                                    textAlign: 'justify',
                                    height: 50,
                                    borderWidth: 1,
                                    borderColor: OHConfig.borderColor,
                                    borderRadius: 5
                                }}
                                multiline={true}
                                onChangeText={(t) => { }}
                            />
                            <View style={{ flexDirection: 'row', marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 5, }}>
                                <Label style={{ color: OHConfig.textColor }}>{'Hình Ảnh Chứng Chỉ Hành Nghề: '}</Label>
                                <Label style={{ color: 'red' }}>{'*'}</Label>
                            </View>
                            <View style={{ marginHorizontal: OHConfig.marginHorizontalApp }}>
                                {this.renderBoxImageLicence()}
                            </View>
                            <Label
                                style={{
                                    marginTop: 20,
                                    marginBottom: 3,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    color: OHConfig.textColor
                                }}>{'Chứng Nhận Tốt Nghiệp:'}</Label>
                            <OHInputText
                                ref={ref => { this.inputTextcartificate = ref; }}
                                style={{
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    marginVertical: 10,
                                    paddingHorizontal: 10,
                                    backgroundColor: OHConfig.backgroundColor,
                                    color: OHConfig.textColor,
                                    textAlign: 'justify',
                                    height: 50,
                                    borderWidth: 1,
                                    borderColor: OHConfig.borderColor,
                                    borderRadius: 5,
                                    textAlignVertical: 'top',
                                }}
                                placeholder={'VD: Chứng nhận tốt nghiệp bác sĩ'}
                                placeholderTextColor={OHConfig.secondTextColor}
                                multiline={true}
                                onChangeText={(t) => { }}
                            />

                            <Label style={{
                                marginTop: 20,
                                marginBottom: 5,
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                color: OHConfig.textColor
                            }}>{'Hình Ảnh Chứng Nhận Tốt Nghiệp:'}</Label>
                            <ScrollView
                                horizontal={true}
                                showsHorizontalScrollIndicator={false}
                                style={{
                                    backgroundColor: 'transparent',
                                    borderColor: OHConfig.borderColor,
                                    paddingVertical: 5,
                                    marginHorizontal: OHConfig.marginHorizontalApp,
                                    flexDirection: 'row',
                                }}>
                                {
                                    this.renderBoxImage()
                                }
                            </ScrollView>
                            <Text
                                style={{
                                    flex: 1,
                                    width: widthScreen - OHConfig.marginHorizontalApp * 2,
                                    margin: OHConfig.marginHorizontalApp,
                                    color: OHConfig.secondTextColor,
                                    fontSize: 16,
                                    textAlign: 'center'
                                }}>{'Step 2/3'}</Text>
                        </View>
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
});

module.exports = OHRegisterDoctorStepTwo;
AppRegistry.registerComponent('OHRegisterDoctorStepTwo', () => OHRegisterDoctorStepTwo);
