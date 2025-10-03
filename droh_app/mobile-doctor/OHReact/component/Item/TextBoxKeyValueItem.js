/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 1:17 PM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    Text,
    ViewPropTypes
} from 'react-native';

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');

var createReactClass = require('create-react-class');

import PropTypes from 'prop-types';

var TextBoxKeyValueItem = createReactClass({

    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {
        };
    },

    getInitialState: function () {
        return {
            title: this.props.title,
            value: this.props.value,
        };
    },

    componentWillMount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (newProps.title && newProps.title != this.props.title) {
            this.setState({
                title: newProps.title
            });
        }
        if (newProps.value && newProps.value != this.props.value) {
            this.setState({
                value: newProps.value
            });
        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    render() {

        var _style = (this.props.styleTitle) ? this.props.styleTitle : {};

        return (
            <View style={this.props.style}>
                <Text style={_style}>
                    {this.state.title.toString().trim()}</Text>
                <Text
                    numberOfLines={this.props.isShowFullText?0:1}
                    ellipsizeMode={'tail'}
                    style={this.props.styleValue}>
                    {this.state.value.toString().trim()}</Text>
            </View>
        );
    },
});

TextBoxKeyValueItem.defaultProps = {
    style:{
        flex:1,
        paddingHorizontal: OHConfig.marginHorizontalApp,
        paddingVertical:2,
        flexDirection:'row',
        justifyContent: 'flex-start',
        backgroundColor:'transparent'
    },
    styleTitle: {
        fontSize: 14,
        fontWeight: '300',
        color: OHConfig.secondTextColor
    },
    styleValue:{
        flex:1,
        textAlign:'right',
        fontSize: 14,
        fontWeight: '300',
        color: OHConfig.textColor
    },
    title: "",
    value: "",
    isShowFullText:false,
};

TextBoxKeyValueItem.propTypes = {
    ...ViewPropTypes,
    style: PropTypes.object,
    styleTitle: PropTypes.object,
    styleValue: PropTypes.object,
    title: PropTypes.string.isRequired,
    isShowFullText: PropTypes.bool,
};

module.exports = TextBoxKeyValueItem;
AppRegistry.registerComponent('TextBoxKeyValueItem', () => TextBoxKeyValueItem);
