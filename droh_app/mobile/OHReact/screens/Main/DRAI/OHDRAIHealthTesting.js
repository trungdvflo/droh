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
    FlatList,
    RefreshControl,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Modal
} from 'react-native';

import AsyncStorage from '@react-native-community/async-storage';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';
import NetInfo from "@react-native-community/netinfo";

import SocketIOClient from 'socket.io-client';
import OHLoading from '../../../component/OHLoading';
import OHCheckBox from '../../../component/OHCheckBox';
import * as Animatable from 'react-native-animatable';
import Pdf from 'react-native-pdf';
import OHCollapse from '../../../component/OHCollapse';

var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHContext = require('../../../controls/OHContext');
var OHModel = require('../../../controls/OHModel');
var OHNullScreen = require('../../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey); import { AppEventsLogger } from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../../utils/AppEventKeys';

export default class OHDRAIHealthTesting extends Component {

    // type : 1 text, 2 image, 3 choice, 5 send text, 6 multi choice

    constructor(props) {
        super(props);

        this.isFirst = true;
        this.lastTime = 0;
        this.closeSocket = false;
        this.username = '';

        this.room = 0;
        this.roomId;
        this.isLoadmore = false;
        this.pageCount = 1;

        this.state = {
            listData: [],
            isLoading: true,
            text: '',
            height: 40,
            urlPDF: '',
            showPDF: false,
            hideAnswer: true,
            hideInput: true,
            hideWait: true
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MH_THAO_LUAN, { note: FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MH })
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình thảo luận');
        //--------------------------------------------------------------------------

        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);

        this.overwriteNavBar();
    }

    async componentDidMount() {
        // reconnect
        NetInfo.addEventListener(state => {
            console.log("Connection type: ", state.type);
            console.log("Is connected? ", state.isConnected);
            if (state.isConnected && this.username != '' && !this.isFirst) {
                this.connectSocket();
            }
            this.isFirst = false;

            // check internet
            if (!state.isConnected && this.ohView) {
                this.ohView.showAlertBarMessage('Vui lòng kiểm tra lại kết nối mạng');
                this.setState({
                    isLoading: false
                });
            }
        });

        //-------------------------------------------------------------------
        let result = await AsyncStorage.getItem('USERNAME');
        if (result) {
            this.username = result;
            this.connectSocket();
        }
    }

    componentWillUnmount() {
        if (this.keyboardDidShowListener) {
            this.keyboardDidShowListener.remove();
        }
        this.onEndChat();
    }

    overwriteNavBar = () => {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../../image/home/ic_refresh.png");
            route.onRightButtonPress = this.onPressRightButton;

            navigator.replaceAtIndex(route, navigator.getCurrentRoutes() - 1);
        }
    }

    _keyboardDidShow = () => {
        if (this.flData) {
            setTimeout(() => {
                this.flData.scrollToOffset({ offset: 0, animated: true });
            }, 500);
        }
    }

    onPressRightButton = () => {
        if (this.ohView) {
            this.ohView.showAlert("Xác nhận", 'Toàn bộ thông tin chẩn đoán sẽ bị xóa và khảo sát sẽ thực hiện lại từ đầu. Bạn có chắc chắn muốn tiếp tục xóa?', ['ĐỒNG Ý', 'HỦY'],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        this.resetRoom();
                    }
                }
            );
        }
    }

    connectSocket = () => {
        console.log("socket - connectSocket");
        this.socket = SocketIOClient.connect(OHConfig.ohDomainChat, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: Infinity,
            jsonp: false
        });

        this.joinedRoom();
        this.receivedNewMess();
        this.disconnectSocket();
    }

    joinedRoom = () => {
        try {
            let data = {
                from: { phone: this.username },
                to: { phone: 'chatbot' },
                room: '',
                roomId: ''
            }
            let Me = this;
            this.socket.emit("join-room", data, function (err, result) {
                console.log("socket - joinedRoom");
                if (err) {
                    console.log("--- join room error");
                    if (result && result.userFrom) {
                        Me.userFromInfo = result.userFrom;
                    }
                    if (result && result.userTo) {
                        Me.userToInfo = result.userTo;
                    }
                    if (result && result.room) {
                        Me.room = parseInt(result.room);
                    }
                    if (result && result.roomid) {
                        Me.roomId = result.roomid;
                    }
                    setTimeout(() => {
                        if (result && result.roomid) {
                            Me.getAllMessages(result.roomid);
                        }
                    }, 500);
                    Me.roomClosed = true;
                } else {
                    if (result && result.userFrom) {
                        Me.userFromInfo = result.userFrom;
                    }
                    if (result && result.userTo) {
                        Me.userToInfo = result.userTo;
                    }
                    if (result && result.room) {
                        Me.room = parseInt(result.room);
                    }
                    if (result && result.roomid) {
                        Me.roomId = result.roomid;
                    }
                    setTimeout(() => {
                        if (result && result.roomid) {
                            Me.getAllMessages(result.roomid);
                        }
                    }, 500);
                }
            });
        } catch (e) {

        }
    }

    getAllMessages = (roomid) => {
        if (roomid && roomid != "") {
            var url = OHConfig.ohDomain + '/messenger/room?page=' + this.pageCount;
            var _body = {
                "data": {
                    "room": {
                        "id": roomid
                    }
                }
            };
            OHModel.sendMsgToBackend(url, _body, 'POST', this.receiveAllMessages)
        }
    }

    receiveAllMessages = (responseData) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (responseData.result == "true") {
            let resData = responseData.one_health_msg;

            let resTemp = [];
            this.isLoadmore = (resData.length == 25) ? true : false;
            if (this.pageCount > 1) {
                resTemp = this.state.listData.concat(resData);
            } else {
                resTemp = resData;
            }
            // ------ check dup
            for (let i = resTemp.length - 1; i >= 0; i--) {
                for (let j = 0; j < i; j++) {
                    if (resTemp[i]._id === resTemp[j]._id) {
                        resTemp.splice(i, 1);
                    }
                }
            }
            // ------ end check dup
            //--------------------------------------------------
            let hideInput = true;
            if (resTemp.length > 0) {
                let end = resTemp[0];
                if (end.type == 5) {
                    hideInput = false;
                }
            }
            this.setState({
                hideAnswer: false,
                hideWait: true,
                isLoading: false,
                listData: resTemp
            });
            setTimeout(() => {
                this.setState({
                    hideInput: hideInput
                });
            }, 500);
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    receivedNewMess = () => {
        var Me = this;
        this.socket.on("new-message", function (data) {
            // console.log('--- receivedNewMess: ', JSON.stringify(data));

            let newItem = {};
            if (data.messages) {
                newItem = data.messages;
                newItem.message = data.message;
                newItem.type = data.type;
                newItem.created_time = data.created_time;
                newItem.sender = data.from;
            } else {
                newItem = data;
                newItem.sender = data.from;

                if (newItem.type == 1) {
                    return;
                }
            }
            newItem._id = (new Date().getTime() + '');

            console.log('--- receivedNewMess -- new item : ', JSON.stringify(newItem));

            let newList = Me.state.listData;
            newList.unshift(newItem);           // push first

            //--------------------------------------------------
            let hideInput = true;
            if (newItem.type == 5) {
                hideInput = false;
            }

            Me.setState({
                hideWait: true              // hide wait
            });
            setTimeout(() => {
                Me.setState({
                    listData: newList       // show new question
                });
            }, 800);
            setTimeout(() => {
                Me.setState({
                    hideAnswer: false,      // show answer
                    hideInput: hideInput    // show input
                });
            }, 1200);
        });
    }

    disconnectSocket = () => {
        var Me = this;
        this.socket.on('disconnect', function (reason) {
            // Do stuff (probably some jQuery)
            console.log("--- disconnectSocket: " + reason);
            if (!Me.closeSocket) {
                // check double
                let d = new Date();
                if (d.getTime() - Me.lastTime < 15000) {
                    return;
                }
                Me.lastTime = d.getTime();
                // end check double

                Me.connectSocket();
            }
        });
    }

    onEndChat = () => {
        this.closeSocket = true;
        this.socket.close(true);
        this.socket.disconnect();
    }

    onSend = () => {
        // check double
        let d = new Date();
        if (d.getTime() - this.lastTime < 1500) {
            return;
        }
        this.lastTime = d.getTime();
        // end check double

        console.log("socket - onSend");
        let url = OHConfig.ohDomainChat + '/new-message';
        let createdTime = new Date();
        let _body = {
            created_time: createdTime.toISOString(),
            from: { phone: this.username },
            to: { phone: 'chatbot' },
            room: this.room,
            socketId: this.socket.id,
            message: this.state.text,
            type: 5
        };

        // new item
        let newItem = {};
        newItem = _body;
        newItem.sender = _body.from;
        newItem._id = (new Date().getTime() + '');
        let newList = this.state.listData;
        newList.unshift(newItem);           // push first

        this.setState({
            hideAnswer: true,    // hide input
            hideInput: true
        });
        setTimeout(() => {
            this.setState({
                hideWait: false // show wait
            });
        }, 800);
        setTimeout(() => {
            this.setState({
                listData: newList,  // show new answer
                text: ''
            }, () => {
                OHModel.sendMsgToBackend(url, _body, 'POST', (response) => {
                    if (response.result == "true") {

                    } else {

                    }
                });
            });
        }, 1600);
    }

    resetRoom = () => {
        this.isLoadmore = false;
        this.pageCount = 1;

        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        var url = OHConfig.ohDomain + '/messenger/room';
        var _body = {
            "data": {
                "room": {
                    "id": this.roomId
                }
            }
        };
        OHModel.sendMsgToBackend(url, _body, 'DELETE', (response) => {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (response.result == "true") {
                this.setState({
                    isLoading: true,
                    listData: []
                }, () => {
                    this.onEndChat();
                    this.connectSocket();
                });
            } else {
                let mess = 'Không thể kết nối đến hệ thống. Bạn vui lòng thử lại sau!';
                if (this.ohView) {
                    this.ohView.showAlert("Thông báo", mess, ['ĐÓNG'],
                        (selectedIndex) => {
                            if (selectedIndex == 0) {

                            }
                        }
                    );
                }
            }
        });
    }

    onPressSpecial = (item) => {
        OHContext.startActivity("OHHomeListDortorRoot", { special: item });
    }

    onPressShowPDF = (urlPDF) => {
        this.setState({
            showPDF: true,
            urlPDF: urlPDF
        });
    }

    onPressShowExplain = (mess) => {
        if (this.ohView) {
            this.ohView.showAlert("Giải thích", mess, ['ĐÓNG'],
                (selectedIndex) => {

                }
            );
        }
    }

    onPressSend = () => {
        this.onSend();
    }

    onPressLoadmore = () => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        this.pageCount = this.pageCount + 1;
        this.getAllMessages(this.roomId);
    }

    renderLoading = () => {
        return (
            <OHLoading type={7} number={10} />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={styles.containerEmpty}>
                <OHNullScreen text={'Chưa có tin nhắn'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

    renderModalPDF = () => {
        let source = this.state.urlPDF;
        return (
            <Modal
                animationType="slide"
                transparent={false}
                visible={this.state.showPDF}
                onRequestClose={() => { }}>
                <View style={{ paddingBottom: (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") ? 20 : 0, marginTop: (Platform.OS == 'ios' ? 40 : 0) }}>
                    <Pdf ref={(pdf) => { this.pdf = pdf; }}
                        source={{ uri: source, cache: true }}
                        page={1}
                        horizontal={false}
                        scale={1}
                        onLoadComplete={(pageCount) => {
                            this.setState({ pageCount: pageCount });
                            console.log(`total page count: ${pageCount}`);
                        }}
                        onPageChanged={(page, pageCount) => {
                            this.setState({ page: page });
                            console.log(`current page: ${page}`);
                        }}
                        onError={(error) => {
                            console.log(error);
                        }}
                        style={{ height: heightScreen, width: widthScreen }} />

                    <TouchableOpacity style={{ position: 'absolute', right: 20, top: 20, backgroundColor: '#ccc', borderRadius: 15 }}
                        onPress={() => this.setState({ showPDF: false })}>
                        <Text style={{ fontSize: 16, color: '#666', marginHorizontal: 10, marginVertical: 5 }}>{'ĐÓNG'}</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        );
    }

    renderSpecial = (special) => {
        let view = [];
        for (let i = 0; i < special.length; i++) {
            let item = special[i];
            view.push(
                <TouchableOpacity style={{ marginBottom: 5, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: '#ffffcc', borderRadius: 15 }}
                    onPress={() => this.onPressSpecial(item)}>
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{item.name}</Text>
                </TouchableOpacity>
            );
        }
        return view;
    }

    renderItemData = (data) => {
        let item = data.item;
        let left = false;
        let content = item.message ? item.message : '';
        let dateTime = item.created_time ? OHModel.formatPastTimeVn(item.created_time) : '';
        let sourceImg = '';
        let explain = '';
        let spec = [];
        let urlPDF = '';
        if (item.sender && item.sender.username && item.sender.username == 'chatbot') {
            left = true;
            sourceImg = (item.sender.avatar && item.sender.avatar.url && item.sender.avatar.url != '') ? { uri: (item.sender.avatar.url) } : require('../../../image/avatar/ic_avatar2.jpg');
            if (item.explaination && item.explaination.length > 0) {
                explain = item.explaination.toString(); // array to string
            }
            if (item.specialty_suggestion && item.specialty_suggestion.length > 0) {
                spec = item.specialty_suggestion;
            }
            if (item.url && item.url.length > 0) {
                urlPDF = item.url[0];
            }
        }

        let paddBot = 0;
        if (data.index == 0) {
            paddBot = 20;
        }

        return (
            (left == true) ? (
                <View style={{ marginRight: 80, flexDirection: 'row', alignItems: 'center', paddingBottom: paddBot, marginTop: 20 }}>
                    <View style={{ height: 54, width: 54, borderRadius: 27, borderColor: OHConfig.borderColor, borderWidth: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Image style={{ height: 50, width: 50, borderRadius: 25 }} source={sourceImg} resizeMode={'cover'} />
                    </View>
                    <View style={{ flexDirection: 'column', marginLeft: 10 }}>
                        <Text style={{ fontSize: 10, color: '#999', marginBottom: 2 }}>{dateTime}</Text>
                        <View style={{ width: widthScreen - 120, flexDirection: 'row' }}>
                            <View style={{ maxWidth: widthScreen - 140, flexDirection: 'column', paddingVertical: 5, paddingHorizontal: 10, backgroundColor: OHConfig.OHColor, borderRadius: 10 }}>
                                <Text style={{ flex: 1, fontSize: 14, color: 'white' }}>{content}</Text>
                                {
                                    (urlPDF != '') ? (
                                        <View style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, marginTop: 10 }}>
                                            <TouchableOpacity style={{ paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#ffffcc', borderRadius: 15 }} onPress={() => this.onPressShowPDF(urlPDF)}>
                                                <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'XEM KẾT QUẢ CHẨN ĐOÁN'}</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ) : null
                                }
                                {
                                    (spec.length > 0) ? (
                                        <View style={{ flexDirection: 'column', marginTop: 10 }}>
                                            <Text style={{ marginBottom: 5, fontSize: 14, color: '#ffffcc' }}>{'Bạn có muốn liên hệ với bác sĩ chuyên khoa?'}</Text>
                                            {this.renderSpecial(spec)}
                                        </View>
                                    ) : null
                                }
                            </View>
                            {
                                (explain != '') ? (
                                    <TouchableOpacity style={{ width: 20, height: 20, borderRadius: 10, marginLeft: 2, backgroundColor: 'tomato', alignItems: 'center', justifyContent: 'center' }}
                                        onPress={() => this.onPressShowExplain(explain)}>
                                        <Text style={{ fontSize: 16, fontWeight: 'bold', color: 'white' }}>{'?'}</Text>
                                    </TouchableOpacity>
                                ) : null
                            }
                        </View>
                    </View>
                </View>
            ) : (
                    <View style={{ marginLeft: 80, flexDirection: 'column', alignItems: 'flex-end', paddingBottom: paddBot, marginTop: 20 }}>
                        <Text style={{ fontSize: 10, color: '#999', marginBottom: 2 }}>{dateTime}</Text>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-end', paddingVertical: 5, paddingHorizontal: 10, backgroundColor: '#f2f2f2', borderRadius: 10 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{content}</Text>
                        </View>
                    </View>
                )
        );
    }

    renderHeader = () => {
        if (this.isLoadmore) {
            return (
                <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => this.onPressLoadmore()} style={{ marginTop: 10, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: OHConfig.colorRefund, borderRadius: 14 }}>
                        <Text style={{ fontSize: 14, color: 'white' }}>{'XEM THÊM'}</Text>
                    </TouchableOpacity>
                </View>
            );
        } else {
            return null;
        }
    }

    renderFooter = () => {
        return (
            <OHCollapse ref={(ref) => this.colWait = ref} collapsed={this.state.hideWait}>
                <View style={{ flexDirection: 'column', padding: 10 }}>
                    <Image style={{ width: 40, height: 40 }} source={require('../../../image/chat/ic_loading.gif')} />
                </View>
            </OHCollapse>
        );
    }

    renderListData = () => {
        return (
            <FlatList
                ref={(ref) => this.flData = ref}
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
                data={this.state.listData}
                ListFooterComponent={this.renderHeader}
                renderItem={this.renderItemData}
                enableEmptySections={true}
                inverted={true}
            />
        );
    }

    updateSize = (height) => {
        this.setState({
            height
        });
    }

    onPressChoice = (item) => {
        // check double
        let d = new Date();
        if (d.getTime() - this.lastTime < 1500) {
            return;
        }
        this.lastTime = d.getTime();
        // end check double

        let createdTime = new Date();
        let data = {
            created_time: createdTime.toISOString(),
            from: { phone: this.username },
            to: { phone: 'chatbot' },
            room: this.room,
            socketId: this.socket.id,
            type: 3,
            message: item.content,
            selected_id: item.id
        };
        let url = OHConfig.ohDomainChat + '/new-message';
        let _body = data;

        // new item
        let newItem = {};
        newItem = _body;
        newItem.sender = _body.from;
        newItem._id = (new Date().getTime() + '');
        let newList = this.state.listData;
        newList.unshift(newItem);           // push first

        this.setState({
            hideAnswer: true    // hide answer
        });
        setTimeout(() => {
            this.setState({
                hideWait: false // show wait
            });
        }, 800);
        setTimeout(() => {
            this.setState({
                listData: newList   // show new answer
            }, () => {
                OHModel.sendMsgToBackend(url, _body, 'POST', (response) => {
                    if (response.result == "true") {

                    } else {

                    }
                });
            });
        }, 1600);
    }

    onPressMultiChoice = (suggData) => {
        // check double
        let d = new Date();
        if (d.getTime() - this.lastTime < 1500) {
            return;
        }
        this.lastTime = d.getTime();
        // end check double

        let listID = [];
        let mess = '';
        for (let i = 0; i < suggData.length; i++) {
            if (suggData[i].checked) {
                mess += (mess != '' ? '\n' : '') + suggData[i].content;
                listID.push(suggData[i].id);
            }
        }
        let createdTime = new Date();
        let data = {
            created_time: createdTime.toISOString(),
            from: { phone: this.username },
            to: { phone: 'chatbot' },
            room: this.room,
            socketId: this.socket.id,
            type: 6,
            message: mess,
            list_selected: listID
        };
        let url = OHConfig.ohDomainChat + '/new-message';
        let _body = data;

        // new item
        let newItem = {};
        newItem = _body;
        newItem.sender = _body.from;
        newItem._id = (new Date().getTime() + '');
        let newList = this.state.listData;
        newList.unshift(newItem);           // push first

        this.setState({
            hideAnswer: true    // hide answer
        });
        setTimeout(() => {
            this.setState({
                hideWait: false // show wait
            });
        }, 800);
        setTimeout(() => {
            this.setState({
                listData: newList   // show new answer
            }, () => {
                OHModel.sendMsgToBackend(url, _body, 'POST', (response) => {
                    if (response.result == "true") {

                    } else {

                    }
                });
            });
        }, 1600);
    }

    onPressChoiceChecked = (item) => {
        let data = this.state.listData;
        let suggData = data[0].suggestion;

        for (let i = 0; i < suggData.length; i++) {
            if (item.id == suggData[i].id) {
                if (item.checked == null) {
                    suggData[i].checked = true;
                } else {
                    suggData[i].checked = !item.checked;
                }
            }
        }
        data[0].suggestion = suggData;
        this.setState({
            listData: data
        });
    }

    renderChoice = (data) => {
        let view = [];
        for (let i = 0; i < data.length; i++) {
            let item = data[i];
            view.push(
                <TouchableOpacity style={{ width: widthScreen - 20, alignItems: 'center', justifyContent: 'center', marginHorizontal: 10, padding: 10 }}
                    onPress={() => this.onPressChoice(item)}>
                    <Text style={{ fontSize: 14, color: OHConfig.OHColor, textAlign: 'center' }}>{(item.content ? item.content : '')}</Text>
                </TouchableOpacity>
            );
        }
        return (
            <View style={{ flexDirection: 'column', paddingBottom: 5 }}>
                {view}
            </View>
        );
    }

    renderMultiChoice = (data) => {
        let noCheck = true;
        let view = [];
        for (let i = 0; i < data.length; i++) {
            let item = data[i];
            if (item.checked) {
                noCheck = false;
            }
            view.push(
                <TouchableOpacity style={{ width: widthScreen - 20, marginHorizontal: 10, marginVertical: 5, paddingVertical: 7 }}
                    onPress={() => this.onPressChoiceChecked(item)}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor }}>{(item.content ? item.content : '')}</Text>
                        <OHCheckBox isRadio={true} checked={item.checked ? true : false} color={'#ccc'} size={24} />
                    </View>
                </TouchableOpacity>
            );
        }
        return (
            <View style={{ flexDirection: 'column', paddingBottom: 5 }}>
                {view}
                <View>
                    <TouchableOpacity disabled={noCheck} style={{ width: widthScreen - 20, alignItems: 'center', justifyContent: 'center', marginHorizontal: 10, marginVertical: 5, padding: 10, borderRadius: 20, backgroundColor: (noCheck ? '#ccc' : OHConfig.colorRefund) }}
                        onPress={() => this.onPressMultiChoice(data)}>
                        <Text style={{ fontSize: 14, fontWeight: 'bold', color: 'white', textAlign: 'center' }}>{'GỬI'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderData() {
        let listData = this.state.listData;
        let suggData = [];
        let type = 0;
        let view = null;
        if (listData.length > 0) {
            view = this.renderListData();
            //--------------------------------------------------
            let end = listData[0];
            if (end.suggestion && end.suggestion.length > 0) {
                suggData = end.suggestion;
            }
            type = end.type;
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }

        return (
            <View style={{ flex: 1, width: widthScreen, backgroundColor: 'white' }}>
                <View style={{ height: 1, backgroundColor: 'white' }}></View>
                <View style={{ flex: 1, flexDirection: 'column', paddingHorizontal: 10 }}>
                    {view}
                    {this.renderFooter()}
                </View>
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: OHConfig.borderColor }}></View>
                <OHCollapse ref={(ref) => this.colAnswer = ref} collapsed={this.state.hideAnswer}>
                    {
                        (suggData.length > 0) ? (
                            (type == 6) ? this.renderMultiChoice(suggData) : this.renderChoice(suggData)
                        ) : null
                    }
                </OHCollapse>
                <OHCollapse ref={(ref) => this.colInput = ref} collapsed={this.state.hideInput}>
                    {
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, backgroundColor: OHConfig.backgroundColor }}>
                            <TextInput
                                underlineColorAndroid={'transparent'}
                                placeholder={"Nhập vấn đề của bạn"}
                                onChangeText={(text) => this.setState({ text })}
                                style={{ marginLeft: 10, width: widthScreen - 70, minHeight: 35, height: this.state.height, fontSize: 16, paddingHorizontal: 15, borderRadius: 20, backgroundColor: 'white' }}
                                editable={true}
                                multiline={true}
                                maxLength={500}
                                value={this.state.text}
                                onContentSizeChange={(e) => this.updateSize(e.nativeEvent.contentSize.height)}
                            />
                            {
                                (this.state.text != '' && this.state.isLoading == false) ? (
                                    <View style={{ marginHorizontal: 10, height: 40, paddingHorizontal: 10, backgroundColor: OHConfig.OHColor, borderRadius: 20, justifyContent: 'center', alignItems: 'center' }}>
                                        <TouchableOpacity onPress={() => this.onPressSend()}>
                                            <Text style={{ fontSize: 16, color: 'white' }}>{'GỬI'}</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                        <View style={{ marginHorizontal: 10, height: 40, paddingHorizontal: 10, backgroundColor: '#ccc', borderRadius: 20, justifyContent: 'center', alignItems: 'center' }}>
                                            <Text style={{ fontSize: 16, color: 'white' }}>{'GỬI'}</Text>
                                        </View>
                                    )
                            }
                        </View>
                    }
                </OHCollapse>
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: OHConfig.borderColor }}></View>
            </View >
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={{ backgroundColor: 'white', paddingBottom: (Platform.OS === 'ios' && OHModel.detectDeviceIphone() === "IPHONEX") ? 20 : 0 }}>
                {
                    (Platform.OS == 'ios') ? (
                        <KeyboardAvoidingView style={styles.container} keyboardVerticalOffset={95} behavior="padding" enabled>
                            {this.renderData()}
                        </KeyboardAvoidingView>
                    ) : (
                            this.renderData()
                        )
                }
                {this.renderModalPDF()}
            </OHView>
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