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
    ViewPropTypes
} = ReactNative;
var OHModal = require("./OHModal");
var OHTouchableText = require("./OHTouchableText");
var TimerMixin = require('react-timer-mixin');
var OHConfig = require("../controls/OHConfig");

var createReactClass = require('create-react-class');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var defaultAligntments = "right";
var defaultHeaderImageStyle = {width: 72, height: 72};

var OHModalAlertOTP = createReactClass({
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
            isTouchOutSideToClose : true,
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

    _setModalVisible(visible){
        this._setModalVisibleCallBack(visible, null);
    },

    _setModalVisibleCallBack(visible, callback) {
        if  (visible != this.state.modalVisible) {
			if (visible) {
				this.setState({
					modalVisible: visible,
				})
				return Animated.spring(this.animate, {
				  toValue: 1,
				  velocity: 3,
				  tension: 250,
				  friction: 20,
				}).start(()=>{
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
				}).start(()=>{});
				this.setTimeout(()=>{
					this.setState({
						modalVisible: visible,
					}, ()=> {
                        if (callback != null && typeof callback === "function") {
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
				}, 150)
			}
        }
        else {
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
        var {transparent, isTouchOutSideToClose, transparentSize} = this.props;
        var modalBackgroundStyle = {
            backgroundColor: transparent ? 'rgba(0, 0, 0, '+transparentSize+')' : '#f5fcff',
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

        if(isTouchOutSideToClose){
            return (
                <TouchableOpacity
										activeOpacity = {1}
                    onPress={this._setModalVisible.bind(this,false)}
                    style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                    <Animated.View style={[animations]}>
                        <TouchableWithoutFeedback>
                            {this.props.children}
                        </TouchableWithoutFeedback>
                    </Animated.View>
                </TouchableOpacity>
            );
        }
        else{
            return(
                <View style={[styles.container, modalBackgroundStyle, modalPositionContent]}>
                    <Animated.View style={[animations]}>
                        {this.props.children}
                    </Animated.View>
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

        return(
            <Modal animationType={animationType}
                   transparent={transparent}
                   visible={this.state.modalVisible}
                   onRequestClose={this.onModalClose} >
                   {this.renderContent()}
            </Modal>
        );

    },
});

var OHModalAlertOTPView = createReactClass({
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
				buttonCallOTP: PropTypes.func,
				buttonSMSOTP: PropTypes.func,
        alertStyle: PropTypes.string,
        onDismiss: PropTypes.func,
        marginRight: PropTypes.number,//marginRight Button
				isDismissWhenPress: PropTypes.bool
    },

    getDefaultProps: function () {
        return ({
            buttonAlignment: 'right',
            headerImageStyle: {width: 72, height: 72},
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
            showAlertOTP: false,
						alignItems: "center",
            isTouchOutSideClose:true,
						alertStyle: this.props.alertStyle,
						alertStyle: this.props.marginRight,
						isDismissWhenPress: true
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

		showAlertOTP: function(title,
						message,
						buttonTitles,
						isTouchOutSide,
						callbackVoiceTmp,
						callbackSMSTmp) {
							this.setState({
			            title: title,
									message: message,
									buttonTitles: buttonTitles,
			            isTouchOutSideClose: isTouchOutSide
			        }, this.show);
							callbackVoice = callbackVoiceTmp;
							callbackSMS = callbackSMSTmp;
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

		didButtonCallOTP: function() {
				this.dismiss(() => {
						if (callbackVoice) {
								callbackVoice();
						}
				});
		},

		didButtonSMSOTP: function() {
				this.dismiss(() => {
						if (callbackSMS) {
								callbackSMS();
						}
				});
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
                            <Text style={{color: "#929292", fontSize:18}}>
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
                        flexDirection: "row",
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
            <OHModalAlertOTP
                ref="modalAlertView"
                isTouchOutSideToClose={this.state.isTouchOutSideClose}
                positionContent={"center"}
                onDismiss={this.props.onDismiss}
                onRequestClose={this.props.onAndroidBackPress}
            >
                <View style={{paddingHorizontal: 20}}>
                    <View style={{borderRadius: 5, width: widthScreen - 40, backgroundColor: "white"}}>
                        {
                            (this.state.headerImage)
                                ? (
                                <Image source={this.state.headerImage}
                                       style={this.state.headerImageStyle}/>
                            )
                                : null
                        }
                        <View style={{padding: 15}}>
														<View style={{alignItems: this.state.alignItems}}>
		                            <View style={{alignItems: this.state.alignItems, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
		                                <View style={{paddingVertical: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
																				<TouchableOpacity style={{marginBottom: 10}} onPress={() => this.didButtonCallOTP()}>
																						<View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', height: 50, width: widthScreen - 80, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 10}}>
																								<Image source={require("../image/authentication/ic_callotp.png")} style={{width: 30, height: 30, marginHorizontal: 10}}/>
																								<Text style={{color: "#919191", fontSize:18}}>
																										{"Nhận mã qua cuộc gọi"}
																								</Text>
																						</View>
																				</TouchableOpacity>
																				<TouchableOpacity onPress={() => this.didButtonSMSOTP()}>
																						<View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', height: 50, width: widthScreen - 80, borderWidth: 1, borderColor: OHConfig.OHColor, borderRadius: 10}}>
																								<Image source={require("../image/authentication/ic_smsotp.png")} style={{width: 30, height: 30, marginHorizontal: 10}}/>
																								<Text style={{color: "#919191", fontSize:18}}>
																										{"Nhận mã qua tin nhắn"}
																								</Text>
																						</View>
																				</TouchableOpacity>
		                                </View>
		                            </View>
														</View>
                            {this.renderButtons()}
                            {
                                (this.state.footerText)
                                    ? <View style={{paddingTop:10}}>
                                    <View style={{paddingVertical: 15, borderTopWidth: 1, borderColor:"#e4e4e6"}}>
                                        <OHTouchableText
                                            text={this.state.footerText}
                                            textStyle={{color:"#4d4d4d"}}
                                            touchableText= {this.state.touchableFooterText}
                                            touchableStyle={{color:"#4d4d4d"}}
                                            underlineColor={"#4d4d4d"}
                                            didTouchText = {this.didTouchFooterText}
                                        />
                                    </View>
                                </View>
                                    : null
                            }
                        </View>
                    </View>
                </View>
            </OHModalAlertOTP>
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

module.exports = OHModalAlertOTPView;
