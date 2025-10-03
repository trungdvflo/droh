import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Image,
    ListView,
    RefreshControl,
    Keyboard,
    KeyboardAvoidingView,
    Platform
} from 'react-native';

import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { HealthTrackingAction } from '../../redux/action/index';
import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';

var OHSocialNetworkTitle = require('../Main/SocialNetwork/Avatar/OHSocialNetworkTitle');

import SocketIOClient from 'socket.io-client';
import OHLoading from '../../component/OHLoading';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

class OHHealthTrackingComment extends Component {

    constructor(props) {
        super(props);

        this.toUser = this.props.toUser ? this.props.toUser : '';
        this.fullName = this.props.fullName ? this.props.fullName : '';

        this.token = '';
        this.isLoadmore = false;
        this.checkDateFromUser = '';
        this.checkDateToUser = '';
        this.isReload = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            listData: [],
            listUsers: [],
            isLoading: true,
            listUserType: [],
            missedMessage: [],
            text: '',
            height: 40,
            roomId: ''
        };
    }

    async componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MH_THAO_LUAN,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình thảo luận');
        //--------------------------------------------------------------------------
        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            let temp = JSON.parse(result);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }

        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);
    }

    async componentDidMount() {
        let result = await AsyncStorage.getItem('OH_TOKEN');
        if (result) {
            this.token = result;
            setTimeout(() => {
                if (this.toUser == '') {
                    this.getListUsers();
                } else {
                    this.connectSocket();
                }
            }, 800);
        }
    }

    componentWillUnmount() {
        if (this.socket) {
            this.socket.disconnect();
        }
        if(this.keyboardDidShowListener){
            this.keyboardDidShowListener.remove();
        }
    }

    _keyboardDidShow = () => {
        if (this.lvData) {
            setTimeout(() => {
                this.lvData.scrollToEnd();
            }, 500);
        }
    }

    getListUsers = () => {
        let url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/shared-list';
        let _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let arrData = response.one_health_msg;
                this.setState({
                    listUsers: arrData
                });
                this.toUser = arrData[0]._id;
                this.fullName = OHModel.getFullName(arrData[0]);
                this.connectSocket();
            } else {
                this.setState({
                    isLoading: false
                });
            }
        });
    }

    connectSocket = () => {
        console.log("socket - connectSocket");
        this.socket = SocketIOClient.connect(OHConfig.ohHealthTrackingSocket, { // OHConfig.ohHealthTrackingSocket // http://192.168.3.238:8002 // http://ac34130f.ngrok.io
            path: '/socket',
            transports: ["websocket"],
            pingInterval: 10000,
            pingTimeout: 5000,
            cookie: false,
            query: {
                oh_token: this.token
            }
        });

        this.chatWith();
        this.joinedRoom();
        this.receivedMessage();
        this.getAllMessages();
        this.getAllMissedMessage();
    }

    chatWith = () => {
        console.log("socket - chatWith");
        this.socket.emit("chatWith", this.toUser);
    }

    joinedRoom = () => {
        console.log("socket - joinedRoom");
        this.socket.on("joinedRoom", (roomId) => {
            this.setState({
                roomId: roomId
            }, () => {
                this.getMessInRoom();
            });
        });
    }

    getMessInRoom = () => {
        let emitData = {
            page: this.pageCount,
            roomId: this.state.roomId,
            withUserId: this.toUser
        };
        console.log("socket - getMessInRoom : " + JSON.stringify(emitData));
        if (this.socket) {
            this.socket.emit("getMessInRoom", emitData);
        }
    }

    getAllMessages = () => {
        console.log("socket - getAllMessages");
        this.socket.on("allMessInRoom", (messages) => {
            console.log("socket - getAllMessages : " + JSON.stringify(messages));
            this.isLoadmore = (messages.length == 10) ? true : false;
            let tempData = messages.reverse();
            if (this.pageCount > 1) {
                // check dup ===================================
                let allData = tempData.concat(this.state.listData);
                for (let i = allData.length - 1; i > 0; i--) {
                    for (let j = 0; j < i; j++) {
                        if (allData[i]._id == allData[j]._id) {
                            allData.splice(i, 1);
                        }
                    }
                }
                // ================================================
                this.setState({
                    listData: allData,
                    isLoading: false
                });
            } else {
                this.setState({
                    listData: tempData,
                    isLoading: false
                });
            }
            this.isReload = true;
        });
    }

    getAllMissedMessage = () => {
        console.log('socket - getAllMissedMessage');
        this.socket.on('allMissedMessage', (messages) => {
            console.log("socket - getAllMissedMessage : " + JSON.stringify(messages));
            this.setState({
                missedMessage: messages
            });
            this.isReload = false;
        });
    }

    receivedMessage = () => {
        console.log('socket - receivedMessage');
        this.socket.on('hasMessage', (messages) => {
            console.log("socket - receivedMessage : " + JSON.stringify(messages));
            let temp = this.state.listData;
            temp.push(messages);
            this.setState({
                listData: temp
            }, () => {
                if (this.lvData) {
                    setTimeout(() => {
                        this.lvData.scrollToEnd();
                    }, 500);
                }
            });
            this.isReload = true;
        });
    }

    onSend = () => {
        console.log("socket - onSend");
        let messages = {
            "roomId": this.state.roomId,
            "toUser": this.toUser,
            "message": this.state.text
        };
        this.socket.emit('newMessage', messages);
        this.setState({
            text: ''
        }, () => {
            if (this.lvData) {
                setTimeout(() => {
                    this.lvData.scrollToEnd();
                }, 500);
            }
        });
    }

    onPressAvatar = (profile) => {
        // badge from state saga
        let messData = this.props.HealthTrackingReducer.messPT;
        if (messData.length > 0) {
            for (let i = messData.length - 1; i >= 0; i--) {
                if (messData[i].user_info._id == profile._id) {
                    messData.splice(i, 1);
                }
            }
            this.props.HealthTrackingAction.setStateSaga({
                messPT: messData
            });
        }

        // badge from state socket
        messData = this.state.missedMessage;
        if (messData.length > 0) {
            let oldMessLength = messData.length;
            for (let i = messData.length - 1; i >= 0; i--) {
                if (messData[i].user_info._id == profile._id) {
                    messData.splice(i, 1);
                }
            }
            if (oldMessLength != messData.length) {
                this.setState({
                    missedMessage: messData
                });
            }
        }

        this.pageCount = 1;
        this.checkDateFromUser = '';
        this.checkDateToUser = '';
        this.toUser = profile._id;
        this.fullName = OHModel.getFullName(profile);
        this.setState({
            listData: [],
            isLoading: true
        }, () => {
            this.chatWith();
        });
    }

    onPressSend = () => {
        this.onSend();
    }

    onPressLoadmore = () => {
        this.pageCount = this.pageCount + 1;
        this.checkDateFromUser = '';
        this.checkDateToUser = '';
        this.getMessInRoom();
    }

    refresh = () => {
        this.pageCount = 1;
        this.checkDateFromUser = '';
        this.checkDateToUser = '';
        this.getMessInRoom();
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

    renderLoading = () => {
        return (
            <OHLoading width={widthScreen - 40} type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={styles.containerEmpty} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Chưa có tin nhắn'} backgroundColor={'white'} />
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
                <View style={{ position: 'absolute', top: 0, left: 22, zIndex: 99, justifyContent: 'center', alignItems: 'center', width: 16, height: 16, borderRadius: 10, backgroundColor: '#ff0000' }}>
                    <Text style={{ fontSize: 10, color: 'white', backgroundColor: 'transparent' }}>{badgeShow}</Text>
                </View>
            ) : null
        );
    }

    renderListUsers = () => {
        let view = [];
        this.state.listUsers.forEach(element => {
            view.push(this.renderItemUser(element));
        });
        return (
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} >
                {view}
            </ScrollView>
        );
    }

    renderItemUser = (item) => {
        let fullname = OHModel.getFullName(item);
        let sourceImg = (item.avatar && item.avatar != '') ? { uri: (item.avatar) } : require('../../image/avatar/ic_avatar2.jpg');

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

        let bgColor = 'white';
        if (item._id == this.toUser) {
            bgColor = OHConfig.backgroundColor;
        }

        let mess = 0;
        if (this.state.missedMessage.length > 0) {
            this.state.missedMessage.forEach(element => {
                if (element.user_info._id == item._id) {
                    mess = element.count;
                }
            });
        }

        return (
            <View style={{ padding: 10, marginLeft: 5, marginRight: 5, borderRadius: 10, backgroundColor: bgColor }}>
                <TouchableOpacity style={styles.avatarSubContainer} onPress={() => { this.onPressAvatar(item) }}>
                    <View style={{ height: 32, width: 32, borderColor: color, borderWidth: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 28, width: 28, borderRadius: 14 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={styles.nameContainer}>
                        <Text style={styles.name} numberOfLines={1}>{fullname}</Text>
                        <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                    </View>
                    {this.renderBadge(mess)}
                </TouchableOpacity>
            </View>
        );
    }

    renderItemData = (item, sectionID, rowID) => {
        let left = false;
        let user = this.toUser;
        let content = item.content ? item.content : '';
        let dateTime = item.createdAt ? OHModel.formatPastTimeVn(item.createdAt) : '';
        let sourceImg = '';
        if (item.fromUser && item.fromUser._id && item.fromUser._id == user) {
            left = true;
            sourceImg = (item.fromUser.avatar && item.fromUser.avatar != '') ? { uri: (item.fromUser.avatar) } : require('../../image/avatar/ic_avatar2.jpg');
            if (this.checkDateFromUser != '' && this.checkDateFromUser == dateTime) {
                dateTime = '';
            } else {
                if (this.isReload) {
                    this.checkDateFromUser = dateTime;
                }
            }
        } else {
            if (this.checkDateToUser != '' && this.checkDateToUser == dateTime) {
                dateTime = '';
            } else {
                if (this.isReload) {
                    this.checkDateToUser = dateTime;
                }
            }
        }

        let paddBot = 0;
        if (rowID == this.state.listData.length - 1) {
            paddBot = 20;
        }

        return (
            left == true ? (
                <View style={{ marginRight: 80, flexDirection: 'row', alignItems: 'center', paddingBottom: paddBot, marginTop: (dateTime != '' ? 20 : 0) }}>
                    {
                        dateTime != '' ? (
                            <View style={{ height: 32, width: 32, borderColor: OHConfig.borderColor, borderWidth: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center' }}>
                                <Image style={{ height: 28, width: 28, borderRadius: 14 }} source={sourceImg} resizeMode={'cover'} />
                            </View>
                        ) : (
                                <View style={{ width: 32 }}></View>
                            )
                    }
                    <View style={{ flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 12, color: '#999', marginBottom: 2 }}>{dateTime}</Text>
                        <View style={{ flexDirection: 'column', paddingVertical: 5, paddingHorizontal: 10, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}>
                            <Text style={{ fontSize: 14, color: 'white' }}>{content}</Text>
                        </View>
                    </View>
                </View>
            ) : (
                    <View style={{ marginLeft: 80, flexDirection: 'column', alignItems: 'flex-end', paddingBottom: paddBot, marginTop: (dateTime != '' ? 20 : 0) }}>
                        <Text style={{ fontSize: 12, color: '#999', marginBottom: 2 }}>{dateTime}</Text>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-end', paddingVertical: 5, paddingHorizontal: 10, backgroundColor: OHConfig.backgroundColor, borderRadius: 10 }}>
                            <Text style={{ fontSize: 14, color: '#333' }}>{content}</Text>
                        </View>
                    </View>
                )
        );
    }

    renderHeader = () => {
        if (this.isLoadmore) {
            return (
                <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => this.onPressLoadmore()} style={{ marginTop: 5, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: OHConfig.colorRefund, borderRadius: 14 }}>
                        <Text style={{ fontSize: 14, color: 'white' }}>{'XEM THÊM'}</Text>
                    </TouchableOpacity>
                </View>
            );
        } else {
            return null;
        }
    }

    renderListData = () => {
        let datasource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                ref={(ref) => { this.lvData = ref; }}
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
                dataSource={datasource}
                renderHeader={this.renderHeader}
                renderRow={(rowData, sectionID, rowID) => this.renderItemData(rowData, sectionID, rowID)}
                enableEmptySections={true}
                refreshControl={this.renderRefreshControl()}
            />
        );
    }

    updateSize = (height) => {
        this.setState({
            height
        });
    }

    renderData() {
        let view = null;
        if (this.state.listData.length > 0) {
            view = this.renderListData();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }
        return (
            <View style={{ flex: 1, width: widthScreen, backgroundColor: 'white' }}>
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ fontSize: 14, color: '#999' }}>{'Thảo luận về sức khoẻ'}</Text>
                        <Text style={{ fontSize: 12, color: OHConfig.OHColor }}>{this.fullName}</Text>
                    </View>
                    <View style={{ marginTop: 5, height: 1, backgroundColor: OHConfig.OHColor }}></View>
                    <View style={{ flex: 1, paddingHorizontal: 20 }}>
                        {view}
                    </View>
                </View>
                <View style={{ marginBottom: 5, height: 1, backgroundColor: OHConfig.OHColor }}></View>
                <View style={{ flexDirection: 'column' }}>
                    {
                        (this.state.listUsers.length > 0) ? (
                            <View style={{ marginBottom: 5, paddingBottom: 5, borderColor: OHConfig.OHColor, borderBottomWidth: 1 }}>
                                {this.renderListUsers()}
                            </View>
                        ) : null
                    }
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TextInput
                            underlineColorAndroid={'transparent'}
                            placeholder={"Nhập tin nhắn"}
                            onChangeText={(text) => this.setState({ text })}
                            style={{ marginLeft: 5, width: widthScreen - 70, minHeight: 35, height: this.state.height, fontSize: 16, borderWidth: 1, borderColor: OHConfig.OHColor }}
                            editable={true}
                            multiline={true}
                            maxLength={500}
                            value={this.state.text}
                            onContentSizeChange={(e) => this.updateSize(e.nativeEvent.contentSize.height)}
                        />
                        {
                            (this.state.text != '' && this.toUser != '' && this.state.isLoading == false) ? (
                                <View style={{ marginLeft: 10, height: 40, paddingHorizontal: 10, backgroundColor: OHConfig.OHColor, borderRadius: 15, justifyContent: 'center', alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => this.onPressSend()}>
                                        <Text style={{ fontSize: 16, color: 'white' }}>{'GỬI'}</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                    <View style={{ marginLeft: 10, height: 40, paddingHorizontal: 10, backgroundColor: '#ccc', borderRadius: 15, justifyContent: 'center', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 16, color: 'white' }}>{'GỬI'}</Text>
                                    </View>
                                )
                        }
                    </View>
                </View>
            </View>
        );
    }

    render() {
        return (
            (Platform.OS == 'ios') ? (
                <KeyboardAvoidingView style={styles.container} keyboardVerticalOffset={20} behavior="padding" enabled>
                    {this.renderData()}
                </KeyboardAvoidingView>
            ) : (
                    this.renderData()
                )
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: widthScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
    containerItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    avatarSubContainer: {
        flexDirection: 'row',
        justifyContent: 'center'
    },

    nameContainer: {
        marginLeft: 10,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start'
    },

    name: {
        fontSize: 12,
        color: 'black',
        width: 100
    },

    nameBanned: {
        fontSize: 12,
        color: 'gray',
        width: 100
    },

    containerEmpty: {
        flex: 1,
        width: widthScreen - 40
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

const OHHealthTrackingCommentSaga = connect(mapStateToProps, mapDispatchToProps)(OHHealthTrackingComment);

export default OHHealthTrackingCommentSaga;