import React from 'react';
import {
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Image,
  ViewPropTypes
} from 'react-native';

var ImagePicker = require('react-native-image-picker');

var options = {
  title: 'Gửi ảnh',
  maxWidth: 768,
  maxHeight: 1080,
  allowsEditing: false,
  rotation: 0,
  storageOptions: {
    skipBackup: true,
    path: 'images'
  }
};

import PropTypes from 'prop-types';

export default class OHChatCustomActions extends React.Component {
  constructor(props) {
    super(props);
    this._images = [];
    this.state = {
      imageBase64: null,
    };
    this.onActionsPress = this.onActionsPress.bind(this);
    this.selectImages = this.selectImages.bind(this);
  }

  setImages(images) {
    this._images = images;
  }

  getImages() {
    return this._images;
  }

  onActionsPress() {
    ImagePicker.showImagePicker(options, (response) => {
        console.log("[React] response image: " + response);
        if (response.data) {
            this.setState({
              imageBase64: 'data:image/png;base64,' + response.data
            });
            this.sendImage(this.state.imageBase64);
        }
    });
  }

  sendImage(imageBase64) {
    // const images = this.state.imageBase64.map((image) => {
    //   return {
    //     image: image.uri,
    //   };
    // });
    var images = {
        image: imageBase64,
    }
    this.props.onSend(images);
  }

  selectImages(images) {
    this.setImages(images);
  }

  renderIcon() {
    if (this.props.icon) {
      return this.props.icon();
    }
    return (
      <View
        style={[styles.wrapper, this.props.wrapperStyle]}
      >
        <Image style={{width: 26, height: 26, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/chat/ic_picture_circle.png')} />
      </View>
    );
  }

  render() {
    return (
      <TouchableOpacity
        style={[styles.container, this.props.containerStyle]}
        onPress={this.onActionsPress}
      >
        {this.renderIcon()}
      </TouchableOpacity>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    width: 26,
    height: 26,
    marginLeft: 10,
    marginBottom: 10,
  },
  wrapper: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  },
  iconText: {
    color: '#b2b2b2',
    fontWeight: 'bold',
    fontSize: 16,
    backgroundColor: 'transparent',
    textAlign: 'center',
  },
});

OHChatCustomActions.contextTypes = {
  actionSheet: PropTypes.func,
};

OHChatCustomActions.defaultProps = {
  onSend: () => {},
  options: {},
  icon: null,
  containerStyle: {},
  wrapperStyle: {},
  iconTextStyle: {},
};

OHChatCustomActions.propTypes = {
  onSend: PropTypes.func,
  options: PropTypes.object,
  icon: PropTypes.func,
  containerStyle: ViewPropTypes.style,
  wrapperStyle: ViewPropTypes.style,
  iconTextStyle: Text.propTypes.style,
};
