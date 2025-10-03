import React, { PureComponent } from 'react';
import { View, StyleSheet, ART, Text, CameraRoll, TouchableOpacity, Dimensions, PermissionsAndroid, Platform } from 'react-native';
import PropTypes from 'prop-types';

import barcodes from './barcodes';

const { Surface, Shape } = ART;

import { captureRef } from "react-native-view-shot";

var OHConfig = require('../controls/OHConfig');
var OHReactToNative = require('../native/OHReactToNative');
var OHView = require('./OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHBarcode extends PureComponent {
    static propTypes = {
        /* what the barCode stands for */
        value: PropTypes.string,
        /* Select which barcode type to use */
        format: PropTypes.oneOf(Object.keys(barcodes)),
        /* Overide the text that is diplayed */
        text: PropTypes.string,
        /* The width option is the width of a single bar. */
        width: PropTypes.number,
        /* The height of the barcode. */
        height: PropTypes.number,
        /* Set the color of the bars */
        lineColor: PropTypes.string,
        /* Set the color of the text. */
        textColor: PropTypes.string,
        /* Set the background of the barcode. */
        background: PropTypes.string,
        /* Handle error for invalid barcode of selected format */
        onError: PropTypes.func,
        /* Show button allow save to camera */
        saveToCameraRoll: PropTypes.boolean
    };

    static defaultProps = {
        value: undefined,
        format: 'CODE128',
        text: undefined,
        width: 2,
        height: 100,
        lineColor: '#000000',
        textColor: '#000000',
        background: '#ffffff',
        onError: undefined,
        saveToCameraRoll: false
    };

    constructor(props) {
        super(props);
        this.state = {
            bars: [],
            barCodeWidth: 0
        };
    }

    componentWillUpdate(nextProps) {
        if (nextProps.value !== this.props.value) {
            this.update(nextProps);
        }
    }

    componentDidMount() {
        this.update();
    }

    componentDidUpdate() {
        this.update();
    }

    update() {
        const encoder = barcodes[this.props.format];
        const encoded = this.encode(this.props.value, encoder, this.props);

        if (encoded) {
            this.state.bars = this.drawSvgBarCode(encoded, this.props);
            this.state.barCodeWidth = encoded.data.length * this.props.width;
        }
    }

    drawSvgBarCode(encoding, options = {}) {
        const rects = [];
        // binary data of barcode
        const binary = encoding.data;

        let barWidth = 0;
        let x = 0;
        let yFrom = 0;
        // alert(JSON.stringify(options));

        for (let b = 0; b < binary.length; b++) {
            x = b * options.width;
            if (binary[b] === '1') {
                barWidth++;
            } else if (barWidth > 0) {
                rects[rects.length] = this.drawRect(
                    x - options.width * barWidth,
                    yFrom,
                    options.width * barWidth,
                    options.height
                );
                barWidth = 0;
            }
        }

        // Last draw is needed since the barcode ends with 1
        if (barWidth > 0) {
            rects[rects.length] = this.drawRect(
                x - options.width * (barWidth - 1),
                yFrom,
                options.width * barWidth,
                options.height
            );
        }

        return rects;
    }

    drawRect(x, y, width, height) {
        return `M${x},${y}h${width}v${height}h-${width}z`;
    }

    getTotalWidthOfEncodings(encodings) {
        let totalWidth = 0;
        for (let i = 0; i < encodings.length; i++) {
            totalWidth += encodings[i].width;
        }
        return totalWidth;
    }

    // encode() handles the Encoder call and builds the binary string to be rendered
    encode(text, Encoder, options) {
        // Ensure that text is a string
        text = '' + text;

        var encoder;

        try {
            encoder = new Encoder(text, options);
        } catch (error) {
            // If the encoder could not be instantiated, throw error.
            if (this.props.onError) {
                this.props.onError(new Error('Invalid barcode format.'));
                return;
            } else {
                throw new Error('Invalid barcode format.');
            }
        }

        // If the input is not valid for the encoder, throw error.
        if (!encoder.valid()) {
            if (this.props.onError) {
                this.props.onError(new Error('Invalid barcode for selected format.'));
                return;
            } else {
                throw new Error('Invalid barcode for selected format.');
            }
        }

        // Make a request for the binary data (and other infromation) that should be rendered
        // encoded stucture is {
        //  text: 'xxxxx',
        //  data: '110100100001....'
        // }
        var encoded = encoder.encode();

        return encoded;
    }

    onPressSave() {
        setTimeout(()=>{
            captureRef(this.refs.viewRef, {
              format: "jpg",
              quality: 0.8
            })
            .then(
              uri => {
                  console.log("Image saved to", uri)
                  if(Platform.OS === "android") {
                      this.requestCameraPermissionAndroid(uri);
                  } else {
                      this.requestCameraPermissioniOS(uri);
                  }
              }
            );
        },50)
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
              if(Me.ohView != null) {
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
            <View style={{flex: 1, backgroundColor: this.props.background, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center'}}>
                <TouchableOpacity onPress={() => this.onPressSave()} style={{flexDirection: 'row', alignItems: 'center', marginTop: 0, marginBottom: 5, marginRight: 5, padding: 10, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor}}>
                    <Text style={{ color: this.props.textColor, textAlign: 'center' }} >{'Lưu mã về máy'}</Text>
                </TouchableOpacity>
            </View>
        )
    }

    render() {
        this.update();
        const backgroundStyle = {
            backgroundColor: this.props.background
        };
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                <View ref="viewRef" style={[styles.svgContainer, backgroundStyle]}>
                      <View>
                          <Surface height={this.props.height} width={this.state.barCodeWidth}>
                              <Shape d={this.state.bars} fill={this.props.lineColor} />
                          </Surface>
                          {typeof (this.props.text) != 'undefined' &&
                              <Text style={{ color: this.props.textColor, width: this.state.barCodeWidth, textAlign: 'center' }} >{this.props.text}</Text>
                          }
                      </View>
                </View>
                <View>
                    {(this.props.saveToCameraRoll) ? this.renderButtonSave() : null}
                </View>
            </OHView>
        );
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
        alignItems: 'center',
        backgroundColor: 'transparent'
    },
});
