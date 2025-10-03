
import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    ScrollView,
    WebView
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');
var OHConfig = require('../../../controls/OHConfig');

export default class OHAbout extends Component {
    constructor(props) {
        super(props);
    }

    componentWillMount() {

    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    render() {
        var urlFull = OHConfig.ohDomain + '/intro';
        return (
            <WebView style={styles.webView} source={{ uri: urlFull }} />
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: 'white'
    },
    logo: {
        width: 100,
        height: 100,
        marginVertical: 30,
        tintColor: OHConfig.OHColor
    },
    webView: {
        flex: 1,
        width: width
    }
});