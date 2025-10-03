/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/27/17
 * Time: 10:29 AM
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
    TextInput
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import RadioButton from 'react-native-radio-button';
import TimerMixin from 'react-timer-mixin';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var OHInputText = require('../../../component/OHInputText');
var OHSelect            = require('../../../component/OHSelect');
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TextBoxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');

var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

import {ListItem,Radio,Input} from 'native-base';

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHMakePrescription = createReactClass({
    mixins: [TimerMixin],

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            countPhysic:'1',
            isFollowSelected:true,
            listUsage:[],
            listUnits:[],
            selectedUnits: 1,
            selectedUsage: 1,
        };
    },

    componentWillMount: function () {
        tracker.trackScreenView('Toa thuốc - Kê toa');
        //--------------------------------------------------------------------------

        // OHModel.deleteTable('UsagePhysics',(result)=>{
        //     OHModel.deleteTable('UnitsPhysics',(result)=>{
        //
        //     });
        // });
        OHModel.getListUsagePhysics((arrs)=>{
            if(arrs && arrs.length >0){
                let arr = [];
                for (const item of arrs){
                    arr.push({text:item.vi_title,value:item.key,id:item.key});
                }
                OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-getListUsagePhysics-arr: "+ JSON.stringify(arr));
                this.setState({
                    listUsage:arr
                });

                OHModel.getListUnitsPhysics((arrs)=>{
                    if(arrs && arrs.length >0){
                        let arr = [];
                        for (const item of arrs){
                            arr.push({text:item.vi_title,value:item.key,id:item.key});
                        }
                        OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-getListUnitsPhysics-arr: "+ JSON.stringify(arr));
                        this.setState({
                            listUnits:arr
                        });
                    } else {
                        this.getListUnitsPhysics();
                    }
                });
            } else {
                this.getListUsagePhysics();
            }
        });

        try{
            let {navigator} = this.props;
            if(navigator){
                //OHModel.overwriteNavBar(navigator);
                let currentRoute = navigator.navigationContext.currentRoute;
                if (navigator && navigator.navigationContext && currentRoute) {
                    currentRoute.onRightButtonPress = this.onRightButtonPress;
                    currentRoute.rightButtonTitle = 'Xong';
                    this.setTimeout(
                        () => {
                            navigator.replace(currentRoute);
                        },
                        250
                    );
                }
            }else {
            }
        } catch (ex){
            OHModel.ShowFullLog("OHRegisterDoctorStepOne.js-OHRegisterDoctorStepOne-componentWillMount-ex: "+ JSON.stringify(ex),true);
        }
    },

    componentDidMount: function () {

    },

    onRightButtonPress: function(){
        try{

            let howUse={
                morning:{
                    quantity:this.unitItemMorning.getValue(),
                },
                afternoon:{
                    quantity:this.unitItemAfterNoon.getValue(),
                },
                evening:{
                    quantity:this.unitItemEvening.getValue(),
                },
                night:{
                    quantity:this.unitItemNight.getValue(),
                },
            };

            let dataReturn={
                drug:this.props.parameters.data,
                total_quantity:this.state.countPhysic,
                unit:this.ohSelectedUnits.getValue().text,
                usage:this.ohSelectedUsage.getValue().text,
                other_use:(this.state.isFollowSelected == true) ? null : this.inputTextOtherUsage.getText(),
                how_use:(this.state.isFollowSelected == false) ? null : howUse,
                note:this.inputTextNote.getText(),
            };
            this.props.navigator.popN(2);
            if(this.props.parameters.returnPrescription){
                this.props.parameters.returnPrescription(dataReturn);
            }

        } catch (ex){
            OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-onRightButtonPress-ex: "+ JSON.stringify(ex),true);
        }
    },

    componentWillUnmount: function () {

    },

    showAlertError(msg){
        if (this.ohView) {
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-showAlertError-indexSelected: " + indexSelected);
            })
        } else {

        }
    },

    getListUsagePhysics(){
        let url = OHConfig.ohDomain + '/units/39';
        OHModel.sendMsgToBackend(url,null,'GET',this.responseDataListUsagePhysics,this.showAlertError);
    },

    responseDataListUsagePhysics(response){
        if(response){
            let {result,one_health_msg,error} =response;
            if(result == 'true'){
                OHModel.setListUsagePhysics(one_health_msg,(results)=>{
                    OHModel.getListUnitsPhysics((arrs)=>{
                        if(arrs && arrs.length >0){
                            let arr = [];
                            for (const item of arrs){
                                arr.push({text:item.vi_title,value:item.key,id:item.key});
                            }
                            OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-getListUnitsPhysics-arr: "+ JSON.stringify(arr));
                            this.setState({
                                listUnits:arr
                            });
                        } else {
                            this.getListUnitsPhysics();
                        }
                    });
                });
                let arr = [];
                for (const item of one_health_msg){
                    arr.push({text:item.vi_title,value:item.key,id:item.key});
                }
                OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-responseDataListUsagePhysics-arr: "+ JSON.stringify(arr));
                this.setState({
                    listUsage:arr
                });
            }
        }
    },

    getListUnitsPhysics(){
        let url = OHConfig.ohDomain + '/units/33';
        OHModel.sendMsgToBackend(url,null,'GET',this.responseDataListUnitsPhysics,this.showAlertError);
    },

    responseDataListUnitsPhysics(response){
        if(response){
            let {result,one_health_msg,error} =response;
            if(result == 'true'){
                OHModel.setListUnitsPhysics(one_health_msg);
                let arr = [];
                for (const item of one_health_msg){
                    arr.push({text:item.vi_title,value:item.key,id:item.key});
                }
                OHModel.ShowFullLog("OHMakePrescription.js-OHMakePrescription-responseDataListUnitsPhysics-arr: "+ JSON.stringify(arr));
                this.setState({
                    listUnits:arr
                });
            }
        }
    },


    render() {
        let item = this.props.parameters.data;
        return (
            <OHView ref={ref => {
                this.ohView = ref;
            }}>
                <ScrollView keyboardShouldPersistTaps='always' style={styles.container}>
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>THÔNG TIN THUỐC</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 10, flex: 1}}>
                            <TexboxKeyValue
                                style={{backgroundColor:'white'}}
                                listTextBox={[
                                    {title:"Tên thuốc: ",value:item.proprietary_name,styleTitle:[TextBoxKeyValueItem.defaultProps.styleTitle,{fontSize:16}],styleValue:[TextBoxKeyValueItem.defaultProps.styleValue,{fontSize:18}]},
                                    {title:"Hoạt tính: ",value:item.original_name,styleTitle:[TextBoxKeyValueItem.defaultProps.styleTitle,{fontSize:16}],styleValue:[TextBoxKeyValueItem.defaultProps.styleValue,{fontSize:18}]},
                                ]}
                            />
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>SỐ LƯỢNG</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 10}}>
                            <View style={{flex:1, marginRight: OHConfig.marginHorizontalApp, marginBottom: 10, flexDirection:'row', alignItems:'center', justifyContent:'space-between'}}>
                                <Text
                                    style={{
                                        color:OHConfig.textColor,
                                        fontSize: 15,
                                        fontWeight:'400',
                                        marginLeft:OHConfig.marginHorizontalApp
                                    }}>{'Số lượng:'}</Text>
                                <OHInputText
                                    ref={ref => { this.inputTextQuantity = ref; }}
                                    style={{
                                        flex:1,
                                        padding: 0,
                                        margin: 0,
                                        backgroundColor:'white',
                                        color:OHConfig.textColor,
                                        textAlign:'center',
                                        height:30,
                                        width:80,
                                        borderWidth:1,
                                        borderColor:OHConfig.borderColor,
                                        borderRadius:5,
                                        textAlignVertical:'center',
                                    }}
                                    styleLable={{
                                        position:'absolute',
                                        right:25,
                                        bottom:15,
                                        textAlign: 'right',
                                        color: OHConfig.secondTextColor,
                                        fontSize: 12
                                    }}
                                    value={this.state.countPhysic}
                                    keyboardType={'numeric'}
                                    multiline={false}
                                    onChangeText={(t)=>{this.setState({countPhysic:t});}}
                                />
                            </View>
                            <View style={{flex:1, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection:'row',alignItems:'center'}}>
                                <View
                                    style={{
                                        flex:1,
                                    }}
                                >
                                    <OHSelect ref={ref => { this.ohSelectedUnits = ref; }}  text={'Đơn vị'} list={this.state.listUnits} valueSelected={this.state.selectedUnits} onSelected={(v) => {this.setState({selectedUnits: v})}} navigator={this.props.navigator} />
                                </View>
                                <View
                                    style={{
                                        flex:1,
                                        marginLeft:10
                                    }}
                                >
                                    <OHSelect ref={ref => { this.ohSelectedUsage = ref; }}  text={'Cách dùng'} list={this.state.listUsage} valueSelected={this.state.selectedUsage} onSelected={(v) => {this.setState({selectedUsage: v})}} navigator={this.props.navigator} />
                                </View>
                            </View>
                        </View>
                        <View style = {{backgroundColor: OHConfig.backgroundColor, width: widthScreen}}>
                            <Text style = {{marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 10, color: '#7f7f7f', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', fontSize: 14}}>LIỀU DÙNG</Text>
                        </View>
                        <View style={{backgroundColor: 'white', paddingVertical: 10}}>
                            <View
                                style={{
                                    flexDirection:'row',
                                    alignItems:'center',
                                    marginBottom:5,
                                    paddingHorizontal:OHConfig.marginHorizontalApp
                                }}
                            >
                                <RadioButton isSelected={this.state.isFollowSelected} size={10} onPress={()=>{this.setState({isFollowSelected:true});}} innerColor={OHConfig.OHColor} outerColor={OHConfig.OHColor}/>
                                <Text style={{color:OHConfig.textColor,marginLeft:10}}>
                                    {'Theo toa sau:'}
                                </Text>
                            </View>

                            <View
                                style={{
                                    flex:1,
                                    flexDirection:'column',
                                    justifyContent:'space-between',
                                    backgroundColor:'white'
                                }}
                            >
                                <View
                                    style={{
                                        flex:1,
                                        flexDirection:'row',
                                        justifyContent:'space-between',
                                        alignItems:'center',
                                        backgroundColor:'white',
                                        paddingHorizontal:OHConfig.marginHorizontalApp,
                                    }}
                                >
                                    <UnitItem ref={ref => { this.unitItemMorning = ref; }} title="Sáng"/>
                                    <UnitItem ref={ref => { this.unitItemAfterNoon = ref; }} title="Trưa"/>
                                    <UnitItem ref={ref => { this.unitItemEvening = ref; }} title="Chiều" index={0}/>
                                    <UnitItem ref={ref => { this.unitItemNight = ref; }} title="Tối"/>
                                </View>
                                <OHInputText
                                    ref={ref => { this.inputTextNote = ref; }}
                                    style={{
                                        marginHorizontal:OHConfig.marginHorizontalApp,
                                        marginVertical:10,
                                        paddingHorizontal:5,
                                        backgroundColor:'white',
                                        color:OHConfig.textColor,
                                        textAlign:'justify',
                                        height:40,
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
                                    placeholder={'Dặn dò thêm'}
                                    maxLength={50}
                                    multiline={false}
                                    onChangeText={(t)=>{}}
                                />
                            </View>
                            <View
                                style={{
                                    flexDirection:'row',
                                    alignItems:'center',
                                    marginVertical: 10,
                                    paddingTop: 15,
                                    borderTopWidth: 1,
                                    borderColor: OHConfig.borderColor,
                                    marginHorizontal:OHConfig.marginHorizontalApp
                                }}
                            >
                                <RadioButton isSelected={!this.state.isFollowSelected} size={10} onPress={()=>{this.setState({isFollowSelected:false});}} innerColor={OHConfig.OHColor} outerColor={OHConfig.OHColor}/>
                                <Text style={{color:OHConfig.textColor,marginLeft:10}}>
                                    {'Khác:'}
                                </Text>
                            </View>
                            <View style={{backgroundColor:'white'}}>
                                <OHInputText
                                    ref={ref => { this.inputTextOtherUsage = ref; }}
                                    style={{
                                        marginHorizontal:OHConfig.marginHorizontalApp,
                                        marginVertical:10,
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
                                    placeholder={'Cách dùng thuốc khác'}
                                    maxLength={100}
                                    multiline={true}
                                    onChangeText={(t)=>{}}
                                />
                            </View>
                        </View>
                    </KeyboardAwareScrollView>
                </ScrollView>
            </OHView>
        );
    },
});

let arrChooseUnit=['0','0.5','1','2','3','4','5'];


var UnitItem = createReactClass({

    getDefaultProps: function () {
        return {
            title:"",
            index:2
        };
    },

    getInitialState: function() {
        return {
            title:this.props.title,
            index:this.props.index,
            value:arrChooseUnit[this.props.index]
        };
    },

    componentWillMount: function(){

    },

    componentWillReceiveProps: function(newProps){
        if(newProps.title && newProps.title!=this.props.title){
            this.setState({
                title:newProps.title
            });
        }
    },

    componentDidMount: function(){

    },

    componentWillUnmount: function(){

    },

    onChangeText(t){
        this.setState({
            value:t
        });
    },

    getValue(){
        return this.state.value;
    },

    render() {

        return (
            <View
                style={{
                    flex:1,
                    flexDirection:'row',
                    alignItems:'center',
                }}
            >
                <Text
                    style={{
                        color:OHConfig.textColor,
                        marginRight:5
                    }}>
                    {this.state.title}
                </Text>
                <View
                    style={{
                        flexDirection:'column',
                        alignItems:'center',
                        paddingVertical:2,
                    }}
                >
                    <TouchableOpacity
                        disabled={ this.state.index == arrChooseUnit.length - 1 ? true : false}
                        onPress={()=>{
                            this.setState({
                                index:this.state.index < arrChooseUnit.length - 1 ?  this.state.index+1 : this.state.index
                            },()=>{this.setState({value:arrChooseUnit[this.state.index]})});
                        }}
                        style={{
                            borderColor: OHConfig.borderColor,
                            borderWidth: 1,
                            borderRadius: 15,
                        }}
                    >
                        <Image
                            style={{
                                width:20,
                                height:20,
                                margin: 5,
                            }}
                            source={ this.state.index == arrChooseUnit.length - 1 ? require('../../../image/prescription/ic_plus_disable.png') : require('../../../image/prescription/ic_plus_enable.png')}
                            //resizeMode={Image.resizeMode.contain}
                            resizeMode={"contain"}
                        />
                    </TouchableOpacity>
                    <TextInput
                        style={{
                            width:30,
                            height:35,
                            borderWidth:1,
                            borderColor:OHConfig.borderColor,
                            marginVertical:2,
                            padding:0,
                            textAlign:'center',
                        }}
                        underlineColorAndroid={'transparent'}
                        value={this.state.value}
                        returnKeyType={'done'}
                        maxLength={3}
                        multiline={false}
                        keyboardType={'numeric'}
                        onChangeText={this.onChangeText}
                    />
                    <TouchableOpacity
                        disabled={ this.state.index == 0 ? true : false}
                        onPress={()=>{
                            this.setState({
                                index:this.state.index > 0 ?  this.state.index-1 : this.state.index
                            },()=>{this.setState({value:arrChooseUnit[this.state.index]})});
                        }}
                        style={{
                            borderColor: OHConfig.borderColor,
                            borderWidth: 1,
                            borderRadius: 15,
                        }}
                    >
                        <Image
                            style={{
                                width:20,
                                height:20,
                                margin: 5,
                            }}
                            source={ this.state.index == 0 ? require('../../../image/prescription/ic_minus_disable.png') : require('../../../image/prescription/ic_minus_enable.png')}
                            //resizeMode={Image.resizeMode.contain}
                            resizeMode={"contain"}
                        />
                    </TouchableOpacity>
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
        backgroundColor: OHConfig.backgroundColor,
        alignItems: 'stretch',
        flexDirection: 'column'
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let {parameters, navigator, REACT_DEFAULT} = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHMakePrescription',
                name: 'OHMakePrescription',
                component: OHMakePrescription,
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
            return <OHMakePrescription navigator={navigator} parameters={parameters}/>;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
