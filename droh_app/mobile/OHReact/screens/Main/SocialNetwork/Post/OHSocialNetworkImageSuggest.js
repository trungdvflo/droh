import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Text,
  ScrollView,
  FlatList,
  Image,
  CameraRoll,
  Platform
} from 'react-native';

var OHConfig = require('../../../../controls/OHConfig');
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { SocialNetworkAction } from '../../../../redux/action/index';
import AsyncStorage from '@react-native-community/async-storage';
var OHModel = require('../../../../controls/OHModel');
var OHView = require('../../../../component/OHView');
var OHContext = require('../../../../controls/OHContext');
var createReactClass = require('create-react-class');
var OHSocialNetworkImageSuggest = createReactClass({

  getInitialState: function () {
    this.storageSuggestImage = {}
    return {
      isSuggested: false,
      images: [],
    };
  },

  componentDidMount: function () {
    this.getPhotoInCameraRoll();
  },

  async getPhotoInCameraRoll() {
    let result = await AsyncStorage.getItem('SUGGEST_NEW_IMAGE');
    if (result == null) {
      let camParam = Platform.OS === 'ios' ? { first: 8, assetType: "Photos", groupTypes: 'All' } : { first: 8, assetType: "Photos" };
      CameraRoll.getPhotos(camParam).then(async (data) => {
        var d = new Date();
        var time = d.getTime();
        var isBool = data.edges[0] ? data.edges[0].node.timestamp <= (time - 3 * 86400 * 1000) : false
        var nearestSuggestValue = {
          "status": isBool,
          "timestamp": data.edges[0] ? data.edges[0].node.timestamp : -1
        }
        this.storageSuggestImage = nearestSuggestValue
        await AsyncStorage.setItem("SUGGEST_NEW_IMAGE", JSON.stringify(nearestSuggestValue));
        this.setState({
          images: data.edges,
          isSuggested: isBool
        });
      }).catch(err => {
        console.log(err);
      })
    } else {
      result = JSON.parse(result);
      if (result.status == false) {
        let camParam = Platform.OS === 'ios' ? { first: 8, assetType: "Photos", groupTypes: 'All' } : { first: 8, assetType: "Photos" };
        CameraRoll.getPhotos(camParam).then(async (data) => {
          var d = new Date();
          var time = d.getTime();
          var isBool = false;
          if (data.edges[0]) {
            if (data.edges[0].node.timestamp > result.timestamp && result.timestamp != -1) {
              isBool = data.edges[0].node.timestamp <= (time - 3 * 86400 * 1000)
            }
          }
          var nearestSuggestValue = {
            "status": isBool,
            "timestamp": data.edges[0] ? data.edges[0].node.timestamp : -1
          }
          this.storageSuggestImage = nearestSuggestValue
          await AsyncStorage.setItem("SUGGEST_NEW_IMAGE", JSON.stringify(nearestSuggestValue));
          this.setState({
            images: data.edges,
            isSuggested: isBool
          });
        }).catch(err => {
          console.log(err);
        })
      } else {
        let camParam = Platform.OS === 'ios' ? { first: 8, assetType: "Photos", groupTypes: 'All' } : { first: 8, assetType: "Photos" };
        CameraRoll.getPhotos(camParam).then(async (data) => {
          var d = new Date();
          var time = d.getTime();
          var isBool = data.edges[0] ? data.edges[0].node.timestamp <= (time - 3 * 86400 * 1000) : false
          var nearestSuggestValue = {
            "status": isBool,
            "timestamp": data.edges[0] ? data.edges[0].node.timestamp : -1
          }
          this.storageSuggestImage = nearestSuggestValue
          await AsyncStorage.setItem("SUGGEST_NEW_IMAGE", JSON.stringify(nearestSuggestValue));
          this.setState({
            images: data.edges,
            isSuggested: isBool
          });
        }).catch(err => {
          console.log(err);
        })
      }
    }
  },

  onSelectImage: function (item) {
    var Me = this;
    OHModel.getDatabaseUserInfo((username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) => {
      if (firstname && firstname != "" && lastname && lastname != "") {
        var data = {
          imageSelected: item
        }
        OHContext.startActivity("OHSocialNetworkPostRoot", data);
      } else {
        Me.ohView.showAlert(
          "Thông báo",
          "Thông tin cá nhân của bạn chưa được cập nhật. Hãy cập nhật để tiếp tục.",
          ["ĐỒNG Ý", "HỦY"],
          (selectedIndex) => {
            if (selectedIndex == 0) {
              OHContext.startActivity("OHAccountUserInfoRoot", {});
            } else {

            }
          }
        );
      }
    });
  },

  onDismissSuggest: function () {
    const { SocialNetworkAction } = this.props;
    this.setState({
      isSuggested: false
    });
    SocialNetworkAction.delImageSuggestSaga();
    this.storageSuggestImage.status = false
    // AsyncStorage.setItem("SUGGEST_NEW_IMAGE", JSON.stringify(this.storageSuggestImage));
  },

  render() {
    const { isSuggested, images } = this.state;
    return !isSuggested ? null : (
      <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false}>
        <View style={{ height: 120 }}>
          <View style={{ marginHorizontal: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: OHConfig.secondTextColor }}>{'Đăng ngay ảnh mới của bạn'}</Text>
            <TouchableOpacity onPress={() => this.onDismissSuggest()}>
              <Image style={{ height: 14, width: 14, tintColor: OHConfig.secondTextColor }} source={require('../../../../image/system/ic_close_alertbar.png')} />
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal={true}
            style={{ height: 100, paddingLeft: 10 }}
            data={images}
            keyExtractor={(item, index) => (index + item.node.timestamp)}
            renderItem={({ item }) =>
              <TouchableWithoutFeedback onPress={this.onSelectImage.bind(null, item.node.image)}>
                <Image style={styles.image} source={{ uri: item.node.image.uri }} />
              </TouchableWithoutFeedback>}
          />
        </View>
      </OHView>
    );
  }
});

const styles = StyleSheet.create({
  image: {
    width: 80,
    height: 80,
    marginRight: 10,
    borderWidth: 4,
    borderColor: 'white'
  },
});
// reducer
const mapStateToProps = state => ({
  SocialNetworkReducer: state.SocialNetworkReducer
});
// action
const mapDispatchToProps = dispatch => ({
  SocialNetworkAction: bindActionCreators(SocialNetworkAction, dispatch),
});

const OHSocialNetworkImageSuggestSaga = connect(mapStateToProps, mapDispatchToProps)(OHSocialNetworkImageSuggest);
module.exports = OHSocialNetworkImageSuggestSaga;
AppRegistry.registerComponent('OHSocialNetworkImageSuggest', () => OHSocialNetworkImageSuggestSaga);
