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
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import { Button} from 'native-base';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHSelect = require('../../../component/OHSelect');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
var OHInputText = require('../../../component/OHInputText');

var OHPatientInfo = require('../../VideoCall/OHPatientInfo');

var createReactClass = require('create-react-class');

var OHSubclinicalMain = createReactClass({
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
            subclinicalItem: [],
            addressMedicalSelected: -1,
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
            OHModel.ShowFullLog("OHSubclinicalMain.js-OHSubclinicalMain-getInfoPatient-ex: "+ JSON.stringify(ex),true);
        }
    },

    onReceiveResponseInfoPatient(responseData){
        let {one_health_msg,result} = responseData;
        OHModel.ShowFullLog("OHSubclinicalMain.js-OHSubclinicalMain-onReceiveResponseInfoPatient-typeof: "+ (typeof one_health_msg));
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
                OHModel.ShowFullLog("OHSubclinicalMain.js-OHSubclinicalMain-showAlertError-indexSelected: " + indexSelected);
                if(callBack){
                    callBack(indexSelected);
                }
            })
        } else {

        }
    },

    renderInfoPatient(){
        OHModel.ShowFullLog("OHSubclinicalMain.js-OHSubclinicalMain-renderInfoPatient");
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

    onPressSend() {
        var success = true;
        for(var i in this.state.subclinicalItem) {
            if (this.state.subclinicalItem[i].service_id) {
                var url = OHConfig.ohDomain + '/paraclinical';
                var _body = {
                    "paraclinical": {
                        "doctor": {
                            "id": this.doctorID
                        },
                        "patient": {
                            "id": this.props.parameters.userId
                        },
                        "services": [
                            this.state.subclinicalItem[i].service_id
                        ],
                        "note": this.inputTextNote.getText(),
                        "type": this.props.parameters.type,
                        "room": this.props.parameters.roomId,
                    }
                }
                OHModel.sendMsgToBackend(url, _body, 'POST', this.onResponseSubclinicalName, this.showAlertError)
            } else {
                success = false;
                if (this.ohView) {
                    this.ohView.showAlert("Thất bại", "Đã có lỗi xảy ra!", ["HUỶ"], (indexSelected) => {})
                }
            }
        }
    },

    onResponseSubclinicalName(responseData){
        let {error,one_health_msg,result} = responseData;
        if(result == 'true'){
            this.showAlertError("Chỉ định cận lâm sàng thành công",(index)=>{
                this.props.navigator.popToTop();
            });
        }else {
            this.showAlertError(error.description);
        }
    },

    onReturnSubclinical: function(item) {
        var subclinicalItemTmp = this.state.subclinicalItem;
        subclinicalItemTmp.push(item);
        this.setState({
            subclinicalItem: subclinicalItemTmp,
        });
    },

    onPressFind: function() {
        if(this.props.navigator){
            this.props.navigator.push({
                title: "Tìm CLS",
                name: 'OHSubclinicalSearch',
                component: require('./OHSubclinicalSearch'),
                passProps:{
                    parameters:{
                        returnSubclinical: this.onReturnSubclinical
                    }
                },
            });
        }
        OHModel.ShowFullLog("OHPrescriptionMain.js-OHPrescriptionMain-TouchableOpacity-onPress");
    },

    onSelectedAddressMedical: function(value) {
        console.log("onSelectedAddressMedical:" + value);

    },

    _setModalVisible(value) {
        this.setState({
            showPatientInfo: value,
        });
    },

    renderSubclinicalItem: function(item, index) {

        var name = (item.vi_name) ? item.vi_name : ((item.en_name) ? item.en_name : item.insurance_name);

        return (
            <View key={index + 'v1'} style={{borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection:'row', marginHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 5, justifyContent:'space-between'}}>
                <Text key={index + 't1'} style={{width: 40, color: OHConfig.textColor}}>
                    {index + 1}
                </Text>
                <Text key={index + 't2'} style={{flex: 1, marginRight: 10, color: OHConfig.textColor}}>
                    {(item && item.vi_group_name) ? item.vi_group_name : ""}
                </Text>
                <Text key={index + 't3'} style={{flex: 1, color: OHConfig.textColor}}>
                    {(name) ? name.trim() : ""}
                </Text>
            </View>
        )
    },

    renderSubclinical: function() {
        var view = [];
        var index = 0;
        for(var i in this.state.subclinicalItem) {
            view.push(this.renderSubclinicalItem(this.state.subclinicalItem[i], index));
            index++;
        }
        return (
            <View style={{backgroundColor: 'white'}}>
                <View style={{borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection:'row', paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 5, justifyContent:'space-between'}}>
                    <Text style={{width: 40, color: OHConfig.secondTextColor}}>
                        {"STT"}
                    </Text>
                    <Text style={{flex: 1, marginRight: 10, color: OHConfig.secondTextColor}}>
                        {"Loại"}
                    </Text>
                    <Text style={{flex: 1, color: OHConfig.secondTextColor}}>
                        {"Tên"}
                    </Text>
                </View>
                {view}
                <View style={{flex:1, flexDirection:'row', justifyContent:'flex-end', marginRight:OHConfig.marginHorizontalApp, marginVertical: 5}}>
                    <TouchableOpacity onPress={()=> this.onPressFind()} style={{borderWidth: 1, borderRadius: 1, borderStyle: 'dashed', borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 5}}>
                        <Text style={{alignItems: 'center', justifyContent: 'center', marginRight: 5, color:OHConfig.textColor}}>
                            {"Thêm CLS"}
                        </Text>
                        <Image style={{width:25,height:25,tintColor:'red'}} source={require('../../../image/ic_plus_enable.png')} resizeMode={'contain'}/>
                    </TouchableOpacity>
                </View>
            </View>
        )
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
        OHModel.ShowFullLog("OHSubclinicalMain.js-OHSubclinicalMain-render");

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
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
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>CHỈ ĐỊNH CẬN LÂM SÀNG</Text>
                    </View>
                    {this.renderSubclinical()}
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
                    <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                        <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>ĐỊA CHỈ KHÁM</Text>
                    </View>
                    <View style={{backgroundColor: 'white', paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp}}>
                        <View style={{backgroundColor: 'white'}}>
                            <OHSelect text={'Địa chỉ'} list={OHConfig.addressMedicalList} value={this.state.addressMedicalSelected} navigator={this.props.navigator} onSelected={(v) => this.onSelectedAddressMedical(v)} />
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
                title: 'OHSubclinicalMain',
                name: 'OHSubclinicalMain',
                component: OHSubclinicalMain,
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
            return <OHSubclinicalMain navigator={navigator} parameters={parameters}/>;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
