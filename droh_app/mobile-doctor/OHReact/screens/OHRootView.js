/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Text,
    View,
    Platform,
    DeviceEventEmitter,
    Alert,
    Image,
    Linking
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { Navigator } from 'react-native-deprecated-custom-components';

var MainIndex = require('./index');
var OHView = require('../component/OHView');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');
var OHContext = require('../controls/OHContext');
var OHReactToNative = require('../native/OHReactToNative');

var createReactClass = require('create-react-class');

var OHRootView = createReactClass({

    indexActivityChat: 0,

    getInitialState: function () {
        return {
            auth: "",
            loading: true,
        };
    },

    async componentWillMount() {
        try {
            const result = await AsyncStorage.getItem('AUTH')
            if (result == "LOGGED") {
                this.setState({
                    auth: "OHMainRoot",
                    loading: false,
                });
            } else if (result == "WAITING") {
                this.setState({
                    loading: false,
                });
                OHReactToNative.replaceActivity("OHDoctorWaitComfirm", "{}");
            } else {
                try {
                    const result = await AsyncStorage.getItem('APPINTRO')
                    if (!result && result != "TRUE") {
                        this.setState({
                            auth: "OHAppIntro",
                            loading: false,
                        });
                    } else {
                        this.setState({
                            auth: "OHAuthRoot",
                            loading: false,
                        });
                    }
                } catch (e) {
                    // error reading value
                }
            }
        } catch (e) {
            // error reading value
        }
    },

    componentDidMount() {
        setTimeout(() => {
            this.sendMsgToBackendVersion();
        }, 200);

        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "startActivity",
                "broadCastFunc": this.startActivityBroad
            },
            {
                "broadCastName": "startActivityLockScreen",
                "broadCastFunc": this.startActivityLockScreenBroad
            },
            {
                "broadCastName": "finishActivity",
                "broadCastFunc": this.finishActivityBroad
            },
            {
                "broadCastName": "goHome",
                "broadCastFunc": this.goHomeBroad
            },
            {
                "broadCastName": "replaceActivity",
                "broadCastFunc": this.replaceActivityBroad
            },
            {
                "broadCastName": "replacePrevious",
                "broadCastFunc": this.replacePreviousBroad
            }
        ]);

        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "startActivity",
                "onReceivedBroadCast": this.startActivityBroad
            },
            {
                "broadCastName": "startActivityLockScreen",
                "onReceivedBroadCast": this.startActivityLockScreenBroad
            },
            {
                "broadCastName": "finishActivity",
                "onReceivedBroadCast": this.finishActivityBroad
            },
            {
                "broadCastName": "goHome",
                "onReceivedBroadCast": this.goHomeBroad
            },
            {
                "broadCastName": "replaceActivity",
                "onReceivedBroadCast": this.replaceActivityBroad
            },
            {
                "broadCastName": "replacePrevious",
                "onReceivedBroadCast": this.replacePreviousBroad
            },
        ]);
    },

    startActivityBroad: function (result) {
        try {
            console.log('result:' + result);
            //let ob = OHModel.parseJsonStringToJson(result);
            let ob = JSON.parse(result);
            console.log('ob:' + JSON.stringify(ob));
            if (ob && ob.REACT_COMPONENT) {
                let { REACT_COMPONENT, REACT_DEFAULT, REACT_LEVEL } = ob;
                this.startActivity(REACT_COMPONENT, REACT_DEFAULT)
            }
        } catch (e) {

        }
    },

    startActivityLockScreenBroad: function (result) {
        try {
            console.log('result:' + result);
            //let ob = OHModel.parseJsonStringToJson(result);
            let ob = JSON.parse(result);
            console.log('ob:' + JSON.stringify(ob));
            if (ob && ob.REACT_COMPONENT) {
                let { REACT_COMPONENT, REACT_DEFAULT, REACT_LEVEL } = ob;
                this.startActivityLockScreen(REACT_COMPONENT, REACT_DEFAULT)
            }
        } catch (e) {

        }
    },

    finishActivityBroad: function (result) {
        //TODO
        if (result && result.length > 0) {
            //let ob = OHModel.parseJsonStringToJson(result);
            let ob = JSON.parse(result)
            if (ob && ob.REACT_COMPONENT) {
                let { REACT_COMPONENT, REACT_DEFAULT } = ob;
                this.finish(REACT_COMPONENT, REACT_DEFAULT)
            }
            else {
                this.finish("", "")
            }
        }
        else {
            this.finish("", "")
        }
    },

    goHomeBroad: function (result) {
        //TODO
        if (result && result.length > 0) {
            //let ob = OHModel.parseJsonStringToJson(result);
            let ob = JSON.parse(result)
            if (ob) {
                let { REACT_COMPONENT, REACT_DEFAULT } = ob;
                this.goHome(REACT_COMPONENT, REACT_DEFAULT);
            } else {
                this.goHome("", "");
            }
        }
        else {
            this.goHome("", "");
        }
    },

    replaceActivityBroad: function (result) {
        //TODO
        if (result && result.length > 0) {
            try {
                //let ob = OHModel.parseJsonStringToJson(result);
                let ob = JSON.parse(result)
                if (ob) {
                    let { REACT_COMPONENT, REACT_DEFAULT } = ob;
                    let reactDefault = Platform.OS == 'android' ? JSON.parse(REACT_DEFAULT) : REACT_DEFAULT;
                    if (REACT_COMPONENT == "OHAuthRoot" && reactDefault.tokenInValid) {
                        this.replaceActivity(REACT_COMPONENT, REACT_DEFAULT);
                        this.ohView.showAlert(
                            "Đăng xuất",
                            "Phiên làm việc của bạn đã hết hạn vui lòng đăng nhập lại",
                            ["ĐỒNG Ý"],
                            selectedIndex => {
                                if (selectedIndex == 0) {
                                }
                            }
                        );
                    } else {
                        this.replaceActivity(REACT_COMPONENT, REACT_DEFAULT);
                    }
                } else {
                    this.replaceActivity("", "{}");
                }
            } catch (ex) {
                OHModel.ShowFullLog("OHRootView.js-OHRootView-onReceivedBroadCast-ex: " + JSON.stringify(ex), true);
            }
        }
        else {
            thisreplaceActivity("", "");
        }
    },

    replacePreviousBroad: function (result) {
        //TODO
        if (result && result.length > 0) {
            //let ob = OHModel.parseJsonStringToJson(result)
            let ob = JSON.parse(result)
            if (ob) {
                let { REACT_COMPONENT, REACT_DEFAULT } = ob;
                this.replacePreviousActivity(REACT_COMPONENT, REACT_DEFAULT);
            } else {
                this.replacePreviousActivity("", "");
            }
        }
        else {
            this.replacePreviousActivity("", "");
        }
    },

    // ------------ get configs --------------------------------
    sendMsgToBackendVersion: function () {
        var url = OHConfig.ohDomain + '/config/version';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedVersion);
    },

    onDataReceivedVersion: function (responseData) {
        console.log("OHMainRoot - onDataReceivedConfigs");
        if (responseData.result == "true") {
            try {
                if (responseData && responseData.version && responseData.version.lastest != null && responseData.version.lastest == 0) {
                    this.showPopupUpdateApp(responseData.version);
                }
            } catch (ex) {

            }
        } else {
            if (responseData.error.code === "E004") {
                this.showPopupUpdateAppForce(responseData.version);
            } else {

            }
        }
    },
    // ---------------------------------------------------------

    showPopupUpdateAppForce: function (version) {

        if (version.force != null && version.force == 1) {
            if (this.ohView) {
                this.ohView.showAlertViewHeadstrong(
                    "Thông báo",
                    "Phiên bản ứng dụng của bạn đã cũ. Hãy cập nhập để có thể trải nghiệm những tính năng mới.",
                    ["ĐỒNG Ý"],
                    (selectedIndex) => {
                        if (selectedIndex == 0) {
                            var url = (version && version.url) ? version.url : "";
                            Linking.openURL(url).catch(err => console.error('An error occurred', err));
                        }
                    },
                    false,
                    null,
                    true
                );
            }
        }


    },

    showPopupUpdateApp: function (version) {
        if (this.ohView) {
            this.ohView.showAlertView(
                "Thông báo",
                "Phiên bản ứng dụng của bạn đã cũ. Hãy cập nhập để có thể trải nghiệm những tính năng mới.",
                ["ĐỒNG Ý", "HUỶ"],
                (selectedIndex) => {
                    if (selectedIndex == 0) {
                        var url = (version && version.url) ? version.url : "";
                        Linking.openURL(url).catch(err => console.error('An error occurred', err));
                    } else if (selectedIndex == 1) {

                    }
                },
                false,
                null,
                true
            );
        }
    },

    startActivity: function (reactComponent, reactDefault) {
        console.log("Hieu startActivity");
        if (!OHContext.isShowingActivity(reactComponent)) {
            if (reactComponent == "OHChatRoot") {
                console.log('startActivity:' + reactDefault);
                console.log('Platform.OS:' + Platform.OS);
                let route = {
                    reactComponent: reactComponent,
                    reactDefault: (Platform.OS === 'android') ? reactDefault : JSON.stringify(reactDefault)
                    //reactDefault: reactDefault
                }
                console.log('route:' + JSON.stringify(route));
                if (this.refs.navigator) {
                    if (this.indexActivityChat > 0 && this.refs.navigator.getCurrentRoutes().length > 1) {
                        this.refs.navigator.replace(route);
                    } else {
                        this.refs.navigator.push(route);
                    }
                }
                this.indexActivityChat++;
            } else {
                console.log('startActivity:' + reactDefault);
                console.log('Platform.OS:' + Platform.OS);
                let route = {
                    reactComponent: reactComponent,
                    reactDefault: (Platform.OS === 'android') ? reactDefault : JSON.stringify(reactDefault)
                    //reactDefault: reactDefault
                }
                console.log('route:' + JSON.stringify(route));
                if (this.refs.navigator) {
                    this.refs.navigator.push(route);
                }
            }
            if (this.refs.navigator && this.refs.navigator.getCurrentRoutes() && this.refs.navigator.getCurrentRoutes().length) {
                OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
                OHContext.addShowingActivity(reactComponent);
            }
        }

    },

    startActivityLockScreen: function (reactComponent, reactDefault) {
        console.log("Hieu startActivityLockScreen");
        if (!OHContext.isShowingActivity(reactComponent)) {
            if (reactComponent == "OHChatRoot") {
                console.log('startActivityLockScreen:' + reactDefault);
                let route = {
                    reactComponent: reactComponent,
                    reactDefault: (Platform.OS === 'android') ? reactDefault : JSON.stringify(reactDefault)
                    //reactDefault: reactDefault
                }
                console.log('route:' + JSON.stringify(route));
                if (this.refs.navigator) {
                    if (this.indexActivityChat > 0 && this.refs.navigator.getCurrentRoutes().length > 1) {
                        this.refs.navigator.replace(route);
                    } else {
                        this.refs.navigator.push(route);
                    }
                }
                this.indexActivityChat++;
            } else {
                console.log('startActivityLockScreen:' + reactDefault);
                var reactDefaultTmp = {};
                reactDefaultTmp = JSON.parse(reactDefault);
                reactDefaultTmp.lockScreen = true;
                let route = {
                    reactComponent: reactComponent,
                    reactDefault: (Platform.OS === 'android') ? JSON.stringify(reactDefaultTmp) : JSON.stringify(reactDefault)
                    //reactDefault: reactDefault
                }
                console.log('route:' + JSON.stringify(route));
                if (this.refs.navigator) {
                    this.refs.navigator.push(route);
                }
            }
            if (this.refs.navigator && this.refs.navigator.getCurrentRoutes() && this.refs.navigator.getCurrentRoutes().length) {
                OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
                OHContext.addShowingActivity(reactComponent);
            }
        }
    },

    finish: function (newComponent, param) {
        OHContext.removeShowingActivity(newComponent);
        if (newComponent == "OHChatRoot") {
            if (this.refs.navigator) {
                this.refs.navigator.pop();
            }
            this.indexActivityChat = 0;
        } else {
            if (this.refs.navigator) {
                this.refs.navigator.pop();
            }
        }
        if (this.refs.navigator && this.refs.navigator.getCurrentRoutes() && this.refs.navigator.getCurrentRoutes().length) {
            OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
        }
    },

    goHome(newComponent, param) {
        if (this.refs.navigator) {
            this.refs.navigator.popToTop();
        }
        if (this.refs.navigator && this.refs.navigator.getCurrentRoutes() && this.refs.navigator.getCurrentRoutes().length) {
            OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
        }
    },

    replaceActivity(newComponent, param) {
        console.log("Hieu replaceActivity");
        let route = {
            reactComponent: newComponent,
            reactDefault: (Platform.OS === 'android') ? param : JSON.stringify(param)
        }
        if (this.refs.navigator) {
            this.refs.navigator.replace(route);
        }
        if (this.refs.navigator && this.refs.navigator.getCurrentRoutes() && this.refs.navigator.getCurrentRoutes().length) {
            OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
        }
    },

    replacePreviousActivity(newComponent, param) {
        if (!OHContext.isShowingActivity(newComponent)) {
            console.log('newComponent:' + newComponent);
            console.log('replacePreviousActivity:' + param);

            let route = {
                reactComponent: newComponent,
                reactDefault: (Platform.OS === 'android') ? param : JSON.stringify(param)
            }
            if (this.refs.navigator) {
                this.refs.navigator.replace(route);
                //this.refs.navigator.replaceAtIndex(route, 1);
            }

            if (this.refs.navigator && this.refs.navigator.getCurrentRoutes() && this.refs.navigator.getCurrentRoutes().length) {
                //AsyncStorage.setItem("COUNTACTIVITY", this.refs.navigator.getCurrentRoutes().length);
                OHConfig.countActivity = this.refs.navigator.getCurrentRoutes().length;
                OHContext.addShowingActivity(newComponent);
            }
        }

    },

    renderComponent: function (reactComponent, reactDefault) {
        return (
            <MainIndex REACT_COMPONENT={reactComponent} REACT_DEFAULT={reactDefault} />
        )
    },

    renderRoute: function (route, navigator) {
        var reactComponent = "";
        if (route.reactComponent == "") {
            reactComponent = this.state.auth;
        } else {
            reactComponent = route.reactComponent;
        }
        return this.renderComponent(reactComponent, route.reactDefault);
    },

    render: function () {
        const initRoute = {
            reactComponent: this.props.REACT_COMPONENT,
            reactDefault: this.props.REACT_DEFAULT
        };

        if (this.state.loading) {
            return (
                <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 200, height: 150, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'stretch' }} source={require('../image/loading/loading_ohcolor_dr.gif')} />
                    <Text style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: OHConfig.OHColor, fontSize: 18, marginTop: 20 }}>{"Đang tải dữ liệu..."}</Text>
                </View>
            );
        } else {
            return (<OHView ref={ref => { this.ohView = ref; }}>
                <Navigator
                    ref="navigator"
                    style={{ flex: 1, flexDirection: 'row' }}
                    initialRoute={initRoute}
                    renderScene={this.renderRoute}
                    configureScene={(route, routeStack) =>
                        Navigator.SceneConfigs.PushFromRight
                    }
                />
            </OHView>);
        }
    },

});

module.exports = OHRootView;
AppRegistry.registerComponent('OHRootView', () => OHRootView);
