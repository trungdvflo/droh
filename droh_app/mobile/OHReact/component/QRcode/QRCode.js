import React, { PureComponent } from 'react'
import { Image as RNImage, View, StyleSheet, Text, CameraRoll, TouchableOpacity, Dimensions, PermissionsAndroid, Platform } from 'react-native'
import PropTypes from 'prop-types'
import Svg, { Defs, G, Rect, Path, Image, ClipPath } from 'react-native-svg'
import genMatrix from './genMatrix'

import { captureRef } from "react-native-view-shot";

var OHConfig = require('../../controls/OHConfig');
var OHReactToNative = require('../../native/OHReactToNative');
var OHView = require('../OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

const DEFAULT_SIZE = 100
const DEFAULT_BG_COLOR = 'white'

/**
 * A simple component for displaying QR Code using svg
 */
export default class QRCode extends PureComponent {
  static propTypes = {
    /* what the qr code stands for */
    value: PropTypes.string,
    /* the whole component size */
    size: PropTypes.number,
    /* the color of the cell */
    color: PropTypes.string,
    /* the color of the background */
    backgroundColor: PropTypes.string,
    /* an image source object. example {uri: 'base64string'} or {require('pathToImage')} */
    logo: RNImage.propTypes.source,
    /* logo size in pixels */
    logoSize: PropTypes.number,
    /* the logo gets a filled rectangular background with this color. Use 'transparent'
         if your logo already has its own backdrop. Default = same as backgroundColor */
    logoBackgroundColor: PropTypes.string,
    /* logo's distance to its wrapper */
    logoMargin: PropTypes.number,
    /* the border-radius of logo image */
    logoBorderRadius: PropTypes.number,
    /* get svg ref for further usage */
    getRef: PropTypes.func,
    /* error correction level */
    ecl: PropTypes.oneOf(['L', 'M', 'Q', 'H']),
    /* Callback function that's called in case if any errors
     * appeared during the process of code generating.
     * Error object is passed to the callback.
     */
    onError: PropTypes,
    /* Show button allow save to camera */
    saveToCameraRoll: PropTypes.boolean,
    /* Overide the text that is diplayed */
    text: PropTypes.string
  };
  static defaultProps = {
    value: 'This is a QR Code.',
    size: DEFAULT_SIZE,
    color: 'black',
    backgroundColor: DEFAULT_BG_COLOR,
    logoSize: DEFAULT_SIZE * 0.2,
    logoBackgroundColor: DEFAULT_BG_COLOR,
    logoMargin: 2,
    logoBorderRadius: 0,
    ecl: 'M',
    onError: undefined,
    saveToCameraRoll: false,
    text: undefined
  };
  constructor(props) {
    super(props)
    this._matrix = null
    this._cellSize = null
    this._path = null
    this.setMatrix(props)
  }
  componentWillUpdate(nextProps) {
    // if value has changed, re-setMatrix
    if (nextProps.value !== this.props.value || nextProps.size !== this.props.size) {
      this.setMatrix(nextProps)
    }
  }
  /* calculate the size of the cell and draw the path */
  setMatrix(props) {
    const { value, size, ecl, onError } = props
    try {
      this._matrix = genMatrix(value, ecl)
      this._cellSize = size / this._matrix.length
      this._path = this.transformMatrixIntoPath()
    } catch (error) {
      if (onError && typeof onError === 'function') {
        onError(error)
      } else {
        // Pass the error when no handler presented
        throw error
      }
    }
  }
  /* project the matrix into path draw */
  transformMatrixIntoPath() {
    const matrix = this._matrix
    const cellSize = this._cellSize
    // adjust origin
    let d = ''
    matrix.forEach((row, i) => {
      let needDraw = false
      row.forEach((column, j) => {
        if (column) {
          if (!needDraw) {
            d += `M${cellSize * j} ${cellSize / 2 + cellSize * i} `
            needDraw = true
          }
          if (needDraw && j === matrix.length - 1) {
            d += `L${cellSize * (j + 1)} ${cellSize / 2 + cellSize * i} `
          }
        } else {
          if (needDraw) {
            d += `L${cellSize * j} ${cellSize / 2 + cellSize * i} `
            needDraw = false
          }
        }
      })
    })
    return d
  }

  onPressSave() {
    setTimeout(() => {
      captureRef(this.refs.viewRef, {
        format: "jpg",
        quality: 0.8
      })
        .then(
          uri => {
            console.log("Image saved to", uri)
            if (Platform.OS === "android") {
              this.requestCameraPermissionAndroid(uri);
            } else {
              this.requestCameraPermissioniOS(uri);
            }
          }
        );
    }, 50)
  }

  async requestCameraPermissionAndroid(uri) {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          'title': 'Không có quyền truy cập',
          'message': 'Bạn chưa cấp quyền truy cập bộ nhớ máy'
        }
      )
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log("You can use the camera")
        this.saveCameraRoll(uri);
      } else {
        console.log("Camera permission denied")
      }
    } catch (err) {
      console.warn(err)
    }
  }

  requestCameraPermissioniOS(uri) {
    OHReactToNative.checkPhotoEnabled((resultPhoto) => {
      if (resultPhoto) {
        this.saveCameraRoll(uri);
      } else {
        if (this.ohView) {
                    this.ohView.showAlert(
            "Thông báo",
            "Bạn chưa mở quyền truy cập Photo. Hãy vào cài đặt để bật tính năng này.",
            ["CÀI ĐẶT", "HỦY"],
            (selectedIndex) => {
              if (selectedIndex == 0) {
                OHReactToNative.gotoSettingPermission();
              }
            }
          );
        }
      }
    });
  }

  saveCameraRoll(uri) {
    var Me = this;
    CameraRoll.saveToCameraRoll(uri)
      .then(() => {
        if (Me.ohView != null) {
          Me.ohView.showAlertView(
            "Thành công",
            "Lưu mã thành công!",
            ["ĐỒNG Ý"],
            (selectedIndex) => {

            },
            false,
            null,
            true
          );
        }
      })
      .catch(err => console.log('err:', err))
  }

  renderButtonSave() {
    return (
      <View style={{ flex: 1, backgroundColor: this.props.backgroundColor, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>
        <TouchableOpacity onPress={() => this.onPressSave()} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 0, marginBottom: 5, marginRight: 5, padding: 10, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor }}>
          <Text style={{ color: this.props.color, textAlign: 'center' }} >{'Lưu mã về máy'}</Text>
        </TouchableOpacity>
      </View>
    )
  }

  render() {
    const {
      getRef, size, color, backgroundColor,
      logo, logoSize, logoMargin, logoBackgroundColor, logoBorderRadius
    } = this.props

    const logoPosition = size / 2 - logoSize / 2 - logoMargin
    const logoWrapperSize = logoSize + logoMargin * 2
    const logoWrapperBorderRadius = logoBorderRadius + (logoBorderRadius && logoMargin)

    return (
      <OHView ref={ref => { this.ohView = ref; }} style={[styles.containerSub, { backgroundColor: backgroundColor }]}>
        <View ref="viewRef" style={[styles.svgContainer, { backgroundColor: backgroundColor }]}>
          <View style={{flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <Svg ref={getRef} width={size} height={size}>
              <Defs>
                <ClipPath id='clip-wrapper'>
                  <Rect
                    width={logoWrapperSize}
                    height={logoWrapperSize}
                    rx={logoWrapperBorderRadius}
                    ry={logoWrapperBorderRadius}
                  />
                </ClipPath>
                <ClipPath id='clip-logo'>
                  <Rect
                    width={logoSize}
                    height={logoSize}
                    rx={logoBorderRadius}
                    ry={logoBorderRadius}
                  />
                </ClipPath>
              </Defs>
              <Rect
                width={size}
                height={size}
                fill={backgroundColor}
              />
              {this._path && this._cellSize && (
                <Path
                  d={this._path}
                  stroke={color}
                  strokeWidth={this._cellSize}
                />
              )}
              {logo && (
                <G x={logoPosition} y={logoPosition}>
                  <Rect
                    width={logoWrapperSize}
                    height={logoWrapperSize}
                    fill={logoBackgroundColor}
                    clipPath='url(#clip-wrapper)'
                  />
                  <G x={logoMargin} y={logoMargin}>
                    <Image
                      width={logoSize}
                      height={logoSize}
                      preserveAspectRatio='xMidYMid slice'
                      href={logo}
                      clipPath='url(#clip-logo)'
                    />
                  </G>
                </G>
              )}
            </Svg>
            {typeof (this.props.text) != 'undefined' &&
              <Text style={{ color: this.props.color, textAlign: 'center' }} >{this.props.text}</Text>
            }
          </View>
        </View>
        <View>
          {(this.props.saveToCameraRoll) ? this.renderButtonSave() : null}
        </View>
      </OHView >
    )
  }
}

const styles = StyleSheet.create({
  svgContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10
  },
  containerSub: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center'
  }
});