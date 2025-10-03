/**
 * Created by Hieu Le
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    ImageBackground
} from 'react-native';

var OHConfig = require('../../../../controls/OHConfig');
var OHView = require('../../../../component/OHView');
import Icon from 'react-native-vector-icons/FontAwesome';
var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');

var OHSNPhotoCard = createReactClass({

  mixins: [TimerMixin],

  getInitialState: function() {
		return {
			imagesSelected: this.props.imagesSelected,
		};
  },

  componentWillMount: function() {
  },

  componentDidMount: function() {

  },

  shouldComponentUpdate: function(nextProps, nextState) {
    return this.state.imagesSelected !== nextState.imagesSelected
  },

  componentWillReceiveProps: function(nextProps) {
    this.setState({
      imagesSelected: nextProps.imagesSelected
    })
  },

  onPressRemove: function(i) {
    this.props.removeImage(i);
  },

  render() {
    let data = this.state.imagesSelected
		return data.length>0 ? (
      <View style={{height:82, margin:10}}>
        <ScrollView
            // contentContainerStyle={{height:100, padding:10}}
            horizontal={true}>
            {/* {   data.length < 4 &&
                <View style={[styles.cardSection, {marginHorizontal:10, width:150}]}>
                    <Icon name='plus' size={20} style={{paddingLeft: 10, backgroundColor: 'transparent'}}/>
                </View>
            } */}
        {   data.map((item, i) => {
            return item.path ? (
                <View key={i + item.path} style={[styles.cardSection, {marginRight:10,  marginLeft: (i == 0 && data.length == 4) ? 10 : null}]}>
                    <ImageBackground style={styles.imageAttachment} source={{ uri: item.path }}>
                        <TouchableOpacity
                            onPress={() => this.onPressRemove(i)}
                            style={{alignSelf:'flex-end', padding:6}}
                            >
                            <Icon name='times-circle' color={'#F96268'} size={20} style={{paddingLeft: 10, backgroundColor: 'transparent'}}/>
                        </TouchableOpacity>
                    </ImageBackground>
                </View>
              ) : (
                <View key={i+item} style={[styles.cardSection, {marginRight:10,  marginLeft: (i == 0 && data.length == 4) ? 10 : null}]}>
                  <ImageBackground style={styles.imageAttachment} source={{ uri: item.uri }}>
                      <TouchableOpacity
                          onPress={() => this.onPressRemove(i)}
                          style={{alignSelf:'flex-end', padding:6}}
                          >
                          <Icon name='times-circle' color={'#F96268'} size={20} style={{paddingLeft: 10, backgroundColor: 'transparent'}}/>
                      </TouchableOpacity>
                  </ImageBackground>
                </View>)
              })
        }
        </ScrollView>
      </View>
    ) : null
  },
});

const styles = StyleSheet.create({
  cardSection: {
    backgroundColor:'white',
    borderWidth:1,
    borderColor:OHConfig.borderColor,
    justifyContent:'center',
    alignItems:'center',
    height: 82
  },
  imageAttachment: {
    height: 80,
    width: 80,
  },
});

module.exports = OHSNPhotoCard;
AppRegistry.registerComponent('OHSNPhotoCard', () => OHSNPhotoCard);
