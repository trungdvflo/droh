import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Image,
    Text,
    Platform
} from 'react-native';

var OHConfig = require('../../../../controls/OHConfig');

var createReactClass = require('create-react-class');

var OHSocialNetworkTitle = createReactClass({

    getInitialState: function () {
        return null;
    },

    getDefaultProps: function () {
        return {
            type: '3',
            color: OHConfig.OHColor,
            title: '',
            size: 12,
            sizeIcon: 20,
            textColor: 'white',
            icon: ''
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    renderTitle: function () {
        let type = this.props.type;
        let color = this.props.color;
        let title = this.props.title;
        let size = this.props.size;
        let sizeIcon = this.props.sizeIcon;
        let textColor = this.props.textColor;
        let icon = this.props.icon;

        if (icon != null && icon != "") {
            return (
                <Image style={{ width: sizeIcon, height: sizeIcon, marginRight: 5 }} source={{uri: icon}} />
            );
        }
        if (type != "3") {
            return (
                <View style={{ justifyContent: 'center', alignItems: 'center', marginTop: 1, paddingHorizontal: 7, paddingBottom: ((Platform.OS == 'ios') ? 1 : 2), borderRadius: size, backgroundColor: color }}>
                    <Text style={{ fontSize: size, color: textColor }}>{title}</Text>
                </View>
            );
        }
        return null;
    },

    render() {
        return (
            <View>
                {this.renderTitle()}
            </View>
        );
    }

});

const styles = StyleSheet.create({

    container: {
        backgroundColor: "white",
    }

});

module.exports = OHSocialNetworkTitle;
AppRegistry.registerComponent('OHSocialNetworkTitle', () => OHSocialNetworkTitle);