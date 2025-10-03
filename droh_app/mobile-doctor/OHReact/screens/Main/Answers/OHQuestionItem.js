/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/12/17
 * Time: 3:38 PM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Dimensions,
    ScrollView,
    Text,
    Image
} from 'react-native';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
import Moment from 'moment';
import OHHelper from '../../../utils/OHHelper';

var createReactClass = require('create-react-class');

var OHQuestionItem = createReactClass({

    getDefaultProps: function () {
        return {
            itemData: null,
            isTouch: true,
            numberLine: 2
        };
    },

    getInitialState: function () {
        return {};
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    onClick() {
        if (this.props.onClick) {
            this.props.onClick(this.props.itemData);
        }
    },

    renderContent() {
        let { itemData } = this.props;
        let olds = OHHelper.getSenderInfo(itemData);
        var statusText = "Chưa trả lời";
        var answered = false;
        if (itemData.answer) {
            answered = true;
            statusText = "Đã trả lời";
        }

        return (
            <View
                style={{
                    marginHorizontal: OHConfig.marginHorizontalApp,
                    borderRadius: 5,
                    marginVertical: 1,
                    padding: 10,
                    marginBottom: 10,
                    backgroundColor: 'white',
                    flexDirection: 'row',
                    borderWidth: 1,
                    borderColor: OHConfig.borderColor
                }}
            >
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between'
                        }}
                    >
                        <Text
                            style={{
                                flex: 1,
                                color: OHConfig.thirdTextColor,
                                fontSize: 14
                            }}
                        >
                            {olds}
                        </Text>
                        <Text
                            style={{
                                color: OHConfig.thirdTextColor,
                                fontSize: 14
                            }}>
                            {
                                ((itemData.question_time) ?
                                    OHModel.formatDatehhmm_ddMMyyyy(OHModel.getTimeFormServer(itemData.question_time))
                                    : "")
                            }
                        </Text>
                    </View>
                    <Text style={{ color: OHConfig.textColor, fontSize: 16, marginVertical: 5 }} numberOfLines={this.props.numberLine} ellipsizeMode={'tail'}>{itemData.question}</Text>
                </View>
            </View>
        );
    },

    render() {
        if (this.props.isTouch) {
            return (
                <TouchableWithoutFeedback onPress={this.onClick}>
                    {this.renderContent()}
                </TouchableWithoutFeedback>
            );
        }
        return this.renderContent();
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHQuestionItem;
AppRegistry.registerComponent('OHQuestionItem', () => OHQuestionItem);
