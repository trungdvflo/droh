import React, { Component } from "react";
import {
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    ImageBackground,
    ScrollView,
    Text,
    ListView,
    RefreshControl,
    Image
} from "react-native";
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { GlobalAction } from '../../redux/action/index';
import AsyncStorage from '@react-native-community/async-storage';

import Icon from "react-native-vector-icons/Ionicons";

import OHLoading from "../../component/OHLoading";

var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHModel = require("../../controls/OHModel");
var OHNullScreen = require("../../component/OHNullScreen");

var widthScreen = Dimensions.get("window").width;
import OHMedicalRecordAuth from './OHMedicalRecordAuth';
import OHMedicalRecordGeneralInfo from './OHMedicalRecordGeneralInfo';

class OHMedicalRecordChoosePatient extends Component {
    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.medicalRecordAuthAsync = null;
        this.state = {
            isLoading: true,
            listData: [],
            userProfile: null,
        };
    }

    static getDerivedStateFromProps(props, state) {
        console.log("choosePatient__getDerivedStateFromProps",props,state);
        let { GlobalReducer } = props;
        if (GlobalReducer.listProfile !== state.listData) {
            return {
                listData: GlobalReducer.listProfile,
                userProfile: this.userInfo,
            };
        }
        return null;
    }

    componentDidMount() {
        console.log("componentDidMount_12");
        this.timerHandle = setTimeout(() => {
            this.getListData();
        }, 800);
        this.timerHandle1 = setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount(){
        console.log("componentWillUnmount__");
        if (this.timerHandle) {                 
            clearTimeout(this.timerHandle);      
            this.timerHandle = 0;                
        }  
        if (this.timerHandle1) {                 
            clearTimeout(this.timerHandle1);      
            this.timerHandle1 = 0;                
        }  
        const { GlobalAction } = this.props;
        GlobalAction.setStateSaga({listProfile: []});
    }

    async updateMedicalRecordAuth(list_profile = []){
        console.log('list_profile__1',list_profile);
        const value = await AsyncStorage.getItem('MedicalRecordAuth');
        let storageAuth = value != null ? JSON.parse(value) : [];
        
        console.log("hasWillProfile",storageAuth);
        let temp = [];
        if(list_profile && list_profile.length > 0){
            for(var i = 0; i < list_profile.length; i++){
                let view_benh_an_dt = list_profile[i]?.view_benh_an_dt;
                let _id = list_profile[i]?._id;
                if(view_benh_an_dt){
                    let is_view = view_benh_an_dt?.is_view;
                    let ignore_num = view_benh_an_dt?.ignore_num;
                    if(ignore_num){
                        if(is_view == false){
                            if(ignore_num != 3){
                                temp.push({_id: _id, numberOfInput: ignore_num})
                            }else{
                                temp.push({_id: _id, numberOfInput: 4})
                            }
                        }
                    }
                }
            }
            await AsyncStorage.setItem('MedicalRecordAuth', JSON.stringify(temp), (error)=>{
                console.log("error: ",error);
            })
            console.log("temp_auth",temp);
        }
    }

    getListData = () => {
        let hospital = this.props.parameters?.itemData ?? null;
        let key = hospital?.key ?? '';
        // var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/get-list-profile?source=" + key + "&is_debug=1";
        var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/get-list-profile?source=" + key ;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", this.receivedListData);
    };

    receivedListData = response => {
        console.log('get_list_profile_',response);
        if (response.result == "true" && response.one_health_msg ) {
            let arrTemp = response.one_health_msg;
            let list_profile = arrTemp?.list_profile ?? [];
            let userProfile = arrTemp?.user;

            this.updateMedicalRecordAuth(list_profile);

            const { GlobalReducer, GlobalAction } = this.props;
            GlobalAction.setStateSaga({listProfile: list_profile})



            this.setState({
                isLoading: false,
                userProfile: userProfile
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    };

    onPressItem = itemData => {
        let is_view = itemData?.view_benh_an_dt?.is_view ;
        let _id = itemData?._id ?? '';
        let hospital = this.props.parameters?.itemData ?? null;
        let key = hospital?.key ?? '';
        // const { GlobalReducer } = this.props;
        // var checked = GlobalReducer.viewedProfileList.includes(_id);
        // console.log("itemData_key",itemData);
        // if(checked){
        //     is_view = true;
        // }
        console.log("onPressItem_",is_view);
        if(is_view){
            console.log("onPressItem_1",itemData);
            this.props.navigator.push({
                title: "Bệnh án của tôi",
                name: "OHMedicalRecordGeneralInfo",
                component: OHMedicalRecordGeneralInfo,
                passProps: {
                    parameters: {
                        profileItem: itemData,
                        is_view: true,
                        hospital: key
                    }
                }
            });
        }else{
            this.props.navigator.push({
                title: "Bệnh án của tôi",
                name: "OHMedicalRecordAuth",
                component: OHMedicalRecordAuth,
                passProps: {
                    parameters: {
                        profileItem : itemData,
                        hospital: key,
                        medicalRecordAuthAsync: this.medicalRecordAuthAsync
                    }
                }
            });
        }
    };

    refresh = () => {
        this.getListData();
    }

    formatPatientCode(patient_code = ''){
        let length = patient_code.length;
        let str = '';
        if(patient_code !== '' && length > 4){
            str = patient_code.slice(0,length - 2);
        }
        str = str + '**';
        return str;
    }

    renderItem(rowData, sectionID, rowID) {
        let {first_name, last_name, his_profile = {}} = rowData;
        let fullname = OHModel.getFullName({first_name, last_name}).toUpperCase();
        let patient_code = his_profile?.patient_code;
        patient_code = this.formatPatientCode(patient_code);
        return (
            <View style={{ width: widthScreen, paddingVertical:20 , marginVertical: 10, backgroundColor: 'white', height: 70, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ width: (widthScreen - 40), height: 70, borderWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 10 }} onPress={()=>{ 
                    this.onPressItem(rowData);
                }}>
                    <Image style={{ width: 50, marginLeft: OHConfig.marginHorizontalApp, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/avatar/ic_avatar2.jpg')} />
                    <View style={{ flex: 1, marginLeft: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight:'bold'}}>{fullname}</Text>
                        {
                            patient_code ? (
                                <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{'Mã bệnh nhân: '}<Text style={{color:'red'}}>{patient_code}</Text></Text>
                            ) : null
                        }
                    </View>
                    <View style={{ width: 24, height: 24, borderColor: OHConfig.OHColor, marginHorizontal: OHConfig.marginHorizontalApp / 2, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ width: 16, height: 16, backgroundColor: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/homepage/ic_next_red.png')} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    renderListView = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                key={'lsChoosePatient'}
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                enableEmptySections={true}
            />
        );
    };

    renderLoading = () => {
        return <OHLoading key={'ldChoosePatient'} type={2} text={"Đang tải dữ liệu ..."} />;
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
        let username = this.state?.userProfile?.username ?? '';
        let hospital = this.props.parameters?.itemData ?? null;
        let nameHospital = hospital?.name ?? '';
        let lengthMedicalRecord = this.state?.listData?.length;
        let lengthEx = '';
        if(lengthMedicalRecord > 0){
            lengthEx = `Có ${lengthMedicalRecord} hồ sơ `
        }

        console.log("choose_patient");

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {
                    lengthMedicalRecord > 0 ? (
                        <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
                            <Text style={{ fontSize: 16, textAlign: 'center' }}>{`Bệnh án của bạn tại Bệnh viện ${nameHospital} qua số điện thoại `}
                                <Text style={{color: OHConfig.OHColor}}>{username}</Text>
                            </Text>
                            <Text style={{ fontSize: 14, textAlign: 'center' }}>{lengthEx}
                            </Text>
                        </View>
                    ) : null
                }
                {/* <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, marginBottom: 60 }}> */}
                    {view}
                {/* </View> */}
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
    icon: {
        fontSize: 20,
        color: OHConfig.secondTextColor
    }
});

// reducer
const mapStateToProps = state => ({
    GlobalReducer: state.GlobalReducer
});
// action
const mapDispatchToProps = dispatch => ({
    GlobalAction: bindActionCreators(GlobalAction, dispatch),
});

const OHMedicalRecordChoosePatientSaga = connect(mapStateToProps, mapDispatchToProps)(OHMedicalRecordChoosePatient);

export default OHMedicalRecordChoosePatientSaga;
