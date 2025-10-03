/**
 * Created by DQV on 01/04/17.
 */
var React = require('react');
var StyleSheet = require('StyleSheet');
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');

import PropTypes from 'prop-types';

var {
	TouchableWithoutFeedback,
	Text,
	View,
	BackHandler,
	TouchableOpacity,
	PixelRatio,
	Platform,
	Image
	} = ReactNative;

var devWidth = Dimensions.get('window').width;
var devHeight = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHPopLayer = createReactClass({
	propTypes: {
		popDef    : PropTypes.object,
	},
	getInitialState : function(){
		return {
			show : true
		};
	},
	componentWillMount: function() {
		var me = this;
		  let {popDef} = me.props;
		  if(popDef && !popDef.onHide && me.state.show){
			  BackHandler.addEventListener('hardwareBackPress', function() {
				  me.hide();
				  return true;
			  });
		  }
	},
	componentWillReceiveProps: function (nextProps) {
		//call when the props is set
		this.setState({
			show : nextProps.isShow
		});
	},

	componentWillUnmount(){
      BackHandler.removeEventListener('hardwareBackPress', ()=>{});
  },

  getDefaultProps: function () {
      return {
          navBarHeight: 0,
      }
  },

	hide : function(){
		this.setState({
			show : false
		});
		if(this.props.popDef.onHide){
			this.props.popDef.onHide(this.props.key);
		}

	},
	onPress : function(){
		if(this.props.popDef.hideable){
			//hide this
			this.hide();
		}
	},
	render : function(){
        console.log('OHPopablePlugin');
		if(!this.state.show){
			return null;
		}
		return (
			<TouchableWithoutFeedback onPress={this.onPress}>
				<View style={[styles.layer, {height: devHeight - (Platform.OS  == "ios" ? 0 : 25) - this.props.navBarHeight}, {backgroundColor : this.props.popDef.layerBgr}]} >
					{this.props.popDef.render()}
				</View>
			</TouchableWithoutFeedback>
		);
	}
});

//var Button = require('./ButtonComponent');

var OHPopablePlugin = {
	_layers : [],

	/**
	 *
	 * @param id
	 * @returns {object} define the popver view render
	 * - key : the id of object, should be unique
	 * - render : the render function, must return a {View} (which can contain some orther {View}s
	 * - hideable : can close when user tap outside or press back (on Android)
	 * - layerBgr : the background color of full screen layer (use 'rgba(r,g,b,a)' if you want to make it alpha)
	 * - onShow : func to call when the render is called (usefull when you want to setup some animation hook)
	 * - onHide : func to call when the popup dismiss
	 * - anim : animation effect, can be ['left','right','top','bottom','center']
	 */
	getBoxDef : function(id,render){
		return {
			key     : id,
			render  : null,
			hideable: true,
			layerBgr:'#000000',
			anim    : '',
			onHide  : null,
			onShow  : null
		};
	},
	showPopup : function(boxDef){

		console.log("[React] showPopup");

		var t = boxDef.onHide;
		boxDef.onHide = ()=>{
			this.hidePopup(boxDef.key);
			if(t){
				t();
			}
		};
		this._layers.push(boxDef);
		this.forceUpdate();
	},
	showYesNoPopup : function(id, title, message, yes, no, onYes, onNo){
		var render = ()=>{
			return (
				<View style={[styles.popupBgrd,{width:devWidth*0.95}]}>
					{title ? (<Text style={styles.popupTitle}>{title}</Text>) : null}
					<View style={styles.popupSpace}/>
					<Text style={styles.popupMessage}>
						{message}
					</Text>
					<View style={styles.popupBottom} >
						<TouchableOpacity onPress = {onNo} style={[styles.popupButton, styles.popupNoButtonBgrd]}>
							<Text style={[styles.popupNoButtonText]}>
								{no}
							</Text>
						</TouchableOpacity>

						<View style={styles.space}/>

						<TouchableOpacity onPress = {onYes} style={[styles.popupButton,styles.popupYesButtonBgrd]}>
								<Text style={[styles.popupYesButtonText]}>
									{yes}
								</Text>
						</TouchableOpacity>
					</View>
				</View>
			);
		};
        this.showContentPopup(id,render);
	},
    showYesNoVerticalPopup: function(id, title, message, yes, no, onYes, onNo){
        var render = this.renderYesNoVerticalPopup(id, title, message, yes, no, onYes, onNo);
        this.showContentPopup(id,render);
    },

	renderYesNoVerticalPopup: function(id, title, message, yes, no, onYes, onNo){
			return (
				<View style={[styles.popupBgrd,{width:devWidth*0.95}]}>
					{title ? (<Text style={styles.popupTitle}>{title}</Text>) : null}
					<View style={styles.popupSpace}/>
					<Text style={styles.popupMessage}>
						{message}
					</Text>
					<View style={styles.popupSpace}/>
					<View>
					</View>
				</View>
			);
	},

    showYesNoDefineContentPopup: function(id, title, renderContent, yes, no, onYes, onNo){
        var render = ()=>{
            return (
                <View style={[styles.popupBgrd,{width:devWidth*0.95}]}>
                    {title ? (<Text style={styles.popupTitle}>{title}</Text>) : null}
                    {renderContent()}
                    <View style={styles.popupSpace}/>
                    <View style={styles.popupBottom} >
                        <TouchableOpacity onPress = {onNo} style={[styles.popupButton, styles.popupNoButtonBgrd]}>
                            <Text style={[styles.popupNoButtonText]}>
                                {no}
                            </Text>
                        </TouchableOpacity>

                        <View style={styles.space}/>

                        <TouchableOpacity onPress = {onYes} style={[styles.popupButton,styles.popupYesButtonBgrd]}>
                            <Text style={[styles.popupYesButtonText]}>
                                {yes}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        };
        this.showContentPopup(id,render);
    },
    showYesDefineContentPopup: function(id, title, renderContent, yes, onYes){

		var render = ()=>{
			return (
				<View style={[styles.popupBgrd,{width:devWidth*0.95}]}>
					{title ? (<Text style={styles.popupTitle}>{title}</Text>) : null}
					{renderContent()}
					<View style={styles.popupSpace}/>
					<View style={styles.popupBottom} >
						<TouchableOpacity onPress = {onYes} style={[styles.popupButton,styles.popupYesButtonBgrd]}>
							<Text style={[styles.popupYesButtonText]}>
								{yes}
							</Text>
						</TouchableOpacity>
					</View>
				</View>
			);
		};
		this.showContentPopup(id,render);
	},

    showYesNoWidthoutBorderBtnPopup: function(id, title, renderContent, yes, no, onYes, onNo){
        var render = ()=>{
            return (
                <View style={[styles.popupBgrd,{width:devWidth*0.95, padding: 10}]}>
                    {title ? (<Text style={styles.popupTitle}>{title}</Text>) : null}
                    {
                        typeof content === "function" ? renderContent(): renderContent
                    }
                    <View style={styles.popupSpace}/>
                    <View style={styles.popupBottom} >
                        <TouchableOpacity onPress = {onNo}  style={{paddingHorizontal: 20, paddingVertical: 10, borderWidth: 0}}>
                            <Text style={{color: '#91929A'}}>
                                {no ? no.toUpperCase() : "BỎ QUA"}
                            </Text>
                        </TouchableOpacity>

                        <View style={styles.space}/>

                        <TouchableOpacity onPress = {onYes} style={{paddingHorizontal: 20, paddingVertical: 10, borderWidth: 0}}>
                            <Text style={{color: '#BA006A'}}>
                                {yes ? yes.toUpperCase() : "ĐỒNG Ý"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        };
        this.showContentPopup(id,render);
    },

    //son
    openPopupCustom: function(popupParamObj){
        let {type, id, title, content, yes, no, onYes, onNo} = popupParamObj;
        /*
        * 1: Normal
        * 2: Dang 2 nut (hang doc)
        * 3: Sub popup
        * 4: No border button
        * */
        if(type == "1"){
            this.showYesNoDefineContentPopup(
                id,
                title,
                content,
                yes,
                no,
                ()=> {
                    this.hidePopup(id);
                    if(onYes)
                        onYes();
                },
                ()=> {
                    this.hidePopup(id);
                    if(onNo)
                        onNo();
                }
            );
        }
        else if(type == "2"){
            this.showYesNoVerticalPopup(
                id,
                title,
                content,
                yes,
                no,
                ()=> {
                    this.hidePopup(id);
                    if(onYes)
                        onYes();
                },
                ()=> {
                    this.hidePopup(id);
                    if(onNo)
                        onNo();
                }
            );
        }
        else if(type == "3"){
            this.showYesDefineContentPopup(
                id,
                title,
                content,
                yes,
                ()=> {
                    this.hidePopup(id);
                    if(onYes)
                        onYes();
                }
            );
        }
        else if(type == "4"){
            this.showYesNoWidthoutBorderBtnPopup(
                id,
                title,
                content,
                yes,
                no,
                ()=> {
                    this.hidePopup(id);
                    if(onYes)
                        onYes();
                },
                ()=> {
                    this.hidePopup(id);
                    if(onNo)
                        onNo();
                }
            );
        }
    },
    showContentPopup: function(id, render){
        this.showPopup({
            key : id,
            render : render,
            height : 0,
            hideable : false,
            layerBgr : 'rgba(50,50,50,0.8)',
            onHide   : ()=>{
                this.hidePopup(id);
            }
        });
    },
	hidePopup : function(key){
		//todo check if this one is the first one
		console.log("hide popup for " + key);

		var obj = this._layers.pop();

		if(obj){
			if(obj.hide){
				obj.hide();
			}
		}

		this.forceUpdate();
	},

	renderPopups : function(type){
		var ls = [];
		for(var i = 0; i < this._layers.length; i ++){
			var obj = this._layers[i];
            let navBarHeight = obj.navBarHeight ? obj.navBarHeight : 0;
			console.log("show popup for " + obj.key);
			if(!((obj.key == "edit group name" || obj.key == "") && type == "moneySource")) {
				//wrap the hide
				ls.push(
					<OHPopLayer navBarHeight={navBarHeight} key={'layer_' + obj.key} isShow={true} popDef={obj}/>
				);
			}
		}
		return ls;
	},

	getPoper : function(){
		return {
			hidePopup       : this.hidePopup,
			showPopup       : this.showPopup,
            showPopupCustom : this.openPopupCustom,
			getBoxDef       : this.getBoxDef
		};
	}
};

var styles = StyleSheet.create({
	layer: {
		position: 'absolute',
		top   : 0,
		left  : 0,
		width : devWidth,
		alignItems : 'center',
		justifyContent : 'center',
	},

	popupBgrd : {
		borderStyle: 'solid',
		borderColor: '#F4F4F4',
		borderWidth: 2,
		borderRadius : 4,
		backgroundColor: '#ffffff',
		//padding : 5
	},

	popupBgrdImg : {
		borderStyle: 'solid',
		borderColor: '#F4F4F4',
		borderWidth: 2,
		borderRadius : 4,
		backgroundColor: '#ffffff',
		padding : 0
	},

	popupTitle : {
		fontSize: 20,
		color : '#B51976',
		fontWeight: 'bold',
	},

	popupImg: {

	},

	popupSpace : {
		height : 10,
		width : 10
	},

	popupMessage : {
		marginLeft : 20,
		marginRight : 20,
		fontSize: 20,
		color : '#3E454E',
		textAlign : 'center'
	},

	popupBottom : {
		borderStyle: 'solid',
		borderColor: '#F4F4F4',
		alignItems:'center',
		justifyContent : 'center',
		height : 50,
		flex:1,
		flexDirection:'row',

	},

	popupBottomImg : {
		alignItems:'center',
		justifyContent : 'center',
		height : 50,
		flex:1,
		flexDirection:'row',

	},

	popupButton : {
		height: 45,
		flexDirection:'column',
		flex : 1,
		justifyContent: 'center',
		alignItems: 'center',
		borderRadius: 5,
		borderStyle: 'solid',
	},
	popupYesButtonBgrd : {
		backgroundColor: '#B51976',
		borderColor : '#B51976',
		marginLeft: 2,
	},
	popupYesButtonBgrdImg : {
		marginLeft: 2,
	},
	popupYesButtonText : {
		color : '#ffffff',
		fontSize: 20

	},
	popupYesButtonTextImg : {
		color : '#B51976',
		fontSize: 20

	},
	popupNoButtonBgrd : {
		backgroundColor: '#ffffff',
		borderColor : '#B51976',
		marginRight: 2,

	},
	popupNoButtonText : {
		color : '#B51976',
		fontSize: 20
	},

});

module.exports = OHPopablePlugin;
