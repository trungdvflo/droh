import React, { Component } from 'react';
import {
    AppRegistry,
    View,
    Text,
    Image,
    StyleSheet,
    TouchableWithoutFeedback,
    Animated,
    Dimensions
} from 'react-native';

import OHFloatingHearts from '../../../component/OHFloatingHearts';
import AnimationScreen from '../../Animation/Animation.Screen';
var OHConfig = require('../../../controls/OHConfig');
var OHModel = require('../../../controls/OHModel');
var createReactClass = require('create-react-class');
var OHSocialNetworkAvatar = require('./Avatar/OHSocialNetworkAvatar');
var OHSocialNetworkLikeComment = require('./LikeComment/OHSocialNetworkLikeComment');
var OHSocialNetworkContent = require('./Content/OHSocialNetworkContent');
var OHContext = require('../../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHSocialNetworkItem = createReactClass({

    getInitialState: function () {
        this.springValue = new Animated.Value(1)
        return ({
            data: this.props.data,
            startCount: 0,
            startLiked: 0,
        });
    },

    componentWillMount: function () {
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "LayoutAnimation",
                "onReceivedBroadCast": this.executeAnimationLayout
            },
        ]);
    },

    componentWillReceiveProps: function (newProps) {
        if (this.props.data !== newProps.data) {
            this.setState({
                data: newProps.data
            })
        }
    },

    executeAnimationLayout: function (item) {
        const { data } = this.state;
        if (data._id === JSON.parse(item).postId) {
            this.springValue.setValue(1)
            Animated.spring(this.springValue, {
                toValue: 0.95,
                friction: 0.5,
            }).start(() => {
                this.springValue.setValue(1)
            })
        }
    },

    onPressItem: function () {
        var data = {
            _id: this.state.data._id,
            pId: this.props.pId
        }
        OHContext.startActivity("OHNewsFeedDetailsRoot", data);
    },

    onShowHeart: function (liked) {
        let count = this.state.startCount;
        this.setState({
            startCount: count + 5,
            startLiked: liked
        });
    },

    render() {
        var time = (this.state.data && this.state.data.created_time) ? this.state.data.created_time : "";
        var followed = (this.state.data && this.state.data.followed != null) ? this.state.data.followed : "";
        var created = (this.state.data && this.state.data.created != null) ? this.state.data.created : "";
        var liked = (this.state.data && this.state.data.liked != null) ? this.state.data.liked : "";
        var likes = (this.state.data && this.state.data.like_count != null) ? this.state.data.like_count : "";
        var comments = (this.state.data && this.state.data.comment_count != null) ? this.state.data.comment_count : "";

        return (
            <Animated.View style={[styles.container, { transform: [{ scale: this.springValue }] }]}>
                <TouchableWithoutFeedback onPress={() => this.onPressItem()}>
                    <View style={{ flex: 1, width: widthScreen }}>
                        <OHSocialNetworkAvatar myId={this.props.myId} pId={this.props.pId} data={this.state.data} creator={this.state.data.creator} time={time} following={followed} created={created} navigator={this.props.navigator} pwd={"newsfeed"} />
                        <OHSocialNetworkContent sectionID={this.props.sectionID} hashtagRoot={this.props.hashtag} rowID={this.props.rowID} data={this.state.data} short={true} navigator={this.props.navigator} />
                        <OHSocialNetworkLikeComment myId={this.props.myId} pId={this.props.pId} data={this.state.data} isLike={liked} likes={likes} comments={comments} navigator={this.props.navigator} 
                            onShowHeart={this.onShowHeart} 
                        />
                        <OHFloatingHearts count={this.state.startCount} color={'#ff008b'} isLike={this.state.startLiked} />
                    </View>
                </TouchableWithoutFeedback>
                {/* <View style={{ flex: 1, width: widthScreen}}>
                    <AnimationScreen 
                        enableScrollListView={this.props.enableScrollListView}
                        existingEmoji = {this.props.existingEmoji}
                        changeEmojiState = {this.props.changeEmojiState}
                    >
                        <TouchableWithoutFeedback onPress={() => this.onPressItem()}>
                            <View style={{ flex: 1, width: widthScreen }}>
                                <OHSocialNetworkAvatar myId={this.props.myId} pId={this.props.pId} data={this.state.data} creator={this.state.data.creator} time={time} following={followed} created={created} navigator={this.props.navigator} pwd={"newsfeed"} />
                                <OHSocialNetworkContent sectionID={this.props.sectionID} hashtagRoot={this.props.hashtag} rowID={this.props.rowID} data={this.state.data} short={true} navigator={this.props.navigator} />
                                <OHSocialNetworkLikeComment myId={this.props.myId} pId={this.props.pId} data={this.state.data} isLike={liked} likes={likes} comments={comments} navigator={this.props.navigator} onShowHeart={this.onShowHeart} />
                                <OHFloatingHearts count={this.state.startCount} color={'#ff008b'} isLike={this.state.startLiked} />
                            </View>
                        </TouchableWithoutFeedback>
                    </AnimationScreen>
                </View> */}
                {/* <TouchableWithoutFeedback 
                    //onPress={() => this.onPressItem()}
                >
                    
                </TouchableWithoutFeedback> */}
                {/* <View style={{backgroundColor:'green', width: widthScreen,height:300}}>
                        <AnimationScreen/>
                </View> */}
            </Animated.View>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        marginBottom: 10,
    },
    content: {
        padding: 16,
        paddingTop: 0,
        paddingBottom: 0
    },
    line: {
        margin: 16,
        marginBottom: 0,
        borderColor: '#ddd',
        borderBottomWidth: StyleSheet.hairlineWidth
    },
    avatarContainer: {
        padding: 16,
        paddingBottom: 0,
        flexDirection: 'row',
        marginBottom: 10,
    },
    nameContainer: {
        marginLeft: 10,
        justifyContent: 'space-around'
    },
    name: {
        fontSize: 14,
        color: 'black',
        fontWeight: '600'
    },
    time: {
        color: 'gray',
        fontSize: 12,
    },
    profile: {
        height: 50,
        width: 50,
        borderWidth: 1,
        borderColor: OHConfig.borderColor,
        borderRadius: 25
    },
    buttonContainer: {
        flexDirection: 'row',
        height: 36,
        borderBottomWidth: StyleSheet.hairlineWidth
    },
    buttonItem: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        fontSize: 14,
        fontWeight: '700',
        marginLeft: 8,
        color: OHConfig.like
    },
    likeText: {
        fontSize: 12,
        color: OHConfig.textColor
    },
    likesComments: {
        padding: 16,
        paddingBottom: 0,
        flexDirection: 'row',
        justifyContent: 'space-between'
    }
})
module.exports = OHSocialNetworkItem;
AppRegistry.registerComponent('OHSocialNetworkItem', () => OHSocialNetworkItem);
