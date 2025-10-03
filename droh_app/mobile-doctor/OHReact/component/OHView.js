'use strict';

var React = require('react');
var ReactNative = require('react-native');

var StyleSheet = require('StyleSheet');

var OHConfig = require('../controls/OHConfig');

var {
    Alert,
    Image,
    Text,
    AlertIOS,
    Platform,
    TouchableOpacity,
    Animated,
    ToastAndroid,
    LayoutAnimation,
    View,
    Dimensions,
    PropTypes,
    ViewPropTypes,
    Modal
} = ReactNative;

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHReactToNative = require('../native/OHReactToNative');
var OHModal = require("./OHModal");
var OHModalAlertView = require("./OHModalAlertView");
var OHModalActionSheet = require("./OHModalActionSheet");
var OHModalProcessBar = require("./OHModalProcessBar");
var OHProgressBar = require('./OHProgressBar');
var OHModalPhotoView = require("./OHModalPhotoView");
var OHModalFloatingBottom = require("./OHModalFloatingBottom");
var OHModalPassword = require("./OHModalPassword");
var OHPopablePlugin = require('../controls/OHPopablePlugin');
var TimerMixin = require('react-timer-mixin');
var OHModalTextInput = require("./OHModalTextInput");
var alertViewCallBack = null;
var actionSheetCallBack = null;
var alertPasswordCallBack = null;
var alertTextInputCallBack = null;
var onDismissAlert = null;
var onClosePopup = null;

const ic_close = require('../image/system/ic_close_alertbar.png');

import PhotoView from 'react-native-photo-view';
import OHLoading from './OHLoading';

var ALERT_BAR_HEIGHT = 70;

var createReactClass = require('create-react-class');

var OHView = createReactClass({
    mixins: [TimerMixin],
    propTypes: {
        ...ViewPropTypes,
    },

    getDefaultProps: function () {
        return {
            paddingBottom: (Platform.OS == "ios") ? 0 : 0,
            useAlertBar: true,
            backgroundColor: OHConfig.backgroundColor,
        };
    },
    getInitialState: function () {
        return {
            modalContent: null,
            animationTypeContent: 'fade',
            modalPosition: 'center',
            modalIsTouchOutSide: true,
            alertBarMarginTop: 0,
            alertBarHeight: 0,
            alertBarMessage: "",
            progressBarVisible: false,
            progressBarValue: 0,
        };
    },

    checkClosePopup(modalView, isDisableBackPress = false) {
        if (!isDisableBackPress && this.refs[modalView]) {
            onClosePopup = () => {
                this.refs[modalView].close(this.onDismiss);
            }
        }
        else {
            onClosePopup = null;
        }
    },

    showAlert: function (title, message, buttonText, callback) {
        alertViewCallBack = callback;
        onDismissAlert = null;
        this.checkClosePopup("alertView", false);
        this.refs.alertView.showAlertWithTitleMessage(
            title, // Title
            message, // Message
            buttonText, // Button titles
            null, // Header Image
            null, // Header Image Style
            "right", // Buttons Alignment
            null, // Footer text
            null, // Footer touchable Text,
            true, //isTouchOutSide
            "row"
        );
    },

    showAlertView: function (titleTop, message, buttonText, callback, isTouchOutSide, onDismiss, isDisableBackPress = false) {
        alertViewCallBack = callback;
        onDismissAlert = onDismiss;
        this.checkClosePopup("alertView", isDisableBackPress);
        this.refs.alertView.showAlertWithTitleMessage(
            titleTop, // Title
            message, // Message
            buttonText, // Button titles
            null, // Header Image
            null, // Header Image Style
            "right", // Buttons Alignment
            null, // Footer text
            null, // Footer touchable Text
            isTouchOutSide,
            "row"
        );
    },

    showAlertViewHeadstrong: function (titleTop, message, buttonText, callback, isTouchOutSide, onDismiss, isDisableBackPress = false) {
        alertViewCallBack = callback;
        onDismissAlert = onDismiss;
        this.checkClosePopup("alertView", isDisableBackPress);
        this.refs.alertView.showAlertWithTitleMessage(
            titleTop, // Title
            message, // Message
            buttonText, // Button titles
            null, // Header Image
            null, // Header Image Style
            "right", // Buttons Alignment
            null, // Footer text
            null, // Footer touchable Text
            isTouchOutSide,
            "row",
            0,
            false
        );
    },

    showAlertPassword: function (title, isTouchOutSide, callback) {
        alertPasswordCallBack = callback;
        this.checkClosePopup("alertPassword");
        this.refs.alertPassword.showAlertPassword(
            title, // Title
            isTouchOutSide
        );
    },

    passwordInput: function (index, pass) {
        if (alertPasswordCallBack) {
            alertPasswordCallBack(pass);
        }
    },

    //ModalTextInput
    showAlertTextInput: function (title, isTouchOutSide, callback) {
        alertTextInputCallBack = callback;
        this.checkClosePopup("alertTextInput");
        this.refs.alertTextInput.showAlertTextInput(
            title, // Title
            isTouchOutSide
        );
    },

    removeText: function () {
        this.refs.alertTextInput.removeText()
    },

    textInput: function (index, text) {
        if (alertTextInputCallBack) {
            alertTextInputCallBack(text);
        }
    },

    showAlertViewWithImage: function (
        message,
        buttonText,
        imageSrc,
        imageStyle,
        callback,
        isTouchOutSide,
        onDismiss,
        isDisableBackPress = false,
        titleTop) {
        alertViewCallBack = callback;
        onDismissAlert = onDismiss;
        this.checkClosePopup("alertView", isDisableBackPress);
        this.refs.alertView.showAlertWithTitleMessage(
            titleTop, // Title
            message, // Message
            buttonText, // Button titles
            imageSrc, // Header Image
            imageStyle, // Header Image Style
            "right", // Buttons Alignment
            null, // Footer text
            null, // Footer touchable Text
            isTouchOutSide,
            "row"
        );
    },

    showAlertViewWithStyle: function (message, titles, callback, isTouchOutSide, alertStyle, onDismiss = null) {
        alertViewCallBack = callback;
        onDismissAlert = onDismiss;
        this.checkClosePopup("alertView", false);
        this.refs.alertView.showAlertWithTitleMessage(
            null, // Title
            message, // Message
            titles, // Button titles
            null, // Header Image
            null, // Header Image Style
            "right", // Buttons Alignment
            null, // Footer text
            null, // Footer touchable Text
            isTouchOutSide,
            alertStyle
        );
    },

    alertViewDidSelectButtonIndex: function (index) {
        if (alertViewCallBack) {
            alertViewCallBack(index);
        }
    },

    showActionSheet: function (cancelTitle, buttonTitles, callback) {
        actionSheetCallBack = callback;
        this.refs.actionSheet.presentActionSheet(
            cancelTitle,
            buttonTitles
        );
    },

    actionSheetDidSelectButtonIndex: function (index) {
        if (actionSheetCallBack) {
            actionSheetCallBack(index);
        }
    },

    showModal(position, content, isTouchOutSide) {
        this.setState({
            modalPosition: position,
            modalContent: content,
            modalIsTouchOutSide: isTouchOutSide
        }, () => {
            this.refs.OHModal._setModalVisible(true)
        });
    },

    hideModal() {
        this.refs.OHModal._setModalVisible(false)
    },

    showAlertBarMessage(message, heightBar, marginTop = 0) {
        if (this.state.alertBarHeight == 0) {
            LayoutAnimation.spring();
        }

        ALERT_BAR_HEIGHT = 70;

        if (heightBar != null && heightBar != 0) {
            this.setState({
                alertBarHeight: heightBar,
                alertBarMessage: message,
                alertBarMarginTop: marginTop
            });
            ALERT_BAR_HEIGHT = heightBar;
        } else {
            this.setState({
                alertBarHeight: ALERT_BAR_HEIGHT,
                alertBarMessage: message,
                alertBarMarginTop: marginTop
            });
            ALERT_BAR_HEIGHT = 70;
        }

        this.setTimeout(
            () => {
                this.hideAlertBar();
            },
            7000 // 1/09/2016 Tin yeu cau
        );
    },

    hideAlertBar() {
        if (this.state.alertBarHeight > 0) {
            LayoutAnimation.spring();
            this.setState({
                alertBarHeight: 0,
                alertBarMessage: "",
                alertBarMarginTop: 0
            });
        }
    },

    onDismiss: function () {
        if (onDismissAlert) {
            onDismissAlert();
        }
    },

    updateProgress: function () {
        if (this.state.progressBarVisible && this.state.progressBarValue < 0.8) {
            this.setState(
                { progressBarValue: this.state.progressBarValue + (0.2 * Math.random()) },
                () => {
                    let Me = this;
                    this.setTimeout(() => {
                        Me.updateProgress()
                    }, 300);
                }
            );
        }
    },

    showModalFloatingBottom: function (view = null, title = "") {
        this.setState({
            modalPosition: 'center',
            modalContent: view,
            animationTypeContent: 'fade',
            modalIsTouchOutSide: false,
            modalTitle: title,
        }, () => {
            if (this.refs.OHModalFloatingBottom)
                this.refs.OHModalFloatingBottom._setModalVisible(true);
        });
    },

    hideModalFloatingBottom: function () {
        if (this.refs.OHModalFloatingBottom)
            this.refs.OHModalFloatingBottom._setModalVisible(false)
    },

    showProgressBar: function (msg = null, isTouchOutSide = false) {
        let view = (
            <TouchableOpacity
                style={{
                    ...StyleSheet.absoluteFillObject,
                    width: widthScreen,
                    height: 150,
                    marginTop: -150,
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexDirection: 'column'
                }}
                onPress={() => {
                        if (isTouchOutSide) {
                            this.hideProgressBar();
                        }
                    }
                }
            >
                <OHLoading type={1} />
                {
                    msg ? (
                        <Text style={{
                            color: 'white',
                            marginTop: 10,
                            fontSize: 16
                        }}>{msg}</Text>
                    ) : null
                }
            </TouchableOpacity>
        );
        this.setState({
            modalPosition: 'center',
            modalContent: view,
            animationTypeContent: 'fade',
            modalIsTouchOutSide: isTouchOutSide
        }, () => {
            if (this.refs.OHModalProcessBar)
                this.refs.OHModalProcessBar._setModalVisible(true)
            this.setTimeout(() => {
                if (this.refs.OHModalProcessBar && this.refs.OHModalProcessBar._getModalVisible() == true) {
                    this.hideProgressBar();
                }
            }, OHConfig.timeOut);
        });
    },

    hideProgressBar: function () {
        if (this.refs.OHModalProcessBar)
            this.refs.OHModalProcessBar._setModalVisible(false)
    },

    showProgressTopBar: function () {
        this.setState({
            progressBarVisible: true,
            progressBarValue: 0,
        }, () => {
            this.updateProgress();
        });
    },

    hideProgressTopBar: function () {
        this.setState({ progressBarValue: 1 },
            () => {
                this.setTimeout(() => {
                    this.setState({
                        progressBarVisible: false
                    });
                }, 600);
            }
        );
    },

    showPhotoView: function (image) {
        let view = (
            <PhotoView
                source={{ uri: image }}
                minimumZoomScale={1}
                maximumZoomScale={5}
                androidScaleType="fitCenter"
                onLoad={() => console.log("Image loaded!")}
                style={{ width: (Platform.OS === 'android') ? widthScreen : widthScreen, height: (Platform.OS === 'android') ? heightScreen - 20 : heightScreen, resizeMode: 'contain' }} />
        );
        this.setState({
            modalPosition: 'center',
            modalContent: view,
            animationTypeContent: 'fade',
        }, () => {
            if (this.refs.OHModalPhotoView)
                this.refs.OHModalPhotoView._setModalVisible(true)
        });
    },

    onAndroidBackPress() {
        if (onClosePopup) {
            onClosePopup();
        }
    },

    render: function () {

        var backgroundColor = OHConfig.backgroundColor;

        if (this.props.backgroundColor) {
            backgroundColor = this.props.backgroundColor;
        }

        return (
            <View style={{ flex: 1, backgroundColor: backgroundColor, paddingBottom: this.props.paddingBottom }}>
                {
                    this.state.progressBarVisible
                        ? <OHProgressBar backgroundStyle={{ backgroundColor: OHConfig.OHColor }}
                            style={{ width: widthScreen }}
                            progress={this.state.progressBarValue} />
                        : null
                }
                <OHModalAlertView ref="alertView"
                    alertViewDidSelectButtonIndex={this.alertViewDidSelectButtonIndex}
                    alertViewDidTouchFooterText={this.alertViewDidTouchFooterText}
                    onDismiss={this.onDismiss}
                    onAndroidBackPress={this.onAndroidBackPress}
                />
                <OHModalPassword ref="alertPassword"
                    passwordInput={this.passwordInput}
                    alertViewDidTouchFooterText={this.alertViewDidTouchFooterText}
                    onDismiss={this.onDismiss}
                    onAndroidBackPress={this.onAndroidBackPress}
                />
                <OHModalActionSheet ref="actionSheet"
                    didSelectButtonIndex={this.actionSheetDidSelectButtonIndex} />
                <OHModal ref="OHModal"
                    animationType={this.state.animationTypeContent}
                    isTouchOutSideToClose={this.state.modalIsTouchOutSide}
                    positionContent={this.state.modalPosition}
                    onRequestClose={() => { }}>
                    {this.state.modalContent}
                </OHModal>
                <OHModalProcessBar ref="OHModalProcessBar"
                    animationType={this.state.animationTypeContent}
                    isTouchOutSideToClose={this.state.modalIsTouchOutSide}
                    positionContent={this.state.modalPosition}
                    onRequestClose={() => { }}>
                    {this.state.modalContent}
                </OHModalProcessBar>
                <OHModalPhotoView ref="OHModalPhotoView" >
                    {this.state.modalContent}
                </OHModalPhotoView>
                <OHModalFloatingBottom ref="OHModalFloatingBottom"
                    animationType={this.state.animationTypeContent}
                    isTouchOutSideToClose={this.state.modalIsTouchOutSide}
                    positionContent={this.state.modalPosition}
                    modalTitle={this.state.modalTitle}
                    onRequestClose={() => { }}>
                    {this.state.modalContent}
                </OHModalFloatingBottom>
                <OHModalTextInput ref="alertTextInput"
                    textInput={this.textInput}
                    alertViewDidTouchFooterText={this.alertViewDidTouchFooterText}
                    onDismiss={this.onDismiss}
                    onAndroidBackPress={this.onAndroidBackPress}
                />
                <View style={{ flex: 1 }}>
                    {this.props.children}
                </View>
                {this.props.useAlertBar ?
                    <TouchableOpacity style={{
                        backgroundColor: "transparent",
                        width: widthScreen,
                        top: 0,
                        position: 'absolute',
                        flexDirection: "row"
                    }} onPress={() => this.hideAlertBar()}>
                        <View style={{
                            flex: 1,
                            padding: 20,
                            marginTop: this.state.alertBarHeight - ALERT_BAR_HEIGHT + this.state.alertBarMarginTop,
                            paddingTop: 15,
                            justifyContent: 'center',
                            flexDirection: "row",
                            backgroundColor: "#FFE400"
                        }}>
                            <Text style={{
                                marginRight: 10,
                                flex: 1, color: "#4d4d4d",
                                fontSize: 14
                            }}>{this.state.alertBarMessage}</Text>
                            <Image style={{
                                marginTop: 5,
                                width: 15, height: 15
                            }} source={ic_close} />
                        </View>
                    </TouchableOpacity>
                    : null
                }
            </View>


        );
    },
});

module.exports = OHView;
