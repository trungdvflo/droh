var React = require('react');
var ReactNative = require('react-native');
var StyleSheet = require('StyleSheet');
import PropTypes from 'prop-types';
var {
    View,
    Text,
    Button,
    TouchableHighlight,
    TouchableWithoutFeedback,
    TouchableOpacity,
    Platform,
    Image,
    Alert,
    Modal,
    Animated,
    Dimensions,
    ViewPropTypes,
    ScrollView,
    PixelRatio
} = ReactNative;
var OHModal = require("./OHModal");
var OHTouchableText = require("./OHTouchableText");
var TimerMixin = require('react-timer-mixin');
var OHConfig = require("../controls/OHConfig");
import Carousel from 'react-native-snap-carousel';

var createReactClass = require('create-react-class');
var OHModel = require('../controls/OHModel');
const IS_IOS = Platform.OS === 'ios';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
const sliderWidth = widthScreen;

function wp (percentage) {
    const value = (percentage * widthScreen) / 100;
    return Math.round(value);
}

function isTablet(){
    let pixelDensity = PixelRatio.get();
    const adjustedWidth = widthScreen * pixelDensity;
    const adjustedHeight = heightScreen * pixelDensity;
    if (pixelDensity < 2 && (adjustedWidth >= 1000 || adjustedHeight >= 1000)) {
        return true;
    } else
        return (
        pixelDensity === 2 && (adjustedWidth >= 1920 || adjustedHeight >= 1920)
        );
}

const slideWidth = wp(75);
const itemHorizontalMargin = wp(2);
const itemWidth = slideWidth + itemHorizontalMargin * 2;

var defaultAligntments = "right";
var defaultHeaderImageStyle = { width: Platform.OS == 'ios'? itemWidth: widthScreen - 60, height: (widthScreen - 40) * 1.334, borderRadius: 5 };
//var defaultHeaderImageStyle = { width: widthScreen - 60, height: (widthScreen - 40) * 1.334, borderRadius: 5 };

var OHModalAlert = createReactClass({
    mixins: [TimerMixin],
    animate: new Animated.Value(0),
    propTypes: {
        ...ViewPropTypes,
        ...Modal.propTypes,
        isTouchOutSideToClose: PropTypes.bool,
        backgroundContent: PropTypes.string,
        transparentSize: PropTypes.number,
        onRequestClose: PropTypes.func,
    },
    getDefaultProps: function () {
        return {
            isTouchOutSideToClose: true,
            animationType: 'fade',
            transparent: true,
            onRequestClose: () => { },
            positionContent: 'center',
            transparentSize: 0.3
        }
    },
    getInitialState() {
        return {
            modalVisible: false,
        };
    },

    componentDidMount: function () {
    },

    componentWillReceiveProps(nextProps) {
        if (nextProps.visible != this.props.visible) {
            this._setModalVisible(nextProps.visible);
        }
    },

    _setModalVisible(visible) {
        this._setModalVisibleCallBack(visible, null);
    },

    _setModalVisibleCallBack(visible, callback) {
        if (visible != this.state.modalVisible) {
            if (visible) {
                this.setState({
                    modalVisible: visible,
                })
                return Animated.spring(this.animate, {
                    toValue: 1,
                    velocity: 3,
                    tension: 250,
                    friction: 20,
                }).start(() => {
                    if (!visible) {
                        this.setState({
                            modalVisible: visible,
                        }, () => {
                            if (callback != null && typeof callback === "function") {
                                if (Platform.OS == "ios") {
                                    this.setTimeout(() => {
                                        callback();
                                    }, 500)
                                }
                                else {
                                    callback();
                                }
                            }
                        })
                    }
                });
            }
            else {
                if (this.props.onDismiss) {
                    this.props.onDismiss();
                }

                Animated.spring(this.animate, {
                    toValue: 0,
                    velocity: 0,
                    tension: 70,
                    friction: 7,
                }).start(() => { });
                this.setTimeout(() => {
                    this.setState({
                        modalVisible: visible,
                    }, () => {
                        if (callback != null && typeof callback === "function") {
                            if (Platform.OS == "ios") {
                                this.setTimeout(() => {
                                    callback();
                                }, 500)
                            }
                            else {
                                callback();
                            }
                        }
                    })
                }, 150)
            }
        }
        else {
            if (callback != null && typeof callback === "function") {
                if (Platform.OS == "ios") {
                    this.setTimeout(() => {
                        callback();
                    }, 500)
                }
                else {
                    callback();
                }
            }
        }
    },

    renderContent() {
        var { transparent, isTouchOutSideToClose, transparentSize } = this.props;
        var modalBackgroundStyle = {
            backgroundColor: transparent ? 'rgba(0, 0, 0, ' + transparentSize + ')' : '#f5fcff',
        };

        const modalPositionContent = {
            justifyContent: 'center'
        };

        const transform = [
            {
                scale: this.animate.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                }),
            },
            {
                scale: this.animate.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                }),
            },
        ];

        const animations = {
            transform,
        };

        if (isTouchOutSideToClose) {
            return (
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={this._setModalVisible.bind(this, false)}
                    style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                    <Animated.View style={[animations]}>
                        <TouchableWithoutFeedback>
                            {this.props.children}
                        </TouchableWithoutFeedback>
                    </Animated.View>
                </TouchableOpacity>
            );
        }
        else {
            return (
                <View style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                    <Animated.View style={[animations]}>
                        {this.props.children}
                    </Animated.View>
                </View>
            );
        }
    },
    onModalClose() {
        //on press back on adroid
        if (!this.props.onRequestClose) {
            this._setModalVisible(false);
        }
        else {
            this.props.onRequestClose();
        }
    },

    render() {
        var { animationType, transparent, onRequestClose, isNoneAnimation } = this.props;

        return (
            <Modal animationType={animationType}
                transparent={transparent}
                visible={this.state.modalVisible}
                onRequestClose={this.onModalClose} >
                {this.renderContent()}
            </Modal>
        );

    },
});

/*var OHModalLixi = createReactClass({
    mixins: [TimerMixin],
    propTypes: {
        ...ViewPropTypes,
				title: PropTypes.string,
        message: PropTypes.string,
        buttonTitles: PropTypes.array,
        headerImage: PropTypes.node,
        headerImageStyle: Image.propTypes.style,
        buttonAlignment: PropTypes.string,
        footerText:PropTypes.string,
        touchableFooterText: PropTypes.string,
        alertViewDidTouchFooterText: PropTypes.func,
        alertViewDidSelectButtonIndex: PropTypes.func,
        alertStyle: PropTypes.string,
        onDismiss: PropTypes.func,
        marginRight: PropTypes.number,//marginRight Button
				isDismissWhenPress: PropTypes.bool
    },

    getDefaultProps: function () {
        return ({
            buttonAlignment: 'right',
            headerImageStyle: {width: widthScreen - 40, height: (widthScreen - 40) * 1.334, borderRadius: 5},
						alertStyle: "row",
						marginRight: 0,
						isDismissWhenPress: true
        });
    },

    getInitialState: function () {
        return {
						title: this.props.title,
            message: this.props.message,
            buttonTitles: this.props. buttonTitles,
            headerImage: this.props.headerImage,
            headerImageStyle: this.props.headerImageStyle,
            buttonAlignment: this.props.buttonAlignment,
            footerText: this.props.footerText,
            touchableFooterText: this.props.touchableFooterText,
            showAlert: false,
						alignItems: "center",
            isTouchOutSideClose:true,
						alertStyle: this.props.alertStyle,
						alertStyle: this.props.marginRight,
        };
    },

    show: function() {
        if(this.refs.modalAlertView){
            this.refs.modalAlertView._setModalVisibleCallBack(true)
        }
    },

    close(callBack){
        if(this.refs.modalAlertView){
            this.refs.modalAlertView._setModalVisibleCallBack(false,() => {
                if (callBack != null && typeof callBack === "function") {
                    callBack()
                }
            })
        }
    },

		showAlertWithTitleMessage: function(
	        title,
	        message,
	        buttonTitles,
	        headerImage,
	        headerImageStyle,
	        buttonAlignment,
	        footerText,
	        touchableFooterText,
	        isTouchOutSide,
	        alertStyle,
					marginRight,
					isDismissWhenPress = true) {
	        this.setState({
	            title: title,
	            message: message,
	            buttonTitles: buttonTitles,
	            headerImage: headerImage ? headerImage : null,
	            headerImageStyle: headerImageStyle ? headerImageStyle : defaultHeaderImageStyle,
	            buttonAlignment: buttonAlignment ? buttonAlignment : defaultAligntments,
	            footerText: footerText ? footerText : null,
	            touchableFooterText: touchableFooterText ? touchableFooterText : null,
	            alignItems: "center",
	            isTouchOutSideClose:isTouchOutSide,
	            alertStyle: alertStyle,
	            marginRight: marginRight,
							isDismissWhenPress: isDismissWhenPress
	        }, this.show);
		},

    dismiss: function(callBack) {
        this.close(() => {
            if(callBack && typeof callBack == "function"){
                callBack()
            }
        });
    },

    didSelectButtonIndex: function(index) {
				if(this.state.isDismissWhenPress) {
						this.dismiss(() => {
		            if (this.props.alertViewDidSelectButtonIndex) {
		                this.props.alertViewDidSelectButtonIndex(index);
		            }
		        });
				} else {
						if (this.props.alertViewDidSelectButtonIndex) {
								this.props.alertViewDidSelectButtonIndex(index);
						}
				}
    },

    didTouchFooterText: function() {
        if (this.props.alertViewDidTouchFooterText) {
            this.props.alertViewDidTouchFooterText();
        }
    },


    renderButtons: function() {
        if (this.state.buttonTitles && this.state.buttonTitles.length > 0) {
            var buttons = [];

            for (var i = 0; i < this.state.buttonTitles.length; i++) {
                let index = i;
                var button = (
                    <TouchableOpacity key={i} onPress={() => this.didSelectButtonIndex(index)}>
                        <View style={{padding:10}}>
                            <Text style={{color:((i == 0) ? OHConfig.OHColor : "#929292"),
                                        fontSize:18
                                        }}>
                                {this.state.buttonTitles[i].toUpperCase()}
                            </Text>
                        </View>
                    </TouchableOpacity>
                );
                buttons.push(button);
            }

			var flexDirection = this.state.alertStyle;
			var marginRight = this.state.marginRight;
            if (this.state.buttonTitles.length >= 3) {
                flexDirection = "column";
            }

            var alignItems = "flex-end"
            if (this.state.buttonAlignment == "right") {
                alignItems = "flex-end";
								if (flexDirection != "column") {
									buttons.reverse();
								}
            }
            else if (this.state.buttonAlignment == "center") {
                alignItems = "center";
            }
            else if (this.state.buttonAlignment == "left") {
                alignItems = "flex-start";
            }

            if (flexDirection != "column") {
                return (
                    <View style={{
                        flexDirection:flexDirection,
												marginRight: marginRight,
                        justifyContent: alignItems}}>
                    {buttons}
                </View>);
            }
            else {
                return (
                    <View style={{
                        flexDirection:flexDirection,
                        alignItems: alignItems}}>
                    {buttons}
                </View>
                )
            }

        }
        else {
            return null;
        }
    },

		render: function() {
        return (
            <OHModalAlert
                ref="modalAlertView"
                isTouchOutSideToClose={this.state.isTouchOutSideClose}
                positionContent={"center"}
                onDismiss={this.props.onDismiss}
                onRequestClose={this.props.onAndroidBackPress}
            >
                <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: widthScreen - 40}}>
												<View style={{}}>
		                        {
		                            (this.state.headerImage)
		                                ? (
																			<View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
		                                			<Image source={this.state.headerImage} style={this.state.headerImageStyle}/>
																			</View>
		                            ) : null
		                        }
												</View>
                        <View style={{top: 0, left: 0, right: 0, bottom: 0, position: 'absolute'}}>
                            <View style={{alignItems: this.state.alignItems}}>
                                <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 40, paddingVertical: 10, marginTop: 40}}>
																		<Text style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: 'yellow'}}>
																				{'LÌ XÌ'}
																		</Text>
                                    {
                                        (this.state.title != null && this.state.title.length > 0)
                                            ? 	<View style={{paddingBottom: 10}}>
                                            <Text style={{marginTop: 10, fontSize: 26, color: 'white'}}>
                                                {this.state.title}
                                            </Text>
                                        </View>
                                            : 	null
                                    }
                                    <Text style={{marginTop: 10, fontSize: 20, color: '#B3B3B3'}}>
                                        {this.state.message}
                                    </Text>
                                </View>
                            </View>
                        </View>
												<View style={{top: 0, left: 0, right: 0, bottom: 0, position: 'absolute'}}>
                            <TouchableOpacity style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: ((widthScreen - 40) * 2 / 3) + 2}} onPress={() => this.didSelectButtonIndex(0)}>
                                <Image source={require("../image/lixi/ic_open.png")} style={{width: 120, height: 120}}/>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </OHModalAlert>
        );
    },

    // render: function() {
    //     return (
    //         <OHModalAlert
    //             ref="modalAlertView"
    //             isTouchOutSideToClose={this.state.isTouchOutSideClose}
    //             positionContent={"center"}
    //             onDismiss={this.props.onDismiss}
    //             onRequestClose={this.props.onAndroidBackPress}
    //         >
    //             <View style={{paddingHorizontal: 20}}>
    //                 <View style={{borderRadius: 5, width: widthScreen - 40, backgroundColor: "white"}}>
    //                     {
    //                         (this.state.headerImage)
    //                             ? (
    //                             <Image source={this.state.headerImage} style={this.state.headerImageStyle}/>
    //                         )
    //                             : null
    //                     }
    //                     <View style={{padding: 15}}>
    //                         <View style={{alignItems: this.state.alignItems}}>
    //                             <View style={{paddingVertical: 10}}>
    //                                 {
    //                                     (this.state.title != null && this.state.title.length > 0)
    //                                         ? 	<View style={{paddingBottom: 10}}>
    //                                         <Text style={{fontSize:22, color: OHConfig.OHColor}}>
    //                                             {this.state.title}
    //                                         </Text>
    //                                     </View>
    //                                         : 	null
    //                                 }
    //                                 <Text style={{fontSize:16, color: "#4d4d4d"}}>
    //                                     {this.state.message}
    //                                 </Text>
    //                             </View>
    //                         </View>
    //                         {this.renderButtons()}
    //                         {
    //                             (this.state.footerText)
    //                                 ? <View style={{paddingTop:10}}>
    //                                 <View style={{paddingVertical: 15, borderTopWidth: 1, borderColor:"#e4e4e6"}}>
    //                                     <OHTouchableText
    //                                         text={this.state.footerText}
    //                                         textStyle={{color:"#4d4d4d"}}
    //                                         touchableText= {this.state.touchableFooterText}
    //                                         touchableStyle={{color:"#4d4d4d"}}
    //                                         underlineColor={"#4d4d4d"}
    //                                         didTouchText = {this.didTouchFooterText}
    //                                     />
    //                                 </View>
    //                             </View>
    //                                 : null
    //                         }
    //                     </View>
    //                 </View>
    //             </View>
    //         </OHModalAlert>
    //     );
    // },
});*/

var OHModalLixi = createReactClass({
    mixins: [TimerMixin],
    propTypes: {
        ...ViewPropTypes,
        title: PropTypes.string,
        message: PropTypes.string,
        buttonTitles: PropTypes.array,
        headerImage: PropTypes.node,
        headerImageStyle: Image.propTypes.style,
        buttonAlignment: PropTypes.string,
        footerText: PropTypes.string,
        touchableFooterText: PropTypes.string,
        alertViewDidTouchFooterText: PropTypes.func,
        alertViewDidSelectButtonIndexValue: PropTypes.func,
        alertStyle: PropTypes.string,
        onDismiss: PropTypes.func,
        marginRight: PropTypes.number,//marginRight Button
        isDismissWhenPress: PropTypes.bool
    },
    baoLixiList: [
        { id: 0, imageUrl: '/images/gallery/tet/baolixi3.jpg' },
        { id: 1, imageUrl: '/images/gallery/tet/baolixi3.jpg' },
        { id: 3, imageUrl: '/images/gallery/tet/baolixi3.jpg' },
        { id: 4, imageUrl: '/images/gallery/tet/baolixi3.jpg' },
        { id: 5, imageUrl: '/images/gallery/tet/baolixi3.jpg' }
    ],

    getDefaultProps: function () {
        return ({
            buttonAlignment: 'right',
            headerImageStyle : { width: itemWidth, height: (widthScreen - 40) * 1.334, borderRadius: 5 },
            //headerImageStyle: { width: itemWidth - 40, height: (widthScreen - 40) * 1.334, borderRadius: 5 },
            //headerImageStyle: { width: widthScreen - 40, height: heightScreen*0.36, borderRadius: 5 },
            alertStyle: "row",
            marginRight: 0,
            isDismissWhenPress: true
        });
    },

    getInitialState: function () {
        return {
            title: this.props.title,
            message: this.props.message,
            buttonTitles: this.props.buttonTitles,
            headerImage: this.props.headerImage,
            headerImageStyle: this.props.headerImageStyle,
            buttonAlignment: this.props.buttonAlignment,
            footerText: this.props.footerText,
            touchableFooterText: this.props.touchableFooterText,
            showAlert: false,
            alignItems: "center",
            isTouchOutSideClose: true,
            alertStyle: this.props.alertStyle,
            alertStyle: this.props.marginRight,
            entries: [],
        };
    },

    componentDidMount: function () {
        this.getReceiverList();
    },

    rerenderModalLixi: function (){
        this.getReceiverList();
    },

    getReceiverList: function (page) {
        // var url = OHConfig.ohDomain + "/lucky-money/history/receiver-list?isChecked=false";
        // var _body = {};
        // OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedList)
    },

    onDataReceivedList: function (responseData) {
        if (responseData.result == "true") {
            this.setState({
                entries: responseData.one_health_msg
            })
        }
    },

    show: function () {
        if (this.refs.modalAlertView) {
            this.refs.modalAlertView._setModalVisibleCallBack(true)
        }
    },

    close(callBack) {
        if (this.refs.modalAlertView) {
            this.refs.modalAlertView._setModalVisibleCallBack(false, () => {
                if (callBack != null && typeof callBack === "function") {
                    callBack()
                }
            })
        }
    },

    showAlertWithTitleMessage: function (
        title,
        message,
        buttonTitles,
        headerImage,
        headerImageStyle,
        buttonAlignment,
        footerText,
        touchableFooterText,
        isTouchOutSide,
        alertStyle,
        marginRight,
        isDismissWhenPress = true) {
        this.setState({
            title: title,
            message: message,
            buttonTitles: buttonTitles,
            headerImage: headerImage ? headerImage : null,
            headerImageStyle: headerImageStyle ? headerImageStyle : defaultHeaderImageStyle,
            buttonAlignment: buttonAlignment ? buttonAlignment : defaultAligntments,
            footerText: footerText ? footerText : null,
            touchableFooterText: touchableFooterText ? touchableFooterText : null,
            alignItems: "center",
            isTouchOutSideClose: isTouchOutSide,
            alertStyle: alertStyle,
            marginRight: marginRight,
            isDismissWhenPress: isDismissWhenPress
        }, this.show);
    },

    dismiss: function (callBack) {
        this.close(() => {
            if (callBack && typeof callBack == "function") {
                callBack()
            }
        });
    },

    didSelectButtonIndex: function (index, value) {
        if (this.state.isDismissWhenPress) {
            this.dismiss(() => {
                if (this.props.alertViewDidSelectButtonIndexValue) {
                    this.props.alertViewDidSelectButtonIndexValue(index, value);
                }
            });
        } else {
            if (this.props.alertViewDidSelectButtonIndexValue) {
                this.props.alertViewDidSelectButtonIndexValue(index, value);
            }
        }
    },

    didTouchFooterText: function () {
        if (this.props.alertViewDidTouchFooterText) {
            this.props.alertViewDidTouchFooterText();
        }
    },


    // renderButtons: function () {
    //     if (this.state.buttonTitles && this.state.buttonTitles.length > 0) {
    //         var buttons = [];

    //         for (var i = 0; i < this.state.buttonTitles.length; i++) {
    //             let index = i;
    //             var button = (
    //                 <TouchableOpacity key={i} onPress={() => this.didSelectButtonIndex(index)}>
    //                     <View style={{ padding: 10 }}>
    //                         <Text style={{
    //                             color: ((i == 0) ? OHConfig.OHColor : "#929292"),
    //                             fontSize: 18
    //                         }}>
    //                             {this.state.buttonTitles[i].toUpperCase()}
    //                         </Text>
    //                     </View>
    //                 </TouchableOpacity>
    //             );
    //             buttons.push(button);
    //         }

    //         var flexDirection = this.state.alertStyle;
    //         var marginRight = this.state.marginRight;
    //         if (this.state.buttonTitles.length >= 3) {
    //             flexDirection = "column";
    //         }

    //         var alignItems = "flex-end"
    //         if (this.state.buttonAlignment == "right") {
    //             alignItems = "flex-end";
    //             if (flexDirection != "column") {
    //                 buttons.reverse();
    //             }
    //         }
    //         else if (this.state.buttonAlignment == "center") {
    //             alignItems = "center";
    //         }
    //         else if (this.state.buttonAlignment == "left") {
    //             alignItems = "flex-start";
    //         }

    //         if (flexDirection != "column") {
    //             return (
    //                 <View style={{
    //                     flexDirection: flexDirection,
    //                     marginRight: marginRight,
    //                     justifyContent: alignItems
    //                 }}>
    //                     {buttons}
    //                 </View>);
    //         }
    //         else {
    //             return (
    //                 <View style={{
    //                     flexDirection: flexDirection,
    //                     alignItems: alignItems
    //                 }}>
    //                     {buttons}
    //                 </View>
    //             )
    //         }

    //     }
    //     else {
    //         return null;
    //     }
    // },

    // renderLuckyMoneyItem: function () {
    //     let view = [];
    //     for (let i = 0; i <= 5; i++) {
    //         view.push(
    //             <View style={{ width: widthScreen, height: heightScreen - 150, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
    //                 <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
    //                     <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: widthScreen - 40 }}>
    //                         <View style={{}}>
    //                             {
    //                                 (this.state.headerImage)
    //                                     ? (
    //                                         <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
    //                                             <Image source={this.state.headerImage} style={this.state.headerImageStyle} />
    //                                         </View>
    //                                     ) : null
    //                             }
    //                         </View>
    //                         <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute' }}>
    //                             <View style={{ alignItems: this.state.alignItems }}>
    //                                 <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 40, paddingVertical: 10, marginTop: 40 }}>
    //                                     <Text style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: 'yellow' }}>
    //                                         {'LÌ XÌ'}
    //                                     </Text>
    //                                     {
    //                                         (this.state.title != null && this.state.title.length > 0)
    //                                             ? <View style={{ paddingBottom: 10 }}>
    //                                                 <Text style={{ marginTop: 10, fontSize: 26, color: 'white' }}>
    //                                                     {this.state.title}
    //                                                 </Text>
    //                                             </View>
    //                                             : null
    //                                     }
    //                                     <Text style={{ marginTop: 10, fontSize: 20, color: '#B3B3B3' }}>
    //                                         {this.state.message}
    //                                     </Text>
    //                                 </View>
    //                             </View>
    //                         </View>
    //                         <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute' }}>
    //                             <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: ((widthScreen - 40) * 2 / 3) + 2 }} onPress={() => this.didSelectButtonIndex(0)}>
    //                                 <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} />
    //                             </TouchableOpacity>
    //                         </View>
    //                     </View>
    //                 </View>
    //             </View>
    //         );
    //     }
    //     return view
    // },
    sendMsgToBackendNotifyCheckAll: function() {
        var url = OHConfig.ohDomain + '/lucky-money/history/check-all';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedNotifyCheckAll)
    },

    onDataReceivedNotifyCheckAll: function(responseData) {
        if (responseData.result == "true") {
            if(responseData.one_health_msg) {
            }
        }
    },

    renderButtonHide: function () {
        return (
            <TouchableOpacity style={{ flex: 0.15, alignItems: 'flex-end', justifyContent: 'flex-end', paddingRight: 20, paddingBottom: 20 }} onPress={() => {
                this.refs.modalAlertView._setModalVisible(false);
            }}>
                <TouchableOpacity style={{ padding: 10, borderRadius: 20, backgroundColor: 'white' }}
                    onPress={() => {
                        this.sendMsgToBackendNotifyCheckAll();
                        this.refs.modalAlertView._setModalVisible(false);
                    }}
                >
                    <Text style={{ color: 'black', fontWeight: 'bold' }}>Ẩn lì xì</Text>
                </TouchableOpacity>
            </TouchableOpacity>
        )
    },

    renderNextButton: function () {
        return (
            <View style={{ flex: 0.15, alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity style={{ borderWidth: 2, borderColor: 'white', padding: 10, borderRadius: 20 }}
                    onPress={() => {
                        this.scrollViewRef.scrollTo({ x: widthScreen * 2, y: 3, animated: true });
                    }}
                >
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>=></Text>
                </TouchableOpacity>
            </View>
        )
    },

    renderDetailsAvatar: function (fromUser = {},item = {}) {
        let color = OHConfig.borderColor;
        let uriAvatar = fromUser && fromUser.avatar ? fromUser.avatar.url : "";

        return (
            <View style={{marginTop: 10, alignItems: 'center', justifyContent: 'center', width: widthScreen}}
            >
                {
                    Platform.OS === 'android' ? (
                        <TouchableOpacity style={{ height: 52, width: 52, backgroundColor:'white' ,borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center'}}
                            onPress={()=>{
                                this.didSelectButtonIndex(0, item);
                            }}
                        >
                            <CachedImage style={{height: 48, width: 48, borderRadius: 24}} source={(uriAvatar && uriAvatar != '') ? { uri: (OHConfig.ohDomainNonPort + "/" + uriAvatar) } : require('../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                        </TouchableOpacity>
                    ) : (
                        <View style={{ height: 52, width: 52, borderWidth: 1, borderRadius: 26, borderColor: color, justifyContent: 'center', alignItems: 'center'}}
                        >
                            <CachedImage style={{height: 48, width: 48, borderRadius: 24}} source={(uriAvatar && uriAvatar != '') ? { uri: (OHConfig.ohDomainNonPort + "/" + uriAvatar) } : require('../image/avatar/ic_avatar2.jpg')} resizeMode={'cover'} />
                        </View>
                    )
                }
            </View>
        );
    },

    _renderUILuckyMoneyMobile: function (item) {
        const {fromUser = {}} = item;
        const name = OHModel.getFullName(fromUser);
        return (
            <View style={{ width:'100%',height:'100%', alignItems: 'center', justifyContent: 'center'}}>
                <View style={{ width:'100%',height:'100%', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{width:'100%',height:'100%',alignItems:'center',justifyContent:'center'}}>
                        {
                            (this.state.headerImage)
                                ? (
                                    <View style={{ width:'100%',height:'100%'}}>
                                        <Image source={this.state.headerImage} style={this.state.headerImageStyle} resizeMode={'stretch'} />
                                    </View>
                                ) : null
                        }
                    </View>
                    <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute', paddingTop: 0}}>
                        <View style={{ alignItems: this.state.alignItems }}>
                            <View style={{width: '100%', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingVertical: 10,
                             marginTop: Platform.OS === 'ios' ? 10 : 0, paddingRight: Platform.OS=='android'? 7 : 0}}>
                                {
                                    this.renderDetailsAvatar(fromUser,item)
                                }
                                {
                                    // (this.state.title != null && this.state.title.length > 0)
                                    //     ? <View style={{ paddingBottom: 10 }}>
                                    //         <Text style={{ marginTop: 10, fontSize: 26, color: 'white' }}>
                                    //             {this.state.title}
                                    //         </Text>
                                    //     </View>
                                    //     : null
                                    <View style={{ paddingBottom: Platform.OS === 'ios' ? 10 : 0 }}>
                                        <Text style={{ marginTop: Platform.OS === 'ios' ? 10 : 0, fontSize: 20, color: 'red' }} numberOfLines={1} ellipsizeMode={'tail'}>
                                            {name}
                                        </Text>
                                    </View>
                                }
                                <Text style={{ marginTop: 0, fontSize: 18, color: 'black' }}>
                                    {this.state.message}
                                </Text>
                            </View>
                        </View>
                    </View>
                    {
                        Platform.OS === 'android' ? (
                            <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 70 }}>
                                <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center'}} onPress={() => this.didSelectButtonIndex(0, item)}>
                                    {/* <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} /> */}
                                    <View style={{ width: (widthScreen / 2 - 80), height: (heightScreen / 5 - 30) }}>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        ) : null
                    }
                    {
                        Platform.OS === 'ios' ? (
                            <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute'}}>
                                <View style={{flex:0.55, justifyContent:'flex-start',alignItems:'center',paddingTop: 15}}>
                                    <TouchableOpacity style={{width: (widthScreen / 2 - 100), height: (heightScreen / 5 - 65)}} onPress={() => this.didSelectButtonIndex(0, item)}>
                                        {/* <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} /> */}
                                    </TouchableOpacity>
                                </View>
                                <View style={{flex:0.45, justifyContent:'center',paddingBottom:40, alignItems:'center'}}>
                                    <TouchableOpacity style={{ width: (widthScreen / 2 - 80), height: (heightScreen / 5 - 50), alignItems: 'center', justifyContent: 'center'}} onPress={() => this.didSelectButtonIndex(0, item)}>
                                        {/* <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} /> */}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : null
                    }
                </View>
            </View>
        )
    },


        _renderUILuckyMoneyTablet: function (item) {
        const {fromUser = {}} = item;
        const name = OHModel.getFullName(fromUser);
        const  image = (
            <Image
                source={this.state.headerImage}
                //style={this.state.headerImageStyle}
                style={{width: heightScreen*0.5, height: heightScreen*0.7}}
                resizeMode={'stretch'}
            />
        )
        return (
            <View style={{ flex: 1,alignItems:'center'}}>
                {
                    image
                }
                <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute', paddingTop: 0}}>
                    <View style={{ alignItems: this.state.alignItems }}>
                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, marginTop: Platform.OS === 'ios' ? 10 : 0}}>
                            {
                                this.renderDetailsAvatar(fromUser,item)
                            }
                            {
                                // (this.state.title != null && this.state.title.length > 0)
                                //     ? <View style={{ paddingBottom: 10 }}>
                                //         <Text style={{ marginTop: 10, fontSize: 26, color: 'white' }}>
                                //             {this.state.title}
                                //         </Text>
                                //     </View>
                                //     : null
                                <View style={{ paddingBottom: Platform.OS === 'ios' ? 10 : 0 }}>
                                    <Text style={{ marginTop: Platform.OS === 'ios' ? 10 : 0, fontSize: 26, color: 'red' }} numberOfLines={1} ellipsizeMode={'tail'}>
                                        {name}
                                    </Text>
                                </View>
                            }
                            <Text style={{ marginTop: 0, fontSize: 20, color: 'black' }}>
                                {this.state.message}
                            </Text>
                        </View>
                    </View>
                </View>
                {
                    Platform.OS === 'android' ? (
                        <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 70 }}>
                            <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center'}} onPress={() => this.didSelectButtonIndex(0, item)}>
                                {/* <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} /> */}
                                <View style={{ width: (widthScreen / 2 - 80), height: (heightScreen / 5 - 30) }}>
                                </View>
                            </TouchableOpacity>
                        </View>
                    ) : null
                }
                {
                    Platform.OS === 'ios' ? (
                        <View style={{ top: 0, left: 0, right: 0, bottom: 0, position: 'absolute'}}>
                            <View style={{flex:0.4, justifyContent:'flex-start',alignItems:'center',paddingTop: 15}}>
                                <TouchableOpacity style={{width: (widthScreen / 2 - 100), height: (heightScreen / 5 - 65)}} onPress={() => this.didSelectButtonIndex(0, item)}>
                                    {/* <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} /> */}
                                </TouchableOpacity>
                            </View>
                            <View style={{flex:0.6, justifyContent:'flex-start',paddingBottom:40, alignItems:'center'}}>
                                <TouchableOpacity style={{ width: (widthScreen / 2 - 80), height: (heightScreen / 5 - 50), alignItems: 'center', justifyContent: 'center'}} onPress={() => this.didSelectButtonIndex(0, item)}>
                                    {/* <Image source={require("../image/lixi/ic_open.png")} style={{ width: 120, height: 120 }} /> */}
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : null
                }
            </View>
        )
    },

    _renderItem({ item, index }) {
        return (
            <View style={{ width: Platform.OS === 'android' ? (itemWidth + 25) : itemWidth, height: (widthScreen - 30) * 1.334, alignItems:'center',justifyContent:'center'}}>
                {
                    isTablet() ? this._renderUILuckyMoneyTablet(item) : this._renderUILuckyMoneyMobile(item)
                }
            </View>
        );
    },

    renderLuckyMoneySnapCarousel: function () {
        return (
            <Carousel
                ref={(c) => { this._carousel = c; }}
                data={this.state.entries}
                renderItem={this._renderItem}
                sliderWidth={sliderWidth}
                layout={'default'}
                enableMomentum={true}
                //activeAnimationType={'spring'}
                itemWidth={isTablet() ? itemWidth : (widthScreen - 60)}
                activeAnimationOptions={{
                    friction: 4,
                    tension: 40
                }}
                inactiveSlideScale={0.9}
                inactiveSlideOpacity={1}
                //firstItem={0}
                activeSlideAlignment={'center'}
            />
        )
    },

    render: function () {
        return (
            <OHModalAlert
                ref="modalAlertView"
                //isTouchOutSideToClose={this.state.isTouchOutSideClose}
                isTouchOutSideToClose={false}
                positionContent={"center"}
                onDismiss={this.props.onDismiss}
                onRequestClose={this.props.onAndroidBackPress}
            >
                {this.renderButtonHide()}
                {/* <ScrollView ref={ref => this.scrollViewRef = ref} horizontal={true} style={{ flex: 0.7, backgroundColor: 'green' }}>
                    {this.renderLuckyMoneyItem()}
                </ScrollView> */}
                <View style={{ flex: 0.73}}>
                    {
                        this.renderLuckyMoneySnapCarousel()
                    }
                </View>
                <TouchableOpacity style={{ flex: 0.12 }} onPress={() => {
                    this.refs.modalAlertView._setModalVisible(false);
                }}>
                </TouchableOpacity>
                {/* {this.renderNextButton()} */}
            </OHModalAlert>
        );
    },
});

var styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
});

module.exports = OHModalLixi;
