'use strict';

var React = require('react');
var StyleSheet = require('StyleSheet');
var Dimensions = require('Dimensions');
var View = require('View');
var ReactNative = require('react-native');
var {
    BackHandler,
    Text,
    Image,
    TouchableOpacity,
    Platform,
    ToastAndroid,
    Switch,
    Animated,
    ViewPropTypes
} = ReactNative;
import AsyncStorage from '@react-native-community/async-storage';
import { Navigator } from 'react-native-deprecated-custom-components'

var OHConfig = require('./OHConfig');
var OHModel = require('./OHModel');
var OHReactToNative = require('../native/OHReactToNative');
var Popable = require('./OHPopablePlugin');
var OHContext = require('./OHContext');
//var NavigatorIOS = require('./OHNavigatorIOS')
var _navigator;
var _navigatorLeft;
var window = Dimensions.get('window');
let heightItemNavBarDefault = 30;

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var _navigatorTab1;
var _navigatorTab2;
var _navigatorTab3;
var _navigatorTab4;
var _navigatorTab5;

const ic_back = require('../image/navigation/ic_back.png');
var TimerMixin = require('react-timer-mixin');
const TITLE_MAX_LENGTH = 30;

import PropTypes from 'prop-types';
import SearchBox from 'react-native-search-box';

var createReactClass = require('create-react-class');

var MyNavigation = createReactClass({

    mixins: [TimerMixin],

    propTypes: {
        ...ViewPropTypes,
        pageCallBack: PropTypes.string,
    },

    getDefaultProps: function () {
        return {
            pageCallBack: '',
            REACT_BROADCAST: {},
        }
    },

    getInitialState: function () {
        return {
            toolbarSwitch: false,
            actionText: "Example app with toolbar component",
        };
    },

    renderContent: function () {

        var view = null;

        var Component = this.props.component;
        var passProps = this.props.passProps;
        if (passProps != null) {
            view = (
                <Component title={this.props.title}
                    navigator={_navigator}
                    parameters={passProps.parameters}
                />
            );
        }
        else {
            view = (
                <Component title={this.props.title} navigator={_navigator} />
            );
        }

        /*
         * navigator: redirect orther page (Insert navigator if content use navigate)
         * resultCall: receive result call back
         * openPopupFunc: call function to open popup
         * callBackFunc
         * */
        return (view);

    },

    render: function () {
        return (
            <View style={{ flex: 1, paddingTop: (Platform.OS === 'ios') ? 56 : 64 }}>
                {this.renderContent()}
            </View>
        );
    },

});

var RouteMapper = function (route, navigationOperations, onComponentRef) {
    _navigator = navigationOperations;
    if (route.passProps) {
        return (
            <MyNavigation
                title={route.title}
                pageCode={route.name}
                component={route.component}
                passProps={route.passProps}
            />);
    }
    else {
        return (
            <MyNavigation
                title={route.title}
                pageCode={route.name}
                component={route.component}
            />);
    }
};

var NavigationBarRouteMapper = {
    LeftButton: function (route, navigator, index, navState) {

        _navigatorLeft = navigator;

        if (route.name == "OHPatientMain") {
            _navigatorTab1 = navigator;
        }
        if (route.name == "OHAnswersMain") {
            _navigatorTab2 = navigator;
        }
        if (route.name == "OHSocialNetworkMain") {
            _navigatorTab3 = navigator;
        }
        if (route.name == "OHChatTabMain") {
            _navigatorTab4 = navigator;
        }
        if (route.name == "OHAccountMain") {
            _navigatorTab5 = navigator;
        }

        let heightItemNavBar = route.heightItemNavBar ? route.heightItemNavBar : heightItemNavBarDefault;
        if (route.leftButtonTitle == "empty") {
            return null;
        }
        else if (route.leftButtonIcon) {
            return (
                <TouchableOpacity
                    onPress={() => route.onLeftButtonPress()}
                    style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                    <Image
                        style={styles.navBarIcon}
                        source={route.leftButtonIcon}
                    />
                </TouchableOpacity>
            );
        }
        else if (route.leftButtonTitle) {
            if (route.leftButtonTitle == "Close") {
                return (
                    <TouchableOpacity
                        onPress={() => route.onLeftButtonPress()}
                        style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                        <Image
                            style={styles.navBackIcon}
                            source={ic_back}
                        />
                    </TouchableOpacity>
                );
            }
            else {
                return (
                    <TouchableOpacity
                        onPress={() => route.onLeftButtonPress()}
                        style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                        <Text style={[styles.navBarText, styles.navBarButtonText]}>
                            {route.leftButtonTitle}
                        </Text>
                    </TouchableOpacity>
                );
            }
        }
        else {
            if (index === 0) {
                if (route.onLeftButtonPress) {
                    return (
                        <TouchableOpacity
                            onPress={() => route.onLeftButtonPress()}
                            style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                            <Image
                                style={styles.navBackIcon}
                                source={ic_back}
                            />
                        </TouchableOpacity>
                    );
                } else {
                    return (
                        <TouchableOpacity
                            onPress={() => {
                                OHReactToNative.finish();
                            }}
                            style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                            <Image
                                style={styles.navBackIcon}
                                source={ic_back}
                            />
                        </TouchableOpacity>
                    );
                }
            }
            else {
                if (route.onLeftButtonPress) {
                    return (
                        <TouchableOpacity
                            onPress={() => route.onLeftButtonPress()}
                            style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                            <Image
                                style={styles.navBackIcon}
                                source={ic_back}
                            />
                        </TouchableOpacity>
                    );
                }
                else {
                    return (
                        <TouchableOpacity
                            onPress={() => navigator.pop()}
                            style={[styles.navBarLeftButton, styles.alignNavBarLeft, { height: heightItemNavBar }]}>
                            <Image
                                style={styles.navBackIcon}
                                source={ic_back}
                            />
                        </TouchableOpacity>
                    );
                }
            }
        }
    },

    RightButton: function (route, navigator, index, navState) {
        let heightItemNavBar = route.heightItemNavBar ? route.heightItemNavBar : heightItemNavBarDefault;
        if (route.rightButtonIcon) {
            let widthBadge = 18;
            if (route.rightBadge) {
                let rBadge = route.rightBadge.toString();
                if (rBadge.length > 2) {
                    widthBadge = 28;
                } else if (rBadge.length > 3) {
                    widthBadge = 38;
                }
            }
            let {routeStack} = navState;
            let hideRightButton = true;
            if(routeStack.length == 2){
                switch(routeStack[1].name){
                    case "OHPrescriptionHis":
                    case "OHSubclinicalHis":
                    case "OHAppointmentList":
                    case "OHVideoCallTabMain":
                        hideRightButton = false;
                        break 
                    default:
                        hideRightButton = true;
                }
            }
            if (route.onRightButtonPress) {
                return (
                    <Animated.View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: route.marginBottomRightButton, paddingTop: ((Platform.OS === 'android') ? 2 : 0) }}>
                        <TouchableOpacity
                            disabled={route.isRightButtonDisable}
                            onPress={hideRightButton ? () => route.onRightButtonPress() : null}
                            style={[styles.navBarRightButton, styles.alignNavBarRight, { height: heightItemNavBar }]}>
                            {
                                hideRightButton ? <Image
                                    style={[styles.navRightBarIcon, { tintColor: route.isRightButtonDisable ? '#b3b3b3' : 'white' }]}
                                    source={route.rightButtonIcon}
                                /> : null
                            }
                            {
                                (hideRightButton && route.rightBadge && route.rightBadge != "0" && route.rightBadge != 0) ? (
                                    <View style={{ position: 'absolute', right: 14, top: 0, height: 18, width: widthBadge, borderRadius: 9, borderWidth: 1, borderColor: 'white', backgroundColor: 'red', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ color: 'white', textAlign: 'center', fontSize: 12 }}>{route.rightBadge}</Text>
                                    </View>) : null
                            }
                        </TouchableOpacity>
                    </Animated.View>
                );
            } else {
                return (
                    <View
                        style={[styles.navBarRightButton, styles.alignNavBarRight, { height: heightItemNavBar }]}>
                        <Image
                            style={styles.navRightBarIcon}
                            source={route.rightButtonIcon}
                        />
                        {
                            (route.rightBadge) ? (
                            <View style={{ position: 'absolute', right: 14, top: 0, height: 18, width: widthBadge, borderRadius: 9, borderWidth: 1, borderColor: 'white', backgroundColor: 'red', alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ color: 'white', textAlign: 'center', fontSize: 12 }}>{route.rightBadge}</Text>
                            </View>) : null
                        }
                    </View>
                );
            }

        }
        else if (route.rightButtonTitle) {
            return (
                <TouchableOpacity
                    onPress={() => route.onRightButtonPress()}
                    style={[styles.navBarRightButton, styles.alignNavBarRightTitle, { height: heightItemNavBar, width: 100 }]}>
                    <Text style={[styles.navBarText, styles.navBarButtonText]} numberOfLines={1}>
                        {route.rightButtonTitle}
                    </Text>
                </TouchableOpacity>
            );
        }
        else {
            return;
        }

    },

    Title: function (route, navigator, index, navState) {
        let heightItemNavBar = route.heightItemNavBar ? route.heightItemNavBar : heightItemNavBarDefault;
        console.log("current page name: " + route.name + "[" + index + "]");

        if (route.centerSwitchTitle) {
            return (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => route.onCenterSwitchPress(!route.centerSwitchValue)}>
                        <Text style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', color: ((route.centerSwitchTitleColor != null) ? route.centerSwitchTitleColor : 'white'), fontSize: 20, marginRight: (Platform.OS === 'ios') ? 10 : 5 }}>
                            {route.centerSwitchTitle}
                        </Text>
                    </TouchableOpacity>
                    <Switch
                        thumbTintColor={'white'}
                        onTintColor={'#FFD03B'}
                        onValueChange={(value) => route.onCenterSwitchPress(value)}
                        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                        value={(route.centerSwitchValue != null) ? route.centerSwitchValue : false} />
                </View>
            );
        }

        if (route.titleElement) {
            return (
                <View>
                    {route.titleElement}
                </View>
            );
        }

        if (route.searchBoxTitle) {
            return (
                <View style={{ width: widthScreen, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <SearchBox
                        placeholder="Tìm kiếm"
                        cancelTitle="Hủy"
                        onSearch={route.onSearchTab}
                        onChangeText={route.onChangeTextTab}
                        afterDelete={route.afterDeleteTab}
                        onCancel={route.onCancelTab}
                        beforeCancel={route.beforeCancelTab}
                        onFocus={route.onFocusTab}
                        onHideIconTab={route.onHideIconTab}
                        backgroundColorInput={'white'}
                        backgroundColor={OHConfig.OHColor}
                        placeholderTextColor={OHConfig.secondTextColor}
                        tintColorSearch={OHConfig.secondTextColor}
                        tintColorDelete={OHConfig.secondTextColor}
                        titleCancelColor={'white'}
                    />
                </View>
            );
        }

        var title = route.title;
        if (title != null && title.length > TITLE_MAX_LENGTH) {
            title = title.substring(0, TITLE_MAX_LENGTH) + "...";
        }
        return (<Text style={styles.navBarTitleText}>
            {title}
        </Text>);
    },
};

var OHNavigation = createReactClass({
    //
    mixins: [Popable, TimerMixin],
    currentIndex: -1,

    getInitialState: function () {
        let color = '#ffcc66';
        return {
            backgroundColor: this.props.navigationBarColor ? this.props.navigationBarColor : color,
            marginBottomRightButton: new Animated.Value(0)
        }
    },

    componentDidMount() {
        var Me = this;
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "onBackToMain",
                "broadCastFunc": this.onBackToMain
            }
        ]);
        OHModel.registerListenerBroadCast([
            {
                "broadCastName": "onBackToMain",
                "onReceivedBroadCast": this.onBackToMain
            }
        ]);
    },

    onBackToMain: function (result) {
        if (result == "OHPatientMain") {
            _navigatorTab1.popToTop();
        }
        if (result == "OHAnswersMain") {
            _navigatorTab2.popToTop();
        }
        if (result == "OHSocialNetworkMain") {
            _navigatorTab3.popToTop();
        }
        if (result == "OHChatTabMain") {
            _navigatorTab4.popToTop();
        }
        if (result == "OHAccountMain") {
            _navigatorTab5.popToTop();
        }
    },

    componentWillMount: function () {
        var timeout = false;
        BackHandler.addEventListener('hardwareBackPress', () => {
            var countActivity = OHConfig.countActivity;
            if (countActivity > 1) {
                if (_navigatorLeft.getCurrentRoutes() && _navigatorLeft.getCurrentRoutes().length > 1) {
                    _navigatorLeft.pop();
                } else {
                    var nameActivity = (_navigatorLeft && _navigatorLeft.props && _navigatorLeft.props.initialRoute && _navigatorLeft.props.initialRoute.name) ? _navigatorLeft.props.initialRoute.name : "";
                    OHContext.finishActivity(nameActivity, {});
                }
                return true;
            } else {
                if (_navigatorLeft) {
                    if (_navigatorLeft.getCurrentRoutes() && _navigatorLeft.getCurrentRoutes().length > 1) {
                        _navigatorLeft.pop();
                    } else {
                        if (!timeout) {
                            timeout = true;
                            ToastAndroid.show('Nhấn lần nữa để thoát ứng dụng', ToastAndroid.SHORT);
                            setTimeout(() => {
                                timeout = false;
                            }, 3000);
                        } else {
                            //BackHandler.exitApp();
                            OHReactToNative.exitApp();
                        }
                    }
                    return true;
                } else {
                    return false;
                }
            }
        });
    },

    componentWillUnmount() {
        OHModel.removeListenerBroadCast([
            {
                "broadCastName": "onBackToMain",
                "broadCastFunc": this.onBackToMain
            }
        ]);
        //BackHandler.removeEventListener('hardwareBackPress', ()=>{});
    },

    updateNavBarStyles: function (navBarStyles) {
        this.setState(navBarStyles);
    },

    onHideIconTab: function () {
        Animated.parallel([
            Animated.timing(this.state.marginBottomRightButton, {
                toValue: 50,
                duration: 200
            }),
        ]).start();
    },

    beforeCancelTab: function () {
        Animated.parallel([
            Animated.timing(this.state.marginBottomRightButton, {
                toValue: 0,
                duration: 200
            }),
        ]).start();
        var { initialRoute } = this.props;
        if (initialRoute.onBeforeCancelTab != null) {
            initialRoute.onBeforeCancelTab
        }
    },

    render: function () {
        if (!this.state.backgroundColor) {
            return null;
        }

        var { initialRoute } = this.props;

        // if (Platform.OS == 'ios') {
        //     if (initialRoute.leftButtonTitle == 'empty') {
        //         initialRoute.leftButtonTitle = "";
        //         initialRoute.onLeftButtonPress = null;
        //     }
        //     else {
        //         initialRoute.leftButtonIcon = ic_back;
        //         if  (initialRoute.onLeftButtonPress == null) {
        //             initialRoute.onLeftButtonPress = () => OHReactToNative.finish();
        //         }
        //     }
        // }

        var initRoute = {
            name: initialRoute.name,
            title: initialRoute.title,
            component: initialRoute.component,
            leftButtonTitle: (initialRoute.leftButtonTitle != null) ? initialRoute.leftButtonTitle : null,
            leftButtonIcon: (initialRoute.leftButtonIcon != null) ? initialRoute.leftButtonIcon : null,
            onLeftButtonPress: (initialRoute.onLeftButtonPress != null) ? initialRoute.onLeftButtonPress : null,
            rightButtonTitle: (initialRoute.rightButtonTitle != null) ? initialRoute.rightButtonTitle : null,
            rightButtonIcon: (initialRoute.rightButtonIcon != null) ? initialRoute.rightButtonIcon : null,
            isRightButtonDisable: (initialRoute.isRightButtonDisable != null) ? initialRoute.rightButtonIcon : false,
            onRightButtonPress: (initialRoute.onRightButtonPress != null) ? initialRoute.onRightButtonPress : null,
            rightBadge: (initialRoute.rightBadge != null) ? initialRoute.rightBadge : null,
            onSearchTab: (initialRoute.onSearchTab != null) ? initialRoute.onSearchTab : null,
            onChangeTextTab: (initialRoute.onChangeTextTab != null) ? initialRoute.onChangeTextTab : null,
            afterDeleteTab: (initialRoute.afterDeleteTab != null) ? initialRoute.afterDeleteTab : null,
            onCancelTab: (initialRoute.onCancelTab != null) ? initialRoute.onCancelTab : null,
            onFocusTab: (initialRoute.onFocusTab != null) ? initialRoute.onFocusTab : null,
            onHideIconTab: this.onHideIconTab,
            beforeCancelTab: this.beforeCancelTab,
            marginBottomRightButton: this.state.marginBottomRightButton,
            passProps: {
                parameters: (initialRoute.passProps && initialRoute.passProps.parameters != null) ? initialRoute.passProps.parameters : null,
                updateNavBarStyles: this.updateNavBarStyles,
            }
        };

        // Resent initRoute

        console.log("[Automation Test] ScreenTitle: " + initialRoute.title);

        // if (Platform.OS === 'ios') {
        //     return (
        //         <View style={{flex: 1}}>
        //             <NavigatorIOS
        //                 ref='nav'
        //                 style={styles.container}
        //                 initialRoute={initRoute}
        //                 barTintColor={this.state.backgroundColor}
        //                 titleTextColor={OHConfig.navBarTitleColor}
        //                 tintColor={OHConfig.navBarTextColor}
        //                 translucent={false}
        //                 shadowHidden={true}
        //             />
        //             {this.renderPopups()}{/*Function of Popable*/}
        //         </View>
        //     );
        // }
        // else {
        return (
            <View style={{ flex: 1, paddingTop: (Platform.OS === 'android') ? 0 : ((widthScreen === 812 || heightScreen === 812) ? 40 : 10), backgroundColor: OHConfig.OHColor }}>
                <Navigator
                    debugOverlay={false}
                    style={styles.container}
                    initialRoute={initRoute}
                    renderScene={RouteMapper}
                    interactivePopGestureEnabled={false}
                    navigationBar={
                        <Navigator.NavigationBar
                            routeMapper={NavigationBarRouteMapper}
                            style={{ backgroundColor: this.state.backgroundColor }}
                            navigationStyles={Navigator.NavigationBar.StylesIOS}
                        />
                    }
                />
                {this.renderPopups()}{/*Function of Popable*/}
            </View>
        );
        // }
    }
});

var styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        //marginTop: (Platform.OS === 'android') ? 0 : 20,
    },
    navBar: {
        //backgroundColor: OHConfig.navBarColor,
    },
    navBarText: {
        color: OHConfig.navBarTextColor,
        fontSize: 16,
        marginVertical: 2,
    },
    navBarTitleText: {
        color: OHConfig.navBarTitleColor,
        fontWeight: (Platform.OS === 'ios') ? '500' : '300',
        fontSize: 18,
        marginVertical: 0,
        justifyContent: 'center',
    },
    navBarLeftButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingRight: 12,
        height: 50,
        width: 60,
    },
    navBarIcon: {
        width: 20,
        height: 20,
        //marginVertical: -1,
    },
    navRightBarIcon: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: (Platform.OS === 'ios') ? "flex-start" : "center",
        width: 30,
        height: 30,
        //marginVertical: -1,
        resizeMode: 'contain',
    },
    navBackIcon: {
        width: 20,
        height: 20,
        marginVertical: 0,
        resizeMode: 'contain',
    },
    navBarRightButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingRight: 12,
        height: 50,
        width: 60,
    },
    alignNavBarRight: {
        borderWidth: 0,
        //height: 30,
        justifyContent: 'center',
    },
    alignNavBarRightTitle: {
        borderWidth: 0,
        //height: 30,
        justifyContent: 'flex-end',
    },
    alignNavBarLeft: {
        borderWidth: 0,
        justifyContent: "center",
        alignItems: (Platform.OS === 'ios') ? "flex-start" : "center",
    }
});

module.exports = OHNavigation;
