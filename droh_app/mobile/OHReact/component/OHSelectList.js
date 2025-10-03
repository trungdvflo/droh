'use strict';

var React = require('react');
var ReactNative = require('react-native');

var {
  Image,
  Text,
  Platform,
  TouchableOpacity,
  Animated,
  ToastAndroid,
  LayoutAnimation,
  View,
  Dimensions,
  Modal,
  ScrollView,
  TextInput
} = ReactNative;

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

import PropTypes from 'prop-types';
import OHModel from '../controls/OHModel';
var OHConfig = require('../controls/OHConfig');
var StyleSheet = require('StyleSheet');

var createReactClass = require('create-react-class');

var OHListSelect = createReactClass({

  bkList: [],

  propTypes: {
    value: PropTypes.number,
    text: PropTypes.string,
    list: PropTypes.array,
  },

  getDefaultProps: function () {
    return {
      height: 35,
      width: widthScreen,

    }
  },
  getInitialState: function () {
    return {
      modalVisible: false,
      valueSelected: this.props.parameters.valueSelected,
      listData: this.props.parameters.list,
      textFilter: ''
    };
  },

  componentWillReceiveProps: function (newProps) {

  },

  componentWillMount: function () {
    this.bkList = this.state.listData;
  },

  componentDidMount() {

  },

  onFilter: function (text) {
    let searchText = text;
    searchText = OHModel.removeDiacritics(searchText);

    let listNew = [];
    let listData = this.bkList;
    for (let i = 0; i < listData.length; i++) {
      let fullText = listData[i].text;
      fullText = OHModel.removeDiacritics(fullText);
      
      if (fullText.search(searchText) > -1) {
        listNew.push(listData[i]);
      }
    }
    this.setState({
      textFilter: text,
      listData: listNew
    });
  },

  setModalVisible(visible) {
    this.setState({ modalVisible: visible });
  },

  onSelected: function (value, text) {
    this.props.parameters.onSelected(value, text);
    this.setState({
      valueSelected: value,
      valueText: text,
    });
    this.props.navigator.pop();
  },

  renderListItem: function (text, value, last) {
    return (
      <View key={"v1" + value} style={{ width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, paddingVertical: 10, borderBottomWidth: (last) ? 0 : 1, borderColor: '#ccc', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity key={"to1" + value} style={{ width: widthScreen - OHConfig.marginHorizontalApp * 2, paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} onPress={() => this.onSelected(value, text)}>
          <Text style={{ width: (widthScreen - (OHConfig.marginHorizontalApp * 2) - 15), fontSize: 16 }} key={"t1" + value}>{text}</Text>
          <View key={"v" + value}>
            {(this.state.valueSelected == value) ?
              <Image key={"i1" + value} source={require('../image/system/tick.png')} style={[styles.next, { height: 15, width: 15 }]} />
              : null
            }
          </View>
        </TouchableOpacity>
      </View>
    )
  },

  renderList: function () {
    let listData = this.state.listData;
    var listItem = [];
    var count = 0;
    for (var i in listData) {
      count++;
      if (count == listData.length) {
        var item = this.renderListItem(listData[i].text, listData[i].value, true);
        listItem.push(item);
      } else {
        var item = (this.renderListItem(listData[i].text, listData[i].value, false));
        listItem.push(item);
      }
    }
    return (
      <ScrollView>
        {listItem}
      </ScrollView>
    )
  },

  renderFilter: function () {
    return (
      <View style={{ width: widthScreen, minHeight: 50, borderColor: OHConfig.borderColor, borderBottomWidth: 1  }}>
        <TextInput
          underlineColorAndroid={'transparent'}
          placeholder={'Tìm kiếm'}
          maxLength={100}
          style={{ height: 40, paddingHorizontal: 10, marginHorizontal: 10, marginVertical: 15, backgroundColor: OHConfig.backgroundColor, borderRadius: 5 }}
          onChangeText={(text) => this.onFilter(text)}
          value={this.state.textFilter} />
      </View>
    );
  },

  render: function () {
    return (
      <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white' }}>
        {this.renderFilter()}
        {this.renderList()}
      </View>
    );
  }

});

var styles = StyleSheet.create({
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    resizeMode: 'contain',
    marginRight: 5,
  },
  viewValue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textValue: {
    color: '#919191',
  },
  next: {
    alignItems: 'center',
    justifyContent: 'center',
    resizeMode: 'contain'
  },
});
module.exports = OHListSelect;
