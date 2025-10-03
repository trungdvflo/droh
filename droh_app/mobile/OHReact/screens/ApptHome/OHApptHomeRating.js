import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    Image,
    Dimensions,
    ScrollView,
    Keyboard,
    TouchableOpacity
} from 'react-native';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import OHInputText from '../../component/OHInputText';
import StarRating from 'react-native-star-rating';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import NetInfo from "@react-native-community/netinfo";

var ImagePicker = require('react-native-image-picker');

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var options = {
    title: 'Chọn ảnh',
    rotation: 0,
    quality: 0.5,
    storageOptions: {
        skipBackup: true,
        path: 'images'
    }
};

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHome extends Component {
    constructor(props) {
        super(props);

        this.lastTime = 0;
        this.starValue = 'Rất tốt!';    // 1 Chưa tốt, 2 tạm được, 3 tốt, 4 rất tốt, 5 xuất sắc

        this.state = {
            images: [],
            starCount: 5,
            order: '',
            name: '',
            avatar: ''
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_RATING);
        tracker.trackScreenView('Lấy máu tại nhà - Đánh giá nhân viên lấy máu');
        //---------------------------------------------------------------------------

        let shipper = this.props.parameters.shipper ? this.props.parameters.shipper : null;
        if (shipper && shipper.shipper_info) {
            this.setState({
                order: shipper.order ? shipper.order : '',
                name: OHModel.getFullName(shipper.shipper_info),
                avatar: (shipper.shipper_info.avatar && shipper.shipper_info.avatar.url) ? shipper.shipper_info.avatar.url : ''
            });
        }
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    onStarRatingPress = (rating) => {
        this.setState({
            starCount: rating
        });
    }

    _getStarValue = (starCount) => {
        var value = 'Rất tốt!';
        if (starCount == 1) {
            value = 'Chưa tốt!';
        } else if (starCount == 2) {
            value = 'Tạm được!';
        } else if (starCount == 3) {
            value = 'Tốt!';
        } else if (starCount == 4) {
            value = 'Rất tốt!';
        } else if (starCount == 5) {
            value = 'Xuất sắc!';
        }
        return value;
    }

    onChangeTextComment = (text) => {

    }

    removeWhiteSpaces = (text) => {
        var result = '';
        var array = text.split(' ');
        for (let i = array.length - 1; i > 0; i--) {
            if (array[i] === '') {
                array.splice(i, 1);
            }
        }
        result = array.join(' ');
        return result;
    }

    removeLineBreaks = (text) => {
        var result = text.replace(/\n|\r/g, '');
        return result;
    }

    onPressRating = () => {
        Keyboard.dismiss();

        NetInfo.fetch().then(state => {
            if (state.isConnected) {
                this.ohView.showProgressBar();

                let images = this.state.images;
                let imgList = [];
                for (let i = 0; i < images.length; i++) {
                    let item = 'data:image/png;base64,' + images[i].data;
                    imgList.push(item);
                }

                let comment = this.removeWhiteSpaces(this.inputTextComment.getText());
                comment = this.removeLineBreaks(comment);
                comment = comment.replace(/'/g, "");
                console.log('comment : ' + comment);

                let url = OHConfig.ohDomainTakeBlood + '/take_blood/order/feedback/' + this.state.order;
                let method = 'PUT';
                let _body = {
                    "rating": this.state.starCount,
                    "content": comment,
                    "list_img": imgList
                };
                OHModel.sendMsgToBackend(url, _body, method, (response) => this.onDataReceived(response));
            } else {
                this.ohView.showAlertBarMessage("Bạn không có kết nối mạng.");
            }
        });
    }

    onDataReceived = (responseData) => {
        AppEventsLogger.logEvent(FacebookAppEventKeys.LMTN_RATING_SENT, { note: FacebookAppEventKeys.LMTN_RATING });
        tracker.trackEvent('Lấy máu tại nhà', 'Đã gửi đánh giá nhân viên lấy máu');
        //-------------------------------------------------------------------------------

        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true") {
            OHReactToNative.broadcastData("reloadTakeBlood", '{}');

            setTimeout(() => {
                this.ohView.showAlertView(
                    "Thành công",
                    "Cảm ơn bạn đã gửi đánh giá nhân viên lấy máu về cho chúng tôi.",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            OHContext.finishActivity("OHApptHomeRatingRoot", {});
                        }
                    }, false, null, true
                );
            }, 200);
        } else {
            setTimeout(() => {
                this.ohView.showAlert(
                    "Thông báo",
                    responseData.error.description,
                    ["HỦY"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {

                        }
                    }
                );
            }, 200);
        }
    }

    onPressAddImage = () => {
        // check double
        let d = new Date();
        if (d.getTime() - this.lastTime < 2000) {
            return;
        }
        this.lastTime = d.getTime();
        // end check double

        ImagePicker.showImagePicker(options, (response) => {
            console.log("[React] response image: " + response);
            if (response && response.data) {
                let temp = this.state.images;
                temp.push(response);
                this.setState({
                    images: temp
                });
            } else if (response && response.error) {
                setTimeout(() => {
                    this.ohView.showAlert(
                        "Thông báo",
                        "Bạn chưa mở quyền truy cập hình ảnh. Hãy vào cài đặt để bật tính năng này.",
                        ["CÀI ĐẶT", "HỦY"],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {
                                OHReactToNative.gotoSettingPermission();
                            }
                        }
                    );
                }, 200);
            }
        });
    }

    onPressDeleteImage = (index) => {
        let temp = this.state.images;
        temp.splice(index, 1);
        this.setState({
            images: temp
        });
    }

    renderImage = () => {
        var arrItem = [];
        for (let i = 0; i < this.state.images.length; i++) {
            let url = this.state.images[i].uri ? this.state.images[i].uri : this.state.images[i].path;
            arrItem.push(
                <View style={{ width: 100, height: 80, borderRadius: 10, overflow: 'hidden', marginRight: 10 }}>
                    <Image style={{ width: 100, height: 80 }} resizeMode={'cover'} source={{ uri: url }} />
                    <TouchableOpacity style={{ position: 'absolute', left: 0, bottom: 0, width: 100, height: 30, alignItems: 'center', justifyContent: 'center' }}
                        onPress={() => this.onPressDeleteImage(i)} >
                        <View style={{ borderRadius: 14, backgroundColor: OHConfig.colorCancel, paddingHorizontal: 10, paddingBottom: 3 }}>
                            <Text style={{ fontSize: 14, color: 'white' }}>{'Xóa ảnh'}</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                <View style={{ flexDirection: 'row' }}>
                    {
                        (this.state.images.length < 2) ? (
                            <View style={{ marginRight: 10 }}>
                                <TouchableOpacity onPress={() => this.onPressAddImage()} >
                                    <Image
                                        style={{ width: 80, height: 80 }}
                                        source={require("../../image/system/ic_add.png")}
                                        resizeMode={"contain"}
                                    />
                                </TouchableOpacity>
                            </View>
                        ) : null
                    }
                    {arrItem}
                </View>
            </ScrollView>
        );
    }

    render() {
        this.starValue = this._getStarValue(this.state.starCount);

        return (
            <OHView ref={ref => { this.ohView = ref; }}>

                <KeyboardAwareScrollView keyboardShouldPersistTaps='always' style={{ backgroundColor: 'white' }}>
                    <View style={{ flexDirection: 'column', alignItems: 'center', paddingVertical: 10, marginTop: 20 }}>
                        <Image style={{
                            width: 80,
                            height: 80,
                            borderRadius: 40,
                            borderWidth: 1,
                            borderColor: OHConfig.OHColor,
                            resizeMode: 'cover'
                        }}
                            source={(this.state.avatar != '') ? { uri: this.state.avatar } : require('../../image/avatar/ic_doctor6.png')} />
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center' }}>
                        <Text style={{ color: '#7f7f7f' }}>{this.state.name}</Text>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center', paddingTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <StarRating
                                disabled={false}
                                maxStars={5}
                                rating={this.state.starCount}
                                selectedStar={(rating) => this.onStarRatingPress(rating)}
                                starColor={'gold'}
                                emptyStarColor={'gold'}
                                starStyle={{ marginHorizontal: 3 }}
                            />
                            <Text style={{ marginLeft: 10, fontWeight: 'bold', color: '#7f7f7f' }}>{this.state.starCount}</Text>
                        </View>
                        <View style={{ alignItems: 'center', marginTop: 10 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: OHConfig.OHColor }}>{this.starValue}</Text>
                        </View>
                    </View>
                    <View>
                        <OHInputText
                            ref={ref => { this.inputTextComment = ref; }}
                            style={{
                                marginHorizontal: OHConfig.marginHorizontalApp,
                                marginVertical: 10,
                                paddingHorizontal: 5,
                                backgroundColor: 'white',
                                color: OHConfig.textColor,
                                textAlign: 'justify',
                                height: 100,
                                borderWidth: 1,
                                borderColor: OHConfig.borderColor,
                                borderRadius: 5,
                                textAlignVertical: 'top'
                            }}
                            styleLable={{
                                position: 'absolute',
                                right: 25,
                                bottom: 15,
                                textAlign: 'right',
                                color: OHConfig.secondTextColor,
                                fontSize: 12
                            }}
                            maxLength={150}
                            multiline={true}
                            onChangeText={(t) => this.onChangeTextComment(t)}
                            placeholder={'Nhập nhận xét'}
                            placeholderTextColor={'#ccc'}
                        />
                    </View>
                    <View style={{ flexDirection: 'column', width: widthScreen - 40, margin: 20, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                        {this.renderImage()}
                        <View style={{ alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{((2 - this.state.images.length) + '/2')}</Text>
                        </View>
                    </View>
                    <View style={{ padding: 20 }}>
                        <Button block style={{ borderRadius: 5, backgroundColor: OHConfig.OHColor }}
                            onPress={() => this.onPressRating()}>
                            <Text style={{ fontSize: 16, color: OHConfig.textColorButton }}>{"GỬI"}</Text>
                        </Button>
                    </View>
                </KeyboardAwareScrollView>

            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.OHColor
    },

});
