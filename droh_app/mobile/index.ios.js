/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import { Provider } from 'react-redux';
import store from './OHReact/redux/store/Store';
import {
  AppRegistry,
  StyleSheet,
  Text,
  View
} from 'react-native';

var OHRootView = require('./OHReact/screens/OHRootView');
if(!__DEV__) {
  console.log = () => {};
}

export default class DoctorOHPatient extends Component {
    render() {

      console.disableYellowBox = true;

      return (
        <Provider store={store}>
            <OHRootView REACT_COMPONENT = {""} REACT_DEFAULT = {""}/>
        </Provider>
      );
    }
}

const styles = StyleSheet.create({

});

AppRegistry.registerComponent('BasicProject', () => DoctorOHPatient);
