import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    Text,
    Image,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Animated,
    Platform,
    ListView,
    RefreshControl
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner, CheckBox } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';
import OHPickerView from '../../component/OHPickerView';
import OHCheckBox from '../../component/OHCheckBox';
import AppleHealthKit from 'rn-apple-healthkit';
import OHLoading from '../../component/OHLoading';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { healthKitRead } from './OHHealthTrackingHelper';
var OHReactToNative = require('../../native/OHReactToNative');
import SearchBox from 'react-native-search-box';

var OHSocialNetworkTitle = require('../Main/SocialNetwork/Avatar/OHSocialNetworkTitle');

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNavigation = require('../../controls/OHNavigation');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingSetting extends Component {

    constructor(props) {
        super(props);

        this.textSearch = '';
        this.pageCount = 1;
        this.isLoadingFooter = false;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.idAvatar = Math.random();
        this.dataBloodType = ['Chưa biết', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        this.dataActive = ['Rất ít hoặc không tập thể dục',
            'Nhẹ nhàng (1-3 ngày/tuần)',
            'Thường xuyên (3-5 ngày/tuần)',
            'Tích cực (6-7 ngày/tuần)',
            'Đam mê (Tập gấp đôi Tích cực)'];
        this.dataActiveEng = ['non', 'less', 'regularly', 'positive', 'passion'];
        this.state = {
            isLoading: true,
            listPT: [],
            isEdit: false,
            height: "0",
            weight: "0",
            pickerType: 0,      // 0: blood type,    1: active
            pickerVisible: false,
            pickerData: this.dataBloodType,
            bloodSelected: this.dataBloodType[0],
            activeSelected: this.dataActive[0],
            tabView: new Animated.Value(0),
            tabSelected: 0,
            cbSteps: true,
            cbFoods: true,
            cbWeight: true,
            cbPressure: true,
            cbSugar: true,
            cbHeart: true,
            cbAppleHealth: false,
            cbAndroidSteps: false,
            cbPT: true,
            cbDoctor: false,
            cbShare: false,
            listUserType: []
        };
    }

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MH_CAI_DAT,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình Cài đặt');
        //--------------------------------------------------------------------------
        this.overwriteNavBar();

        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            let temp = JSON.parse(result);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
    }

    async componentDidMount() {
        let result1 = await AsyncStorage.getItem('HEALTH_TRACKING_FOLLOW');
        if (result1 != null && result1 != "") {
            let data = JSON.parse(result1);
            this.setState({
                cbSteps: data.steps,
                cbFoods: data.foods,
                cbWeight: data.weight,
                cbPressure: data.pressure,
                cbSugar: data.sugar,
                cbHeart: data.heart
            });
        }
        let result2 = await AsyncStorage.getItem('HEALTH_TRACKING_APPS');
        if (result2 != null && result2 != "") {
            let data = JSON.parse(result2);
            this.setState({
                cbAppleHealth: data.apple_health,
                cbAndroidSteps: data.android_steps
            });
        }

        if (this.props.parameters.edit) {
            this.setState({
                isEdit: true
            });
        }

        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        setTimeout(() => {
            this.getProfileHealth();
        }, 800);
    }

    componentWillUnmount() {

    }

    overwriteNavBar = () => {
        let title = '';
        if (this.state.tabSelected == 0) {
            title = 'Thông tin sức khoẻ';
        } else if (this.state.tabSelected == 3) {
            title = 'Chia sẻ';
        } else {
            title = 'Cài đặt theo dõi';
        }

        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.title = title;
            route.onLeftButtonPress = this.onPressButtonLeft;
            navigator.replaceAtIndex(route, 1);
        }
    }

    onPressButtonLeft = () => {
        if (this.props.parameters.mainCallback) {
            this.props.parameters.mainCallback();
            this.props.navigator.popToTop();
        }
    }

    getProfileHealth = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/health_records';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true" && response.one_health_msg) {
                let temp = response.one_health_msg;
                //----- ------------ ------------------- ------------ ------------------- ------------ ------------------- ------------ --------------
                let wei = temp.weight ? (temp.weight + '') : '';
                let hei = temp.height ? (temp.height + '') : '';
                let blood = temp.bloodGroup ? ((temp.bloodGroup.toLowerCase() == 'chưa biết') ? 'Chưa biết' : temp.bloodGroup) : 'Chưa biết';
                let index = temp.exercise ? this.dataActiveEng.indexOf(temp.exercise) : 0;
                let exer = this.dataActive[index];
                let isEd = false;
                if (this.props.parameters.edit) {
                    isEd = true;
                }
                this.setState({
                    weight: wei,
                    height: hei,
                    bloodSelected: blood,
                    activeSelected: exer,
                    isEdit: isEd
                });
            } else {

            }
        });
    }

    connectAppleHealth = () => {
        if (this.state.cbAppleHealth == false) {
            if(this.ohView !== null){
            this.ohView.showAlertView(
                "Thông báo",
                "Cho phép DROH kết nối với ứng dụng Health để có thể chia sẽ dữ liệu về sức khỏe của bạn (chiều cao, cân nặng, bước chân, nhịp tim, đường huyết, huyết áp).",
                ["ĐỒNG Ý", "HỦY"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        let options = { permissions: { read: healthKitRead() } };
                        AppleHealthKit.initHealthKit(options, (err, results) => {
                            if (results) {
                                this.setState({
                                    cbAppleHealth: true
                                }, () => {
                                    this.updateDBApps();
                                });
                            }
                        });
                    }
                },
                false,
                null,
                true
            );}
        } else {
            this.setState({
                cbAppleHealth: false
            }, () => {
                this.updateDBApps();
            });
        }
    }

    connectAndroidSteps = () => {
        if (this.state.cbAndroidSteps == false) {
            OHReactToNative.startStepService();
        } else {
            OHReactToNative.stopStepService();
        }
        this.setState({
            cbAndroidSteps: !this.state.cbAndroidSteps
        }, () => {
            this.updateDBApps();
        });
    }

    updateDBFollow = () => {
        let jsData = {
            "steps": this.state.cbSteps,
            "foods": this.state.cbFoods,
            "weight": this.state.cbWeight,
            "pressure": this.state.cbPressure,
            "sugar": this.state.cbSugar,
            "heart": this.state.cbHeart
        }
        AsyncStorage.setItem("HEALTH_TRACKING_FOLLOW", JSON.stringify(jsData));
    }

    updateDBApps = () => {
        let jsData = {
            "apple_health": this.state.cbAppleHealth,
            "android_steps": this.state.cbAndroidSteps
        }
        AsyncStorage.setItem("HEALTH_TRACKING_APPS", JSON.stringify(jsData));
    }

    updateProfile = () => {
        let mess = '';
        if (this.state.height == '') {
            mess = 'Vui lòng nhập chiều cao!';
        } else if (this.state.weight == '') {
            mess = 'Vui lòng nhập cân nặng!';
        } else {
            let reg = /^\d+$/; // integer
            let result = reg.test(this.state.height);
            if (result == false) {
                mess = 'Vui lòng nhập chiều cao là số nguyên!';
            } else {
                result = reg.test(this.state.weight);
                if (result == false) {
                    mess = 'Vui lòng nhập cân nặng là số nguyên!';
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

        this.ohView.showProgressBar();

        let index = this.dataActive.indexOf(this.state.activeSelected);
        let exer = this.dataActiveEng[index];
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/health_records';
        var _body = {
            "height": this.state.height,
            "weight": this.state.weight,
            "bloodGroup": this.state.bloodSelected,
            "exercise": exer
        };
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.receivedUpdateProfile);
    }

    receivedUpdateProfile = (response) => {
        this.ohView.hideProgressBar();

        if (response.result == "true") {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Cập nhật thông tin sức khỏe thành công!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
            this.setState({
                isEdit: !this.state.isEdit
            });
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    }

    getListPT = () => {
        let url = '';
        if (this.state.cbShare) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/shared-list';
        } else {
            let ser = '';
            if (this.textSearch != '') {
                ser = '&keyword=' + encodeURIComponent(this.textSearch);
            }
            let type = '&type=pt';
            if (this.state.cbDoctor) {
                type = '&type=doctor';
            }
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/pt/list?page=' + this.pageCount + type + ser;
        }
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            this.isLoadingFooter = false;
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                let arrData = [];
                if (this.pageCount > 1) {
                    arrData = this.state.listPT.concat(temp);
                } else {
                    arrData = temp;
                }
                this.setState({
                    listPT: arrData,
                    isLoading: false
                });
                if (temp.length == 20) {
                    this.isLoadingFooter = true;
                }
            } else {
                if (this.pageCount == 1) {
                    this.setState({
                        listPT: [],
                        isLoading: false
                    });
                } else {
                    this.setState({
                        isLoading: false
                    });
                }
            }
        });
    }

    onPressShare = (id) => {
        this.ohView.showProgressBar();

        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/pt/permissive/' + id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', (response) => this.receivedShare(response, id));
    }

    receivedShare = (response, id) => {
        this.ohView.hideProgressBar();

        if (response.result == "true" && response.one_health_msg == 'exceed') {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Bạn chỉ có thể chia sẻ cho 5 người.', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        } else if (response.result == "true") {
            let newData = this.state.listPT;
            newData.forEach(element => {
                if (element._id == id) {
                    element.permissive = !element.permissive;
                }
            });
            this.setState({
                listPT: newData
            });
        } else {
            if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Không thể kết nối đến hệ thống!', ["ĐÓNG"],
                (selectedIndex) => {
                    if (selectedIndex == 0) { }
                }
            );}
        }
    }

    onPressBloodType = () => {
        this.setState({
            pickerType: 0,
            pickerData: this.dataBloodType,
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
                bloodSelected: this.dataBloodType[index]
            });
        } else {
            this.setState({
                pickerVisible: false,
                activeSelected: this.dataActive[index]
            });
        }
    }

    onPressCheckBox = (type, value) => {
        switch (type) {
            case 'steps':
                this.setState({
                    cbSteps: !value
                }, () => {
                    this.updateDBFollow();
                });
                break;
            case 'foods':
                this.setState({
                    cbFoods: !value
                }, () => {
                    this.updateDBFollow();
                });
                break;
            case 'weight':
                this.setState({
                    cbWeight: !value
                }, () => {
                    this.updateDBFollow();
                });
                break;
            case 'pressure':
                this.setState({
                    cbPressure: !value
                }, () => {
                    this.updateDBFollow();
                });
                break;
            case 'sugar':
                this.setState({
                    cbSugar: !value
                }, () => {
                    this.updateDBFollow();
                });
                break;
            case 'heart':
                this.setState({
                    cbHeart: !value
                }, () => {
                    this.updateDBFollow();
                });
                break;
            case 'health':
                this.connectAppleHealth();
                break;
            case 'android_steps':
                this.connectAndroidSteps();
                break;
            case 'pt':
                this.setState({
                    cbPT: true,
                    cbDoctor: false,
                    cbShare: false
                }, () => {
                    this.ohView.showProgressBar();
                    this.pageCount = 1;
                    this.getListPT();
                });
                break;
            case 'doctor':
                this.setState({
                    cbPT: false,
                    cbDoctor: true,
                    cbShare: false
                }, () => {
                    this.ohView.showProgressBar();
                    this.pageCount = 1;
                    this.getListPT();
                });
                break;
            case 'share_list':
                this.setState({
                    cbPT: false,
                    cbDoctor: false,
                    cbShare: true
                }, () => {
                    this.ohView.showProgressBar();
                    this.pageCount = 1;
                    this.getListPT();
                });
                break;
            default:
                break;
        }
    }

    onPressEdit = () => {
        if (this.state.isEdit == true) {
            this.updateProfile();
        } else {
            this.setState({
                isEdit: !this.state.isEdit
            });
        }
    }

    onPressAvatar = (profile) => {
        var profileTmp = {
            avatar: "",
            name: "",
            creatorId: profile._id
        };

        this.props.navigator.push({
            title: 'Trang cá nhân',
            name: 'OHSocialNetworkProfileMain',
            component: require('../Main/SocialNetwork/Profile/OHSocialNetworkProfileMain'),
            passProps: {
                parameters: {
                    profile: profileTmp
                }
            },
        });
    }

    onPressTabView1 = () => {
        this.setState({
            tabSelected: 0
        }, () => {
            this.overwriteNavBar();
        });
        Animated.timing(this.state.tabView, {
            toValue: 0,
            duration: 200
        }).start();
    }

    onPressTabView2 = () => {
        this.setState({
            tabSelected: 1
        }, () => {
            this.overwriteNavBar();
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 4,
            duration: 200
        }).start();
    }

    onPressTabView3 = () => {
        this.setState({
            tabSelected: 2
        }, () => {
            this.overwriteNavBar();
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 2,
            duration: 200
        }).start();
    }

    onPressTabView4 = () => {
        this.pageCount = 1;
        this.setState({
            tabSelected: 3
        }, () => {
            this.overwriteNavBar();
            this.getListPT();
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 4 * 3,
            duration: 200
        }).start();
    }

    renderTabView = () => {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 50, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <TouchableOpacity style={{ flex: 1, height: 50, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                        <Icon name="md-heart-outline" style={{ fontSize: 26, color: (this.state.tabSelected == 0) ? OHConfig.secondTextColor : OHConfig.OHColor }} />
                        <Text style={{ fontSize: 10, color: (this.state.tabSelected == 0) ? OHConfig.secondTextColor : OHConfig.OHColor }}>{'SỨC KHỎE'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 50, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                        <Icon name="md-stats" style={{ fontSize: 26, color: (this.state.tabSelected == 1) ? OHConfig.secondTextColor : OHConfig.OHColor }} />
                        <Text style={{ fontSize: 10, color: (this.state.tabSelected == 1) ? OHConfig.secondTextColor : OHConfig.OHColor }}>{'MỤC THEO DÕI'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 50, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView3()}>
                        <Icon name="md-apps" style={{ fontSize: 26, color: (this.state.tabSelected == 2) ? OHConfig.secondTextColor : OHConfig.OHColor }} />
                        <Text style={{ fontSize: 10, color: (this.state.tabSelected == 2) ? OHConfig.secondTextColor : OHConfig.OHColor }}>{'KẾT NỐI'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 50, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView4()}>
                        <Icon name="md-people" style={{ fontSize: 26, color: (this.state.tabSelected == 3) ? OHConfig.secondTextColor : OHConfig.OHColor }} />
                        <Text style={{ fontSize: 10, color: (this.state.tabSelected == 3) ? OHConfig.secondTextColor : OHConfig.OHColor }}>{'CHIA SẺ'}</Text>
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 3, backgroundColor: OHConfig.backgroundColor, alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Animated.View style={{ width: widthScreen / 4, height: 3, marginLeft: this.state.tabView, backgroundColor: OHConfig.secondTextColor }} />
                </View>
            </View>
        );
    }

    renderTabView1Top = () => {
        let { profile } = this.props.parameters;
        let uriAvatar = (profile && profile.avatarUrl) ? profile.avatarUrl : "";
        let fullname = OHModel.getFullName(profile);
        let birthday = (profile && profile.birthday) ? (OHModel.formatDate(profile.birthday) + ' (' + OHModel.getYearOld(profile.birthday) + ')') : "";

        return (
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginVertical: 20 }}>
                <View style={styles.avatar}>
                    <Image style={{ height: 48, width: 48, borderRadius: 24 }} source={(uriAvatar && uriAvatar != '') ? { uri: (uriAvatar + "?$" + this.idAvatar) } : require('../../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                </View>
                <View style={{ flexDirection: 'column', width: widthScreen - 80, paddingHorizontal: 20 }}>
                    <Text style={{ color: OHConfig.textColor, fontSize: 16 }} numberOfLines={1}>{fullname}</Text>
                    <Text style={{ color: OHConfig.secondTextColor, fontSize: 16, marginTop: 3 }} numberOfLines={1}>{birthday}</Text>
                </View>
            </View>
        );
    }

    renderTabView1Bottom = () => {
        return (
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 20 }}>
                <TouchableOpacity onPress={() => this.onPressEdit()}>
                    {
                        (this.state.isEdit) ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, backgroundColor: OHConfig.OHColor, borderRadius: 5 }}>
                                <Text style={{ fontSize: 16, color: 'white' }}>{'XONG'}</Text>
                                <Icon name="md-checkmark" style={[styles.itemIcon2, { marginHorizontal: 10 }]} />
                            </View>
                        ) : (
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, backgroundColor: OHConfig.OHColor, borderRadius: 5 }}>
                                    <Text style={{ fontSize: 16, color: 'white' }}>{'CHỈNH SỬA'}</Text>
                                    <Icon name="md-create" style={[styles.itemIcon2, { marginHorizontal: 10 }]} />
                                </View>
                            )
                    }
                </TouchableOpacity>
            </View>
        );
    }

    renderTabView1 = () => {
        if (this.state.isEdit) {
            return (
                <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: OHConfig.marginHorizontalApp }}>
                    {this.renderTabView1Top()}
                    <View style={{ flexDirection: 'column', marginTop: 20 }}>
                        <View style={{ flex: 1, flexDirection: 'column' }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'NHÓM MÁU'}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 45 }} onPress={() => { this.onPressBloodType() }}>
                                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{this.state.bloodSelected}</Text>
                                </TouchableOpacity>
                                <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.onPressBloodType() }} />
                            </View>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginTop: 20 }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'CHIỀU CAO'}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45, paddingHorizontal: 10 }}>
                                <TextInput
                                    style={{ flex: 1, fontSize: 18, height: 45 }}
                                    underlineColorAndroid={'transparent'}
                                    maxLength={3}
                                    keyboardType={'numeric'}
                                    value={this.state.height}
                                    onChangeText={(text) => this.setState({ height: text })}
                                />
                                <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{'cm'}</Text>
                            </View>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginTop: 20 }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'CÂN NẶNG'}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45, paddingHorizontal: 10 }}>
                                <TextInput
                                    style={{ flex: 1, fontSize: 18, height: 45 }}
                                    underlineColorAndroid={'transparent'}
                                    maxLength={3}
                                    keyboardType={'numeric'}
                                    value={this.state.weight}
                                    onChangeText={(text) => this.setState({ weight: text })}
                                />
                                <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{'kg'}</Text>
                            </View>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginTop: 20 }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 5 }}>{'HOẠT ĐỘNG'}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 5, borderColor: OHConfig.borderColor, borderWidth: 1, height: 45 }}>
                                <TouchableOpacity style={{ flex: 1, justifyContent: 'center', paddingLeft: 10, height: 45 }} onPress={() => { this.onPressActive() }}>
                                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{this.state.activeSelected}</Text>
                                </TouchableOpacity>
                                <Icon name="md-arrow-dropdown" style={[styles.itemIcon, { marginHorizontal: 10 }]} onPress={() => { this.onPressActive() }} />
                            </View>
                        </View>
                    </View>
                    {this.renderTabView1Bottom()}
                </View>
            );
        } else {
            return (
                <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: OHConfig.marginHorizontalApp }}>
                    {this.renderTabView1Top()}
                    <View style={{ flexDirection: 'column', marginTop: 20 }}>
                        <View style={{ flex: 1, flexDirection: 'column' }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 2 }}>{'NHÓM MÁU'}</Text>
                            <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{this.state.bloodSelected}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginTop: 20 }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 2 }}>{'CHIỀU CAO'}</Text>
                            <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{this.state.height + ' cm'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginTop: 20 }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 2 }}>{'CÂN NẶNG'}</Text>
                            <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{this.state.weight + ' kg'}</Text>
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', marginTop: 20 }} >
                            <Text style={{ fontSize: 16, color: OHConfig.secondTextColor, marginBottom: 2 }}>{'HOẠT ĐỘNG'}</Text>
                            <Text style={{ fontSize: 18, color: OHConfig.textColor }}>{this.state.activeSelected}</Text>
                        </View>
                    </View>
                    {this.renderTabView1Bottom()}
                </View>
            );
        }
    }

    renderTabView2 = () => {
        let bgColor = OHConfig.backgroundColor;
        return (
            <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: OHConfig.marginHorizontalApp }}>
                <View style={{ marginVertical: 20 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Chọn các mục mà bạn muốn theo dõi.'}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: bgColor, height: 80, paddingHorizontal: 10, borderRadius: 5 }}>
                    <Image style={{ width: 30, height: 30, tintColor: OHConfig.textColor }} source={require('../../image/healthtracking/steps.png')} />
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'BƯỚC'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }} numberOfLines={2}>{'Theo dõi mức độ hoạt động của bạn trong ngày.'}</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox('steps', this.state.cbSteps) }}>
                        <OHCheckBox checked={this.state.cbSteps} color={OHConfig.OHColor} size={26} />
                    </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: bgColor, height: 80, paddingHorizontal: 10, borderRadius: 5 }}>
                    <Image style={{ width: 30, height: 30, tintColor: OHConfig.textColor }} source={require('../../image/healthtracking/knife.png')} />
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'ĂN UỐNG'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }} numberOfLines={2}>{'Theo dõi lượng calo và dinh dưỡng.'}</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox('foods', this.state.cbFoods) }}>
                        <OHCheckBox checked={this.state.cbFoods} color={OHConfig.OHColor} size={26} />
                    </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: bgColor, height: 80, paddingHorizontal: 10, borderRadius: 5 }}>
                    <Image style={{ width: 30, height: 30, tintColor: OHConfig.textColor }} source={require('../../image/healthtracking/weight.png')} />
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'CÂN NẶNG'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }} numberOfLines={2}>{'Đặt mục tiêu cân nặng và đảm bảo bạn luôn trong phạm vi BMI.'}</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox('weight', this.state.cbWeight) }}>
                        <OHCheckBox checked={this.state.cbWeight} color={OHConfig.OHColor} size={26} />
                    </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: bgColor, height: 80, paddingHorizontal: 10, borderRadius: 5 }}>
                    <Image style={{ width: 30, height: 30, tintColor: OHConfig.textColor }} source={require('../../image/healthtracking/pressureblood.png')} />
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'HUYẾT ÁP'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }} numberOfLines={2}>{'Giữ huyết áp của bạn trong mức an toàn để tránh các bệnh về tim mạch.'}</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox('pressure', this.state.cbPressure) }}>
                        <OHCheckBox checked={this.state.cbPressure} color={OHConfig.OHColor} size={26} />
                    </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: bgColor, height: 80, paddingHorizontal: 10, borderRadius: 5 }}>
                    <Image style={{ width: 30, height: 30, tintColor: OHConfig.textColor }} source={require('../../image/healthtracking/sugarblood.png')} />
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'ĐƯỜNG HUYẾT'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }} numberOfLines={2}>{'Theo dõi đường huyết và kiểm tra tình trạng bệnh tiểu đường của bạn.'}</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox('sugar', this.state.cbSugar) }}>
                        <OHCheckBox checked={this.state.cbSugar} color={OHConfig.OHColor} size={26} />
                    </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10, backgroundColor: bgColor, height: 80, paddingHorizontal: 10, borderRadius: 5 }}>
                    <Image style={{ width: 30, height: 30, tintColor: OHConfig.textColor }} source={require('../../image/healthtracking/heartbeat.png')} />
                    <View style={{ flex: 1, flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'NHỊP TIM'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }} numberOfLines={2}>{'Theo dõi chi tiết về chức năng và hoạt động của tim mạch.'}</Text>
                    </View>
                    <TouchableOpacity style={{ marginLeft: 5 }} onPress={() => { this.onPressCheckBox('heart', this.state.cbHeart) }}>
                        <OHCheckBox checked={this.state.cbHeart} color={OHConfig.OHColor} size={26} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderTabView3 = () => {
        return (
            <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: OHConfig.marginHorizontalApp }}>
                <View style={{ marginVertical: 20 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Kết nối với ứng dụng khác để tự động đồng bộ thông tin sức khoẻ của bạn.'}</Text>
                </View>
                {
                    (Platform.OS == 'ios') ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 80, paddingRight: 10 }}>
                            <Image style={{ width: 40, height: 40 }} source={require('../../image/healthtracking/ic_health.png')} />
                            <Text style={{ flex: 1, marginLeft: 10, fontSize: 16, color: OHConfig.textColor }}>{'Apple Health'}</Text>
                            <TouchableOpacity onPress={() => { this.onPressCheckBox('health', this.state.cbAppleHealth) }}>
                                <OHCheckBox checked={this.state.cbAppleHealth} color={OHConfig.OHColor} size={26} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center', height: 80, paddingRight: 10 }}>
                                <Image style={{ width: 40, height: 40 }} tintColor={OHConfig.OHColor} source={require('../../image/healthtracking/ic_steps.png')} />
                                <Text style={{ flex: 1, marginLeft: 10, fontSize: 16, color: OHConfig.textColor }}>{'Đếm bước chân tự động'}</Text>
                                <TouchableOpacity onPress={() => { this.onPressCheckBox('android_steps', this.state.cbAndroidSteps) }}>
                                    <OHCheckBox checked={this.state.cbAndroidSteps} color={OHConfig.OHColor} size={26} />
                                </TouchableOpacity>
                            </View>
                        )
                }
            </View>
        );
    }

    loadMoreData = () => {
        if (this.state.listPT.length >= 20) {
            this.isLoadingFooter = true;
            this.pageCount = this.pageCount + 1;
            this.getListPT();
            this.setState({
                isLoading: false
            });
        }
    }

    refresh = () => {
        this.pageCount = 1;
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 5000);
        this.getListPT();
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    renderFooter = () => {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={7} number={7} />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    renderItemData = (item) => {
        let fullname = OHModel.getFullName(item);
        var sourceImg = (item.avatar && item.avatar != '') ? { uri: (item.avatar + "?$" + this.idAvatar) } : require('../../image/avatar/ic_avatar2.jpg');

        //------------ ---------------------------- ---------
        let userType = "3";
        if (item && item.type) {
            userType = item.type.toString();
        }
        let color = OHConfig.borderColor;
        let title = '';
        let icon = '';
        let textColor = 'white';
        let listUser = this.state.listUserType;
        listUser.forEach(element => {
            if (userType != "3" && element.type.toString() == userType) {
                color = element.color ? element.color : OHConfig.borderColor;
                title = element.text ? element.text : '';
                icon = element.icon ? element.icon : '';
                textColor = element.text_color ? element.text_color : 'white'
            }
        });

        return (
            <View style={styles.containerItem}>
                <TouchableOpacity style={styles.avatarSubContainer} onPress={() => { this.onPressAvatar(item) }}>
                    <View style={{ height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 48, width: 48, borderRadius: 24 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={styles.nameContainer}>
                        <Text style={styles.name}>{fullname}</Text>
                        <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                        {
                            (item.active != null && item.active == false) ? (
                                <Text style={{ fontSize: 12, color: OHConfig.colorCancel }}>{'Người dùng không hoạt động'}</Text>
                            ) : null
                        }
                    </View>
                </TouchableOpacity>
                <View>
                    {
                        (item.permissive) ? (
                            <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressShare(item._id)}>
                                <Text style={{ fontSize: 14, color: OHConfig.borderColor }}>{'Hủy'}</Text>
                            </TouchableOpacity>
                        ) : (
                                <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: '#80BAEA', padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressShare(item._id)}>
                                    <Text style={{ fontSize: 14, color: '#80BAEA' }}>{'Chia sẻ'}</Text>
                                </TouchableOpacity>
                            )
                    }
                </View>
            </View>
        );
    }

    renderListItem = () => {
        let datasource = this.ds.cloneWithRows(this.state.listPT);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={datasource}
                renderRow={this.renderItemData}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={300}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
            />
        );
    }

    onFocusTab = () => {

    }

    onSearchTab = () => {

    }

    onChangeTextTab = (text) => {
        this.pageCount = 1;
        this.textSearch = text;
        if (this._timer) clearTimeout(this._timer)
        this._timer = setTimeout(() => {
            // call search API
            this.getListPT();
        }, 600);
    }

    afterDeleteTab = () => {
        this.pageCount = 1;
        this.textSearch = "";
        this.getListPT();
    }

    onCancelTab = () => {
        this.pageCount = 1;
        this.textSearch = "";
        this.getListPT();
    }

    renderSearch = () => {
        return (
            <View style={{ width: widthScreen, borderRadius: 7, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: 'white' }}>
                <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', paddingVertical: 15 }}>
                    <SearchBox
                        ref={ref => this.refTextSearch = ref}
                        placeholder="Tìm kiếm"
                        cancelTitle="Hủy"
                        marginLeftNon={true}
                        onSearch={this.onSearchTab}
                        onChangeText={this.onChangeTextTab}
                        afterDelete={this.afterDeleteTab}
                        onCancel={this.onCancelTab}
                        onFocus={this.onFocusTab}
                        backgroundColorInput={OHConfig.backgroundColor}
                        backgroundColor={"transparent"}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.textColor}
                        tintColorDelete={OHConfig.textColor}
                        titleCancelColor={OHConfig.textColor}
                    />
                </View>
            </View>
        );
    }

    renderTabView4 = () => {
        let view = [];
        view.push(
            <View style={{ flexDirection: 'column' }}>
                {this.renderSearch()}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingBottom: 15, backgroundColor: 'white' }}>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 0 }} onPress={() => { this.onPressCheckBox('pt', true) }}>
                        <OHCheckBox isRadio={true} checked={this.state.cbPT} color={OHConfig.OHColor} size={20} />
                        <Text style={{ color: OHConfig.textColor, fontSize: 14, marginLeft: 5 }}>{'PT - HLV'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }} onPress={() => { this.onPressCheckBox('doctor', true) }}>
                        <OHCheckBox isRadio={true} checked={this.state.cbDoctor} color={OHConfig.OHColor} size={20} />
                        <Text style={{ color: OHConfig.textColor, fontSize: 14, marginLeft: 5 }}>{'Bác sĩ '}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }} onPress={() => { this.onPressCheckBox('share_list', true) }}>
                        <OHCheckBox isRadio={true} checked={this.state.cbShare} color={OHConfig.OHColor} size={20} />
                        <Text style={{ color: OHConfig.textColor, fontSize: 14, marginLeft: 5 }}>{'Đã chia sẻ'}</Text>
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 1, backgroundColor: OHConfig.borderColor }}></View>
            </View>
        );
        if (this.state.listPT.length > 0) {
            view.push(this.renderListItem());
        } else if (this.state.isLoading == true) {
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
        }
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                {view}
            </View>
        );
    }

    renderContent = () => {
        if (this.state.tabSelected == 0) {
            return (
                <ScrollView style={{ width: widthScreen }}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        {this.renderTabView1()}
                    </KeyboardAwareScrollView>
                </ScrollView>
            );
        } else if (this.state.tabSelected == 1) {
            return (
                <ScrollView style={{ width: widthScreen }}>
                    {this.renderTabView2()}
                </ScrollView>
            );
        } else if (this.state.tabSelected == 2) {
            return (
                <ScrollView style={{ width: widthScreen }}>
                    {this.renderTabView3()}
                </ScrollView>
            );
        } else if (this.state.tabSelected == 3) {
            return this.renderTabView4();
        }
    }

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {this.renderTabView()}
                {this.renderContent()}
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
        backgroundColor: 'white',
        width: widthScreen
    },
    avatar: {
        height: 52,
        width: 52,
        borderWidth: 1,
        borderColor: OHConfig.OHColor,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemIcon: {
        fontSize: 26,
        color: OHConfig.OHColor
    },
    itemIcon2: {
        fontSize: 20,
        color: 'white'
    },
    containerItem: {
        flexDirection: 'row',
        backgroundColor: 'white',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    avatarSubContainer: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: "white"
    },

    nameContainer: {
        marginLeft: 10,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
    },

    name: {
        fontSize: 16,
        color: 'black',
        fontWeight: '600'
    },

    nameBanned: {
        fontSize: 16,
        color: 'gray',
        fontWeight: '600'
    },

    containerEmpty: {
        flex: 1,
        backgroundColor: "transparent",
    },
});
