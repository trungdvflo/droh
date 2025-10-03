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
    Platform
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Button } from 'native-base';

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

var createReactClass = require('create-react-class');

var OHPrescriptionMain = createReactClass({
    doctorID:0,

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            listPhysic:[],
            name: '',
            old: 0,
            sex: 1,
            address: '',
            showPatientInfo: false,
        };
    },

    componentWillMount: async function () {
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
            currentRoute.rightButtonTitle = (Platform.OS === 'android') ? '￮ ￮ ￮' : '⚬ ⚬ ⚬';
        }
    },

    onRightButtonPress: function(){
        try{
            //this.ohView.showModalFloatingBottom(<OHPatientInfo userId = {this.props.parameters.userId}/>, "Thông tin chi tiết");
            this.setState({
                showPatientInfo: true,
            });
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

    onReturnPrescription(prescription){
        let listPhysic=this.state.listPhysic;
        listPhysic.push(prescription);
        this.setState({
            listPhysic:listPhysic
        });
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

    onPressSend(){
        var diagnoseText = this.inputTextDiagnose.getText();
        if(diagnoseText) {
            let listPrescription=[];
            for (const item of this.state.listPhysic){
                let drugId= (item && item.drug && item.drug.drug_material_id != null) ? item.drug.drug_material_id : "";
                item.drug=drugId;
                listPrescription.push(item);
            }

            let onehealthmsg={
                doctor:{id:this.doctorID},
                patient:{id:this.props.parameters.userId},
                diagnose:this.inputTextDiagnose.getText(),
                summary_note:this.inputTextNote.getText(),
                prescription:listPrescription,
                type: this.props.parameters.type,
                room: this.props.parameters.roomId,
            };
            OHModel.sendMsgToBackend(OHConfig.ohDomain+"/prescriptions",{prescription:onehealthmsg},"POST",this.onResponseSendPrescription,this.showAlertError);
        } else {
            if (this.ohView) {
                this.ohView.showAlert("Thất bại", "Bạn chưa nhập chuẩn đoán cho bệnh nhân", ["HUỶ"], (indexSelected) => {})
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
            this.showAlertError(error.description);
        }
    },

    _setModalVisible(value) {
        this.setState({
            showPatientInfo: value,
        });
    },

    renderPrescrip(){
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderPrescrip");
        let view = [];
        let i = 1;
        for (const item of this.state.listPhysic){
            OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-renderPrescrip-item: "+ JSON.stringify(item));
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

    renderPatientInfo(title) {

        var userId = this.props.parameters.userId;

        var modalBackgroundStyle = {
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
        };
        return (
            <View style={[styles.containerPatientInfo, modalBackgroundStyle]}>
                <View style={{flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', width: widthScreen, height: (heightScreen - 74) / 2, backgroundColor: 'white', borderTopWidth: 1, marginBottom: 10, borderColor: OHConfig.borderColor}}>
                    <View style={{flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', width: widthScreen, height: 40, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                        <View style={{height: 40, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start'}}>
                            <Text style={{fontSize: 18, marginLeft: 10, color: OHConfig.textColor, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>{title}</Text>
                        </View>
                        <TouchableOpacity style={{flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: 10}} onPress={()=>{this._setModalVisible(false)}}>
                            <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', resizeMode: 'stretch'}} source={require('../../../image/system/ic_close_alertbar.png')} />
                        </TouchableOpacity>
                    </View>
                    <View style={{flex: 1}}>
                        <OHPatientInfo userId = {userId} />
                    </View>
                </View>
            </View>
        );
    },

    render() {
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-render");
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={styles.container}>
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
                                height:70,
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
                                        source={require('../../../image/ic_plus_enable.png')}
                                        //resizeMode={Image.resizeMode.contain}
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
                        <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginTop: 20, marginBottom: 20, backgroundColor: OHConfig.OHColor}} onPress={this.onPressSend}>
                            <Text style={{color: 'white'}}>{'GỬI'}</Text>
                        </Button>
                    </View>
                </KeyboardAwareScrollView>
                {
                    (this.state.showPatientInfo) ?
                        (this.renderPatientInfo("Thông tin chi tiết")) : null

                }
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
    containerPatientInfo: {
        position: 'absolute',
        left: 0,
        top: 0,
        height: (heightScreen - 74),
        width: widthScreen,
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'flex-end'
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
