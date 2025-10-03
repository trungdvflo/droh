/**
 * Created by DQV on 11/4/18.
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

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');
var OHConfig = require('../controls/OHConfig');
var OHModel = require('../controls/OHModel');

const widthScreen = Dimensions.get('window').width;
const heightScreen = Dimensions.get('window').height;

String.prototype.replaceAll = function (search, replacement) {
    var target = this;
    return target.split(search).join(replacement);
};

var OHInputTextDateTime = createReactClass({

    getInitialState() {
        return {
            value: "",
            isVal: true
        };
    },

    getDefaultProps: function () {
        return {
            placeholder: 'Nhập ngày (DD/MM/YYYY)',
            dateType: "dd/mm/yyyy",
            errorDesc: 'Ngày tháng không đúng',
        }
    },

    componentDidMount: function () {
        this.setState({
            value: this.props.value,
        });
    },

    componentWillReceiveProps(nextProps) {
        if (this.props.value != nextProps.value) {
            this.setState({
                value: nextProps.value,
            });
        }
    },

    formatDateNumber: function (text) {
        var result = "";
        if (text.length > 10) {
            return text.substring(0, 10);
        }
        var t = text.replaceAll("/", "");
        for (var i = 0; i < t.length; i++) {
            if (i == 2 || i == 4) {
                result = result + "/" + t[i];
            } else {
                result = result + t[i];
            }
        }
        return result;
    },

    validateDateNumber: function (n) {
        let date = MomoModel.clearSpace(n.trim());
        let result = false;
        if (date.length == 5 && date.indexOf("/") != -1) {
            let splitArr = date.split("/");
            if (splitArr && splitArr.length == 2 && splitArr[0].length > 0 && splitArr[1].length > 0) {
                let param1 = splitArr[0];
                let param2 = splitArr[1];
                if (MomoModel.isNumber(param1) && MomoModel.isNumber(param2)) {
                    let mm = parseInt(param1);
                    let yy = parseInt(param2);
                    let strFullYear = new Date().getFullYear().toString();
                    let currentYear = parseInt(strFullYear.substring(2, 4));
                    let currentMonth = new Date().getMonth() + 1;

                    console.log("TEST CURRENT MOUNTH 1 " + mm + "/" + yy);
                    console.log("TEST CURRENT MOUNTH 2 " + currentMonth + "/" + currentYear);
                    if (this.props.isValidByExpireDate) {
                        if (mm >= 1 && mm <= 12 && yy - currentYear < 10 && (yy - currentYear > 0 || (yy - currentYear == 0 && mm >= currentMonth))) {
                            console.log("TRUE 1");
                            oriText = param1 + "-" + "20" + param2;
                            result = true;
                        }
                    }
                    else {
                        if (mm >= 1 && mm <= 12 && (currentYear - yy > 0 || (yy - currentYear == 0 && currentMonth >= mm))) {
                            console.log("TRUE 2");
                            oriText = param1 + "-" + "20" + param2;
                            result = true;
                        }
                    }
                }
            }
        }

        return result;
    },

    validateFullDateNumber(dateString) {
        // First check for the pattern
        if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString))
            return false;

        // Parse the date parts to integers
        var parts = dateString.split("/");
        var day = parseInt(parts[0], 10);
        var month = parseInt(parts[1], 10);
        var year = parseInt(parts[2], 10);

        // Check the ranges of month and year
        if (year < 1000 || year > new Date().getFullYear() || month == 0 || month > 12)
            return false;

        var monthLength = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

        // Adjust for leap years
        if (year % 400 == 0 || (year % 100 != 0 && year % 4 == 0))
            monthLength[1] = 29;

        // Check the range of the day
        return day > 0 && day <= monthLength[month - 1];
    },

    getOriginalDate: function () {

    },

    onTextChanged: function (t) {
        var test = this.formatDateNumber(t);
        let isVal = false;
        if (this.props.dateType == "mm/yy") {
            isVal = this.validateDateNumber(test);
            console.log("validateDateNumber " + isVal);
        } else if (this.props.dateType == "dd/mm/yyyy") {
            isVal = this.validateFullDateNumber(test);
            oriText = test;
        }
        if (oriText.length == 10 && this.props.maxDate) {
            let maxD = this.props.maxDate;
            let parts = oriText.split("/");
            let dataD = new Date(parts[2] + '-' + parts[1] + '-' + parts[0]);

            let res = OHModel.compareDate(dataD, maxD); // dataD < maxD
            if (res == null || res == 1) {
                isVal = false;
            }
        }
        this.setState({
            value: test,
            isVal: (test != "") ? isVal : true
        });
        console.log("[ v] onTextChanged isVal " + isVal);
        if (this.props.onTextChanged) {
            this.props.onTextChanged(isVal ? oriText : "", isVal);
        }
    },

    render() {
        return (
            <View>
                <Item style={{ borderColor: OHConfig.borderColor, width: widthScreen - OHConfig.marginHorizontalApp * 2, marginTop: 10, marginLeft: OHConfig.marginHorizontalApp, marginRight: OHConfig.marginHorizontalApp }} floatingLabel>
                    <Label style={{ color: OHConfig.textColorPlaceHolder }}>
                        {this.props.placeholder}
                        {
                            this.props.star ? (
                                <Label style={{ color: OHConfig.colorCancel }}>{' *'}</Label>
                            ) : null
                        }
                    </Label>
                    <Input style={{ color: 'black' }} keyboardType='numeric' value={this.state.value} onChangeText={this.onTextChanged} />
                </Item>
                {
                    (!this.state.isVal) ? <Label style={{ color: 'red', marginLeft: OHConfig.marginHorizontalApp, fontSize: 12 }}>{this.props.errorDesc}</Label> : null
                }
            </View>
        );
    }
});

OHInputTextDateTime.propTypes = {
    ...Input.propTypes,
    style: PropTypes.object,
    styleLable: PropTypes.object,
};

module.exports = OHInputTextDateTime;
AppRegistry.registerComponent('OHInputTextDateTime', () => OHInputTextDateTime);
