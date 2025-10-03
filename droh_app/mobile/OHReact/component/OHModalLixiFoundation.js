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
	ScrollView
} = ReactNative;
var OHModal = require("./OHModal");
var OHTouchableText = require("./OHTouchableText");
var TimerMixin = require('react-timer-mixin');
var OHConfig = require("../controls/OHConfig");

var createReactClass = require('create-react-class');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var defaultAligntments = "right";
var defaultHeaderImageStyle = {width: widthScreen - 40, height: (widthScreen - 40) / 2, borderRadius: 5};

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

var OHModalLixiFoundation = createReactClass({

    mixins: [TimerMixin],

		hintMoneyFoundition: [
				{ id: 0, text: '20,000đ', value: 20000 },
				{ id: 1, text: '50,000đ', value: 50000 },
				{ id: 2, text: '100,000đ', value: 100000 }
		],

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
            headerImageStyle: {width: widthScreen - 40, height: (widthScreen - 40) / 2, borderRadius: 5},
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
						valueSeleted: 20000,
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
	            alignItems: "flex-start",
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

    didSelectButtonIndex: function(index, valueSeleted) {
				if(this.state.isDismissWhenPress) {
						this.dismiss(() => {
		            if (this.props.alertViewDidSelectButtonIndexValue) {
		                this.props.alertViewDidSelectButtonIndexValue(index, valueSeleted);
		            }
		        });
				} else {
						if (this.props.alertViewDidSelectButtonIndexValue) {
								this.props.alertViewDidSelectButtonIndexValue(index, valueSeleted);
						}
				}
    },

    didTouchFooterText: function() {
        if (this.props.alertViewDidTouchFooterText) {
            this.props.alertViewDidTouchFooterText();
        }
    },

		onPressHintMoney: function (value) {
				this.setState({
						valueSeleted: value
				});
    },

		renderHintMoneyItem: function(text, value, last, positionItem) {
        return (
            <View key={"hintMoney" + positionItem} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => this.onPressHintMoney(value)} style={{ height: 40, width: ((widthScreen - 40) - 60) / 3, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: (this.state.valueSeleted === value) ? '#DE4C4A' : '#4d4d4d'}}>
                    <Text style={{ color: ((this.state.valueSeleted === value) ? '#DE4C4A' : 'black'), fontSize: 16, textAlign: 'center'}}>{text}</Text>
                </TouchableOpacity>
            </View>
        );
    },

		renderHintMoney: function() {

				var marginRight = this.state.marginRight;

        let view = [];
        for(var i = 0 ; i < this.hintMoneyFoundition.length ; i++) {
            view.push(this.renderHintMoneyItem(this.hintMoneyFoundition[i].text, this.hintMoneyFoundition[i].value, i == (this.hintMoneyFoundition.length - 1), i))
        }

        return (
            <View style={{ flexDirection: 'row', marginRight: marginRight, justifyContent: 'space-between', marginHorizontal: 0 }}>
                {view}
            </View>
        );
    },

    renderButtons: function() {
        if (this.state.buttonTitles && this.state.buttonTitles.length > 0) {
            var buttons = [];

            for (var i = 0; i < this.state.buttonTitles.length; i++) {
                let index = i;
                var button = (
                    <TouchableOpacity key={i} onPress={() => this.didSelectButtonIndex(index, this.state.valueSeleted)}>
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
                <View style={{paddingHorizontal: 20}}>
                    <View style={{borderRadius: 5, width: widthScreen - 40, backgroundColor: "white"}}>
                        {
                            (this.state.headerImage)
                                ? (
                                <Image source={this.state.headerImage} style={this.state.headerImageStyle}/>
                            )
                                : null
                        }
                        <View style={{padding: 15}}>
                            <View style={{alignItems: this.state.alignItems}}>
                                <View style={{paddingVertical: 10}}>
                                    {
                                        (this.state.title != null && this.state.title.length > 0)
                                            ? 	<View style={{paddingBottom: 10}}>
                                            <Text style={{fontSize:22, color: OHConfig.OHColor}}>
                                                {this.state.title}
                                            </Text>
                                        </View>
                                            : 	null
                                    }
																		<Text style={{fontSize: 18, color: "#4d4d4d"}}>
                                        {this.state.message}
                                    </Text>
                                </View>
                            </View>
														<View style={{ height: 40, marginBottom: 5 }}>
																{this.renderHintMoney()}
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

module.exports = OHModalLixiFoundation;
