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

var OHButton = createReactClass({
    propTypes : {
        onPressLike: PropTypes.func,
        onPressDetails: PropTypes.func,
        name: PropTypes.string,
        icon: PropTypes.object,
        color: PropTypes.string,
        count: PropTypes.string
    },
    render() {
        const {onPressLike, onPressDetails, name, icon, color, count} = this.props;
        return (
            <View style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
                <TouchableOpacity onPress={onPressLike} style={styles.buttonItem}>
                    <Text style={[styles.text, {color: color ? color : OHConfig.like, marginRight: 10}]}>{name}</Text>
                </TouchableOpacity>
                {
                    (count != null && count > 0) ? (
                      <TouchableOpacity onPress={onPressDetails} style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
                          {icon}
                          <Text style={[styles.text, {color: color ? color : OHConfig.like, marginLeft: 5}]}>{count}</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
                          {icon}
                          <Text style={[styles.text, {color: color ? color : OHConfig.like, marginLeft: 5}]}>{count}</Text>
                      </View>
                    )
                }
            </View>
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
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        backgroundColor: 'transparent',
        fontSize: 14,
    }
})
module.exports = OHButton;
AppRegistry.registerComponent('OHButton', () => OHButton);
