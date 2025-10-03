import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    ListView,
    RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { HealthTrackingAction } from '../../redux/action/index';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';

var OHSocialNetworkTitle = require('../Main/SocialNetwork/Avatar/OHSocialNetworkTitle');
import OHHealthTrackingUsersMain from './OHHealthTrackingUsersMain';

import OHLoading from '../../component/OHLoading';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

class OHHealthTrackingUsers extends Component {

    constructor(props) {
        super(props);

        this.isLoadingFooter = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            listData: [],
            isLoading: true,
            listUserType: []
        };
    }

    async componentWillMount() {
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình danh sách người dùng');
        //--------------------------------------------------------------------------
        // AsyncStorage.getItem("CONFIGS").then((result) => {
        //     if (result) {
        //         let temp = JSON.parse(result);
        //         this.setState({
        //             listUserType: (temp.user_conf ? temp.user_conf : [])
        //         });
        //     }
        // }).done();
        try {
            const result = await AsyncStorage.getItem('CONFIGS')
                if (result) {
                    let temp = JSON.parse(result);
                    this.setState({
                        listUserType: (temp.user_conf ? temp.user_conf : [])
                    });
                }
          } catch(e) {
            // error reading value
          }
    }

    componentDidMount() {
        setTimeout(() => {
            this.getListData();
        }, 800);
    }

    componentWillUnmount() {

    }

    getListData = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/pt/clients?page=' + this.pageCount;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListData);
    }

    receivedListData = (response) => {
        this.isLoadingFooter = false;
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            let temp = response.one_health_msg;
            this.setState({
                listData: temp,
                isLoading: false
            });
            if (temp.length == 20) {
                this.isLoadingFooter = true;
            }
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    onPressRightButton = () => {

    }

    onPressAvatar = (profile) => {
        var profileTmp = {
            avatar: "",
            name: "",
            creatorId: profile._id
        };

        this.props.navigator.push({
            title: 'Trang cá nhân',
            name: 'OHSocialNetworkProfileMain',
            component: require('../Main/SocialNetwork/Profile/OHSocialNetworkProfileMain'),
            passProps: {
                parameters: {
                    profile: profileTmp
                }
            }
        });
    }

    onPressReview = (user, mess) => {
        let fullname = OHModel.getFullName(user);
        this.props.navigator.push({
            title: fullname,
            name: 'OHHealthTrackingUsersMain',
            component: OHHealthTrackingUsersMain,
            passProps: {
                parameters: {
                    userId: user._id,
                    fullName: fullname,
                    messCount: mess
                }
            }
        });
    }

    loadMoreData = () => {
        if (this.state.listData.length >= 20) {
            this.isLoadingFooter = true;
            this.pageCount = this.pageCount + 1;
            this.getListData();
            this.setState({
                isLoading: false
            });
        }
    }

    refresh = () => {
        this.pageCount = 1;
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 5000);
        this.getListData();
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    renderFooter = () => {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={7} number={7} />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có người dùng'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    renderBadge = (badge) => {
        let badgeShow = 0;
        if (badge > 99) {
            badgeShow = "99+";
        } else {
            badgeShow = badge;
        }
        return (
            (badge && badge > 0) ? (
                <View style={{ position: 'absolute', top: 10, right: 15, zIndex: 99, justifyContent: 'center', alignItems: 'center', width: 20, height: 20, borderRadius: 10, backgroundColor: '#ff0000' }}>
                    <Text style={{ fontSize: 11, color: 'white', backgroundColor: 'transparent' }}>{badgeShow}</Text>
                </View>
            ) : null
        );
    }

    renderItemData = (item) => {
        let user = item.user;
        let fullname = OHModel.getFullName(user);
        var sourceImg = (user.avatar && user.avatar != '') ? { uri: (user.avatar) } : require('../../image/avatar/ic_avatar2.jpg');

        //------------ ---------------------------- ---------
        let userType = "3";
        if (item && item.type) {
            userType = item.type.toString();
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

        let mess = 0;
        let messData = this.props.HealthTrackingReducer.messClient;
        if(messData.length > 0){
            messData.forEach(element => {
                if(element.user_info._id == user._id){
                    mess = element.count;
                }
            });
        }

        return (
            <View style={styles.containerItem}>
                <TouchableOpacity style={styles.avatarSubContainer} onPress={() => { this.onPressAvatar(user) }}>
                    <View style={{ height: 52, width: 52, borderColor: color, borderWidth: 1, borderRadius: 26, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 48, width: 48, borderRadius: 24 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={styles.nameContainer}>
                        <Text style={styles.name} numberOfLines={1}>{fullname}</Text>
                        <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                    </View>
                </TouchableOpacity>
                {this.renderBadge(mess)}
                <TouchableOpacity style={{ borderWidth: 1, borderRadius: 5, borderColor: '#80BAEA', padding: 5, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end' }} onPress={() => this.onPressReview(user, mess)}>
                    <Text style={{ fontSize: 14, color: '#80BAEA' }}>{'Xem'}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    renderListData = () => {
        let datasource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={datasource}
                renderRow={this.renderItemData}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={300}
                refreshControl={this.renderRefreshControl()}
                renderFooter={this.renderFooter}
            />
        );
    }

    render() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListData();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <OHView ref={(ref) => { this.ohView = ref }}>
                <View style={styles.container}>
                    {view}
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        width: widthScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
    containerItem: {
        flexDirection: 'row',
        backgroundColor: 'white',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    avatarSubContainer: {
        flexDirection: 'row',
        backgroundColor: "white"
    },

    nameContainer: {
        marginLeft: 10,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start'
    },

    name: {
        fontSize: 16,
        color: 'black',
        fontWeight: '600',
        width: widthScreen / 2
    },

    nameBanned: {
        fontSize: 16,
        color: 'gray',
        fontWeight: '600',
        width: widthScreen / 2
    },

    containerEmpty: {
        flex: 1,
        backgroundColor: "transparent",
    },
});

// reducer
const mapStateToProps = state => ({
    HealthTrackingReducer: state.HealthTrackingReducer
});
// action
const mapDispatchToProps = dispatch => ({
    HealthTrackingAction: bindActionCreators(HealthTrackingAction, dispatch)
});

const OHHealthTrackingUsersSaga = connect(mapStateToProps, mapDispatchToProps)(OHHealthTrackingUsers);

export default OHHealthTrackingUsersSaga;