/**
 * Created by IntelliJ IDEA.
 * User: khoatran
 * Date: 4/8/17
 * Time: 9:36 AM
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
    Platform,
    Text,
    ViewPropTypes
} from 'react-native';
import {Toast} from 'native-base';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

import OHCheckBoxList from './OHCheckBoxList';
var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHSelectCheckBox = createReactClass({

    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            listCheckBox:this.props.listCheckBox,
            listValueSelected: null,
            listTextChecked: ""
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    setList(list){
        this.setState({
            listCheckBox:list,
        });
    },

    onSelecteChecked(listCheckBox,listChecked,listTextChecked){
        OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onSelecteChecked-listChecked: "+ JSON.stringify(listChecked));
        this.setState({
            listCheckBox:listCheckBox,
            listValueSelected:listChecked,
            listTextChecked:listTextChecked
        });
    },

    getListChecked(){
        let listChecked=[];
        for (const item of this.state.listCheckBox){
            if(item.checked && item.checked == true){
                listChecked.push(item);
            }
        }
        return listChecked;
    },

    getList(){
        return this.state.listCheckBox;
    },

    onPressView(){
        try{
            if(this.props.navigator){
                this.props.navigator.push({
                    title: this.props.text?this.props.text:" ",
                    name: 'OHCheckBoxList',
                    component: require('./OHCheckBoxList'),
                    passProps:{
                        parameters:{
                            listCheckBox: this.state.listCheckBox,
                            onSelecteChecked: this.onSelecteChecked
                        }
                    },
                });
            }else {
                OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onPressView navigator is null");
                Toast.show({
                    text:"Navigator is null",
                    position: 'center',
                });
            }
        } catch (ex){
            OHModel.ShowFullLog("OHSelectCheckBox.js-OHSelectCheckBox-onPressView-ex: "+ JSON.stringify(ex),true);
        }
    },

    render() {
        return (
            <TouchableOpacity onPress={() => this.onPressView()} >
                <View style={styles.containerView}>
                    <View style={styles.viewTitle}>
                        <Text style={styles.textTitle}>
                            {(this.state.listValueSelected != null) ? this.props.text : ""}
                        </Text>
                    </View>
                    <View style={styles.viewValue}>
                        <Text style={[styles.textValue, {color:  OHConfig.textColor}]}>
                            {(this.state.listValueSelected != null) ? this.state.listTextChecked : this.props.text}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    },
});

const styles = StyleSheet.create({
    containerView: {
        flex: 1,
        flexDirection: 'column',
        alignItems:'flex-start',
        justifyContent: 'space-between',
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor,
        padding: 0,
        margin: 0,
        paddingTop: 5,
		    paddingBottom: 15,
    },
    viewTitle: {
        flexDirection: 'row',
        alignItems:'flex-start',
        justifyContent: 'flex-start',
        marginBottom: (Platform.OS == 'android') ? 10 : 15,
    },
    viewValue: {
        flexDirection: 'row',
        alignItems:'flex-start',
        justifyContent: 'flex-start',
    },
    textValue: {
        color: 'black',
        fontSize: (Platform.OS == 'android') ? 17 : 16,
        marginLeft: (Platform.OS == 'android') ? 3 : 0,
    },
    textTitle: {
        color: OHConfig.secondTextColor,
        fontSize: (Platform.OS == 'android') ? 15 : 16,
    },
    next: {
        flex: 1,
        alignItems:'center',
        justifyContent: 'center',
        resizeMode: 'contain'
    },
});

OHSelectCheckBox.propTypes = {
    ...ViewPropTypes,
    styleCheckBox: PropTypes.object,
};

module.exports = OHSelectCheckBox;
AppRegistry.registerComponent('OHSelectCheckBox', () => OHSelectCheckBox);
