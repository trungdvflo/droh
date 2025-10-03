import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    ScrollView,
    TextInput,
    TouchableOpacity
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Button, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import OHPickerView from '../../component/OHPickerView';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingBMR extends Component {
    constructor(props) {
        super(props);

        this.dataSex = ['Nam', 'Nữ'];
        this.dataActive = ['Rất ít hoặc không tập thể dục',
            'Nhẹ nhàng (1-3 ngày/tuần)',
            'Thường xuyên (3-5 ngày/tuần)',
            'Tích cực (6-7 ngày/tuần)',
            'Đam mê (Tập gấp đôi Tích cực)'];

        this.state = {
            pickerType: 0, // 0: sex, 1: active
            pickerVisible: false,
            pickerData: this.dataSex,
            sexSelected: this.dataSex[0],
            activeSelected: this.dataActive[0],
            old: '',
            height: '',
            weight: '',
            yourBMI: '0',
            yourBMR: '0',
            yourCalo: '0'
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MH_TINH_BMR,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình tính BMR');
        //------------------------------------------------------------------
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    onPressSex = () => {
        this.setState({
            pickerType: 0,
            pickerData: this.dataSex,
            pickerVisible: true
        });
    }

    onPressActive = () => {
        this.setState({
            pickerType: 1,
            pickerData: this.dataActive,
            pickerVisible: true
        });
    }

    onPressPicker = (index) => {
        if (this.state.pickerType == 0) {
            this.setState({
                pickerVisible: false,
                sexSelected: this.dataSex[index]
            });
        } else {
            this.setState({
                pickerVisible: false,
                activeSelected: this.dataActive[index]
            });
        }
    }

    onPressCalculatorBMR = () => {
        let mess = '';
        if (this.state.old == '' || this.state.old == '0') {
            mess = 'Vui lòng nhập tuổi!';
        } else if (this.state.height == '' || this.state.height == '0') {
            mess = 'Vui lòng nhập chiều cao!';
        } else if (this.state.weight == '' || this.state.weight == '0') {
            mess = 'Vui lòng nhập cân nặng!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.old);
            if (result == false) {
                mess = 'Vui lòng nhập tuổi là số nguyên!';
            } else {
                result = reg.test(this.state.height);
                if (result == false) {
                    mess = 'Vui lòng nhập chiều cao là số nguyên!';
                } else {
                    result = reg.test(this.state.weight);
                    if (result == false) {
                        mess = 'Vui lòng nhập cân nặng là số nguyên!';
                    }
                }
            }
        }
        if (mess != '') {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", mess, ["ĐỒNG Ý"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
            return;
        }

        let wei = parseInt(this.state.weight);
        let hei = parseInt(this.state.height);
        let old = parseInt(this.state.old);

        // BMI:  weight / (height * height)
        let bmi = wei / ((hei * hei) / 10000);
        bmi = (Math.round(bmi * 10) / 10);

        // BMR
        // Nam: [ (13.397 x Trọng lượng kg) + (4.799 x Chiều cao cm) - (5.677 x Tuổi năm) + 88.362 ]
        // Nữ  : [ (9.247 x Trọng lượng kg) + (3.098 x Chiều cao cm) - (4.330 x Tuổi năm) + 447.593 ]
        let bmr = 0;
        if (this.state.sexSelected == 'Nam') {
            bmr = (13.397 * wei) + (4.799 * hei) - (5.677 * old) + 88.362;
        } else {
            bmr = (9.247 * wei) + (3.098 * hei) - (4.330 * old) + 447.593;
        }
        bmr = (Math.round(bmr * 10) / 10);

        // CALO
        let calo = 0;
        if (this.dataActive.indexOf(this.state.activeSelected) == 0) {
            // BMR x 1.2
            calo = bmr * 1.2;
        } else if (this.dataActive.indexOf(this.state.activeSelected) == 1) {
            // BMR x 1.4
            calo = bmr * 1.4;
        } else if (this.dataActive.indexOf(this.state.activeSelected) == 2) {
            // BMR x 1.6
            calo = bmr * 1.6;
        } else if (this.dataActive.indexOf(this.state.activeSelected) == 3) {
            // BMR x 1.8
            calo = bmr * 1.8;
        } else if (this.dataActive.indexOf(this.state.activeSelected) == 4) {
            // BMR x 2.0
            calo = bmr * 2.0;
        }
        calo = Math.round(calo);

        this.setState({
            yourBMI: bmi + '',
            yourBMR: bmr + '',
            yourCalo: calo + ''
        });
    }

    render() {
        let bmi = this.state.yourBMI;
        let resText = '';
        let resImg = '';
        if (bmi != '0') {
            let temp = parseFloat(bmi);
            if (temp < 18.5) {
                resText = 'THIẾU CÂN';
                resImg = require('../../image/healthtracking/under_weight.png');
            } else if (temp < 25) {
                resText = 'BÌNH THƯỜNG';
                resImg = require('../../image/healthtracking/normal.png');
            } else if (temp < 30) {
                resText = 'THỪA CÂN';
                resImg = require('../../image/healthtracking/over_weight.png');
            } else if (temp < 35) {
                resText = 'BÉO PHÌ CẤP ĐỘ 1';
                resImg = require('../../image/healthtracking/obese.png');
            } else if (temp < 40) {
                resText = 'BÉO PHÌ CẤP ĐỘ 2';
                resImg = require('../../image/healthtracking/ex_obese.png');
            } else if (temp >= 40) {
                resText = 'BÉO PHÌ CẤP ĐỘ 3';
                resImg = require('../../image/healthtracking/ex_obese.png');
            }
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ flex: 1, width: widthScreen, backgroundColor: 'white' }}>
                <ScrollView style={{ flex: 1, width: widthScreen }}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: 20 }}>
                            <View style={{ flexDirection: 'row', marginTop: 20 }} >
                                <View style={{ flex: 1, flexDirection: 'column' }} >
                                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'GIỚI TÍNH'}</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                        <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 45 }} onPress={() => { this.onPressSex() }}>
                                            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{this.state.sexSelected}</Text>
                                        </TouchableOpacity>
                                        <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.onPressSex() }} />
                                    </View>
                                </View>
                                <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }} >
                                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'TUỔI'}</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                        <TextInput
                                            style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                                            underlineColorAndroid={'transparent'}
                                            maxLength={3}
                                            keyboardType={'numeric'}
                                            value={this.state.old}
                                            onChangeText={(text) => this.setState({ old: text })}
                                        />
                                        <Text style={{ marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'tuổi'}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row', marginTop: 20 }} >
                                <View style={{ flex: 1, flexDirection: 'column' }} >
                                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'CHIỀU CAO'}</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                        <TextInput
                                            style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                                            underlineColorAndroid={'transparent'}
                                            maxLength={3}
                                            keyboardType={'numeric'}
                                            value={this.state.height}
                                            onChangeText={(text) => this.setState({ height: text })}
                                        />
                                        <Text style={{ marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'cm'}</Text>
                                    </View>
                                </View>
                                <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }} >
                                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'CÂN NẶNG'}</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                        <TextInput
                                            style={{ flex: 1, fontSize: 18, paddingHorizontal: 10 }}
                                            underlineColorAndroid={'transparent'}
                                            maxLength={3}
                                            keyboardType={'numeric'}
                                            value={this.state.weight}
                                            onChangeText={(text) => this.setState({ weight: text })}
                                        />
                                        <Text style={{ marginRight: 10, fontSize: 14, color: OHConfig.textColor }}>{'kg'}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row', marginTop: 20 }} >
                                <View style={{ flex: 1, flexDirection: 'column' }} >
                                    <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'HOẠT ĐỘNG'}</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                        <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 45 }} onPress={() => { this.onPressActive() }}>
                                            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{this.state.activeSelected}</Text>
                                        </TouchableOpacity>
                                        <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.onPressActive() }} />
                                    </View>
                                </View>
                            </View>

                            <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginVertical: 20 }} >
                                <Button block style={{ backgroundColor: OHConfig.OHColor }} onPress={() => this.onPressCalculatorBMR()}>
                                    <Text style={{ color: 'white' }}>{'TÍNH'}</Text>
                                </Button>
                            </View>

                            <View style={{ flex: 1, flexDirection: 'column', marginBottom: 20 }} >
                                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Chỉ số BMI: '}</Text>
                                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{this.state.yourBMI}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', marginTop: 2 }}>
                                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Chỉ số BMR: '}</Text>
                                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{this.state.yourBMR}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', marginTop: 2 }}>
                                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Calories tối thiểu hằng ngày: '}</Text>
                                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{this.state.yourCalo}</Text>
                                </View>
                            </View>
                            {
                                (resText != '') ? (
                                    <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingBottom: 40, width: widthScreen - 40 }}>
                                        <Image style={{ width: 50, height: 100 }} source={resImg} />
                                        <Text style={{ marginTop: 10, fontSize: 16, fontWeight: 'bold', color: "#f96268" }}>{resText}</Text>
                                    </View>
                                ) : null
                            }
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
                <OHPickerView
                    visible={this.state.pickerVisible}
                    data={this.state.pickerData}
                    onClose={() => {
                        this.setState({ pickerVisible: false })
                    }}
                    onSelect={(index) => { this.onPressPicker(index) }}
                />
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        paddingHorizontal: 20,
        backgroundColor: 'white'
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
});