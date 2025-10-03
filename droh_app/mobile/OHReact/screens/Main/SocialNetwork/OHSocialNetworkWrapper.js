import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Text,
    Image,
    StyleSheet,
    Dimensions,
    TouchableOpacity
} from 'react-native';
import AnimationScreen from '../../Animation/Animation.Screen';

var createReactClass = require('create-react-class');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHSocialNetworkWrapper = createReactClass({
    getInitialState: function () {
        return ({
            showAnimationScreen: false,
            heightLayout: null
        });
    },

    _onPressButton: function(){
        if(this.state.showAnimationScreen){
            this.setState({
                showAnimationScreen: false
            });
        }else{
            this.setState({
                showAnimationScreen: true
            });
        }
    },

    handleOnLayout : function(e) {
        const height = e.nativeEvent.layout.height;
        this.setState({heightLayout: height});
    },

    render() {
        return (
            <View onLayout={this.handleOnLayout}>
                { this.props.children }
                <View style={{...StyleSheet.absoluteFillObject}}>
                    <AnimationScreen
                        ref={component => this._root = component}
                        whichIconUserChoose={this.props.whichIconUserChoose}
                        heightLayout={this.state.heightLayout}
                    />
                </View>
            </View>
        )
    }
});

const styles = StyleSheet.create({
    
})
module.exports = OHSocialNetworkWrapper;
AppRegistry.registerComponent('OHSocialNetworkWrapper', () => OHSocialNetworkWrapper);
