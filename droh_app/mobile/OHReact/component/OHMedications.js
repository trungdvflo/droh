/**
 * Created by khoatran on 4/3/17.
 */
import React from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    TextInput,
    Image,
    Dimensions,
    ScrollView
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHSelect = require('./OHSelect');
var OHConfig = require('../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHMedications = createReactClass({

    getInitialState() {
        return {
            lenght: 0,
            medicationsSelected: -1,
            medicationsText: ''
        };
    },

    clearData: function() {
        this.setState({
            medicationsSelected: -1,
            medicationsText: null
        });
    },

    onTextChange(t){
        this.props.onChangeText(t);
        this.setState({
            text:t,
            lenght:t?t.toString().length:0
        });
    },

    getText(){
        return this.state.text;
    },

    onSelectedMedications: function(value) {
        console.log("onSelectedSex");
        this.setState({
            medicationsSelected: value,
        })
        this.props.onSelectedMedications(value);
    },

    onChangeTextMedications: function(text) {
        this.setState({
            medicationsText: text,
        });
        this.props.onChangeTextMedications(text);
    },

    render() {
        return (
            <View style={{width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 5, flexDirection: 'row', alignItems:'flex-start', justifyContent: 'flex-start'}}>
                <View style={{flex: 0.6, marginRight: 10}}>
                    <Item floatingLabel>
                        <Label style={{color: OHConfig.textColorPlaceHolder}}>{'Tên thuốc'}</Label>
                        <Input style={{color: 'black'}} maxLength={300} value = {this.state.medicationsText} onChangeText={(t) => this.onChangeTextMedications(t)}/>
                    </Item>
                </View>
                <View style={{flex: 0.4}}>
                    <OHSelect text={'Liều dùng'} list={OHConfig.medicationsList} valueSelected={this.state.medicationsSelected} navigator={this.props.navigator} onSelected={(v) => this.onSelectedMedications(v)} />
                </View>
            </View>
        );
    }
});

module.exports = OHMedications;
AppRegistry.registerComponent('OHMedications', () => OHMedications);
