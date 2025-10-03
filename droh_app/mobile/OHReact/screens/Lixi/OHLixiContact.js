import React, { Component } from 'react';
import { AppRegistry, View, Easing, Alert, StyleSheet, RefreshControl, Dimensions, Text, Keyboard, TouchableOpacity, TouchableWithoutFeedback, ListView, Image, Animated, Platform, ScrollView } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { Button, CheckBox } from 'native-base';
import AsyncStorage from '@react-native-community/async-storage';
var TimerMixin = require('react-timer-mixin');
var createReactClass = require('create-react-class');
var OHView = require('../../component/OHView');

var OHConfig = require('../../controls/OHConfig');
var OHModel = require('../../controls/OHModel');
var OHContext = require('../../controls/OHContext');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var OHNullScreen = require('../../component/OHNullScreen');
var OHSocialNetworkTitle = require('../Main/SocialNetwork/Avatar/OHSocialNetworkTitle');
import OHPickerView from '../../component/OHPickerView';
import Communications from 'react-native-communications';
import OHLoading from '../../component/OHLoading';
import Search from 'react-native-search-box';

var OHLixiContact = createReactClass({
    mixins: [TimerMixin],
    isLoadingFooter: false,
    isLoadingSearchUserFooter: false,
    page: 1,
    pageSearchUser: 1,
    indexNewfeed: 0,
    //isLoading: true,
    elementArray: [],

    getInitialState: function () {
        this.textSearch = ""
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        return {
            heightHackView: 0,
            isShowHint: true,
            isLoading: true,
            isLoadingSearchUser: true,
            dataUsers: [],
            listUserType: [],
            contactList: [],
            typeSearchText: null,
            listData: [],
            elements: [],
            typePickerVisible: false,
            typesList: [],
            typeSelectedItem: {},
            selectedType: '',
            phonenumber: '',
        };
    },

    onBackPress: function () {
        const { elements } = this.state;
        this.props.parameters.onChangedData(this.state.elements);
        this.props.navigator.pop();
    },

    overwriteNavBar: function () {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonTitle = 'Xong';
            route.onRightButtonPress = this.onBackPress;
            route.onLeftButtonPress = this.onBackPress;
            //navigator.replace(route);
            navigator.replaceAtIndex(route, 1);
        }
    },

    async componentWillMount() {
        let result = await AsyncStorage.getItem('CONFIGS');
        if (result) {
            let temp = JSON.parse(result);
            this.setState({
                listUserType: (temp.user_conf ? temp.user_conf : [])
            });
        }
        let result1 = await AsyncStorage.getItem('USERNAME');
        if (result1) {
            this.setState({
                phonenumber: result1
            });
        }

        let cloneElements = this.state.elements;
        const { parameters } = this.props;
        for (let obj of parameters.personName) {
            cloneElements.push(obj);
        }
        this.setState({ elements: cloneElements });
        this.overwriteNavBar();
    },

    componentDidMount: function () {
        this.setTimeout(() => {
            this.getListSuggestContact();
        }, 800);
    },

    renderFooter: function () {
        if (this.isLoadingFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    },

    renderFooterSearchUser: function () {
        if (this.isLoadingSearchUserFooter == false) {
            return null;
        }

        return (
            <OHLoading />
        );
    },

    getListSuggestContact: function () {
        let _ = this;
        // this.setTimeout(() => { // FIX BackEnd not response
        //     this.setState({
        //         isLoading: false
        //     });
        // }, 800);

        var _url = OHConfig.ohDomainSocialNetwork + '/api/contact/suggests?limit=20&page=' + this.page + '&following=false';
        var _body = {};
        OHModel.sendMsgToBackend(_url, _body, 'GET', this.onDataReceivedListSuggestContact);
    },

    refresh: function () {
        this.page = 1;
        this.isLoadingFooter = false;
        this.setState({
            isLoading: true
        });
        this.setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
        this.getListSuggestContact();
    },

    refreshSearchUser: function () {
        this.pageSearchUser = 1;
        this.isLoadingSearchUserFooter = false;
        this.setState({
            isLoadingSearchUser: true
        });
        this.setTimeout(() => {
            this.setState({
                isLoadingSearchUser: false
            });
        }, 10000);
        this.sendMsgToBackendSearchUsers();
    },


    onDataReceivedListSuggestContact: function (responseData) {
        this.isLoadingFooter = false;
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            let newData = [];
            if (this.page > 1) {
                //let clonedArray = this.addCheckedToArray(responseData.one_health_msg);
                const { listData } = this.state;
                if (responseData.one_health_msg.length > 0) {
                    newData = listData.concat(responseData.one_health_msg);
                }
            } else {
                newData = responseData.one_health_msg;
            }
            if (responseData.one_health_msg.length == 20) {
                this.isLoadingFooter = true;
            }

            // create _id for item
            for (let i = 0; i < newData.length; i++) {
                if (newData[i]._id === undefined) {
                    newData[i]._id = i;
                }
            }
            //------------------------------------------
            this.setState({
                listData: newData,
                isLoading: false
            });
        } else {
            this.setState({
                isLoading: false
            });
        }

    },

    onDataReceivedSearchUsers: function (responseData) {
        //Keyboard.dismiss();
        this.isLoadingSearchUser = false;
        if (responseData && responseData.result == "true") {
            let newData = [];
            if (this.pageSearchUser > 1) {
                let refArray = responseData.one_health_msg || [];
                if (refArray.length > 0) {
                    newData = this.state.dataUsers.concat(refArray);
                }
            } else {
                newData = responseData.one_health_msg;
            }
            if (responseData.one_health_msg.length == 20) {
                this.isLoadingSearchUserFooter = true;
            }

            // create _id for item
            for (let i = 0; i < newData.length; i++) {
                if (newData[i]._id === undefined) {
                    newData[i]._id = i;
                }
            }
            //------------------------------------------
            this.setState({
                dataUsers: newData,
                isLoadingSearchUser: false
            });
        } else {
            this.setState({
                isLoadingSearchUser: false
            });
        }
    },

    renderRefreshControl() {
        const { isLoading } = this.state;
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderRefreshControlSearchUser() {
        const { isLoadingSearchUser } = this.state;
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={isLoadingSearchUser}
                onRefresh={this.refreshSearchUser}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    },

    renderSearch: function () {
        return (
            <View style={{ width: widthScreen, borderRadius: 7, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: 'white' }}>
                <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                    <Search
                        ref={ref => this.refTextSearch = ref}
                        placeholder="Tìm kiếm"
                        cancelTitle="Hủy"
                        marginLeftNon={true}
                        onSearch={this.onSearchTab}
                        onChangeText={this.onChangeTextTab}
                        afterDelete={this.afterDeleteTab}
                        onCancel={this.onCancelTab}
                        onFocus={this.onFocusTab}
                        backgroundColorInput={OHConfig.backgroundColor}
                        backgroundColor={"transparent"}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.textColor}
                        tintColorDelete={OHConfig.textColor}
                        titleCancelColor={OHConfig.textColor}
                    />
                </View>
            </View>
        );
    },

    onSearchTab: function () {

    },

    onFocusTab: function () {
        this.setTimeout(() => {
            this.setState({
                isShowHint: true,
            });
        }, 200);
    },

    onCancelTab: function () {
        this.textSearch = "";
        this.setState({
            dataUsers: [],
            isShowHint: true,
        });
    },

    searchUserInContactList: function (text) {
        for (let user of this.state.contactList) {
            let phones = user;
            if (phones[0] === text) {
                return user;
            }
        }
    },

    onChangeTextTab: function (text) {
        this.textSearch = text;
        if (this.textSearch !== '') {
            if (this._timer) clearTimeout(this._timer)
            this._timer = this.setTimeout(() => {
                // call search API
                var validationTel = this.checkTelephone(this.textSearch);
                this.sendMsgToBackendSearchUsers();
            }, 600);
        } else {

        }
    },

    sendMsgToBackendSearchUsers: function (page = 1) {
        this.setTimeout(() => { // FIX BackEnd not response
            this.setState({
                isLoadingSearchUser: false
            });
        }, 10000);

        let url = OHConfig.ohDomainSocialNetwork + '/api/post/search-keyword?keyword=' + encodeURIComponent(this.textSearch) + '&limit=10&page=' + this.pageSearchUser + '&type=user';
        OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedSearchUsers)
    },

    sendMsgToBackendSearchUsersByTelephone: function () {
        //let url = OHConfig.ohDomainSocialNetwork + '/api/profile/tag_name?keyword=' + encodeURIComponent(this.textSearch) + '&limit=10&page=1&userType=3';
        //OHModel.sendMsgToBackend(url, {}, 'GET', this.onDataReceivedSearchUsers)
    },



    afterDeleteTab: function () {
        this.textSearch = "";
        this.setState({
            dataUsers: []
        });
        if (this.textSearch !== '') this.sendMsgToBackendSearchUsers();
    },

    renderHint: function () {
        return (
            <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: OHConfig.backgroundColor }}>
                <View style={{ width: widthScreen - 40, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor, backgroundColor: "white", padding: 20, marginVertical: 20, marginHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.textColor, fontSize: 16, marginBottom: 10 }}>
                        {"Hướng dẫn:"}
                    </Text>
                    <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 14, marginLeft: 30 }}>
                        {"Nhập username ở thanh tìm kiếm"}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: widthScreen, paddingVertical: 10, marginTop: 10 }}>
                    <TouchableOpacity onPress={() => {
                        //this.props.parameters.onChangedData({toAvatar:'',toName:''});
                        this.props.navigator.pop();
                    }}>
                        <Image style={{ width: 50, height: 50, resizeMode: 'stretch' }} source={require('../../image/chat/chatheads-delete1.png')} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    renderTextSearch: function (text) {
        return (
            <View key={'rtsr'} style={{ width: widthScreen, backgroundColor: OHConfig.backgroundColor, paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                <Text style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', color: OHConfig.secondTextColor, fontSize: 16 }}>
                    {'Kết quả tìm kiếm cho "' + text + '"'}
                </Text>
            </View>
        );
    },

    renderListSearchItem: function () {
        const { dataUsers } = this.state;
        var dataSource = this.ds.cloneWithRows(dataUsers);
        return (
            <ListView
                key={this.indexNewfeed}
                ref={ref => this.listViewSearch = ref}
                style={{ flex: 1, width: widthScreen }}
                enableEmptySections={true}
                refreshControl={this.renderRefreshControlSearchUser()}
                onEndReached={this.loadMoreSearchUsersData}
                onEndReachedThreshold={300}
                dataSource={dataSource}
                renderRow={this.renderItemSearch}
                renderFooter={this.renderFooterSearchUser}
            />
        );
    },

    renderItemSearch: function (item, index) {
        var toAvatar = (item && item.avatar && item.avatar.url) ? item.avatar.url : "";
        var toName = OHModel.getFullName(item);
        let _id = item._id;
        let checked = this.checkId(_id);
        var { username = '', avatar = {} } = item;
        var { url = '' } = avatar;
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
        if (this.state.phonenumber !== username) {
            return (
                <View key={"its" + _id} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingRight: Platform.OS === 'ios' ? OHConfig.marginHorizontalApp : 0, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                    <TouchableOpacity key={"to1" + _id} style={{ width: Platform.OS === 'ios' ? (widthScreen - (OHConfig.marginHorizontalApp * 2)) : widthScreen, marginHorizontal: Platform.OS === 'ios' ? OHConfig.marginHorizontalApp : 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                        onPress={this.onPressCheckBox(item, index, this)}
                    >
                        {/* <View key={"v4" + index} style={{ width: 52, height: 52, borderRadius: 26, borderColor: color, borderWidth: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: toAvatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                    </View> */}
                        <View style={{ flex: 0.3, flexDirection: 'row' }}>
                            <View style={{ flex: 0.3, justifyContent: 'center', alignItems: 'center' }}>
                                <CheckBox key={'cb' + _id} checked={checked} color="green"
                                    style={{ borderRadius: 25 }}
                                    onPress={this.onPressCheckBox(item, index, this)} />
                            </View>
                            <View style={{ flex: 0.7, paddingLeft: 20 }}>
                                <View key={"v4" + index} style={{ width: 52, height: 52, borderRadius: 26, borderColor: 'green', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                    <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: toAvatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                                </View>
                            </View>
                        </View>
                        <View key={"v1" + index} style={{ flex: 0.7, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                            {/* <View key={"v2" + index} style={{ width: widthScreen - 130, marginLeft: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text key={"t1" + index} style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{toName}</Text>
                            <Text key={"t1" + index} style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{username}</Text>
                        </View> */}
                            <View style={{ flex: 0.7, marginLeft: 10 }}>
                                <Text style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{toName}</Text>
                                <Text style={{ color: OHConfig.secondTextColor, fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{username}</Text>
                            </View>
                            <View key={"v7" + index} style={{ flex: 0.3, flexDirection: 'column', marginLeft: 10 }}>
                                <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>
            );
        } else {
            return null;
        }
    },

    getListObjSame: function () {

    },

    filterContactList: function (array) {
        var clonedArray = [...array];
        for (let obj of clonedArray) {
            let { phones } = obj;
            let clonedPhones = [];
            for (let tel of phones) {
                clonedPhones.push(tel.replace(/\(|\)|\-/gi, ''));
            }
            obj.phones = clonedPhones;
            clonedPhones = [];
        }
    },

    async getContactListFromAsyncStorage() {
        let value = await AsyncStorage.getItem('CONTACT_LIST');
        if (value && JSON.parse(value) && JSON.parse(value).length > 0) {
            const data = JSON.parse(value);
            this.filterContactList(data);
            this.setState({ contactList: data });
        }
    },

    renderEmpty: function (text) {
        return (
            <ScrollView key={'rnde'} style={styles.containerEmtry}
            //refreshControl={this.renderRefreshControl()}
            >
                <OHNullScreen text={text} />
            </ScrollView>
        );
    },

    loadMoreData: function () {
        const { listData } = this.state;
        if (listData.length >= 20) {
            if (listData.length === (20 * (this.page))) {
                this.isLoadingFooter = true;
                //page 
                this.page = this.page + 1;
                this.getListSuggestContact();
                // this.setState({
                //     isLoading: false
                // });
            }
            // this.requestAnimationFrame(() => {
            //     this.setState({
            //         isLoading: false
            //     });
            // });

            // if(Platform.OS === 'android'){
            //     this.setState({
            //         isLoading: false
            //     });
            // }
        }
    },

    loadMoreSearchUsersData: function () {
        const { dataUsers } = this.state;
        if (dataUsers.length >= 20) {
            this.isLoadingSearchUserFooter = true;
            this.pageSearchUser = this.pageSearchUser + 1;
            this.sendMsgToBackendSearchUsers();
            // this.setState({
            //     isLoadingSearchUser: false
            // });
        }
    },

    addCheckedToArray: function (array) {
        let cloned = [];
        if (array.length === 0) {
            return [];
        }
        for (let obj of array) {
            cloned.push({
                ...obj,
                checked: false
            });
        }
        return cloned;
    },

    renderContactList: function () {
        // const dataSource = new ListView.DataSource({rowHasChanged: (r1, r2) => r1.checked !== r2.checked});
        const { listData } = this.state;
        let contactList = this.ds.cloneWithRows(listData);

        return (
            <ListView
                dataSource={contactList}
                keyExtractor={(item, index) => item._id}
                refreshControl={this.renderRefreshControl()}
                renderRow={this.renderContactListItem}
                onEndReachedThreshold={300}
                onEndReached={this.loadMoreData}
                style={{ flex: 1 }}
                renderFooter={this.renderFooter}
            />
        );
    },

    addElementToArray: function (item, array) {
        if (array.length === 0) {
            return -1;
        }
        for (let i = 0; i < array.length; i++) {
            if (array[i]._id === item._id) {
                return i;
            }
        }
        return -1;
    },

    onPressPickerView: function (item = {}, choosedTelephone = '', context) {
        let clone = context.state.elements;
        if (item && choosedTelephone !== '') {
            clone.push({ ...item, choosedTelephone });
        }
        context.setState({ elements: clone });
    },

    onPressCheckBox: (item = {}, index, context) => () => {
        let clone = context.state.elements;
        let { username = '', hasUser = true, phones = [] } = item;
        const userType = item && item.type ? item.type : null;
        if (userType === 2) {
            context.ohView.showAlert(
                "DrOH",
                "Bạn không thể lì xì cho người này",
                ["OK"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                    }
                }
            );
            return;
        }
        let addFlag = context.addElementToArray(item, clone);
        if (addFlag === -1) {
            if (clone.length < 5) {
                if (hasUser) {
                    clone.push({ ...item, choosedTelephone: username });
                } else {
                    if (phones.length > 0) {
                        if (phones.length === 1) {
                            clone.push({ ...item, choosedTelephone: phones[0] });
                        } else {
                            context.ohView.showAlert(
                                "DrOH",
                                "Nhấn OK để chọn số điện thoại gửi lì xì",
                                ['OK', 'CANCEL'],
                                (selectedIndex) => {
                                    if (selectedIndex == 0) {
                                        context.setState({
                                            typePickerVisible: true,
                                            typesList: phones,
                                            typeSelectedItem: item,
                                        });
                                    }
                                }
                            );
                            // clone.push({...item,choosedTelephone});
                        }
                    }

                }
            } else {
                context.ohView.showAlertBarMessage("Bạn đã chọn vượt quá 5 người");
            }
        } else {
            //delete clone[addFlag];
            clone.splice(addFlag, 1);
        }

        // if(addFlag === -1){
        //     this.setState({elements : clone});
        // }else{
        //     console.log('onPressCheckBox_function');
        //     this.setState({elements : });
        // }
        // //context.setState({elements : clone});
        // this.elementArray = clone;
        // if(this.elementArray.length === 5){
        //     context.setState({});
        // }

        context.setState({ elements: clone });
    },


    checkId: function (id) {
        let { elements } = this.state;
        for (let obj of elements) {
            if (obj._id === id) {
                return true;
            }
        }
        return false;
    },



    renderContactListItem: function (item, index) {
        const toName = OHModel.getFullName(item);
        const toAvatar = item.avatar && item.avatar.url;
        const phones = item.phones || [];
        const userPhone = phones.length > 0 ? phones[0] : item.username;
        const suggest = item.suggest;
        let _id = item._id;
        let checked = this.checkId(_id);
        //let checked = false;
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

        return (
            <View key={"v3" + _id} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingRight: Platform.OS === 'ios' ? OHConfig.marginHorizontalApp : 0, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                <TouchableWithoutFeedback style={{ width: Platform.OS === 'ios' ? (widthScreen - (OHConfig.marginHorizontalApp * 2)) : widthScreen, marginHorizontal: Platform.OS === 'ios' ? OHConfig.marginHorizontalApp : 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                    onPress={
                        this.onPressCheckBox(item, index, this)
                    }
                >
                    <View style={{ width: '100%', flexDirection: 'row' }}>
                        <View style={{ width: '30%', flexDirection: 'row' }}>
                            <View style={{ flex: 0.3, alignContent: 'center', justifyContent: 'center' }}>
                                <TouchableWithoutFeedback
                                    onPress={this.onPressCheckBox(item, index, this)}
                                >
                                    <CheckBox checked={checked} color="green"
                                        style={{ borderRadius: 25 }}
                                        disabled={true}
                                    />
                                </TouchableWithoutFeedback>
                            </View>
                            <View style={{ flex: 0.7, paddingLeft: 20 }}>
                                <View style={{ width: 52, height: 52, borderRadius: 26, borderColor: 'green', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                    <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: toAvatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                                </View>
                            </View>
                        </View>
                        <View style={{ width: '70%', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                            <View style={{ width: '100%', marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <View style={{ flex: 0.7 }}>
                                    <Text style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{toName}</Text>
                                    <Text style={{ color: OHConfig.secondTextColor, fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{userPhone}</Text>
                                </View>
                                <View style={{ flex: 0.3, paddingRight: Platform.OS === 'ios' ? 20 : 10 }}>
                                    {
                                        !suggest ? (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    this.onPressInviteViaSMS(phones[0]);
                                                }}
                                                style={{
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderColor: OHConfig.borderColor,
                                                    borderWidth: 1,
                                                    borderRadius: 5,
                                                    marginVertical: 5,
                                                    padding: 5
                                                }}>
                                                <Text style={{ fontSize: 12, color: OHConfig.OHColor, textAlign: 'center' }}>
                                                    {'Mời tải DR.OH'}
                                                </Text>
                                            </TouchableOpacity>
                                        ) : null
                                    }
                                </View>
                            </View>
                            <View style={{ flexDirection: 'column', marginLeft: 10 }}>
                                <OHSocialNetworkTitle type={userType} color={color} title={title} icon={icon} textColor={textColor} />
                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </View>
        )
    },

    checkTelephone: function (textSearch) {
        var validationTel = textSearch.match(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im);
        return validationTel;
    },

    onPressInviteViaSMS: function (textPhone) {
        let phone = textPhone;
        // if (user.phones.length > 0) {
        //     phone = user.phones[user.phones.length - 1];
        // }
        let body = 'Mời bạn tải DR.OH Bệnh viện đa khoa bỏ túi: http://onelink.to/5m5g6f';
        Communications.textWithoutEncoding(phone, body);

        //----- - ------------------------------ - - - - - - ----------- - - - - - - ----------- - - - - - - -

        // let listSuggest = this.state.listData;
        // for(let i = listSuggest.length - 1; i >= 0; i-- ){
        //     if(listSuggest[i]._id == user._id){
        //         listSuggest.splice(i, 1);
        //     }
        // }
        // this.setState({
        //     listData: listSuggest
        // });
    },

    renderEmptyTelephone: function (notify) {
        let index = 1;
        let _id = parseInt(this.textSearch);
        let item = {
            _id: parseInt(this.textSearch),
            type: 3,
            active: 1,
            //avatar: { url: 'https://dev-mobile.onehealth.vn/images/profile/0705949313.png?1542004782585' },
            username: this.textSearch,
            last_name: this.textSearch,
            first_name: '',
            followed: 1
        }
        let checked = this.checkId(_id);
        return (
            <View>
                {/* <View style={{flex:0.45}}>
                { this.renderEmpty(notify) }
            </View>
            <View style={{flex:0.55, backgroundColor: OHConfig.backgroundColor}}>
                <Text style={{color: OHConfig.secondTextColor, fontSize: 18, textAlign: 'center', marginBottom:20, fontWeight:'bold'}}>Bạn có muốn gửi yêu cầu cài đặt ứng dụng cho số điện thoại này ?</Text>
                <Button block style={{marginHorizontal: OHConfig.marginHorizontalApp, marginBottom: 20, backgroundColor: OHConfig.OHColor}}
                    //onPress={() => this.onPressLixi()}
                >
                    <Text style={{color: 'white'}}>{'TIẾP TỤC'}</Text>
                </Button>
            </View> */}
                <View key={"et" + _id} style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingRight: Platform.OS === 'ios' ? OHConfig.marginHorizontalApp : 0, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                    <TouchableOpacity key={"to1" + _id} style={{ width: Platform.OS === 'ios' ? (widthScreen - (OHConfig.marginHorizontalApp * 2)) : widthScreen, marginHorizontal: Platform.OS === 'ios' ? OHConfig.marginHorizontalApp : 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                        onPress={this.onPressCheckBox(item, index, this)}
                    >
                        {/* <View key={"v4" + index} style={{ width: 52, height: 52, borderRadius: 26, borderColor: 'green', borderWidth: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={require('../../image/avatar/ic_avatar2.jpg')} />
                    </View> */}
                        <View style={{ flex: 0.3, flexDirection: 'row' }}>
                            <View style={{ flex: 0.3, justifyContent: 'center', alignItems: 'center' }}>
                                <CheckBox key={'cb' + _id} checked={checked} color="green"
                                    style={{ borderRadius: 25 }}
                                    onPress={this.onPressCheckBox(item, index, this)}
                                />
                            </View>
                            <View style={{ flex: 0.7, paddingLeft: 20 }}>
                                <View key={"v4" + index} style={{ width: 52, height: 52, borderRadius: 26, borderColor: 'green', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                    <Image key={"i1" + index} style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={require('../../image/avatar/ic_avatar2.jpg')} />
                                </View>
                            </View>
                        </View>
                        <View key={"v1" + index} style={{ flex: 0.7, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                            <View key={"v2" + index} style={{ width: '100%', marginLeft: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <View style={{ flex: 0.7 }}>
                                    <Text key={"t1" + index} style={{ color: 'black', fontWeight: 'normal', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16, flexDirection: 'column', }}>{this.textSearch}</Text>
                                    <Text key={"t1" + index} style={{ color: '#999999', fontWeight: 'normal', alignItems: 'center', justifyContent: 'flex-start', fontSize: 12, flexDirection: 'column', }}>{'Số chưa có trong danh bạ'}</Text>
                                </View>
                                <View style={{ flex: 0.3, paddingHorizontal: Platform.OS === 'ios' ? 0 : 10 }}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            this.onPressInviteViaSMS(this.textSearch);
                                        }}
                                        style={{
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderColor: OHConfig.borderColor,
                                            borderWidth: 1,
                                            borderRadius: 5,
                                            marginVertical: 5,
                                            padding: 5
                                        }}>
                                        <Text style={{ fontSize: 12, color: OHConfig.OHColor, textAlign: 'center' }}>
                                            {'Mời tải DR.OH'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>


                            </View>
                            <View key={"v7" + index} style={{ flexDirection: 'column', marginLeft: 10 }}>
                                {/* <OHSocialNetworkTitle type={userType} color={color} title={title}/> */}
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    },

    renderLoading: function () {
        return (
            <OHLoading key={'rld'} type={2} text={'Đang tải dữ liệu ...'} />
        );
    },

    showAlert: (toName, username, context) => () => {
        context.ohView.showAlert(
            "DrOH",
            "Bạn có chắc chắn muốn xoá người này khỏi danh sách lì xì",
            ["OK", "Cancel"],
            (selectedIndex) => {
                if (selectedIndex == 0) {
                    context.removePersonFromList(toName, username)
                }
            }
        );
    },

    removePersonFromList: function (toName, username = '') {
        let deletedElements = null;
        let tempPersonName = [];
        const { elements } = this.state;
        if (toName !== '') {
            for (let obj of elements) {
                var objToName = OHModel.getFullName(obj);
                if (objToName.search(toName) === -1) {
                    tempPersonName.push(obj);
                }
            }
        } else {
            if (username !== '') {
                for (let obj of elements) {
                    var objToName = obj.username;
                    if (objToName !== username) {
                        tempPersonName.push(obj);
                    }
                }
            }
        }
        this.setState({ elements: tempPersonName });
    },

    renderSelectedPerson: function () {
        const view = [];
        const { elements } = this.state;
        if (elements.length > 0) {
            for (let seletedPerson of elements) {
                const toAvatar = seletedPerson.avatar && seletedPerson.avatar.url;
                const username = seletedPerson && seletedPerson.username;
                var toName = OHModel.getFullName(seletedPerson);
                view.push(
                    <TouchableOpacity
                        style={{ marginVertical: 5, marginLeft: 20, width: 52 }}
                        onPress={this.showAlert(toName, username, this)}
                    >
                        <View style={{ width: 52, height: 52, borderRadius: 26, borderColor: 'green', borderWidth: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <Image style={{ width: 48, height: 48, borderRadius: 24, resizeMode: 'cover' }} source={(toAvatar && toAvatar != '') ? { uri: toAvatar } : require('../../image/avatar/ic_avatar2.jpg')} />
                        </View>
                        <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginTop: 5 }}>
                            <View style={{ width: 60, marginLeft: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Text numberOfLines={1} style={{ color: 'black', fontWeight: 'normal', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontSize: 16 }}>{toName}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                )
            }
        } else {
            view.push(
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontSize: 16, color: '#999999' }} >Vui lòng chọn danh bạ bên dưới</Text>
                </View>
            );
        }
        return (
            <Animated.View style={{ width: '100%', height: Platform.OS === 'android' ? (widthScreen / 2 - 60) : '15%', backgroundColor: '#E0EEEE', paddingTop: 5 }}>
                {
                    elements.length > 0 ? (
                        <ScrollView horizontal={true} style={{ width: widthScreen }}>
                            {view}
                        </ScrollView>
                    ) : (
                            <View style={{ flex: 1 }}>
                                {view}
                            </View>
                        )
                }

            </Animated.View>
        )
    },

    renderPicker: function () {
        const { typePickerVisible, typesList, selectedType, typeSelectedItem } = this.state;
        return (
            <OHPickerView
                visible={typePickerVisible}
                data={typesList}
                onClose={() => {
                    this.setState({ typePickerVisible: false })
                }}
                onSelect={(index) => {
                    const selectedType = typesList[index];
                    this.setState({
                        selectedType,
                        typePickerVisible: false
                    }, () => {
                        this.onPressPickerView(typeSelectedItem, selectedType, this);
                    })
                }}
            />
        )
    },

    render() {
        const view = [];
        const { isShowHint, listData, elements, dataUsers, isLoading, typePickerVisible, typesList, selectedType } = this.state; //isLoading
        //view.push(this.renderSelectedPerson());
        if (isShowHint) {
            if (this.textSearch == null || this.textSearch.length == 0) {
                //view.push(this.renderSearch());
                if (listData.length > 0) {
                    view.push(this.renderContactList());
                } else if (isLoading === true) {
                    view.push(this.renderLoading());
                } else {
                    view.push(this.renderEmpty('Chưa có dữ liệu'));
                }
                //view.push(this.renderHint());
            } else {
                if (dataUsers.length == 0) {
                    //view.push(this.renderSearch());
                    //   if(this.state.typeSearchText === 'telephone'){
                    //     view.push(this.renderEmptyTelephone('Số điện thoại '+ this.textSearch +' chưa sử dụng ứng dụng của DoctorOH'));
                    //   }else{
                    //     view.push(this.renderEmpty('Không có kết quả tìm kiếm cho "' + this.textSearch + '"'));
                    //   }
                    var validationTel = this.checkTelephone(this.textSearch);
                    if (validationTel === null) {
                        view.push(this.renderEmpty('Không có kết quả tìm kiếm cho "' + this.textSearch + '"'));
                    } else {
                        view.push(this.renderEmptyTelephone('Số điện thoại ' + this.textSearch + ' chưa sử dụng ứng dụng của DoctorOH'));
                    }
                } else {
                    //view.push(this.renderSearch());
                    view.push(this.renderTextSearch(this.textSearch));
                    view.push(this.renderListSearchItem());
                }
            }
        } else {
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
                {this.renderPicker()}
                {this.renderSelectedPerson()}
                {this.renderSearch()}
                {view}
                {/* {
                Platform.OS === 'android' ? (
                    <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                       {view}
                    </KeyboardAwareScrollView>
                ) : (
                    view
                )
            } */}
            </OHView>

        );
    }
})

const styles = StyleSheet.create({
    rowBack: {
        alignItems: 'center',
        backgroundColor: '#DDD',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    containerSub: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        backgroundColor: "white",
    },
    containerContentSub: {
        position: "absolute",
        right: 0,
        top: ((Platform.OS === "android") ? 70 : 0),
        left: 0,
        width: 0,
        height: 0,
        bottom: 0,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        borderRadius: 7,
        backgroundColor: "white"
    },
    containerEmtry: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
});

module.exports = OHLixiContact;
AppRegistry.registerComponent('OHLixiContact', () => OHLixiContact);
