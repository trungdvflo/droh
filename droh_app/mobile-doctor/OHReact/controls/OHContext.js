
'use strict';

var React = require('react');
import {
    Platform,
} from 'react-native';
var ReactNative = require('react-native');
var OHReactToNative = require('../native/OHReactToNative');
var currentActivitys = [];

module.exports = {

    addShowingActivity:function(component){
      currentActivitys.push(component);
    },

    removeShowingActivity:function(component){
      var index = currentActivitys.indexOf(component);
      if (index>=0) {
         currentActivitys.splice(index,1);
      }
    },

    isShowingActivity:function(component){
      return (currentActivitys.indexOf(component)>=0);
    },

    startActivity:function(component, data){
      if(Platform.OS === 'android'){
        this.removeShowingActivity(component);
      }
      OHReactToNative.startReactActivity(component, JSON.stringify(data?data:{}));
    },

    replaceActivity:function(component,newComponent, data){
      var index = currentActivitys.indexOf(component);
      if (index>=0) {
        currentActivitys.splice(index,1);
      }
      index = currentActivitys.indexOf(newComponent);
      if (index>=0) {
        currentActivitys.splice(newComponent,1);
      }
      OHReactToNative.replacePrevious(newComponent, JSON.stringify(data?data:{}));
    },

    finishActivity:function(component,data){
      this.removeShowingActivity(component);
      OHReactToNative.finishActivity(component, JSON.stringify(data?data:{}));
    },

    removeActivity:function(component){
      this.removeShowingActivity(component);
    },

};
