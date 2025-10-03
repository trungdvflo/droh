'use strict';

var React = require('react');
var StyleSheet = require('StyleSheet');
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');
var ReactNative = require('react-native');
var View = require('View');
var ReactNative = require('react-native');
var {
    Alert,
    Image,
    Text,
    AlertIOS,
    Platform,
    TouchableOpacity,
    ViewPropTypes
} = ReactNative;

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var widthScreen = Dimensions.get('window').width;
var Line = createReactClass({
    propTypes: {
        ...ViewPropTypes,
        color: PropTypes.string,
        direction: PropTypes.string,
        height: PropTypes.number,
        width: PropTypes.number
    },

    getDefaultProps: function () {
        return {
            color: '#DADADA',
            direction: 'row',
        }
    },

    getInitialState: function () {
        return {};
    },

    render: function () {
        var lineColor = this.props.color;
        var direction = this.props.direction;
        var height = 0;
        var width = 0;
        if (direction == 'row') {
            height = this.props.height ? this.props.height : 1;
            //width = widthScreen;
        } else { // column
            width = this.props.width ? this.props.width : 1;
            height = this.props.height ? this.props.height : 30;
        }
        return (
            direction == 'row'
                ?
                <View style={[{flexDirection: direction, backgroundColor: lineColor, height: height}]}></View>
                : <View
                style={[{flexDirection: direction, backgroundColor: lineColor, height: height, width: width}]}></View>
        );
    },

});

var styles = StyleSheet.create({
    container: {},
});
module.exports = Line;
