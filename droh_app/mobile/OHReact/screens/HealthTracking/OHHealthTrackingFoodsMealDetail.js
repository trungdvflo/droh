import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Button, Spinner, Switch } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import AsyncStorage from '@react-native-community/async-storage';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var OHSocialNetworkViewPhoto = require('../Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingFoodsMealDetail extends Component {

    constructor(props) {
        super(props);

        this.state = {
            token: ''
        };
    }

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_CHI_TIET_1_BUA_AN,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Chi tiết 1 bữa ăn');
        //--------------------------------------------------------------------------
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            this.setState({
                token: result
            });
        }
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    onPressImage = (index) => {
        if (this.refs.viewPhoto) {
            this.refs.viewPhoto.showModal();
            this.refs.viewPhoto.loadImage(index);
        }
    }

    renderImage = (images) => {
        var arrItem = [];
        for (let i = 0; i < images.length; i++) {
            let url = images[i];
            arrItem.push(
                <View style={{ width: 80, height: 80, borderRadius: 5, borderColor: OHConfig.borderColor, marginHorizontal: 5 }}>
                    <TouchableOpacity onPress={() => { this.onPressImage(i) }}>
                        <Image style={{ width: 80, height: 80 }} resizeMode={'cover'} source={{ uri: url + "?oh_token=" + this.state.token }} />
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <ScrollView horizontal={true} style={{ backgroundColor: 'white' }}>
                <View style={{ marginVertical: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    {arrItem}
                </View>
            </ScrollView>
        );
    }

    renderHeader = () => {
        let data = this.props.parameters.data;
        let cab = data.carb ? (data.carb + 'g') : '0g';
        let fat = data.fat ? (data.fat + 'g') : '0g';
        let fat_baohoa = data.fat_baohoa ? (data.fat_baohoa + 'g') : '0g';
        let pro = data.protein ? (data.protein + 'g') : '0g';
        let xo = data.xo ? (data.xo + 'g') : '0g';
        let calo = data.calories ? (data.calories + 'cal') : '0cal';

        return (
            <View style={{ flexDirection: 'column', marginVertical: 10 }}>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginTop: 10 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor, width: 110 }}>{'MÓN ĂN: '}</Text>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{data.food.name}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 10, marginBottom: 10 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor, width: 110 }}>{'KHẨU PHẦN: '}</Text>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor }}>{data.ration + 'g'}</Text>
                </View>
                {
                    (data.images && data.images.length > 0) ? (
                        <View style={{ flex: 1, flexDirection: 'column', width: widthScreen }}>
                            <View style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                                <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'HÌNH ẢNH'}</Text>
                            </View>
                            {this.renderImage(data.images)}
                        </View>
                    ) : null
                }
                <View style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{'GIÁ TRỊ DINH DƯỠNG'}</Text>
                </View>
                <View style={{ flexDirection: 'column', padding: 20 }}>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'CARB'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{cab}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'CHẤT BÉO'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{fat}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'CHẤT BÉO BÃO HÒA'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{fat_baohoa}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'CHẤT XƠ'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{xo}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{'PROTEIN'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{pro}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 8 }}>
                        <Text style={{ flex: 1, fontSize: 14, fontWeight: 'bold' }}>{'CALO'}</Text>
                        <Text style={{ fontSize: 14, color: OHConfig.OHColor }}>{calo}</Text>
                    </View>
                </View>
            </View>
        );
    }

    render() {
        // --- Show modal image ------
        let data = this.props.parameters.data;
        if (data.images && data.images.length > 0) {
            var imagesShow = [];
            var listData = data.images;
            for (var i in listData) {
                let temp = listData[i];
                imagesShow.push({ url: temp + "?oh_token=" + this.state.token });
            }
            var dataAvatar = {
                data: {
                    data: {
                        liked: 0,
                        like_count: 0,
                        comment_count: 0
                    }
                },
                images: imagesShow
            };
        }
        // --- End show modal image -----

        return (
            <OHView style={styles.container} ref={ohView => this.ohView = ohView}>
                <ScrollView style={{ width: widthScreen }}>
                    {this.renderHeader()}
                </ScrollView>
                {
                    (data.images && data.images.length > 0) ? (
                        <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataAvatar} token={""} />
                    ) : null
                }
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: widthScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    }
});
