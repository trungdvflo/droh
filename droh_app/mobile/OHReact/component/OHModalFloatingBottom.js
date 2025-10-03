'use strict';
var React = require('react');
var StyleSheet = require('StyleSheet');
import PropTypes from 'prop-types';

var ReactNative = require('react-native');
var {
    Modal,
    TouchableOpacity,
    Animated,
    TouchableWithoutFeedback,
    Platform,
    Dimensions,
    View,
    Image,
    Text,
    ViewPropTypes
} = ReactNative;
var TimerMixin = require('react-timer-mixin');

var OHConfig = require('../controls/OHConfig');

var createReactClass = require('create-react-class');

const DEFAULT_BOTTOM = -450;
const DEFAULT_ANIMATE_SHOW_TIME = 250;
const DEFAULT_ANIMATE_HIDE_TIME = 150;

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHModalFloatingBottom = createReactClass({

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
            bottom: new Animated.Value(0),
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

            //isNoneAnimation
            var _DEFAULT_BOTTOM = DEFAULT_BOTTOM;
            var _DEFAULT_ANIMATE_SHOW_TIME = DEFAULT_ANIMATE_SHOW_TIME;
            var _DEFAULT_ANIMATE_HIDE_TIME = DEFAULT_ANIMATE_HIDE_TIME;
            if(this.props.isNoneAnimation){
                _DEFAULT_BOTTOM = 0;
                _DEFAULT_ANIMATE_SHOW_TIME = 0;
                _DEFAULT_ANIMATE_HIDE_TIME = 0;
            }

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

        return (
            <View style={[styles.container, modalBackgroundStyle]}>
                <View style={{flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', width: widthScreen, height: heightScreen / 2, backgroundColor: 'white', borderTopWidth: 1, borderColor: OHConfig.borderColor}}>
                    <View style={{flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start', width: widthScreen, height: 40, borderBottomWidth: 1, borderColor: OHConfig.borderColor}}>
                        <View style={{height: 40, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start'}}>
                            <Text style={{fontSize: 18, marginLeft: 10, color: OHConfig.textColor, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>{this.props.modalTitle}</Text>
                        </View>
                        <TouchableOpacity style={{flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: 10}} onPress={()=>{this._setModalVisible(false)}}>
                            <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', resizeMode: 'stretch'}} source={require('../image/system/ic_close_alertbar.png')} />
                        </TouchableOpacity>
                    </View>
                    <View style={{flex: 1}}>
                        {this.props.children}
                    </View>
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
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'flex-end'
    },
});
module.exports = OHModalFloatingBottom;
