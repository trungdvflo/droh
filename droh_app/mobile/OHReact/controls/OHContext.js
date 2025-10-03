
'use strict';

var React = require('react');
var ReactNative = require('react-native');
var OHReactToNative = require('../native/OHReactToNative');

module.exports = {

    currentActivitys:[],

    addShowingActivity:function(component){
      this.currentActivitys.push(component);
    },

    removeShowingActivity:function(component){
      var index=this.currentActivitys.indexOf(component);
      if (index>=0) {
        this.currentActivitys.splice(index,1);
      }
    },

    isShowingActivity:function(component){
      return (this.currentActivitys.indexOf(component)>=0);
    },

    startActivity:function(component, data){
      this.removeShowingActivity(component);
      OHReactToNative.startReactActivity(component, JSON.stringify(data?data:{}));
    },

    finishActivity:function(component,data){
      this.removeShowingActivity(component);
      OHReactToNative.finishActivity(component, JSON.stringify(data?data:{}));
    },

    removeActivity:function(component){
      this.removeShowingActivity(component);
    },

};
