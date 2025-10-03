import React from 'react';
import {
  AppRegistry,
  StyleSheet,
  View,
} from 'react-native';

import PropTypes from 'prop-types';

var createReactClass = require('create-react-class');

const propTypes = {
  children: PropTypes.node.isRequired
};

var OHMapCallOut = createReactClass({

  getDefaultProps: function () {
    return {
      style: {},
      bubbleStyle: {},
      arrowStyle: {}
    }
  },

  render() {
    return (
      <View style={[styles.container, this.props.style]}>
        <View style={[styles.bubble, this.props.bubbleStyle]}>
          <View style={styles.amount}>
            {this.props.children}
          </View>
        </View>
        <View style={styles.arrowBorder} />
        <View style={[styles.arrow, this.props.arrowStyle]} />
      </View>
    );
  }
});

OHMapCallOut.propTypes = propTypes;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    alignSelf: 'flex-start'
  },
  bubble: {
    width: 300,
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: '#1BB9EF',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 6,
    borderColor: '#fff',
    borderWidth: 1,
  },
  amount: {
    flex: 1
  },
  arrow: {
    backgroundColor: 'transparent',
    borderWidth: 16,
    borderColor: 'transparent',
    borderTopColor: '#1BB9EF',
    alignSelf: 'center',
    marginTop: -32,
    marginBottom: -15,  // Space between Arrow bubble & Pin marker
  },
  arrowBorder: {
    backgroundColor: 'transparent',
    borderWidth: 16,
    borderColor: 'transparent',
    borderTopColor: '#aaaaaa',
    alignSelf: 'center',
    marginTop: -1,
  },
});

module.exports = OHMapCallOut;
AppRegistry.registerComponent('OHMapCallOut', () => OHMapCallOut);
