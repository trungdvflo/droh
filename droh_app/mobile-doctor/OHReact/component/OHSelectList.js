'use strict';

var React = require('react');
var ReactNative = require('react-native');

var StyleSheet = require('StyleSheet');

var {
    Image,
    Text,
    TouchableOpacity,
    View,
    Dimensions,
    ScrollView,
} = ReactNative;

var OHConfig = require('../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

var OHListSelect = createReactClass({

    propTypes: {
        value: PropTypes.number,
        text: PropTypes.string,
        list: PropTypes.array,
    },

    getDefaultProps: function() {
        return {
            height: 35,
            width: widthScreen,
            onChangeText: () => {},
        }
    },
    getInitialState: function(){
        return {
          valueSelected: this.props.parameters.valueSelected
        };
    },

    componentWillMount: function() {

    },

    componentDidMount: function() {

    },

    onSelected: function(value, text) {
        this.setState({
        valueSelected: value,
        valueText: text,
        },()=>{
            if(this.props.parameters.onSelected)
                this.props.parameters.onSelected(value,text);
            if(this.props.navigator)
                this.props.navigator.pop();
        });
    },

    renderListItem: function(text, value, last) {
        return(
            <View key={"v1" + value} style={{flexDirection: 'row', alignItems:'center', justifyContent: 'center', backgroundColor: 'white', paddingVertical: 10, borderBottomWidth: last ? 0 : 1, borderColor: OHConfig.borderColor}}>
                <TouchableOpacity
                    key={"touch" + value}
                    style={[styles.listItem, {paddingVertical: 10, paddingLeft: OHConfig.marginHorizontalApp}]}
                    onPress={() => this.onSelected(value, text)}>
                    <Text style={styles.textTitle}>{text}</Text>
                    {
                        (this.state.valueSelected == value)?
                            <Image
                                source={require('../image/system/tick.png')}
                                style={[styles.iconChecked, {height: this.props.height * 0.4, width: this.props.height * 0.4}]} />
                        : null
                    }
                </TouchableOpacity>
            </View>
        )
    },

    renderList: function() {
        var listItem = [];
        let list = this.props.parameters.list;
        for(var i in list) {
            let item=list[i];
            listItem.push(this.renderListItem(item.text, item.value, ((parseInt(i)+1) == list.length)?true:false));
        }
        return listItem;
    },

    render:function() {
        return (
            <ScrollView style={{flex: 1, backgroundColor: 'white'}}>
                <View style={this.props.style?this.props.style:styles.container}>
                    {this.renderList()}
                </View>
            </ScrollView>
        );
    },
});

var styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
        borderBottomWidth:1,
        borderColor: OHConfig.borderColor,
    },

    listItem:{
        flexDirection: 'row',
        alignItems:'center',
        justifyContent: 'center',
        backgroundColor: 'white'
    },

    textTitle:{
        flex:1,
        color: OHConfig.textColor,
        fontSize: 16
    },

    iconChecked: {
        resizeMode: 'contain',
        marginRight: 10,
    },
});
module.exports = OHListSelect;
