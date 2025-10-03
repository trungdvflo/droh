/**
 * Created by khoatran on 4/3/17.
 */
import React from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    TextInput,
    Image,
    Dimensions,
    ScrollView
} from 'react-native';
import {Label, Input } from 'native-base';

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHInputText = createReactClass({

    getInitialState() {
        return {
            lenght:0,
            text:''
        };
    },

    onTextChange(t){
        if(this.props.onChangeText){
            this.props.onChangeText(t);
        }

        this.setState({
            text:t,
            lenght:t?t.toString().length:0
        });
    },

    getText(){
        return this.state.text;
    },

    render() {
        return (
            <View>
                <Input {...this.props} onChangeText={this.onTextChange}/>
                {
                    this.props.maxLength?(
                    <Label
                        style={this.props.styleLable}
                    >{this.props.maxLength-this.state.lenght}/{this.props.maxLength}</Label>):null
                }
            </View>
        );
    }
});

OHInputText.propTypes = {
    ...Input.propTypes,
    styleLable: PropTypes.object,
};

module.exports = OHInputText;
AppRegistry.registerComponent('OHInputText', () => OHInputText);
