import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    TextInput,
    Alert,
    Platform,
    RefreshControl
} from 'react-native';
    
import AsyncStorage from '@react-native-community/async-storage';
import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AppleHealthKit from 'rn-apple-healthkit';

import OHHealthTrackingChart from './OHHealthTrackingChart';
import OHHealthTrackingStepsAdd from './OHHealthTrackingStepsAdd';
import OHHealthTrackingWeightAdd from './OHHealthTrackingWeightAdd';
import OHHealthTrackingPressureAdd from './OHHealthTrackingPressureAdd';
import OHHealthTrackingPressureDetail from './OHHealthTrackingPressureDetail';
import OHHealthTrackingPressureTarget from './OHHealthTrackingPressureTarget';
import OHHealthTrackingSugarAdd from './OHHealthTrackingSugarAdd';
import OHHealthTrackingSugarDetail from './OHHealthTrackingSugarDetail';
import OHHealthTrackingSugarTarget from './OHHealthTrackingSugarTarget';
import OHHealthTrackingHeartAdd from './OHHealthTrackingHeartAdd';
import OHHealthTrackingHeartDetail from './OHHealthTrackingHeartDetail';
import OHHealthTrackingFoodsSearch from './OHHealthTrackingFoodsSearch';
import OHHealthTrackingFoodsDetail from './OHHealthTrackingFoodsDetail';
import OHHealthTrackingSetting from './OHHealthTrackingSetting';
import OHHealthTrackingStepsDetail from './OHHealthTrackingStepsDetail';
import OHHealthTrackingStepsTarget from './OHHealthTrackingStepsTarget';
import OHHealthTrackingWeightDetail from './OHHealthTrackingWeightDetail';
import OHHealthTrackingWeightTarget from './OHHealthTrackingWeightTarget';
import OHHealthTrackingBMR from './OHHealthTrackingBMR';
import OHHealthTrackingBMRInfor from './OHHealthTrackingBMRInfor';
import { getDateFormat, healthKitRead } from './OHHealthTrackingHelper';


var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHReactToNative = require('../../native/OHReactToNative');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

export default class OHHealthTracking extends Component {

    constructor(props) {
        super(props);

        this.isFirst = true;
        this.state = {
            isLoading: false,
            showSteps: true,
            showFoods: true,
            showWeight: true,
            showPressure: true,
            showSugar: true,
            showHeart: true,
            listSteps: [],
            listFoods: null,
            listWeight: [],
            listPressure: [],
            listSugar: [],
            listHeart: []
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chính');
        //-----------------------------------------------------------------------
        this.overwriteNavBar();


    }

    async componentDidMount() {
        this.ohView.showProgressBar();
        setTimeout(() => {
            // AsyncStorage.getItem("HEALTH_TRACKING_FOLLOW").then((result) => {
            //     if (result != null && result != "") {
            //         let data = JSON.parse(result);
            //         this.setState({
            //             showSteps: data.steps,
            //             showFoods: data.foods,
            //             showWeight: data.weight,
            //             showPressure: data.pressure,
            //             showSugar: data.sugar,
            //             showHeart: data.heart,
            //         }, () => {
            //             this.getAllData();
            //         });
            //     } else {
            //         this.getAllData();
            //     }
            // }).done();
            try {
                const result = await AsyncStorage.getItem('HEALTH_TRACKING_FOLLOW')
                    if (result != null && result != "") {
                        let data = JSON.parse(result);
                        this.setState({
                            showSteps: data.steps,
                            showFoods: data.foods,
                            showWeight: data.weight,
                            showPressure: data.pressure,
                            showSugar: data.sugar,
                            showHeart: data.heart,
                        }, () => {
                            this.getAllData();
                        });
                    } else {
                        this.getAllData();
                    }
            } catch(e) {
                // error reading value
            }
        }, 800);

        //  ----------------------------------------------------------------------
        //  get step count today -------------------------------------------------
        if (Platform.OS == 'ios') {
            // AsyncStorage.getItem("HEALTH_TRACKING_APPS").then((result) => {
            //     if (result != null && result != "") {
            //         let data = JSON.parse(result);
            //         if (data.apple_health && data.apple_health == true) {
            //             try {
            //                 let options = {
            //                     permissions: {
            //                         read: healthKitRead()
            //                     }
            //                 };
            //                 AppleHealthKit.initHealthKit(options, (err, results) => {
            //                     AppleHealthKit.getStepCount(null, (err, results) => {
            //                         if (results && results.value) {
            //                             let res = parseInt(results.value);
            //                             this.addSteps(res);
            //                         }
            //                     });
            //                 });
            //             } catch (err) { }
            //         }
            //     }
            // }).done();
            try {
                const result = await AsyncStorage.getItem('HEALTH_TRACKING_APPS')
                if(result !== null) {
                    if (result != null && result != "") {
                        let data = JSON.parse(result);
                        if (data.apple_health && data.apple_health == true) {
                            try {
                                let options = {
                                    permissions: {
                                        read: healthKitRead()
                                    }
                                };
                                AppleHealthKit.initHealthKit(options, (err, results) => {
                                    AppleHealthKit.getStepCount(null, (err, results) => {
                                        if (results && results.value) {
                                            let res = parseInt(results.value);
                                            this.addSteps(res);
                                        }
                                    });
                                });
                            } catch (err) { }
                        }
                    }
                }
            } catch(e) {
                // error reading value
            }
        } else {
            // AsyncStorage.getItem("HEALTH_TRACKING_APPS").then((result) => {
            //     if (result != null && result != "") {
            //         let data = JSON.parse(result);
            //         if (data.android_steps && data.android_steps == true) {
            //             OHReactToNative.getStepsCount((result) => {
            //                 if(result > 0){
            //                     this.addSteps(result);
            //                 }
            //             });
            //         } else { }
            //     } else { }
            // }).done();
            try {
                const result = await AsyncStorage.getItem('HEALTH_TRACKING_APPS')
                if(result !== null) {
                    if (result != null && result != "") {
                        let data = JSON.parse(result);
                        if (data.android_steps && data.android_steps == true) {
                            OHReactToNative.getStepsCount((result) => {
                                if(result > 0){
                                    this.addSteps(result);
                                }
                            });
                        } else { }
                    } else { }
                }
              } catch(e) {
                // error reading value
              }
        }
    }

    componentWillUnmount() {

    }

    overwriteNavBar = () => {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/home/ic_setting.png");
            route.onRightButtonPress = this.onPressRightButton;
            navigator.replace(route);
        }
    }

    addSteps = (count) => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/steps';
        var method = 'POST';
        var datetime = new Date();
        var _body = {
            "steps": count,
            "createdAt": datetime.toISOString(),
            "note": ''
        };
        OHModel.sendMsgToBackend(url, _body, method, (response) => {
            if (response.result == "true") {
                if (this.state.showSteps) {
                    this.getListSteps();
                }
            }
        });
    }

    getAllData = () => {
        this.getProfileHealth();
        this.getListWeight();       // get BMI
        if (this.state.showSteps) {
            this.getListSteps();
        }
        if (this.state.showFoods) {
            this.getListFoods();
        }
        if (this.state.showPressure) {
            this.getListPressure();
        }
        if (this.state.showSugar) {
            this.getListSugar();
        }
        if (this.state.showHeart) {
            this.getListHeart();
        }
    }

    getProfileHealth = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/health_records';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg) {
                let temp = response.one_health_msg;
                if ((temp.height == null || temp.height == '' || temp.weight == null || temp.height == '') && (this.isFirst == true)) {
                    this.isFirst = false;
                    this.ohView.showAlert("Thông báo", 'Vui lòng thêm thông tin cân nặng, chiều cao để có thể tính BMR, BMI của bạn.', ["ĐỒNG Ý", 'HỦY'],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.props.navigator.push({
                                    title: 'Thông tin sức khoẻ',
                                    name: 'OHHealthTrackingSetting',
                                    component: OHHealthTrackingSetting,
                                    passProps: {
                                        parameters: {
                                            profile: this.props.parameters.profile,
                                            mainCallback: this.reloadFollow,
                                            edit: true
                                        }
                                    }
                                });
                            }
                        }
                    );
                }
            } else {

            }
        });
    }

    getListSteps = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/steps';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listSteps: temp,
                    isLoading: false
                });
            } else {
                this.setState({
                    listSteps: [],
                    isLoading: false
                });
            }
        });
    }

    getListFoods = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/schedule/eats';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listFoods: temp[0],
                    isLoading: false
                });
            } else {
                this.setState({
                    listFoods: null,
                    isLoading: false
                });
            }
        });
    }

    getListWeight = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/weight';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listWeight: temp,
                    isLoading: false
                });
            } else {
                this.setState({
                    listWeight: [],
                    isLoading: false
                });
            }
        });
    }

    getListPressure = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/blood_pressure';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listPressure: temp,
                    isLoading: false
                });
            } else {
                this.setState({
                    listPressure: [],
                    isLoading: false
                });
            }
        });
    }

    getListSugar = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/blood_sugar';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listSugar: temp,
                    isLoading: false
                });
            } else {
                this.setState({
                    listSugar: [],
                    isLoading: false
                });
            }
        });
    }

    getListHeart = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/heartbeat';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listHeart: temp,
                    isLoading: false
                });
            } else {
                this.setState({
                    listHeart: [],
                    isLoading: false
                });
            }
        });
    }

    reloadSteps = () => {
        this.getListSteps();
    }

    reloadFoods = () => {
        this.getListFoods();
    }

    reloadWeight = () => {
        this.getListWeight();
    }

    reloadPressure = () => {
        this.getListPressure();
    }

    reloadSugar = () => {
        this.getListSugar();
    }

    reloadHeart = () => {
        this.getListHeart();
    }

    onPressRightButton = () => {
        this.props.navigator.push({
            title: 'Thông tin sức khoẻ',
            name: 'OHHealthTrackingSetting',
            component: OHHealthTrackingSetting,
            passProps: {
                parameters: {
                    profile: this.props.parameters.profile,
                    mainCallback: this.reloadFollow
                }
            }
        });
    }

    reloadFollow = async () => {
        setTimeout(() => {
            // AsyncStorage.getItem("HEALTH_TRACKING_FOLLOW").then((result) => {
            //     if (result != null && result != "") {
            //         let data = JSON.parse(result);
            //         this.setState({
            //             showSteps: data.steps,
            //             showFoods: data.foods,
            //             showWeight: data.weight,
            //             showPressure: data.pressure,
            //             showSugar: data.sugar,
            //             showHeart: data.heart,
            //         }, () => {
            //             this.getAllData();
            //         });
            //     } else {
            //         this.getAllData();
            //     }
            // }).done();
            try {
                const result = await AsyncStorage.getItem('HEALTH_TRACKING_FOLLOW')
                if(result !== null) {
                    if (result != null && result != "") {
                        let data = JSON.parse(result);
                        this.setState({
                            showSteps: data.steps,
                            showFoods: data.foods,
                            showWeight: data.weight,
                            showPressure: data.pressure,
                            showSugar: data.sugar,
                            showHeart: data.heart,
                        }, () => {
                            this.getAllData();
                        });
                    } else {
                        this.getAllData();
                    }
                }
            } catch(e) {
                // error reading value
            }
        }, 800);
    }

    onPressAdd = (type) => {
        switch (type) {
            case 'steps':
                this.props.navigator.push({
                    title: 'Thêm số bước chân',
                    name: 'OHHealthTrackingStepsAdd',
                    component: OHHealthTrackingStepsAdd,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadSteps
                        }
                    }
                });
                break;
            case 'foods':
                this.props.navigator.push({
                    title: 'Thêm món ăn',
                    name: 'OHHealthTrackingFoodsSearch',
                    component: OHHealthTrackingFoodsSearch,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadFoods
                        }
                    }
                });
                break;
            case 'weight':
                this.props.navigator.push({
                    title: 'Thêm chỉ số cân nặng',
                    name: 'OHHealthTrackingWeightAdd',
                    component: OHHealthTrackingWeightAdd,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadWeight
                        }
                    }
                });
                break;
            case 'pressure':
                this.props.navigator.push({
                    title: 'Thêm chỉ số huyết áp',
                    name: 'OHHealthTrackingPressureAdd',
                    component: OHHealthTrackingPressureAdd,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadPressure
                        }
                    }
                });
                break;
            case 'sugar':
                this.props.navigator.push({
                    title: 'Thêm chỉ số đường huyết',
                    name: 'OHHealthTrackingSugarAdd',
                    component: OHHealthTrackingSugarAdd,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadSugar
                        }
                    }
                });
                break;
            case 'heart':
                this.props.navigator.push({
                    title: 'Thêm chỉ số nhịp tim',
                    name: 'OHHealthTrackingHeartAdd',
                    component: OHHealthTrackingHeartAdd,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadHeart
                        }
                    }
                });
                break;
        }
    }

    onPressCalculatorBMR = () => {
        this.props.navigator.push({
            title: 'Tính BMI, BMR',
            name: 'OHHealthTrackingBMR',
            component: OHHealthTrackingBMR,
            passProps: {
                parameters: {

                }
            }
        });
    }

    onPressInforBMR = (type) => {
        this.props.navigator.push({
            title: 'Chỉ số ' + type.toUpperCase(),
            name: 'OHHealthTrackingBMRInfor',
            component: OHHealthTrackingBMRInfor,
            passProps: {
                parameters: {
                    type: type
                }
            }
        });
    }

    onPressDetail = (type) => {
        switch (type) {
            case 'steps':
                this.props.navigator.push({
                    title: 'Thống kê số bước',
                    name: 'OHHealthTrackingStepsDetail',
                    component: OHHealthTrackingStepsDetail,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadSteps
                        }
                    }
                });
                break;
            case 'foods':
                this.props.navigator.push({
                    title: 'Thống kê bữa ăn',
                    name: 'OHHealthTrackingFoodsDetail',
                    component: OHHealthTrackingFoodsDetail,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadFoods
                        }
                    }
                });
                break;
            case 'weight':
                this.props.navigator.push({
                    title: 'Thống kê cân nặng',
                    name: 'OHHealthTrackingWeightDetail',
                    component: OHHealthTrackingWeightDetail,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadWeight
                        }
                    }
                });
                break;
            case 'pressure':
                this.props.navigator.push({
                    title: 'Thống kê huyết áp',
                    name: 'OHHealthTrackingPressureDetail',
                    component: OHHealthTrackingPressureDetail,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadPressure
                        }
                    }
                });
                break;
            case 'sugar':
                this.props.navigator.push({
                    title: 'Thống kê đường huyết',
                    name: 'OHHealthTrackingSugarDetail',
                    component: OHHealthTrackingSugarDetail,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadSugar
                        }
                    }
                });
                break;
            case 'heart':
                this.props.navigator.push({
                    title: 'Thống kê nhịp tim',
                    name: 'OHHealthTrackingHeartDetail',
                    component: OHHealthTrackingHeartDetail,
                    passProps: {
                        parameters: {
                            mainCallback: this.reloadHeart
                        }
                    }
                });
                break;
        }
    }

    onPressTarget = (type) => {
        switch (type) {
            case 'steps':
                this.props.navigator.push({
                    title: 'Mục tiêu bước mỗi ngày',
                    name: 'OHHealthTrackingStepsTarget',
                    component: OHHealthTrackingStepsTarget,
                    passProps: {
                        parameters: {
                        }
                    }
                });
                break;
            case 'foods':
                break;
            case 'weight':
                this.props.navigator.push({
                    title: 'Mục tiêu cân nặng',
                    name: 'OHHealthTrackingWeightTarget',
                    component: OHHealthTrackingWeightTarget,
                    passProps: {
                        parameters: {

                        }
                    }
                });
                break;
            case 'pressure':
                this.props.navigator.push({
                    title: 'Mục tiêu huyết áp',
                    name: 'OHHealthTrackingPressureTarget',
                    component: OHHealthTrackingPressureTarget,
                    passProps: {
                        parameters: {

                        }
                    }
                });
                break;
            case 'sugar':
                this.props.navigator.push({
                    title: 'Mục tiêu đường huyết',
                    name: 'OHHealthTrackingSugarTarget',
                    component: OHHealthTrackingSugarTarget,
                    passProps: {
                        parameters: {

                        }
                    }
                });
                break;
            case 'heart':
                break;
        }
    }

    renderHeader = (type) => {
        let title = '';
        let icon = null;
        let text1 = '';
        let text2 = '';
        let text3 = '';
        let text4 = '';
        let stime = '';

        switch (type) {
            case 'steps':
                if (this.state.listSteps.length > 0) {
                    let temp = this.state.listSteps[0];
                    stime = getDateFormat(temp.createdAt);
                    text1 = temp.steps;
                    text3 = temp.calories;
                }
                title = 'BƯỚC';
                text2 = 'Bước';
                text4 = 'Calo';
                icon = require('../../image/healthtracking/steps.png');
                break;
            case 'foods':
                if (this.state.listFoods != null) {
                    let foods = this.state.listFoods;
                    let id = foods._id;
                    let time = id.split("/"); // 08/08/2018
                    if (time.length == 3) {
                        let yyyy = parseInt(time[2]);
                        let mmmm = parseInt(time[1]);
                        let dddd = parseInt(time[0]);
                        let dateee = new Date(yyyy, mmmm - 1, dddd);
                        stime = getDateFormat(dateee.toISOString());
                    }
                    text1 = foods.totalCalories ? foods.totalCalories : '0';
                }
                title = 'ĂN UỐNG';
                text2 = 'Calo';
                icon = require('../../image/healthtracking/knife.png');
                break;
            case 'weight':
                if (this.state.listWeight.length > 0) {
                    let temp = this.state.listWeight[0];
                    stime = getDateFormat(temp.createdAt);
                    text1 = temp.weight;
                }
                title = 'CÂN NẶNG';
                text2 = 'Kg';
                icon = require('../../image/healthtracking/weight.png');
                break;
            case 'pressure':
                if (this.state.listPressure.length > 0) {
                    let temp = this.state.listPressure[0];
                    stime = getDateFormat(temp.createdAt);
                    text1 = temp.systolic + '/' + temp.diastole;
                }
                title = 'HUYẾT ÁP';
                text2 = 'mmHg';
                icon = require('../../image/healthtracking/pressureblood.png');
                break;
            case 'sugar':
                if (this.state.listSugar.length > 0) {
                    let temp = this.state.listSugar[0];
                    stime = getDateFormat(temp.createdAt);
                    text1 = temp.bloodSugar;
                }
                title = 'ĐƯỜNG HUYẾT';
                text2 = 'mg/dL';
                icon = require('../../image/healthtracking/sugarblood.png');
                break;
            case 'heart':
                if (this.state.listHeart.length > 0) {
                    let temp = this.state.listHeart[0];
                    stime = getDateFormat(temp.createdAt);
                    text1 = temp.heartBeat;
                }
                title = 'NHỊP TIM';
                text2 = 'bpm';
                icon = require('../../image/healthtracking/heartbeat.png');
                break;
        }

        return (
            <View style={styles.containerHeader}>
                <View style={styles.containerTitleHeader}>
                    <Image style={styles.iconHeader} source={icon} />
                    <Text style={styles.titleHeader}>{title}</Text>
                    <TouchableOpacity style={styles.buttonAdd} onPress={() => { this.onPressAdd(type) }}>
                        <Image style={styles.imageAdd} source={require('../../image/healthtracking/add.png')} />
                    </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'column' }}>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>
                                {text1}
                                <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{text2}</Text>
                            </Text>
                        </View>
                        {
                            (text3 != '' && text4 != '') ? (
                                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
                                    <Text style={{ fontSize: 30, color: OHConfig.OHColor }}>
                                        {text3}
                                        <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{text4}</Text>
                                    </Text>
                                </View>
                            ) : null
                        }
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="md-time" style={{ fontSize: 16, color: OHConfig.secondTextColor }} />
                        <Text style={{ marginLeft: 5, fontSize: 14, color: OHConfig.secondTextColor }}>{stime}</Text>
                    </View>
                </View>
                {
                    (type != 'foods') ? (
                        <View style={{ flex: 1, flexDirection: 'row' }}>
                            <Text style={{ flex: 1 }}></Text>
                            <Text style={{ fontSize: 10, marginRight: 5, color: OHConfig.secondTextColor }}>{stime}</Text>
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderFooter = (type) => {
        return (
            <View style={styles.containerFooter}>
                <TouchableOpacity style={styles.buttonFooter} onPress={() => { this.onPressDetail(type) }}>
                    <Icon name="md-stats" style={styles.itemIcon} />
                    <Text style={styles.textFooter}>{'TỔNG QUAN'}</Text>
                </TouchableOpacity>
                {(type == 'heart' || type == 'foods') ? null : <Text style={styles.separator}></Text>}
                {
                    (type == 'heart' || type == 'foods') ? null : (
                        <TouchableOpacity style={styles.buttonFooter} onPress={() => { this.onPressTarget(type) }}>
                            <Icon name="md-trophy" style={styles.itemIcon} />
                            <Text style={styles.textFooter}>{'MỤC TIÊU'}</Text>
                        </TouchableOpacity>
                    )
                }
            </View>
        );
    }

    renderBMR = () => {
        let bmi = '0';
        let bmr = '0';
        let calo = '0';
        if (this.state.listWeight.length > 0) {
            let dataBMR = this.state.listWeight[0];
            bmi = dataBMR.BMI;
            bmr = dataBMR.BMR;
            calo = dataBMR.calories;
        }
        return (
            <View>
                <View style={styles.containerHeader}>
                    <View style={styles.containerTitleHeader}>
                        <Image style={styles.iconHeader} source={require('../../image/healthtracking/body.png')} />
                        <Text style={styles.titleHeader}>{'CHỈ SỐ BMI, BMR'}</Text>
                    </View>
                </View>
                <View style={{ flex: 1, flexDirection: 'column', padding: 20, width: widthScreen - 40 }}>
                    <View style={{ flex: 1, flexDirection: 'column' }} >
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Chỉ số BMI: '}</Text>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{bmi}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 2 }}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Chỉ số BMR: '}</Text>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{bmr}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 2 }}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'Calories tối thiểu hằng ngày: '}</Text>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', color: OHConfig.OHColor }}>{calo}</Text>
                        </View>
                    </View>
                </View>
                <View style={{ flexDirection: 'column', paddingHorizontal: OHConfig.marginHorizontalApp, paddingBottom: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor, marginBottom: 10 }}>
                    <View style={{ flexDirection: 'row' }}>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 30 }} onPress={() => { this.onPressInforBMR('bmi') }}>
                            <Icon name="md-body" style={styles.itemIcon} />
                            <Text style={styles.textFooter}>{'Chỉ số BMI là gì?'}</Text>
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}></View>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 30 }} onPress={() => { this.onPressInforBMR('bmr') }}>
                            <Icon name="md-body" style={styles.itemIcon} />
                            <Text style={styles.textFooter}>{'Chỉ số BMR là gì?'}</Text>
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}></View>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', height: 30 }} onPress={() => { this.onPressCalculatorBMR() }}>
                            <Icon name="md-calculator" style={styles.itemIcon} />
                            <Text style={styles.textFooter}>{'Công cụ tính BMI, BMR'}</Text>
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}></View>
                    </View>
                </View>
            </View>
        );
    }

    onRefresh = () => {
        this.setState({
            isLoading: true
        });
        this.getAllData();
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 5000);
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.onRefresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen }} refreshControl={this.renderRefreshControl()}>
                    {this.renderBMR()}
                    {
                        this.state.showSteps ? (
                            <View>
                                {this.renderHeader('steps')}
                                <OHHealthTrackingChart type={'steps'} data={this.state.listSteps} />
                                {this.renderFooter('steps')}
                            </View>
                        ) : null
                    }
                    {
                        this.state.showFoods ? (
                            <View>
                                {this.renderHeader('foods')}
                                <OHHealthTrackingChart type={'foods'} data={this.state.listFoods} />
                                {this.renderFooter('foods')}
                            </View>
                        ) : null
                    }
                    {
                        this.state.showWeight ? (
                            <View>
                                {this.renderHeader('weight')}
                                <OHHealthTrackingChart type={'weight'} data={this.state.listWeight} />
                                {this.renderFooter('weight')}
                            </View>
                        ) : null
                    }
                    {
                        this.state.showPressure ? (
                            <View>
                                {this.renderHeader('pressure')}
                                <OHHealthTrackingChart type={'pressure'} data={this.state.listPressure} />
                                {this.renderFooter('pressure')}
                            </View>
                        ) : null
                    }
                    {
                        this.state.showSugar ? (
                            <View>
                                {this.renderHeader('sugar')}
                                <OHHealthTrackingChart type={'sugar'} data={this.state.listSugar} />
                                {this.renderFooter('sugar')}

                            </View>
                        ) : null
                    }
                    {
                        this.state.showHeart ? (
                            <View>
                                {this.renderHeader('heart')}
                                <OHHealthTrackingChart type={'heart'} data={this.state.listHeart} />
                                {this.renderFooter('heart')}
                            </View>
                        ) : null
                    }
                </ScrollView>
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
    containerHeader: {
        flex: 1,
        flexDirection: 'column'
    },
    containerTitleHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 60,
        backgroundColor: OHConfig.backgroundColor,
        paddingHorizontal: OHConfig.marginHorizontalApp
    },
    iconHeader: {
        width: 30,
        height: 30,
        tintColor: OHConfig.textColor
    },
    titleHeader: {
        flex: 1,
        marginHorizontal: 10,
        fontSize: 18,
        color: OHConfig.textColor
    },
    buttonAdd: {
        backgroundColor: 'white',
        width: 42,
        height: 42,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: OHConfig.borderColor
    },
    imageAdd: {
        width: 40,
        height: 40,
        tintColor: OHConfig.OHColor
    },
    containerFooter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        paddingHorizontal: OHConfig.marginHorizontalApp,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor,
        marginBottom: 10
    },
    buttonFooter: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: 30
    },
    textFooter: {
        fontSize: 16,
        marginLeft: 10,
        color: OHConfig.OHColor
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
    separator: {
        width: 1,
        height: 30,
        backgroundColor: OHConfig.borderColor
    }
});
