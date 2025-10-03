/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 2:09 PM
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
    ViewPropTypes
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var TextBoxKeyValueItem = require('./Item/TextBoxKeyValueItem');

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var TextBoxKeyValue = createReactClass({

    uniqueID: function () {
        return Math.random().toString(36).substr(2, 9);
    },

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            listTextBox:this.props.listTextBox,
        };
    },

    componentWillMount: function () {

    },

    componentWillReceiveProps: function (newProps) {
        if (newProps.listTextBox && newProps.listTextBox != this.props.listTextBox) {
            this.setState({
                listTextBox: newProps.listTextBox
            });
        }
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    render() {
        let view = [];
        var _width = this.props.width;
        for (const item of this.state.listTextBox){
            OHModel.ShowFullLog("TextBoxKeyValue.js-TextBoxKeyValue-render-listTextBox: "+ JSON.stringify(item));
            view.push(
                <TextBoxKeyValueItem
                    key={this.uniqueID()}
                    title={item.title}
                    value={item.value}
                    style={item.style}
                    styleTitle={item.styleTitle}
                    styleValue={item.styleValue}
                    isShowFullText={item.isShowFullText}
                />);
        }

        return (
            <ScrollView keyboardShouldPersistTaps='always' style={[styles.container, {width: (_width) ? _width: null}]}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View key={this.uniqueID()} {...this.props}>
                        {view}
                    </View>
                </KeyboardAwareScrollView>
            </ScrollView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    containerView: {
        flex: 1,
        backgroundColor: 'transparent',
        alignItems: 'stretch',
        flexDirection: 'column'
    },
});

TextBoxKeyValue.defaultProps = {
    listTextBox:[]
};

TextBoxKeyValue.propTypes = {
    ...ViewPropTypes,
    listTextBox: PropTypes.array.isRequired
};

module.exports = TextBoxKeyValue;
AppRegistry.registerComponent('TextBoxKeyValue', () => TextBoxKeyValue);
