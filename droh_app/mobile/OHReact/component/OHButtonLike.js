import React, {Component} from 'react';
import {
  AppRegistry,
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';
var OHConfig = require('../controls/OHConfig');
var createReactClass = require('create-react-class');
import PropTypes from 'prop-types';

var OHButtonLike = createReactClass({
    propTypes : {
         onPress:PropTypes.func,
         name:PropTypes.string,
         icon:PropTypes.object,
         color:PropTypes.string,
    },
    render() {
        const {onPress, name, icon,color} = this.props;
        return (
            <TouchableOpacity onPress={onPress} style={styles.buttonItem}>
                    {icon}
                    <Text style={[styles.text, {color: color ? color : OHConfig.like}]}>{name}</Text>
            </TouchableOpacity>
        )
    },
});

const styles = StyleSheet.create({
    buttonContainer: {
        flexDirection: 'row',
        height: 36,
        borderBottomWidth: StyleSheet.hairlineWidth
    },

    buttonItem: {
        backgroundColor: 'transparent',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },

    text: {
        backgroundColor: 'transparent',
        fontSize: 14,
        marginLeft: 8,
    }
})
module.exports = OHButtonLike;
AppRegistry.registerComponent('OHButtonLike', () => OHButtonLike);
