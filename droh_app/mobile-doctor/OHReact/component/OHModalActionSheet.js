'use strict';

var React = require('react');
var StyleSheet = require('StyleSheet');
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');

var {
    Text,
    TouchableOpacity,
    ViewPropTypes
} = ReactNative;


var window = Dimensions.get('window');
var widthScreen = Dimensions.get('window').width;
var dismissKeyboard = require('dismissKeyboard');
var OHModal = require("./OHModal");
var Line = require('./LineComponent');
var TimerMixin = require('react-timer-mixin');

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHModalActionSheet = createReactClass({
    mixins: [TimerMixin],
    propTypes: {
        ...ViewPropTypes,
        buttonTitles: PropTypes.array,
        buttonColor: PropTypes.string,
        didSelectButtonIndex: PropTypes.func,
        cancelButtonTitle: PropTypes.string,
        cancelButtonColor: PropTypes.string,
    },

    getDefaultProps: function () {
        return {
            buttonTitles: [],
            buttonColor: "#B0006D",
            cancelButtonTitle: "",
            cancelButtonColor: "#4A90E2",
        }
    },

    getInitialState: function () {
        return {
            buttonTitles: this.props.buttonTitles,
            cancelButtonTitle: this.props.cancelButtonTitle,
        };
    },

    componentWillReceiveProps: function(nextProps){
        //this.setModalVisible(nextProps.showActionSheet);
    },

    presentActionSheet: function(cancelTitle , buttonTitles) {
        this.setState({
            buttonTitles: buttonTitles,
            cancelButtonTitle: cancelTitle,
        });
        this.show();
    },

    show: function() {
        this.refs.actionSheetModal._setModalVisible(true);
    },

    dismiss: function() {
        this.refs.actionSheetModal._setModalVisible(false);
    },

    setModalVisible(showActionSheet) {
        this.refs.actionSheetModal._setModalVisible(showActionSheet);
    },

    didSelectButtonIndex: function(index) {
        this.refs.actionSheetModal._setModalVisibleCallBack(false, () => {
            if (this.props.didSelectButtonIndex) {
                this.props.didSelectButtonIndex(index);
            }
        });
    },

    renderActionSheet: function() {
        var buttonsArray = [];
        if (this.state.buttonTitles == null) {
            return null;
        }

        for (var i = 0; i < this.state.buttonTitles.length; i++ ) {
            var buttonTitle = this.state.buttonTitles[i];
            let index = i;
            var button = (
                <View
                    key={i.toString()}
                    style={{
                    alignItems:'center',
                    flexDirection: 'column',
					borderWidth: 0,
                    paddingBottom: 0}}>
					<TouchableOpacity onPress={() => this.didSelectButtonIndex(index)}
									  style={{
                                          flex: 1,
                                          width: widthScreen - 20,
                                          height: 44,
                                          flexDirection: 'row',
                                          alignItems: 'center',
                                          borderWidth: 0,
                                      }}>
						<Text style={{color: this.props.buttonColor,
                                    flex: 1,
                                    fontSize: 18,
                                    textAlign: "center"}}>
							{buttonTitle}
						</Text>
					</TouchableOpacity>
                    {
                        (i < this.state.buttonTitles.length -1)
                        ?   <View style={{flex:1,
                                padding: 0,
                                width: widthScreen - 20}}>
                                <Line color={"#E6E6E6"} height={1}/>
                            </View>
                        : null
                    }
				</View>
            );
            buttonsArray.push(button);
        }

        let actionSheet = (
            <View style={{
                flex: 1,
                flexDirection: 'column',
                alignItems:'center',}}>
                <View style={{paddingBottom: 5}}>
                    <View style={{
                        flex: 1,
                        borderRadius: 5,
                        flexDirection: 'column',
                        alignItems:'center',
                        backgroundColor: "#FFFFFF",
                        height: 44 * (this.state.buttonTitles.length)}}>
                        {buttonsArray}
                    </View>
                </View>
                <View style={{paddingBottom: 10}}>
                    <View style={{
                        alignItems:'center',
                        borderWidth: 0,
                        borderRadius: 5,
                        paddingBottom: 0,
                        height: 44,
                        backgroundColor: "#FFFFFF",}}>
                        <TouchableOpacity onPress={() => this.setModalVisible(false)}
                                          style={{
                                              flex: 1,
                                              width: widthScreen - 20,
                                              height: 44,
                                              flexDirection: 'row',
                                              alignItems: 'center',
                                              borderWidth: 0,
                                          }}>
                            <Text style={{color: this.props.cancelButtonColor,
                                        flex: 1,
                                        fontSize: 18,
                                        textAlign: "center"}}>
                                {this.state.cancelButtonTitle}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )

        return actionSheet;
    },

    render: function () {
        return(
            <OHModal ref="actionSheetModal" onRequestClose={this.onRequestClose} isTouchOutSideToClose={true} positionContent={"bottom"}>
                {this.renderActionSheet()}
            </OHModal>
        );
    },

    onRequestClose(){

    }

});

var styles = StyleSheet.create({
    container: {
    },
});

module.exports = OHModalActionSheet;
