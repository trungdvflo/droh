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
    Modal,
    Platform
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { HealthTrackingAction } from '../../redux/action/index';

import { Button, Spinner } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHHealthTrackingChart from './OHHealthTrackingChart';
import OHHealthTrackingPressureDetail from './OHHealthTrackingPressureDetail';
import OHHealthTrackingSugarDetail from './OHHealthTrackingSugarDetail';
import OHHealthTrackingHeartDetail from './OHHealthTrackingHeartDetail';
import OHHealthTrackingFoodsSearch from './OHHealthTrackingFoodsSearch';
import OHHealthTrackingFoodsDetail from './OHHealthTrackingFoodsDetail';
import OHHealthTrackingSetting from './OHHealthTrackingSetting';
import OHHealthTrackingStepsDetail from './OHHealthTrackingStepsDetail';
import OHHealthTrackingWeightDetail from './OHHealthTrackingWeightDetail';
import OHHealthTrackingComment from './OHHealthTrackingComment';
import { getDateFormat, getTimeFormat } from './OHHealthTrackingHelper';


var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

class OHHealthTrackingUsersMain extends Component {

    constructor(props) {
        super(props);

        this.userId = '';
        this.fullName = '';
        this.state = {
            listWeight: [],
            isShowComment: false
        }
    }

    componentWillMount() {
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chính users');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        this.userId = this.props.parameters.userId ? this.props.parameters.userId : '';
        this.fullName = this.props.parameters.fullName ? this.props.parameters.fullName : '';
        setTimeout(() => {
            this.getListWeight();
        }, 800);

        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "startActivity",
                "broadCastFunc": this.startVideoCall
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "startActivity",
                "onReceivedBroadCast": this.startVideoCall
            }
        ]);
    }

    componentWillUnmount() {

    }

    startVideoCall = () => {
        this.setState({
            isShowComment: false
        });
    }

    getListWeight = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + this.userId + '/weight';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    listWeight: temp
                });
            } else if (response.error && response.error.status && response.error.status == "400") {
                let name = 'Người dùng';
                if (this.fullName != '') {
                    name = this.fullName;
                }
                setTimeout(() => {
                    this.ohView.showAlertView(
                        "Thông báo",
                        name + " đã dừng chia sẻ thông tin sức khỏe với bạn!",
                        ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                this.props.navigator.pop();
                            }
                        },
                        false,
                        null,
                        true
                    );
                }, 500);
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
                            userId: this.userId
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
                            userId: this.userId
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
                            userId: this.userId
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
                            userId: this.userId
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
                            userId: this.userId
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
                            userId: this.userId
                        }
                    }
                });
                break;
        }
    }

    onPressChat = () => {
        let messData = this.props.HealthTrackingReducer.messClient;
        if(messData.length > 0){
            for (let i = messData.length - 1; i >= 0; i--) {
                if(messData[i].user_info._id == this.userId){
                    messData.splice(i, 1);
                }
            }
            this.props.HealthTrackingAction.setStateSaga({
                messClient: messData
            });
        }
        this.setState({
            isShowComment: true
        });
    }

    renderBadge = () => {
        let badge = 0;
        let messData = this.props.HealthTrackingReducer.messClient;
        if(messData.length > 0){
            messData.forEach(element => {
                if(element.user_info._id == this.userId){
                    badge = element.count;
                }
            });
        }
        let badgeShow = 0;
        if (badge > 99) {
            badgeShow = "99+";
        } else {
            badgeShow = badge;
        }
        return (
            (badge && badge > 0) ? (
                <View style={{ position: 'absolute', top: 5, right: 15, justifyContent: 'center', alignItems: 'center', width: 20, height: 20, borderRadius: 10, backgroundColor: '#ff0000' }}>
                    <Text style={{ fontSize: 11, color: 'white', backgroundColor: 'transparent' }}>{badgeShow}</Text>
                </View>
            ) : null
        );
    }

    renderBMR = () => {
        let bmi = '0';
        let bmr = '0';
        let calo = '0';
        if (this.state.listWeight.length > 0) {
            let dataBMR = this.state.listWeight[this.state.listWeight.length - 1];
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
                        <TouchableOpacity style={styles.buttonAdd} onPress={() => this.onPressChat()}>
                            <Image style={{ width: 25, height: 25, tintColor: OHConfig.OHColor }} source={require('../../image/socialnetwork/ic_chat.png')} />
                        </TouchableOpacity>
                        {this.renderBadge()}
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
                <TouchableOpacity style={[styles.containerItem, { borderTopWidth: 1 }]} onPress={() => { this.onPressDetail('steps') }}>
                    <Image style={styles.iconHeader} source={require('../../image/healthtracking/steps.png')} />
                    <Text style={styles.titleHeader}>{'BƯỚC CHÂN'}</Text>
                    <Image style={styles.imageNext} source={require('../../image/homepage/ic_next_oh.png')} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.containerItem} onPress={() => { this.onPressDetail('foods') }}>
                    <Image style={styles.iconHeader} source={require('../../image/healthtracking/knife.png')} />
                    <Text style={styles.titleHeader}>{'ĂN UỐNG'}</Text>
                    <Image style={styles.imageNext} source={require('../../image/homepage/ic_next_oh.png')} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.containerItem} onPress={() => { this.onPressDetail('weight') }}>
                    <Image style={styles.iconHeader} source={require('../../image/healthtracking/weight.png')} />
                    <Text style={styles.titleHeader}>{'CÂN NẶNG'}</Text>
                    <Image style={styles.imageNext} source={require('../../image/homepage/ic_next_oh.png')} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.containerItem} onPress={() => { this.onPressDetail('pressure') }}>
                    <Image style={styles.iconHeader} source={require('../../image/healthtracking/pressureblood.png')} />
                    <Text style={styles.titleHeader}>{'HUYẾT ÁP'}</Text>
                    <Image style={styles.imageNext} source={require('../../image/homepage/ic_next_oh.png')} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.containerItem} onPress={() => { this.onPressDetail('sugar') }}>
                    <Image style={styles.iconHeader} source={require('../../image/healthtracking/sugarblood.png')} />
                    <Text style={styles.titleHeader}>{'ĐƯỜNG HUYẾT'}</Text>
                    <Image style={styles.imageNext} source={require('../../image/homepage/ic_next_oh.png')} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.containerItem} onPress={() => { this.onPressDetail('heart') }}>
                    <Image style={styles.iconHeader} source={require('../../image/healthtracking/heartbeat.png')} />
                    <Text style={styles.titleHeader}>{'NHỊP TIM'}</Text>
                    <Image style={styles.imageNext} source={require('../../image/homepage/ic_next_oh.png')} />
                </TouchableOpacity>
            </View>
        );
    }

    renderModalComment = () => {
        return (
            <Modal
                animationType={'slide'}
                transparent={true}
                visible={this.state.isShowComment}
                onRequestClose={() => { }}>
                <View style={{ flex: 1, marginTop: (Platform.OS == 'ios' ? 20 : 0), backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                    <View style={{ flex: 1, paddingVertical: 10, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: 'white' }}>
                        <OHHealthTrackingComment toUser={this.userId} fullName={this.fullName} />
                        <TouchableOpacity style={{ position: 'absolute', top: 10, right: 20 }} onPress={() => { this.setState({ isShowComment: false }); }}>
                            <Image style={{ width: 26, height: 26, tintColor: '#ccc' }} source={require("../../image/socialnetwork/ic_close_red.png")} />
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <ScrollView style={{ width: widthScreen, backgroundColor: 'white' }}>
                    {this.renderBMR()}
                </ScrollView>
                {this.renderModalComment()}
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
        marginHorizontal: 20,
        fontSize: 16,
        color: OHConfig.textColor
    },
    buttonAdd: {
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        width: 42,
        height: 42,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: OHConfig.borderColor
    },
    imageNext: {
        width: 24,
        height: 24,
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
    },
    containerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 60,
        backgroundColor: 'white',
        paddingHorizontal: OHConfig.marginHorizontalApp,
        borderColor: OHConfig.borderColor,
        borderBottomWidth: 1
    },
});


// reducer
const mapStateToProps = state => ({
    HealthTrackingReducer: state.HealthTrackingReducer
});
// action
const mapDispatchToProps = dispatch => ({
    HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch)
});

const OHHealthTrackingUsersMainSaga = connect(mapStateToProps, mapDispatchToProps)(OHHealthTrackingUsersMain);

export default OHHealthTrackingUsersMainSaga;