/**
 * Created by khoatran on 4/7/17.
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    BackHandler
} from 'react-native';
import {Label,ListItem,CheckBox,Body,Text} from 'native-base';
import TimerMixin from 'react-timer-mixin';
var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var OHCheckBoxItem = require('./OHCheckBoxItem');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHCheckBoxList = createReactClass({
    mixins: [TimerMixin],
    getInitialState(){
        return{
        };
    },

    componentWillMount: function() {
        let {navigator} = this.props;
        if(navigator){
            let currentRoute = navigator.navigationContext.currentRoute;
            if (navigator && navigator.navigationContext && currentRoute) {
                currentRoute.onLeftButtonPress = this.onLeftButtonPress;
                //currentRoute.onRightButtonPress = this.onRightButtonPress;
                //currentRoute.rightButtonTitle = 'Done';
                this.setTimeout(
                    () => {
                        navigator.replace(currentRoute);
                    },
                    250
                );
            }
        }
    },

    componentDidMount: function() {
        BackHandler.addEventListener('hardwareBackPress', this.handleBack);
    },

    componentWillUnmount: function() {
        //Forgetting to remove the listener will cause pop executes multiple times
        BackHandler.removeEventListener('hardwareBackPress', this.handleBack);
    },

    handleBack: function() {
        if(this.props.parameters.onSelecteChecked){
            this.props.parameters.onSelecteChecked(this.props.parameters.listCheckBox,this.getListChecked(),this.getListTextChecked());
        }
        console.log("--- handleBack ---");
    },

    onLeftButtonPress: function() {
        let {navigator} = this.props;
        if(navigator){
            navigator.pop();
        }
        if(this.props.parameters.onSelecteChecked){
            this.props.parameters.onSelecteChecked(this.props.parameters.listCheckBox,this.getListChecked(),this.getListTextChecked());
        }
        console.log("--- onLeftButtonPress ---");
    },

    /*onRightButtonPress: function(){
        let {navigator} = this.props;
        if(navigator){
            navigator.pop();
        }
        if(this.props.parameters.onSelecteChecked){
            this.props.parameters.onSelecteChecked(this.props.parameters.listCheckBox,this.getListChecked(),this.getListTextChecked());
        }
    },*/

    getListValueChecked(){
        return this.getListChecked(false,true);
    },

    getListTextChecked(){
        return this.getListChecked(true,false);
    },

    getListChecked(isText = true, isValue = true){
        OHModel.ShowFullLog("OHCheckBoxList.js-OHCheckBoxList-getListChecked");
        let checked=[];
        let list = this.props.parameters.listCheckBox;
        for (let i in list){
            let item =this.refs["checkbox"+i];
            if(item && item.isChecked()){
                let checkeditem={};
                if(isText && isValue){
                    checkeditem={value:item.getValue(),text:item.getText()};
                }else if(isValue){
                    checkeditem=item.getValue()+"; ";
                }else if(isText){
                    checkeditem=item.getText()+"; ";
                }
                checked.push(checkeditem);
            }
        }
        OHModel.ShowFullLog("OHCheckBoxList.js-OHCheckBoxList-getListChecked-checked: "+ JSON.stringify(checked));
        return checked;
    },

    onChangeChecked(id,value,text,checked){
        this.props.parameters.listCheckBox[id].checked=checked;
    },

    renderListCheckBox(){
        let view =[];
        let {listCheckBox} = this.props.parameters;
        for (let i in listCheckBox){
            let item =listCheckBox[i];
            view.push(<OHCheckBoxItem ref={"checkbox"+i} key={item.id} text={item.text} checked={item.checked ? item.checked: false} value={item.value} id={item.id} onCheckedChange={this.onChangeChecked}/>);
        }

        return view;
    },

    render(){
        return (
            <ScrollView keyboardShouldPersistTaps = 'always' style={styles.container}>
                <View style={styles.containerSub}>
                    {
                        this.renderListCheckBox()
                    }
                </View>
            </ScrollView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    containerSub: {
        flex: 1,
        backgroundColor: 'white',
    },
});

module.exports = OHCheckBoxList;
AppRegistry.registerComponent('OHCheckBoxList', () => OHCheckBoxList);
