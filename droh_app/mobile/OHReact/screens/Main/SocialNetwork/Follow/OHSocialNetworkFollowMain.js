
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    ScrollView,
    RefreshControl,
    ListView,
    Modal,
    BackHandler
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
import Swiper from 'react-native-deck-swiper';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHLoading from '../../../../component/OHLoading';

var OHNullScreen = require('../../../../component/OHNullScreen');
var OHContext = require('../../../../controls/OHContext');
var OHModel = require('../../../../controls/OHModel');
var OHConfig = require('../../../../controls/OHConfig');
var OHView = require('../../../../component/OHView');
var OHReactToNative = require('../../../../native/OHReactToNative');
var OHSocialNetworkFollowOnBoarding = require('./OHSocialNetworkFollowOnBoarding');
var OHSocialNetworkTitle = require('../Avatar/OHSocialNetworkTitle');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var heightCard = ((Platform.OS === 'android') ? (heightScreen - 184) : ((OHModel.detectDeviceIphone() === "IPHONEX") ? (heightScreen - 204) : (heightScreen - 154)));

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

var Me = null;

export default class OHSocialNetworkFollow extends Component {
    constructor(props) {
        super(props);
        this.userID = "";
        this.state = {
            isLoading: true,
            cardIndex: 0,
            cards: [],
            hideOnBoarding: true,
            listUserType: []
        };
    }

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.SN_MH_GOI_Y_THEO_DOI,{note:FacebookAppEventKeys.SN + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Social Network - Màn hình gợi ý theo dõi');
        //---------------------------------------------------------------------------
        OHReactToNative.broadcastData("StopVideo", "{}");
        this.userID = this.props.parameters.userID;
        Me = this;

        let result1 = await AsyncStorage.getItem('HideOnBoarding');
        if (result1 == null || !result1) {
            this.setState({
                hideOnBoarding: false
            });
            AsyncStorage.setItem("HideOnBoarding", "TRUE");
        }

        let result2 = await AsyncStorage.getItem('CONFIGS');
        if (result2) {
            let temp = JSON.parse(result2);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
    }

    componentDidMount() {
        setTimeout(() => {
            this.sendMsgToBackendSuggestList();
        }, 800);
    }

    componentWillUnmount() {
        if (this.state.cards.length == 0) {
            var dataReload = {
                data: {},
                type: 'reload',
                action: 'reload'
            }
            OHReactToNative.broadcastData("reloadNewsFeed", JSON.stringify(dataReload));
        }
    }

    sendMsgToBackendSuggestList() {
        var url = OHConfig.ohDomainSocialNetwork + '/api/post/getSuggest-follow';
        if (this.userID && this.userID != "") {
            url = url + "?id=" + this.userID;
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSuggestList);
    }

    onDataReceivedSuggestList(responseData) {
        console.log("[React] Received result: " + JSON.stringify(responseData));
        var cardsTmp = [];
        if (responseData.result == "true") {
            if (responseData.one_health_msg && responseData.one_health_msg.length > 0) {
                let resData = [];
                // ------ check dup
                let filterData = responseData.one_health_msg; // important : change filterData => to change responseData.one_health_msg
                for (let i = filterData.length - 1; i >= 0; i--) {
                    let unique = 1;
                    for (let j = i - 1; j >= 0; j--) {
                        if (filterData[i]._id == filterData[j]._id) {
                            unique = 0;
                        }
                    }
                    if (unique == 1) {
                        resData.push(filterData[i]);
                    }
                }
                resData.reverse();
                // ------ end check dup
                for (let i = 0; i < resData.length; i++) {
                    let urlAvatar = "";
                    if (resData[i].avatar && resData[i].avatar.url) {
                        urlAvatar = resData[i].avatar.url;
                    }
                    let cardItem = {
                        id: resData[i]._id,
                        username: resData[i].username,
                        name: OHModel.getFullName(resData[i]),
                        image: urlAvatar,
                        type: (resData[i].type ? resData[i].type.toString() : "")
                    };
                    cardsTmp.push(cardItem);
                }
            }
            Me.setState({
                isLoading: false,
                cardIndex: 0,
                cards: cardsTmp
            });
        } else {
            Me.setState({
                isLoading: false
            });
        }
        Me.userID = "";
    }

    // Skip
    sendMsgToBackendSkip(user) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/black_list/skip/' + user.id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', (responseData) => {
            if (responseData.result == "true") {

            } else {

            }
        });
    }

    // Follow
    sendMsgToBackendFollow(user) {
        var url = OHConfig.ohDomainSocialNetwork + '/api/profile/' + user.id + '/follow_unfollow';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'POST', (responseData) => {
            if (responseData.result == "true") {

            } else {

            }
        });
    }

    // Jump To Profile
    onPressJumpToProfile = (cardIndex) => {
        console.log("onPressJumpToProfile");
        let cardData = Me.state.cards[cardIndex];
        Me.setState({
            cardIndex: cardIndex
        }, () => {
            this.props.navigator.push({
                title: 'Trang cá nhân',
                name: 'OHSocialNetworkProfileMain',
                component: require('../Profile/OHSocialNetworkProfileMain'),
                passProps: {
                    parameters: {
                        profile: {
                            creatorId: cardData.id,
                            avatar: cardData.image,
                            name: cardData.name,
                            from: "FollowMain",
                            callbackFromProfile: this.callbackFromProfile
                        }
                    }
                }
            });
        });
    }

    // Profile Press Follow => Reload FollowMain
    callbackFromProfile = () => {
        setTimeout(() => {
            this.sendMsgToBackendSuggestList();
        }, 500);
    }

    // End Swiped
    onSwipedAllCards = () => {
        console.log("onSwipedAllCards");
        this.sendMsgToBackendSuggestList();
    }

    onSwipedLeft = (cardIndex) => {
        console.log("onSwipedLeft - Bỏ qua");
        let cardData = Me.state.cards[cardIndex];
        this.sendMsgToBackendSkip(cardData);
    }

    onSwipedRight = (cardIndex) => {
        console.log("onSwipedRight - Theo dõi");
        let cardData = Me.state.cards[cardIndex];
        this.sendMsgToBackendFollow(cardData);
    }

    onPressButton = (id) => {
        switch (id) {
            case 0:

                console.log("onPressButton - Bỏ qua");
                this.swiper.swipeLeft();
                break;
            case 1:

                console.log("onPressButton - Theo dõi");
                this.swiper.swipeRight();
                break;
            default:

        }
    }

    hideOnBoarding = () => {
        this.setState({
            hideOnBoarding: true,
        })
    }

    renderButtonItem = (id, text, img, paddingLef = false) => {
        return (
            <TouchableOpacity onPress={() => this.onPressButton(id)} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: 'white', marginLeft: (paddingLef) ? 20 : 0, shadowOpacity: 0.5, shadowRadius: 2, shadowColor: "black", shadowOffset: { height: 0, width: 0 }, elevation: 2, borderRadius: 5, height: 50, width: 140 }}>
                <Image style={{ width: 30, height: 30 }} source={img} />
                <View style={{ marginLeft: 10 }}>
                    <Text style={{ color: OHConfig.textColor }}>{text}</Text>
                </View>
            </TouchableOpacity>
        );
    }

    // Render Button Skip/Follow
    renderButton = () => {
        return (
            <View style={{ position: 'absolute', bottom: OHModel.bottomIphoneX(), left: 0, width: widthScreen, height: 64 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                    {this.renderButtonItem(0, "Bỏ qua", require('../../../../image/socialnetwork/ic_close_red.png'))}
                    {this.renderButtonItem(1, "Theo dõi", require('../../../../image/socialnetwork/ic_star_blue.png'), true)}
                </View>
            </View>
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1, paddingHorizontal: 20 }}>
                <OHNullScreen backgroundColor={'white'} text={'Danh sách gợi ý theo dõi đã hết! Hãy quay lại sau để theo dõi thêm nhiều bạn bè!'} />
            </ScrollView>
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    // Render Card
    renderCard = (card) => {

        let userType = "3";
        if (card && card.type) {
            userType = card.type.toString();
        }
        let color = OHConfig.borderColor;
        let title = '';
        let icon = '';
        let textColor = 'white';
        let listUser = this.state.listUserType;
        listUser.forEach(element => {
            if (userType != "3" && element.type.toString() == userType) {
                color = element.color ? element.color : OHConfig.borderColor;
                title = element.text ? element.text : '';
                icon = element.icon ? element.icon : '';
                textColor = element.text_color ? element.text_color : 'white'
            }
        });

        return (
            card ? (
                <View key={card.id + '1'} style={styles.cardView} >
                    <View key={card.id + '2'} style={styles.cardViewSub}>
                        <Image key={card.id + '3'} style={styles.cardImage} source={card.image == "" ? require('../../../../image/avatar/ic_avatar3.jpg') : { uri: card.image }} />
                        <View key={card.id + '4'} style={styles.textView}>
                            <Text key={card.id + '5'} style={styles.text}>{card.name}</Text>
                            <View style={{ flexDirection: 'row' }}>
                                <OHSocialNetworkTitle type={userType} size={20} color={color} title={title} sizeIcon={35} icon={icon} textColor={textColor} />
                            </View>
                        </View>
                    </View>
                </View>
            ) : null
        );
    }

    // Render Main
    render() {
        let view = null;
        if (this.state.cards.length > 0) {
            view = (
                <Swiper
                    ref={swiper => { this.swiper = swiper }}
                    cardIndex={this.state.cardIndex}
                    cards={this.state.cards}
                    renderCard={(cardData) => this.renderCard(cardData)}
                    onSwipedLeft={(cardIndex) => this.onSwipedLeft(cardIndex)}
                    onSwipedRight={(cardIndex) => this.onSwipedRight(cardIndex)}
                    onTapCard={(cardIndex) => this.onPressJumpToProfile(cardIndex)}
                    onSwipedAll={() => this.onSwipedAllCards()}
                    cardVerticalMargin={10}
                    cardHorizontalMargin={10}
                    disableBottomSwipe={true}
                    disableTopSwipe={true}
                    animateOverlayLabelsOpacity={true}
                    animateCardOpacity={true}
                    infinite={false}
                    backgroundColor={'white'}
                    cardStyle={{
                        height: heightCard
                    }}
                    overlayLabels={{
                        left: {
                            title: 'BỎ QUA',
                            style: {
                                label: {
                                    backgroundColor: '#ff6666',
                                    color: 'white'
                                },
                                wrapper: {
                                    flexDirection: 'column',
                                    alignItems: 'flex-end',
                                    justifyContent: 'flex-start',
                                    marginTop: 50,
                                    marginLeft: -30
                                }
                            }
                        },
                        right: {
                            title: 'THEO DÕI',
                            style: {
                                label: {
                                    backgroundColor: '#39ac73',
                                    color: 'white'
                                },
                                wrapper: {
                                    flexDirection: 'column',
                                    alignItems: 'flex-start',
                                    justifyContent: 'flex-start',
                                    marginTop: 50,
                                    marginLeft: 30
                                }
                            }
                        }
                    }}
                    overlayLabelStyle={{
                        fontSize: 30,
                        fontWeight: 'bold',
                        borderRadius: 5,
                        padding: 10
                    }}
                >
                    {this.renderButton()}
                </Swiper>
            );
        } else if (this.state.isLoading) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} useAlertBar={false} style={styles.container}>
                {view}
                {
                    (this.state.hideOnBoarding) ? null : <OHSocialNetworkFollowOnBoarding hideOnBoarding={this.hideOnBoarding} />
                }
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white'
    },
    cardView: {
        width: widthScreen - 24,
        height: heightCard,
        borderRadius: 10,
        borderColor: '#E8E8E8',
        justifyContent: 'center',
        backgroundColor: 'white',
        shadowOpacity: 0.5,
        shadowRadius: 3,
        shadowColor: "black",
        shadowOffset: { height: 0, width: 0 }
    },
    cardViewSub: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: widthScreen - 24,
        height: heightCard
    },
    cardImage: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        width: widthScreen - 24,
        height: heightCard
    },
    textView: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: widthScreen - 24,
        height: heightCard,
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'flex-start',
        padding: 10
    },
    text: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        backgroundColor: 'transparent',
        textShadowColor: 'rgba(0, 0, 0, 0.50)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 5
    },
    cardEmpty: {
        flex: 1,
        marginHorizontal: 20,
        justifyContent: 'center',
        alignItems: 'center',
    }

});

module.exports = OHSocialNetworkFollow;
AppRegistry.registerComponent('OHSocialNetworkFollow', () => OHSocialNetworkFollow);
