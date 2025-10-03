import React from 'react';
import { ActivityIndicator, View, StyleSheet, Image } from 'react-native';

import FastImage from 'react-native-fast-image';
var PLACE_HOLDER_DEFAULT = require('../image/home/logo.png');


class SmartImage extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            loaded: false
        }
    }

    onLoadEnd() {
        this.setState({ loaded: true })
    }

    render() {
        let { source } = this.props
        const { style } = this.props

        return <View style={this.props.style}>
            {
                !this.state.loaded &&
                <View style={{ flex: 1, minHeight: 150, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Image source={PLACE_HOLDER_DEFAULT} style={{ width: 50, height: 50, tintColor: '#ccc', marginBottom: 10 }} />
                    <ActivityIndicator size="small" color="#ccc" />
                </View>
            }
            <FastImage
                {...this.props}
                source={source}
                style={[style, this.state.loaded ? {} : { width: 0, height: 0 }]}
                onLoadEnd={this.onLoadEnd.bind(this)}
            />
        </View>
    }
}

export default SmartImage