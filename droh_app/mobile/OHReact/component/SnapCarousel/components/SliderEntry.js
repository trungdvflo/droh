import React, { Component } from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import PropTypes from 'prop-types';
import styles from '../styles/SliderEntry.style';
//import { backgroundColor } from '../../../../custom_node_modules/react-native-calendars/src/style';
var OHConfig = require('../../../controls/OHConfig');

export default class SliderEntry extends Component {

    static propTypes = {
        data: PropTypes.object.isRequired,
    };

    constructor(props) {
        super(props);
        this.state = { currentIndex : 2 };
    }

    get image () {
        const { data: { imageUrl }, parallaxProps } = this.props;
        return (
            <Image
                source={{uri : OHConfig.ohDomainNonPort + imageUrl}}
                style={styles.image}
            />
        )
    }

    render () {
        return (
            <TouchableOpacity
              activeOpacity={1}
              style={styles.slideInnerContainer}
              //onPress={() => { alert(`You've clicked '${title}'`); }}
              >
                <View 
                    //style={styles.shadow} 
                />
                <View 
                    style={[styles.imageContainer]}
                >
                    { this.image }
                </View>
            </TouchableOpacity>
        );
    }
}
