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
    ScrollView
} from 'react-native';
import {Label,ListItem,CheckBox,Body,Text} from 'native-base';

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHCheckBoxItem = createReactClass({

    getInitialState(){
        return{
            checked:this.props.checked
        };
    },

    getDefaultProps: function() {
        return {
            checked:false,
            text:""
        }
    },
    componentWillReceiveProps:function(newProps){
      if(newProps.checked!=this.state.checked){
        this.setState({
            checked:newProps.checked,
        });
      }
    },
    isChecked(){
        return this.state.checked;
    },

    getValue(){
        return this.props.value;
    },

    getText(){
        return this.props.text;
    },

    getId(){
        return this.props.id;
    },

    onCheckedChange(){
        this.setState({
            checked:!this.state.checked
        },()=>{
            if(this.props.onCheckedChange){
                this.props.onCheckedChange(this.props.id,this.props.value,this.props.text,this.state.checked);
            }
        });
    },

    render(){
        return (
            <ListItem button style={this.props.styles?this.props.styles:styles.defaultStyle} onPress={this.onCheckedChange}>
                <CheckBox
                    style={{borderColor:OHConfig.borderColor}}
                    checked={this.state.checked}
                    onPress={this.onCheckedChange}
                />
                <Label style={{paddingLeft:5}}>{this.props.text}</Label>

            </ListItem>
        );
    },
});

const styles = StyleSheet.create({
    defaultStyle: {
        backgroundColor:'transparent',
        padding:5
    },

});

module.exports = OHCheckBoxItem;
AppRegistry.registerComponent('OHCheckBoxItem', () => OHCheckBoxItem);
