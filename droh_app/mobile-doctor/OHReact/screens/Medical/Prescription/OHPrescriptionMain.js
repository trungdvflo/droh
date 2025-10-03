/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:45 AM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    Image,
    Platform,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Button } from 'native-base';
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

var OHPatientInfo = require('../../VideoCall/OHPatientInfo');

var cryptojsmd5 = require('crypto-js/md5');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHPrescriptionMain = createReactClass({
    doctorID:0,

    getDefaultProps: function () {
        return {

        };
    },

    getInitialState: function () {
        return {
            listPhysic: [],
            listIcd10: [],
            name: '',
            old: 0,
            sex: 1,
            address: '',
            disableConfirm: false,
        };
    },

    componentWillMount: async function () {
        tracker.trackScreenView('Toa thuốc');
        //--------------------------------------------------------------------------

        this.overwriteNavBar();
        this.getInfoPatient();
        // AsyncStorage.getItem("ID").then((result) => {
        //     this.doctorID=result;
        // }).done();
        try {
            const result = await AsyncStorage.getItem('ID')
                this.doctorID=result;
          } catch(e) {
            // error reading value
          }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    overwriteNavBar: function(){
        let {navigator, parameters} = this.props;
        let currentRoute = navigator.navigationContext.currentRoute;
        if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
            var route = navigator.navigationContext.currentRoute;
            currentRoute.onRightButtonPress = this.onRightButtonPress;
            //currentRoute.rightButtonTitle = (Platform.OS === 'android') ? '￮ ￮ ￮' : '⚬ ⚬ ⚬';
            currentRoute.rightButtonIcon = require("../../../image/videocall/ic_more3.png");
        }
    },

    onRightButtonPress: function(){
        try{
            this.ohView.showModalFloatingBottom(<OHPatientInfo userId = {this.props.parameters.userId}/>, "Thông tin chi tiết");
        } catch (ex){

        }
    },

    getInfoPatient(){
        try{
            OHModel.sendMsgToBackend(OHConfig.ohDomain+'/users/'+this.props.parameters.userId,null,"GET",this.onReceiveResponseInfoPatient);
        } catch (ex){
            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-getInfoPatient-ex: "+ JSON.stringify(ex),true);
        }
    },

    onReceiveResponseInfoPatient(responseData){
        let {one_health_msg,result} = responseData;
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-onReceiveResponseInfoPatient-typeof: "+ (typeof one_health_msg));
        if(result == 'true'){
            let item = one_health_msg.length > 0? one_health_msg[0]:one_health_msg;

            let olds="";
            let durationTime=OHModel.durationDate(OHModel.getTimeFormServer( item.birthday?item.birthday:null).getTime(),OHModel.getCurrentTotalMiliSeconds());
            if(durationTime.year > 0){
                olds=durationTime.year+" tuổi";
            }else if(durationTime.month > 0){
                olds=durationTime.month+" tháng tuổi";
            }else {
                olds=durationTime.day+" ngày tuổi";
            }

            this.setState({
                name: OHModel.getFullName(item),
                old:olds,
                sex:item.sex,
                address:item.address
            });
        }
    },

    showAlertError(msg, callBack = null){
        if (this.ohView) {
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-showAlertError-indexSelected: " + indexSelected);
                if(callBack){
                    callBack(indexSelected);
                }
            })
        } else {

        }
    },

    onReturnIcd10(icd10){
        let listIcd10Tmp = this.state.listIcd10;
        listIcd10Tmp.push(icd10);
        this.setState({
            listIcd10: listIcd10Tmp
        });
    },

    onReturnPrescription(prescription){
        let listPhysic=this.state.listPhysic;
        listPhysic.push(prescription);
        this.setState({
            listPhysic:listPhysic
        });
        console.log('OHPrescriptionMain - onReturnPrescription: ' + JSON.stringify(prescription));
    },

    renderInfoPatient(){
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderInfoPatient");
        return(
            <View >
                <TexboxKeyValue
                    listTextBox={[
                        {title:"Họ Tên: ",value:this.state.name},
                        {title:"Tuổi: ",value:this.state.old},
                        {title:"Giới Tính: ",value:OHModel.getNameSex(this.state.sex)},
                        {title:"Địa Chỉ: ",value:this.state.address}
                    ]}
                />
            </View>
        );
    },

    onShowPopupPassword() {
        this.onPressSend();
    },

    onPressSend(){
        var diagnoseText = this.inputTextDiagnose.getText().trim();
        if((diagnoseText.length > 0 || this.state.listIcd10.length > 0) && this.state.listPhysic && this.state.listPhysic.length > 0) {
            let listPrescription=[];
            for (var i in this.state.listPhysic){
                var item = this.state.listPhysic[i];
                let drugId= (item && item.drug && item.drug.drug_material_id != null) ? item.drug.drug_material_id : "";
                item.drug=drugId;
                listPrescription.push(item);
            }
            console.log('OHPrescriptionMain - onPressSend: ' + JSON.stringify(listPrescription));

            let listIcd10 = [];
            for (var i in this.state.listIcd10){
                var item = {
                    code: this.state.listIcd10[i].code,
                    description: this.state.listIcd10[i].description
                };
                listIcd10.push(item);
            }

            let onehealthmsg={
                doctor:{id:this.doctorID},
                patient:{id:this.props.parameters.userId},
                diagnose:this.inputTextDiagnose.getText(),
                summary_note:this.inputTextNote.getText(),
                prescription:listPrescription,
                type: this.props.parameters.type,
                room: this.props.parameters.roomId,
                icd10: listIcd10,
            };

            this.setState({
                disableConfirm: true,
            });

            OHModel.sendMsgToBackend(OHConfig.ohDomain+"/prescriptions",{prescription:onehealthmsg},"POST",this.onResponseSendPrescription,this.showAlertError);

            // this.ohView.showAlertPassword("Xác nhận mật khẩu", true, (pass) => {
            //     var passMD5 = cryptojsmd5(pass).toString();
            //     onehealthmsg.password = passMD5;
            //     OHModel.sendMsgToBackend(OHConfig.ohDomain+"/prescriptions/havePassword",{prescription:onehealthmsg},"POST",this.onResponseSendPrescription,this.showAlertError);
            // })

        } else {
            if (diagnoseText.length == 0 && this.state.listIcd10.length == 0) {
                if (this.ohView) {
                    this.ohView.showAlert("Thất bại", "Bạn chưa nhập chuẩn đoán cho bệnh nhân", ["HUỶ"], (indexSelected) => {})
                }
                return;
            }
            if (!(this.state.listPhysic && this.state.listPhysic.length > 0)) {
                if (this.ohView) {
                    this.ohView.showAlert("Thất bại", "Đơn thuốc không được để trống", ["HUỶ"], (indexSelected) => {})
                }
                return;
            }
        }
    },

    onResponseSendPrescription(responseData){
        let {error,one_health_msg,result} = responseData;
        if(result == 'true'){
            OHReactToNative.broadcastData("updateBalance", "{}");
            this.showAlertError("Tạo toa thuốc thành công",(index)=>{
                this.props.navigator.pop();
            });
        }else {
            this.setState({
                disableConfirm: false,
            });
            if(error.code == 'U002') {
                this.showAlertError(error.description);
            } else {
                this.showAlertError(error.description);
            }
        }
    },

    renderPrescrip(){
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderPrescrip");
        let view = [];
        let i = 1;
        for (var j in this.state.listPhysic){
            var item = this.state.listPhysic[j];
            view.push(<PrescriptionItem
                no={i}
                namePrescription={(item.drug) ? item.drug.proprietary_name : ""}
                count={item.total_quantity + " " + item.unit}
                usageOrther={item.other_use}
                usage={item.usage}
                usageNormal = {item.other_use ? null : {morning: (item.how_use.morning) ? item.how_use.morning.quantity : 0, afternoon:(item.how_use.afternoon) ? item.how_use.afternoon.quantity : 0, evening : (item.how_use.evening) ? item.how_use.evening.quantity : 0, night: (item.how_use.night) ? item.how_use.night.quantity : 0}}
                isNormal={item.other_use ? false : true}
                note={item.other_use ? null : item.note}
            />)
            i++;
        }

        return view;
    },

    renderListIcd10Item: function (item, index) {
        return (
            <View key={index + 'v1'} style={{width: widthScreen - (OHConfig.marginHorizontalApp * 2), paddingHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginVertical: 5}}>
                <Text key={index + 't1'} style={{width: 70, color: OHConfig.secondTextColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 16}}>{item.code}</Text>
                <Text key={index + 't2'} style={{flex: 1, color: OHConfig.textColor, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 16}}>{item.description}</Text>
            </View>
        )
    },

    renderListIcd10() {
        var view = [];
        var index = 0;
        for(var i in this.state.listIcd10) {
            view.push(this.renderListIcd10Item(this.state.listIcd10[i], index));
            index++;
        }
        return (
            <View style={{backgroundColor:'white'}}>
                {view}
            </View>
        )
    },

    render() {
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-render");
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>THÔNG TIN BỆNH NHÂN</Text>
                        </View>
                        <View style={{backgroundColor: 'white', flex: 1, paddingVertical: 10}}>
                            <TexboxKeyValue
                                listTextBox={[
                                    {title:"Họ Tên: ",value:this.state.name},
                                    {title:"Tuổi: ",value:this.state.old},
                                    {title:"Giới Tính: ",value:OHModel.getNameSex(this.state.sex)},
                                    {title:"Địa Chỉ: ",value:this.state.address}
                                ]}
                            />
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CHUẨN ĐOÁN ICD 10</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 10}}>
                            {this.renderListIcd10()}
                            <View
                                style={{
                                    flex:1,
                                    flexDirection:'row',
                                    justifyContent:'flex-end',
                                    marginRight:OHConfig.marginHorizontalApp,
                                    marginVertical: 5
                                }}>
                                <TouchableOpacity
                                    onPress={()=>{
                                        if(this.props.navigator){
                                            this.props.navigator.push({
                                                title: "Tìm mã ICD 10",
                                                name: 'OHSearchIcd10',
                                                component: require('./OHSearchIcd10'),
                                                passProps:{
                                                    parameters:{
                                                        returnIcd10: this.onReturnIcd10
                                                    }
                                                },
                                            });
                                        }
                                        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-TouchableOpacity-onPress");
                                    }}
                                    style={{borderWidth: 1, borderRadius: 1, borderStyle: 'dashed', borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 5}}
                                >
                                    <Text style={{alignItems: 'center', justifyContent: 'center', marginRight: 5, color:OHConfig.textColor}}>
                                        {"Thêm mã ICD 10"}
                                    </Text>
                                    <Image
                                        style={{width:25,height:25,tintColor:'red'}}
                                        source={require('../../../image/prescription/ic_plus_enable.png')}
                                        resizeMode={'contain'}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CHUẨN ĐOÁN</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 10}}>
                            <OHInputText
                                ref={ref => { this.inputTextDiagnose = ref; }}
                                style={{
                                    marginHorizontal:OHConfig.marginHorizontalApp,
                                    marginVertical:5,
                                    paddingHorizontal:5,
                                    backgroundColor:'white',
                                    color:OHConfig.textColor,
                                    textAlign:'justify',
                                    height: 60,
                                    borderWidth:1,
                                    borderColor:OHConfig.borderColor,
                                    borderRadius:5,
                                    textAlignVertical:'top',
                                }}
                                styleLable={{
                                    position:'absolute',
                                    right:25,
                                    bottom:15,
                                    textAlign: 'right',
                                    color: OHConfig.secondTextColor,
                                    fontSize: 12
                                }}
                                maxLength={200}
                                multiline={true}
                            />
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>ĐƠN THUỐC</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 5}}>
                            <View
                                style={{
                                    flexDirection:'row',
                                    paddingHorizontal:OHConfig.marginHorizontalApp,
                                    paddingVertical:5,
                                    borderBottomWidth:1,
                                    borderColor:OHConfig.borderColor
                                }}>
                                <Text
                                    style={{color:OHConfig.textColor}}
                                >
                                    {"STT"}
                                </Text>
                                <View
                                    style={{
                                        flex:1,
                                        flexDirection:'row',
                                        justifyContent:'space-between',
                                        marginLeft:5
                                    }}>
                                    <Text style={{flex:1,color:OHConfig.textColor}}>
                                        {"Tên thuốc\nLiều dùng"}
                                    </Text>
                                    <Text style={{color:OHConfig.textColor}}>
                                        {"Số lượng\nCách dùng"}
                                    </Text>
                                </View>
                            </View>
                            <View
                                style={{
                                    flex:1
                                }}
                            >
                                {this.renderPrescrip()}
                                <View
                                    style={{
                                        flex:1,
                                        flexDirection:'row',
                                        justifyContent:'flex-end',
                                        marginRight:OHConfig.marginHorizontalApp,
                                        marginVertical: 5
                                    }}>
                                    <TouchableOpacity
                                        onPress={()=>{
                                            if(this.props.navigator){
                                                this.props.navigator.push({
                                                    title: "Tìm thuốc",
                                                    name: 'OHSearchPhysics',
                                                    component: require('./OHSearchPhysics'),
                                                    passProps:{
                                                        parameters:{
                                                            returnPrescription:this.onReturnPrescription
                                                        }
                                                    },
                                                });
                                            }
                                            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-TouchableOpacity-onPress");
                                        }}
                                        style={{borderWidth: 1, borderRadius: 1, borderStyle: 'dashed', borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 5}}
                                    >
                                        <Text style={{alignItems: 'center', justifyContent: 'center', marginRight: 5, color:OHConfig.textColor}}>
                                            {"Thêm thuốc"}
                                        </Text>
                                        <Image
                                            style={{width:25,height:25,tintColor:'red'}}
                                            source={require('../../../image/prescription/ic_plus_enable.png')}
                                            resizeMode={'contain'}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>DẶN DÒ</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 10}}>
                            <View style={{backgroundColor: 'white'}}>
                                <OHInputText
                                    ref={ref => { this.inputTextNote = ref; }}
                                    style={{
                                        marginHorizontal:OHConfig.marginHorizontalApp,
                                        marginVertical:5,
                                        paddingHorizontal:5,
                                        backgroundColor:'white',
                                        color:OHConfig.textColor,
                                        textAlign:'justify',
                                        height:50,
                                        borderWidth:1,
                                        borderColor:OHConfig.borderColor,
                                        borderRadius:5,
                                        textAlignVertical:'top',
                                    }}
                                    styleLable={{
                                        position:'absolute',
                                        right:25,
                                        bottom:15,
                                        textAlign: 'right',
                                        color: OHConfig.secondTextColor,
                                        fontSize: 12
                                    }}
                                    maxLength={200}
                                    multiline={true}
                                />
                            </View>
                        </View>
                        <View style={{backgroundColor: OHConfig.backgroundColor}}>
                            <Button block disabled= {this.state.disableConfirm} style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: (this.state.disableConfirm ? OHConfig.borderColor : OHConfig.OHColor)}} onPress={this.onShowPopupPassword}>
                                <Text style={{color: 'white'}}>{'GỬI'}</Text>
                            </Button>
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
            </OHView>
        );
    },
});

var PrescriptionItem = createReactClass({

    getDefaultProps: function () {
        return {
            no:1,
            namePrescription:"",
            count:0,
            usageOrther:"Uống sau ăn",
            usageNormal: {morning: "0", afternoon: 0, evening: 0, night: 0},
            isNormal:true,
            note:"",
            usage:"",
        };
    },

    getInitialState: function() {
        return {
            no:this.props.no,
            namePrescription:this.props.namePrescription,
            count:this.props.count,
            usageOrther:this.props.usageOrther,
            usageNormal:this.props.usageNormal,
            isNormal:this.props.isNormal,
            note:this.props.note,
            usage:this.props.usage
        };
    },

    componentWillMount: function(){

    },

    componentWillReceiveProps: function(newProps){
        if(newProps.value && newProps.value!=this.props.value){
            this.setState({
                value:newProps.value
            });
        }
    },

    componentDidMount: function(){

    },

    componentWillUnmount: function(){

    },

    renderUsage(){
        let view = null;
        if(this.state.isNormal){
            view =(
                <View
                    style={{
                        flex:1,
                        flexDirection:'row',
                        justifyContent:'space-between',
                        marginLeft:5
                    }}>
                    <Text style={{color:OHConfig.textColor}}>
                        {"Sáng: "+(this.state.usageNormal.morning ? this.state.usageNormal.morning : 0)}
                    </Text>
                    <Text style={{color:OHConfig.textColor}}>
                        {"Trưa: "+(this.state.usageNormal.afternoon ? this.state.usageNormal.afternoon : 0)}
                    </Text>
                    <Text style={{color:OHConfig.textColor}}>
                        {"Chiều: "+(this.state.usageNormal.evening ? this.state.usageNormal.evening : 0)}
                    </Text>
                    <Text style={{color:OHConfig.textColor}}>
                        {"Tối: "+(this.state.usageNormal.night ? this.state.usageNormal.night : 0)}
                    </Text>
                    <Text style={{color:OHConfig.textColor}}>
                        {this.state.usage}
                    </Text>
                </View>
            );
        }else {
            view = (
                <View
                    style={{
                        flex:1,
                        flexDirection:'row',
                        justifyContent:'space-between'
                    }}
                >
                    <Text
                        style={{
                            flex:1,
                            color:OHConfig.textColor,
                            marginLeft:5
                        }}
                        numberOfLines={0}
                    >
                        {this.state.usageOrther}
                    </Text>
                    <Text style={{color:OHConfig.textColor}}>
                        {this.state.usage}
                    </Text>
                </View>
            );
        }
        return view;
    },

    render() {

        return (
            <View
                style={{
                    flexDirection:'row',
                    paddingHorizontal:OHConfig.marginHorizontalApp,
                    paddingVertical:5,
                }}>
                <Text>
                    {this.state.no}
                </Text>
                <View
                    style={{
                        flex:1,
                        flexDirection:'column',
                        justifyContent:'space-between',
                        marginLeft:5
                    }}>
                    <View
                        style={{
                            flex:1,
                            flexDirection:'row',
                            justifyContent:'space-between',
                            marginLeft:5
                        }}>
                        <Text style={{flex:1,color:OHConfig.textColor,fontSize:14,fontWeight:'500'}}>
                            {this.state.namePrescription}
                        </Text>
                        <Text style={{color:OHConfig.textColor}}>
                            {this.state.count}
                        </Text>
                    </View>
                    {this.renderUsage()}
                    {
                        this.state.note ? (
                            <View
                                style={{
                                    flex:1,
                                    flexDirection:'row',
                                    marginLeft:5
                                }}>
                                <Text style={{color: OHConfig.textColor, fontSize: 14, fontWeight: '500'}}>
                                    {"Chú ý: "}
                                </Text>
                                <Text style={{color: OHConfig.textColor}}>
                                    {this.state.note}
                                </Text>
                            </View>

                        ) : null
                    }
                    <View style={{marginTop:5,height:1,backgroundColor:OHConfig.borderColor}}/>
                </View>
            </View>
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
        alignItems:'stretch',
        flexDirection:'column'
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let {parameters, navigator, REACT_DEFAULT} = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHPrescriptionMain',
                name: 'OHPrescriptionMain',
                component: OHPrescriptionMain,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor}/>
            );
        } else if (navigator) {
            return <OHPrescriptionMain navigator={navigator} parameters={parameters}/>;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
