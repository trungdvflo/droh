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
    Text,
    Image,
    ViewPropTypes
} = ReactNative;
var TimerMixin = require('react-timer-mixin');

import PropTypes from 'prop-types';

const DEFAULT_BOTTOM = -450;
const DEFAULT_ANIMATE_SHOW_TIME = 250;
const DEFAULT_ANIMATE_HIDE_TIME = 150;

var createReactClass = require('create-react-class');

var OHModalPhotoView = createReactClass({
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
        this.setState({
            modalVisible: visible,
        })
    },

    renderContent(){
        var {transparent, positionContent, isTouchOutSideToClose, transparentSize} = this.props;
        var modalBackgroundStyle = {
            backgroundColor: 'black',
        };
        var modalPositionContent = {
            justifyContent:
                positionContent == 'top'
                    ? "flex-start"
                    : positionContent == 'bottom'
                    ? "flex-end"
                    : positionContent
        };
        return(
            <View style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                <View>
                    {this.props.children}
                </View>
                <View style={{position:'absolute', right: 10, top: (Platform.OS === 'android') ? 20 : 30}}>
                    <TouchableOpacity style={{width: 35, height: 35}} onPress={()=>{this._setModalVisible(false)}} >
                        <Image style={{width: 20, height: 20}} source={require('../image/system/ic_close.png')} />
                    </TouchableOpacity>
                </View>
            </View>
        );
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
module.exports = OHModalPhotoView;
