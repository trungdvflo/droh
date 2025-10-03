import React, { Component } from "react";
import {
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    ImageBackground,
    ScrollView,
    Text,
    TextInput,
    ListView,
    RefreshControl,
    Keyboard,
    Image,
    Platform
} from "react-native";

import { connect } from 'react-redux';
import AsyncStorage from '@react-native-community/async-storage';
import { bindActionCreators } from 'redux';
import { GlobalAction } from '../../redux/action/index';

import Icon from "react-native-vector-icons/Ionicons";

import OHLoading from "../../component/OHLoading";

var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHModel = require("../../controls/OHModel");
var OHNullScreen = require("../../component/OHNullScreen");
import { Button } from 'native-base';

var widthScreen = Dimensions.get("window").width;
import OHMedicalRecordGeneralInfo from './OHMedicalRecordGeneralInfo';

class OHMedicalRecordAuth extends Component {
    constructor(props) {
        super(props);
        this.beforNumber = null;
        this.currentNumber = null;
        this.state = {
            number1: null,
            number2: null,
            number3: null,
            number4: null,
            numberOfInput: null,
        }
        this.onPressKeyHandler = this.onPressKeyHandler.bind(this);
        this.receivedYearOfBirth = this.receivedYearOfBirth.bind(this);
        this.storeData = this.storeData.bind(this);
        this.getAsyncStorageAuth = this.getAsyncStorageAuth.bind(this);
        // document
    }

    async getAsyncStorageAuth(){
        let { profileItem } = this.props?.parameters;
        console.log("getAsync___");
        // for(var i = 0; i < medicalRecordAuthAsync.length; i++){
        //     if(medicalRecordAuthAsync[i]._id == profileItem._id){
        //         this.setState({numberOfInput : medicalRecordAuthAsync[i].numberOfInput});
        //     }
        // }
        //await AsyncStorage.removeItem('MedicalRecordAuth');
        const value = await AsyncStorage.getItem('MedicalRecordAuth');
        let medicalRecordAuthAsync = value != null ? JSON.parse(value) : [];
        for(var i = 0; i < medicalRecordAuthAsync.length; i++){
            if(medicalRecordAuthAsync[i]._id == profileItem._id){
                this.setState({numberOfInput : medicalRecordAuthAsync[i].numberOfInput});
                return;
            }
        }

        console.log("hasWill1",medicalRecordAuthAsync);
    }

    componentWillMount(){
        // let medicalRecordAuthAsync = this.props?.parameters?.medicalRecordAuthAsync ?? [];
        //let { profileItem } = this.props?.parameters;
        // for(var i = 0; i < medicalRecordAuthAsync.length; i++){
        //     if(medicalRecordAuthAsync[i]._id == profileItem._id){
        //         this.setState({numberOfInput : medicalRecordAuthAsync[i].numberOfInput});
        //     }
        // }
        //await AsyncStorage.removeItem('MedicalRecordAuth');
        // const value = await AsyncStorage.getItem('MedicalRecordAuth');
        // let medicalRecordAuthAsync = value != null ? JSON.parse(value) : [];
        // for(var i = 0; i < medicalRecordAuthAsync.length; i++){
        //     if(medicalRecordAuthAsync[i]._id == profileItem._id){
        //         this.setState({numberOfInput : medicalRecordAuthAsync[i].numberOfInput});
        //         return;
        //     }
        // }
        this.getAsyncStorageAuth();
        console.log("hasWill");
    }

    componentDidMount(){
        this.timerHandle = setTimeout(()=>{
            this._textInput1.focus();
        },500);
        this.getAsyncStorageAuth();
    }

    componentWillUnmount(){
        if (this.timerHandle) {                 
            clearTimeout(this.timerHandle);      
            this.timerHandle = 0;                
        }       
        if(this.timerHandler1){
            clearTimeout(this.timerHandler1);      
            this.timerHandler1 = 0;    
        }
        if(this.focusEndInput){
            clearTimeout(this.focusEndInput);      
            this.focusEndInput = 0;  
        }
    }

    storeData = async (numberOfInput) => {
        // let medicalRecordAuthAsync = this.props?.parameters?.medicalRecordAuthAsync ?? [];
        const { profileItem, hospital } = this.props?.parameters;
        let _idProfile = profileItem._id;
        
        const value = await AsyncStorage.getItem('MedicalRecordAuth');
        let medicalRecordAuthAsync = value != null ? JSON.parse(value) : [];

        console.log("storeData__",medicalRecordAuthAsync,profileItem,this.props.parameters);

        let temp = [];
        let hasID = false;
        if(medicalRecordAuthAsync.length != 0){
            for(var i = 0; i < medicalRecordAuthAsync.length; i++){
                console.log("for_loop");
                if(medicalRecordAuthAsync[i]._id == _idProfile){
                    console.log("for_loop_same");
                    hasID = true;
                    temp.push({_id: _idProfile, numberOfInput: numberOfInput});
                    continue;
                }
                console.log("for_loop_same1");
                temp.push(medicalRecordAuthAsync[i]);
            }
        }else{
            temp.push({_id: _idProfile, numberOfInput: numberOfInput});
        }

        if(!hasID){
            temp.push({_id: _idProfile, numberOfInput: numberOfInput});
        }
        
        console.log("temp__",temp,{_id: _idProfile, numberOfInput: numberOfInput});
        
        if(temp.length > 0){
            try {
                await AsyncStorage.setItem('MedicalRecordAuth', JSON.stringify(temp), (error)=>{
                    console.log("error: ",error);
                })
            } catch (e) {
            // saving error
            }
        }
    }

    onPress = () => {
        Keyboard.dismiss();
        let strYearOfBirth = '';
        for(var i = 1; i < 5; i++){
            if(this.state["number" + i] == null){
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Vui lòng điền đầy đủ các số trong năm sinh', ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );
                }
                return
            }
            let number = Number(this.state["number" + i]);
            if(Number.isInteger(number) && number >= 0 && number < 10){
                strYearOfBirth = strYearOfBirth + this.state['number' + i];
            }else{
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Số có định dạng chưa chính xác', ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );
                }
                return
            }
        }
        if( strYearOfBirth !== '' && strYearOfBirth.charAt(0) !== '0' ){
            if(strYearOfBirth.length == 4 ){
                this.checkYearOfBirth(strYearOfBirth);
            }else{
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Vui lòng điền đầy đủ các số trong năm sinh', ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );
                }
                return
            }
        }else{
            if (this.ohView) {
                this.ohView.showAlert("Thông báo", 'Số đầu tiên trong năm sinh không được bằng 0', ["ĐÓNG"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) { }
                    }
                );
            }
            return
        }
    }

    checkYearOfBirth = (strYearOfBirth) => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        let {profileItem} = this.props.parameters;
        let hospital = this.props.parameters?.hospital ?? '';
        var url = OHConfig.ohDomainMedicalRecord + "/his_api/sync_his/user/get-profile/"+ profileItem._id + "?birthday=" + strYearOfBirth.toString() + '&source=' + hospital;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", this.receivedYearOfBirth);
    };

    updateListProfileSaga(profileItem){
        const { GlobalReducer } = this.props;
        let listProfile = GlobalReducer.listProfile;
        let listUpdate = [];
        console.log("updateListProfileSaga__",profileItem);
        for(var i = 0; i < listProfile.length; i++){
            if(listProfile[i]._id == profileItem._id){
                let itemChange = listProfile[i];
                let view_benh_an_dt = itemChange?.view_benh_an_dt;
                if(view_benh_an_dt){
                    view_benh_an_dt.is_view = true;
                    listUpdate.push(itemChange);
                }else{
                    itemChange.view_benh_an_dt = {
                        is_view: true
                    }
                    listUpdate.push(itemChange);
                }
            }else{
                listUpdate.push(listProfile[i])
            }
        }
        GlobalAction.setStateSaga({listProfile: listUpdate})
    }

    receivedYearOfBirth = response => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
    
        // response = {result:false,one_health_msg:{
        //     view_benh_an_dt: {
        //         ignore_num: 0
        //     }
        // },status:500}
        if (response.result == "true" && response.one_health_msg) {
            let arrTemp = response.one_health_msg;
            console.log('arrTemp_123',arrTemp,this.props.parameters);
            const { profileItem, hospital } = this.props?.parameters;
            let birthday = arrTemp?.profile?.birthday;
            let year = birthday.split("-");

            this.updateListProfileSaga(profileItem);

            this.props.navigator.push({
                title: "Bệnh án của tôi",
                name: "OHMedicalRecordGeneralInfo",
                component: OHMedicalRecordGeneralInfo,
                passProps: {
                    parameters: {
                        profileItem : profileItem,
                        hospital: hospital,
                        birthday: year[0]
                    }
                }
            });
        } else {
            let ignore_num = response?.one_health_msg?.view_benh_an_dt?.ignore_num;
            let description = response?.error?.description;
            console.log('response__fail',response);
            if(ignore_num){
                if(ignore_num == 3){
                    console.log("ignore==3")
                    if (this.ohView) {
                        console.log("showAlert__");
                        if(Platform.OS == 'ios'){
                            setTimeout(()=>{
                                this.ohView.showAlert("Thông báo", description + '. Vui lòng liên hệ nhân viên bệnh viện để được hỗ trợ', ["ĐÓNG"],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) { 
                                        console.log("showAlert__1");
                                        this.storeData(4);
                                    }
                                })
                            },500);
                        }else{
                            this.ohView.showAlert("Thông báo", description + '. Vui lòng liên hệ nhân viên bệnh viện để được hỗ trợ', ["ĐÓNG"],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) { 
                                        console.log("showAlert__1");
                                        this.storeData(4);
                                    }
                                })
                        }
                    }
                }
                if(ignore_num == 1 || ignore_num == 2){
                    this.focusEndInput = setTimeout(()=>{
                        this['_textInput4'].focus();
                    },2000);
                }
                this.setState({
                    numberOfInput: ignore_num
                },()=>{
                    this.storeData(ignore_num);
                });
            }else if(description){
                if (this.ohView) {
                    if(Platform.OS == 'ios'){
                        setTimeout(()=>{
                            this.ohView.showAlert("Thông báo", description + '. Vui lòng liên hệ nhân viên bệnh viện để được hỗ trợ', ["ĐÓNG"],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) { 
                                        this.storeData(4);
                                    }
                                }
                            )
                        },500)
                    }else{
                        this.ohView.showAlert("Thông báo", description + '. Vui lòng liên hệ nhân viên bệnh viện để được hỗ trợ', ["ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) { 
                                    this.storeData(4);
                                }
                            })
                    }
                }
            }
        }
    };

    formatPatientCode(patient_code = ''){
        let length = patient_code.length;
        let str = '';
        if(patient_code !== '' && length > 4){
            str = patient_code.slice(0,length - 2);
        }
        str = str + '**';
        return str;
    }

    renderPatient(){
        let profileItem = this.props.parameters?.profileItem;
        let name = OHModel.getFullName(profileItem).toUpperCase();
        let patient_code = profileItem?.his_profile?.patient_code ?? '';
        patient_code = this.formatPatientCode(patient_code);
        return (
            <View style={{width: '100%', height: 100, alignItems: 'center', justifyContent: 'center'}}>
                <View style={{flexDirection: 'row', justifyContent: 'center', alignItems:'center'}}>
                    <Image style={{ width: 50, marginRight: 20, marginLeft:10, height: 50, borderRadius: 25, borderWidth: 1, borderColor: OHConfig.OHColor, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover' }} source={require('../../image/avatar/ic_avatar2.jpg')} />
                    <View style={{ flexDirection: "column", backgroundColor: 'white', width: 200}} >
                                <View style={{flexDirection: 'row'}}>
                                    <Text style={{ color: "red", fontSize: 18, textAlign: 'left' }}  
                                        numberOfLines={3}
                                    >
                                        {name.toUpperCase()}
                                    </Text>
                                </View>
                            <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>Mã bệnh nhân: <Text style={{color:'red'}}>{patient_code}</Text></Text>
                    </View>
                </View>
            </View>
        )
    };

    changeYearOfBirth(index,text){
        console.log("changeYearOfBirth",index,text);
        let data = {};
        data["number" + index] = text;
        if(this.state['number' + this.currentNumber] == null){
            this.setState(data, ()=>{
                if(!(this.currentNumber == 4)){
                    if(text.length > 0){
                        this['_textInput' + (this.currentNumber + 1)].focus();
                    }
                }
            });
        }else{
            if(this.state['number' + this.currentNumber].length < 1){
                if(text.length > 0){
                    this.setState(data, ()=>{
                        if(!(this.currentNumber == 4)){
                            
                                this['_textInput' + (this.currentNumber + 1)].focus();
                            
                        }
                    });
                }else{
                    console.log("data_1",data);
                    this.setState(data);
                }
            } else{
                if(text.length > 0){
                    if(this.state["number" + (index + 1)] == ''){
                        data["number" + (index + 1)] = '';
                    }
                    this.setState(data,()=>{
                        if(!(this.currentNumber == 4)){
                            this['_textInput' + (this.currentNumber + 1)].focus();
                        }
                    });
                }else{
                    this.setState(data);
                }
            }
        }
    }

    onEndEditingEvent(){
        console.log("onEndEditingEvent",this.currentNumber);
        if(this.currentNumber){
            let number = null;
            number = Number(this.state["number" + this.currentNumber]);
            if(number < 0){
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Vui lòng nhập số có giá trị nằm trong phạm vi 0 tới 9', ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );
                }
                return
            }
            if(Number.isInteger(number)){
                if(number > 9){
                    if (this.ohView) {
                        this.ohView.showAlert("Thông báo", 'Vui lòng nhập số có giá trị nằm trong phạm vi 0 tới 9', ["ĐÓNG"],
                            (selectedIndex) => {
                                if (selectedIndex == 0) { }
                            }
                        );
                    }
                    return
                }
            }else{
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", 'Số có định dạng chưa chính xác', ["ĐÓNG"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) { }
                        }
                    );
                }
                return
            }
        }
    }

    throttle(func,limit){
        let inThrottle;
        return function(){
          const agrs = arguments;
          const context = this;
          if(!inThrottle){
              func.apply(context,agrs);
              inThrottle = true;
              this.timerHandler1 = setTimeout(()=> inThrottle = false, limit);
          }
        }
    }

    onFocusEvent(index){
        console.log("onEndEditingEvent",index);
        this.currentNumber = index;
    }

    onPressKeyHandler(e){
        let { nativeEvent } = e;
        let keyPress = e?.nativeEvent?.key ?? '';
        if(keyPress == 'Backspace'){
            if((this.currentNumber - 1) > 0){
                this['_textInput' + (this.currentNumber - 1)].focus();
            }
        }
    }

    renderYearOfBirth(){
        let numberOfInput = this.state.numberOfInput;
        
        return (
            <View>
                <View style={{flexDirection: 'row', justifyContent: 'center', paddingTop: 15}}>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor, textAlign: 'center' }}>{'Vui lòng nhập năm sinh của bệnh nhân'}</Text>
                </View>
                <View style={{flexDirection: 'row', justifyContent: 'center', paddingBottom: 15}}>
                    <Text style={{ fontSize: 12, color: OHConfig.textColor, textAlign: 'center' }}>{'* Bạn được nhập sai 3 lần'}</Text>
                </View>
                
                <View style={{flexDirection: 'row', justifyContent: 'space-around'}}>
                    <TextInput
                        ref={component => { this._textInput1 = component}}
                        style={{ width: 40, height: 40, textAlign: 'center', borderColor: 'gray', borderWidth: 1, borderRadius: 5 }}
                        onChangeText={text => {
                            this.changeYearOfBirth(1,text);
                        }}
                        selectionColor={OHConfig.OHColor}
                        selectTextOnFocus={true}
                        maxLength={1} 
                        onEndEditing={()=>{
                            this.onEndEditingEvent();
                        }}
                        onFocus={()=>{
                            this.onFocusEvent(1);
                        }}
                        onKeyPress={this.onPressKeyHandler}
                        value={this.state.number1}
                        keyboardType = {'numeric'}
                    />
                    <TextInput
                        ref={component => { this._textInput2 = component}}
                        style={{width: 40, height: 40, borderColor: 'gray',textAlign: 'center',  borderWidth: 1, borderRadius: 5 }}
                        onChangeText={text => {
                            this.changeYearOfBirth(2,text);
                        }}
                        maxLength={1}
                        selectionColor={OHConfig.OHColor}
                        selectTextOnFocus={true}
                        onEndEditing={()=>{
                            this.onEndEditingEvent();
                        }}
                        onKeyPress={this.onPressKeyHandler}
                        onFocus={()=>{
                            this.onFocusEvent(2);
                        }}
                        value={this.state.number2}
                        keyboardType = {'numeric'}
                    />
                    <TextInput
                        ref={component => { this._textInput3 = component}}
                        style={{ width: 40, height: 40, borderColor: 'gray', textAlign: 'center', borderWidth: 1, borderRadius: 5 }}
                        onChangeText={text => {
                            this.changeYearOfBirth(3,text);
                        }}
                        maxLength={1}
                        selectionColor={OHConfig.OHColor}
                        selectTextOnFocus={true}
                        onEndEditing={()=>{
                            this.onEndEditingEvent();
                        }}
                        onKeyPress={this.onPressKeyHandler}
                        onFocus={()=>{
                            this.onFocusEvent(3);
                        }}
                        value={this.state.number3}
                        keyboardType = {'numeric'}
                    />
                    <TextInput
                        ref={component => { this._textInput4 = component}}
                        style={{ width: 40, height: 40, textAlign: 'center', borderColor: 'gray', borderWidth: 1, borderRadius: 5}}
                        onChangeText={text => {
                            this.changeYearOfBirth(4,text);
                        }}
                        maxLength={1}
                        selectionColor={OHConfig.OHColor}
                        selectTextOnFocus={true}
                        onEndEditing={()=>{
                            this.onEndEditingEvent();
                        }}
                        onKeyPress={this.onPressKeyHandler}
                        onFocus={()=>{
                            this.onFocusEvent(4);
                        }}
                        value={this.state.number4}
                        keyboardType = {'numeric'}
                    />
                </View>
                <View style={{flexDirection: 'row', justifyContent: 'center', paddingVertical: 15}}>
                    {
                        numberOfInput && numberOfInput <  3 ? (
                            <Text style={{ fontSize: 16, color: OHConfig.OHColor, textAlign: 'center' }}>Bạn đã nhập sai
                            <Text style={{color:'red'}}> {numberOfInput} </Text> 
                            lần</Text>
                        ) : null
                    }
                    {
                        numberOfInput && numberOfInput ==  4 ? (
                            <Text style={{ fontSize: 13, color: OHConfig.OHColor, textAlign: 'center' }}>Bạn đã nhập sai
                            thông tin<Text style={{color:'red'}}> 3 </Text> 
                            lần. Vui lòng liên hệ nhân viên bệnh viện để được hỗ trợ</Text>
                        ) : null
                    }
                </View>
            </View>
        )
    }

    renderButton(){
        return(
            <Button block style={{
                alignSelf: 'center',
                width: (widthScreen - OHConfig.marginHorizontalApp * 2),
                marginVertical: 10,
                backgroundColor: OHConfig.OHColor
            }}
                onPress={this.onPress}>
                <Text style={{ color: 'white' }}>{'Xác nhận'}</Text>
            </Button>
        )
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {this.renderPatient()}
                {this.renderYearOfBirth()}
                {this.renderButton()}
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

const OHMedicalRecordAuthSaga = connect(mapStateToProps, mapDispatchToProps)(OHMedicalRecordAuth);

export default OHMedicalRecordAuthSaga;
