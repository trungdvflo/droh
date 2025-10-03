import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    Image,
    ListView,
    RefreshControl
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';
import OHLoading from '../../component/OHLoading';

var OHReactToNative = require('../../native/OHReactToNative');
var OHNavigation = require('../../controls/OHNavigation');

var OHSocialNetworkViewPhoto = require('../Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto');

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHNullScreen = require('../../component/OHNullScreen');
var OHHelper = require('../../utils/OHHelper');

var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

import { SwipeListView } from 'react-native-swipe-list-view';
import StarRating from 'react-native-star-rating';

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHApptHomeRateList extends Component {

    constructor(props) {
        super(props);

        this.pageCount = 1;
        this.shipperId = "";
        this.ds = new ListView.DataSource({ sectionHeaderHasChanged: (row1, row2) => row1 !== row2, rowHasChanged: (row1, row2) => row1 !== row2 });

        this.state = {
            isLoading: true,
            JsonData: null,
            rateData: [],
            token: '',
            images: []
        };
    }

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.DS_CDBS, { note: FacebookAppEventKeys.CDBS + ', ' + FacebookAppEventKeys.DS })
        tracker.trackScreenView('Danh sách chấm điểm shipper');
        //---------------------------------------------------------------------------
        if (this.props.parameters && this.props.parameters.shipper) {
            this.shipperId = this.props.parameters.shipper;
        }

        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            this.setState({
                token: result
            });
        }
    }

    componentDidMount() {
        setTimeout(() => {
            this.getRatingList(this.pageCount);
        }, 800);
    }

    componentWillUnmount() {

    }

    loadMoreData = () => {
        console.log("OHApptHomeRateList - loadMoreData");
        if (this.state.rateData.length >= 10) {
            this.getRatingList(this.pageCount);
        }
    }

    onRefresh = () => {
        console.log("OHApptHomeRateList - onRefresh");
        this.pageCount = 1;
        this.getRatingList(this.pageCount);
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    getRatingList = (page) => {
        var url = OHConfig.ohDomainTakeBlood + '/take_blood/locus/shipper/' + this.shipperId + '/list-feedback?page=' + page;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceived);
    }

    onDataReceived = (responseData) => {
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.list
                && responseData.one_health_msg.list.length > 0) {
                let resData = responseData.one_health_msg;
                let arrRateList = [];
                if (this.pageCount == 1) {
                    arrRateList = resData.list;
                } else {
                    arrRateList = this.state.rateData.concat(resData.list);
                }
                this.setState({
                    JsonData: resData,
                    rateData: arrRateList,
                    isLoading: false
                });
                this.pageCount++;
            } else {
                this.setState({
                    isLoading: false
                });
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.onRefresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    _renderListViewData = (dataList) => {
        var data = {};
        var sectionIds = [];

        dataList.map((item) => {
            var section = 'test';
            if (sectionIds.indexOf(section) === -1) {
                sectionIds.push(section);
                data[section] = [];
            }
            data[section].push(item);
        });
        return { data, sectionIds };
    }

    _renderItem = (data, sectionID, rowID) => {
        let name = OHModel.getFullName(data);
        let time = OHHelper.getDistanceTimeFormat(data.created_time) + ' ' + OHHelper.getHourMinutesFormat(data.created_time);
        let dataRate = data.feedback;
        let rate = (dataRate && dataRate.rating) ? dataRate.rating : 0;
        let comment = (dataRate && dataRate.content) ? dataRate.content : '';
        let listImg = (dataRate && dataRate.list_img) ? dataRate.list_img : [];
        let avatar = '';
        if (data.avatar) {
            avatar = data.avatar.url;
        }

        return (
            <View style={{
                width: widthScreen,
                paddingVertical: 6,
                borderBottomWidth: 1,
                borderColor: OHConfig.borderColor,
                paddingHorizontal: OHConfig.marginHorizontalApp,
                backgroundColor: 'white',
                flexDirection: 'row',
                flex: 1
            }}>

                <View style={{
                    width: 50,
                    height: 50,
                    marginVertical: 3,
                    borderRadius: 25,
                    borderWidth: 1,
                    borderColor: OHConfig.OHColor
                }}>

                    <Image
                        style={{
                            width: 50 - 2,
                            height: 50 - 2,
                            borderRadius: 24
                        }}
                        source={(avatar == '' ? require('../../image/avatar/ic_avatar2.jpg') : { uri: avatar })} />
                </View>
                <View style={{ flexDirection: 'column', flex: 1, marginLeft: OHConfig.marginHorizontalApp }}>
                    <Text style={{ fontSize: 16, color: '#7f7f7f' }}>{name}</Text>
                    <Text style={{ fontSize: 12, color: '#7f7f7f', marginVertical: 3 }}>{time}</Text>
                    <View style={{ width: 80 }}>
                        <StarRating
                            disabled={true}
                            maxStars={5}
                            rating={rate}
                            starSize={14}
                            starColor={'gold'}
                            emptyStarColor={'gold'}
                            starStyle={{ marginHorizontal: 3 }}
                        />
                    </View>
                    {
                        comment != '' ? (
                            <View style={{
                                marginVertical: 5,
                                padding: 5,
                                borderRadius: 5,
                                backgroundColor: '#f2f2f2'
                            }}>
                                <Text style={{ fontSize: 14, color: '#7f7f7f' }}>{comment}</Text>
                            </View>
                        ) : null
                    }
                    {
                        (listImg.length > 0) ? (
                            <View style={{ flexDirection: 'row', marginVertical: 5 }}>
                                {this.renderImage(listImg)}
                            </View>
                        ) : null
                    }
                </View>
            </View>
        );
    }

    onPressImage = (index, images) => {
        this.setState({
            images: images
        }, () => {
            if (this.refs.viewPhoto) {
                this.refs.viewPhoto.showModal();
                this.refs.viewPhoto.loadImage(index);
            }
        });
    }

    renderImage = (images) => {
        let newList = [];
        let arrItem = [];
        for (let i = 0; i < images.length; i++) {
            if (images[i].url) {
                let url = images[i].url;
                newList.push(images[i]);
                arrItem.push(
                    <View style={{ width: 80, height: 80, borderRadius: 5, borderColor: OHConfig.borderColor, marginRight: 10 }}>
                        <TouchableOpacity onPress={() => { this.onPressImage(i, newList) }}>
                            <Image style={{ width: 80, height: 80 }} resizeMode={'cover'} source={{ uri: url + "?oh_token=" + this.state.token }} />
                        </TouchableOpacity>
                    </View>
                );
            }
        }
        return (
            <View style={{ flexDirection: 'row' }}>
                {arrItem}
            </View>
        );
    }

    renderImageModal = () => {
        let image = this.state.images;
        // --- Show modal image ------
        let dataShow = {};
        if (image.length > 0) {
            var imagesShow = [];
            var listData = image;
            for (var i in listData) {
                let temp = listData[i].url;
                imagesShow.push({ url: temp + "?oh_token=" + this.state.token });
            }
            dataShow = {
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
            <OHSocialNetworkViewPhoto ref="viewPhoto" data={dataShow} token={""} />
        );
    }

    _renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    _renderEmpty = () => {
        var nullText = 'Chưa có chấm điểm';
        return (
            <ScrollView style={styles.container}
                refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={nullText} />
            </ScrollView>
        );
    }

    _renderListView = () => {
        let dataSource = this.ds.cloneWithRowsAndSections([]);
        if (this.state.rateData.length > 0) {
            let { data, sectionIds } = this._renderListViewData(this.state.rateData);
            dataSource = this.ds.cloneWithRowsAndSections(data, sectionIds);
        }
        return (
            <View style={{ flex: 1 }}>
                <SwipeListView
                    dataSource={dataSource}
                    renderRow={this._renderItem}
                    enableEmptySections={true}
                    refreshControl={this.renderRefreshControl()}
                    onEndReached={this.loadMoreData}
                    onEndReachedThreshold={100}
                    rightOpenValue={-75}
                    disableRightSwipe={true}
                    disableLeftSwipe={true}
                />
                <View>
                    {this.renderRate(this.state.JsonData)}
                </View>
            </View>
        );
    }

    renderRate = (rate) => {
        return (
            <View style={{ backgroundColor: 'white', width: widthScreen, borderTopWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 12, paddingBottom: 10 }}>
                    <StarRating
                        disabled={true}
                        maxStars={5}
                        rating={rate ? rate.rate : 4}
                        starColor={'gold'}
                        emptyStarColor={'gold'}
                        starSize={24}
                        starStyle={{ marginRight: 5 }}
                    />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'('}</Text>
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{rate ? rate.count : 0}</Text>
                    <Image style={{ width: 12, height: 12 }} source={require('../../image/avatar/ic_avatar1.png')} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{')'}</Text>
                </View>
            </View>
        );
    }

    render() {
        let view = null;
        if (this.state.rateData.length > 0) {
            view = this._renderListView();
        } else if (this.state.isLoading == true) {
            view = this._renderLoading();
        } else {
            view = this._renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {view}
                {(this.state.images.length > 0) ? this.renderImageModal() : null}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    containerSub: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    rowBack: {
        alignItems: 'center',
        backgroundColor: 'red',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingRight: 20,
    }
});

