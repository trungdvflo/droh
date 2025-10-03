/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/19/17
 * Time: 8:29 AM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    ViewPropTypes
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHFloatingLabel = createReactClass({

    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {
            value: "",
            placeHolder: "",
            disabled: false
        };
    },

    getInitialState: function () {
        return {
            value: this.props.value,
            placeHolder: this.props.placeHolder,
            keyboardType: this.props.keyboardType,
            maxLength: this.props.maxLength
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillReceiveProps(newProps = {}) {
        if (newProps.value && newProps.value != this.props.value) {
            this.setState({
                value: newProps.value
            });
        }
    },

    onChangeText(text) {
        this.setState({
            value: text
        }, () => {
            if (this.props.onChangeText) {
                this.props.onChangeText(text);
            }
        });
    },

    setValue(text) {
        this.setState({
            value: text
        }, () => {
            if (this.props.onChangeText) {
                this.props.onChangeText(text);
            }
        });
    },

    getValue() {
        return this.state.value;
    },

    setPlaceHolder(text) {
        this.setState({
            placeHolder: text
        });
    },

    render() {
        return (
            <Item {...this.props} isFocused={(this.state.value && this.state.value.length > 0)} floatingLabel>
                <Label style={this.props.styleLabel ? this.props.styleLabel : { color: OHConfig.textColorPlaceHolder }}>{this.state.placeHolder}</Label>
                <Input style={this.props.styleInput ? this.props.styleInput : { color: OHConfig.textColor }}
                    disabled={this.props.disabled}
                    value={this.state.value}
                    keyboardType={this.state.keyboardType}
                    maxLength={this.state.maxLength}
                    onChangeText={this.onChangeText} />
            </Item>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
});

OHFloatingLabel.propTypes = {
    ...ViewPropTypes,
    styleInput: PropTypes.object,
    styleLabel: PropTypes.object,
};

module.exports = OHFloatingLabel;
AppRegistry.registerComponent('OHFloatingLabel', () => OHFloatingLabel);
