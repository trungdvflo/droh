'use strict';
var React = require('react');
var StyleSheet = require('StyleSheet');
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');
var {
    Modal,
    TouchableOpacity,
    Animated,
    TouchableWithoutFeedback,
    Platform,
    ViewPropTypes
} = ReactNative;
var TimerMixin = require('react-timer-mixin');

import PropTypes from 'prop-types';

const DEFAULT_BOTTOM = -450;
const DEFAULT_ANIMATE_SHOW_TIME = 250;
const DEFAULT_ANIMATE_HIDE_TIME = 150;

var createReactClass = require('create-react-class');

var OHModalProcessBar = createReactClass({
    mixins: [TimerMixin],
    propTypes: {
        ...ViewPropTypes,
        ...Modal.propTypes,
        isTouchOutSideToClose: PropTypes.bool,
        positionContent: PropTypes.oneOf(['top', 'center', 'bottom']),
        backgroundContent: PropTypes.string,
        transparentSize: PropTypes.number,
        onRequestClose: PropTypes.func,
        isNoneAnimation: PropTypes.bool,
    },
    getDefaultProps: function () {
        return {
            isTouchOutSideToClose : true,
            isNoneAnimation: false,
            animationType: 'fade',
            transparent: true,
            onRequestClose: () => {},
            positionContent: 'center',
            transparentSize: 0.3
        }
    },
    getInitialState() {
        return {
            modalVisible: false,
        };
    },

    componentDidMount: function() {
        // if  (this.refs.contentView) {
        //     this.refs.contentView.measure( (fx, fy, width, height, px, py) => {
        //         console.log('Component height is: ' + height)
        //         this.setState({
        //             bottom: -height,
        //         });
        //     })
        // }
    },

    componentWillReceiveProps(nextProps){
        if  (nextProps.visible != this.props.visible) {
            this._setModalVisible(nextProps.visible);
        }
    },

    _getModalVisible(){
        return this.state.modalVisible;
    },

    _setModalVisible(visible){
        this._setModalVisibleCallBack(visible, null);
    },

    _setModalVisibleCallBack(visible, callback) {
        console.log("visible :: "  + visible);
        console.log("this.state.modalVisible :: "  + this.state.modalVisible);
        if  (visible != this.state.modalVisible) {
            if (visible) {
                this.setState({
                    modalVisible: visible,
                })
            }
            else if(this.props.onDismiss){
                this.props.onDismiss();
            }

            // //isNoneAnimation
            // var _DEFAULT_BOTTOM = DEFAULT_BOTTOM;
            // var _DEFAULT_ANIMATE_SHOW_TIME = DEFAULT_ANIMATE_SHOW_TIME;
            // var _DEFAULT_ANIMATE_HIDE_TIME = DEFAULT_ANIMATE_HIDE_TIME;
            // if(this.props.isNoneAnimation){
            //     _DEFAULT_BOTTOM = 0;
            //     _DEFAULT_ANIMATE_SHOW_TIME = 0;
            //     _DEFAULT_ANIMATE_HIDE_TIME = 0;
            // }
            //
            // return Animated.timing(this.state.bottom, {
            //     toValue: visible ? 0 : _DEFAULT_BOTTOM,
            //     duration: visible ? _DEFAULT_ANIMATE_SHOW_TIME : _DEFAULT_ANIMATE_HIDE_TIME,
            // }).start(() => {
            //     if (!visible) {
            //         this.setState({
            //             modalVisible: visible,
            //         }, ()=> {
            //
            //             if (callback != null && typeof callback === "function"){
            //                 if (Platform.OS == "ios") {
            //                     this.setTimeout(()=>{
            //                         callback();
            //                     }, 500)
            //                 }
            //                 else {
            //                     callback();
            //                 }
            //              }
            //         })
            //     }
            // })

            if (!visible) {
                this.setState({
                    modalVisible: visible,
                }, ()=> {

                    if (callback != null && typeof callback === "function"){
                        if (Platform.OS == "ios") {
                            this.setTimeout(()=>{
                                callback();
                            }, 500)
                        }
                        else {
                            callback();
                        }
                     }
                })
            }

        }
        else{
            if (callback != null && typeof callback === "function"){
                if (Platform.OS == "ios") {
                    this.setTimeout(()=>{
                        callback();
                    }, 500)
                }
                else {
                    callback();
                }
            }
        }
    },

    renderContent(){
        var {transparent, positionContent, isTouchOutSideToClose, transparentSize} = this.props;
        var modalBackgroundStyle = {
            backgroundColor: transparent ? 'rgba(0, 0, 0, '+transparentSize+')' : '#f5fcff',
        };

        var modalPositionContent = {
            justifyContent:
                positionContent == 'top'
                    ? "flex-start"
                    : positionContent == 'bottom'
                    ? "flex-end"
                    : positionContent
        };
        if(isTouchOutSideToClose){
            return (
                <TouchableOpacity
                    onPress={()=>{this._setModalVisible(false)}}
                    style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                    <View>
                        <TouchableWithoutFeedback>
                            {this.props.children}
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableOpacity>
            );
        }
        else{
            return(
                <View style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                    <View>
                        {this.props.children}
                    </View>
                </View>
            );

        }
    },

    onModalClose(){
        //on press back on adroid
        if(!this.props.onRequestClose){
            this._setModalVisible(false);
        }
        else{
            this.props.onRequestClose();
        }
    },

    render() {
        var {animationType, transparent, onRequestClose, isNoneAnimation} = this.props;
        var _animationType = animationType;
        if(isNoneAnimation)
            _animationType = "none";
        return(
            <Modal animationType={_animationType}
                   transparent={transparent}
                   visible={this.state.modalVisible}
                   onRequestClose={this.onModalClose} >
                   {this.renderContent()}
            </Modal>
        );

    },
});
var styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
module.exports = OHModalProcessBar;
