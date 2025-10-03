var React = require('react');
var StyleSheet = require('StyleSheet');
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');
var {
    Image,
    Text,
    TouchableOpacity,
    ViewPropTypes
} = ReactNative;

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHTouchableText = createReactClass({
    propTypes: {
        ...ViewPropTypes,
        text: PropTypes.string.isRequired,
        textStyle: Text.propTypes.style,
        touchableText: PropTypes.string.isRequired,
        touchableStyle: Text.propTypes.style,
        didTouchText: PropTypes.func,
    },

    getDefaultProps: function () {
        return {
            text: "",
            touchableText: "",
        }
    },

    didTouchText: function() {
        if (this.props.didTouchText) {
            this.props.didTouchText();
        }
    },

    render: function() {
        console.log("Split " + this.props.text + " With " + this.props.touchableText);
        var textComponents = this.props.text.split(this.props.touchableText);
        console.log(textComponents);
        var wordsArray = []
        if  (textComponents.length == 2) {
            console.log("Processing.....");
            var key = 0;
            for (var i = 0; i < 2; i++) {
                // Normal Text
                var subTextComponents =  textComponents[i].split(" ");
                console.log("SUBS  " + subTextComponents);
                for (var j in subTextComponents) {
                    if (subTextComponents[j] == " ") continue;
                    key = key + 1;
                    var word = null;
                    var string = subTextComponents[j] + ((j < subTextComponents.length - 1) ? " " : "");
                    word = (<Text key={key} style={this.props.textStyle}>
                                {string}
                            </Text>);
                    wordsArray.push(word);
                }
                // HighLight
                if (i == 0) {
                    var subTextComponents =  this.props.touchableText.split(" ");
                    for (var j in subTextComponents) {
                        if (subTextComponents[j] == " ") continue;
                        key = key + 1;
                        var word = null;
                        var string = subTextComponents[j] + ((j < subTextComponents.length - 1) ? " " : "");
                        word = (<TouchableOpacity key={key} onPress={() => this.didTouchText()}>
                                    <View style={{borderBottomWidth: 1,
                                        borderColor: this.props.underlineColor}}>
                                        <Text style={this.props.touchableStyle}>
                                            {string}
                                        </Text>
                                    </View>
                                </TouchableOpacity>);
                        wordsArray.push(word);
                    }
                }
            }

            return (
                <View style={{flexDirection: "row", flexWrap: "wrap"}}>
                    {wordsArray}
                </View>
            );
        }
        else {
            return (
                <Text style={this.props.textStyle}>{this.props.text}</Text>
            )
        }
    },
});
module.exports = OHTouchableText;
