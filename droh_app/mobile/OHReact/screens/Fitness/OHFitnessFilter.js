import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Image,
    Dimensions,
    ScrollView
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Text, Spinner, ListItem, CheckBox } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var OHReactToNative = require('../../native/OHReactToNative');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHNullScreen = require('../../component/OHNullScreen');
var OHView = require('../../component/OHView');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var TimerMixin = require('react-timer-mixin');

var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

var OHFitnessFilter = createReactClass({

    mixins: [TimerMixin],

    getInitialState: function () {
        return {
            checkbox_0: false,
            checkbox_1: false,
            checkbox_2: false,
            checkbox_3: false,
            checkbox_4: false,
            checkbox_5: false,
            checkbox_6: false,
            checkbox_7: false,
            checkbox_8: false,
            checkbox_9: false,
            checkbox_10: false,
            checkbox_11: false,
            checkbox_12: false,
            checkbox_13: false,
            checkbox_14: false,
            checkbox_15: false,
            checkbox_16: false,
            checkbox_17: false,
            checkbox_18: false,
            checkbox_19: false
        };
    },

    componentWillMount: function () {
        AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_LOC_PHONG_TAP,{note:FacebookAppEventKeys.FT}) 
        tracker.trackScreenView('DrFitness - Màn hình lọc phòng tập');
        //---------------------------------------------------------------------------
        this.overwriteNavBar();
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    overwriteNavBar: function () {
        let { navigator, parameters } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/home/ic_refresh.png");
            route.onRightButtonPress = this.onRightButtonPress;
        }
    },

    onRightButtonPress: function () {

    },

    onPressCheckBox: function (index) {
        switch (index) {
            case 0: {
                this.setState({
                    checkbox_0: !this.state.checkbox_0
                });
                break;
            }
            case 1: {
                this.setState({
                    checkbox_1: !this.state.checkbox_1
                });
                break;
            }
            case 2: {
                this.setState({
                    checkbox_2: !this.state.checkbox_2
                });
                break;
            }
            case 3: {
                this.setState({
                    checkbox_3: !this.state.checkbox_3
                });
                break;
            }
            case 4: {
                this.setState({
                    checkbox_4: !this.state.checkbox_4
                });
                break;
            }
            case 5: {
                this.setState({
                    checkbox_5: !this.state.checkbox_5
                });
                break;
            }
            case 6: {
                this.setState({
                    checkbox_6: !this.state.checkbox_6
                });
                break;
            }
            case 7: {
                this.setState({
                    checkbox_7: !this.state.checkbox_7
                });
                break;
            }
            case 8: {
                this.setState({
                    checkbox_8: !this.state.checkbox_8
                });
                break;
            }
            case 9: {
                this.setState({
                    checkbox_9: !this.state.checkbox_9
                });
                break;
            }
            case 10: {
                this.setState({
                    checkbox_10: !this.state.checkbox_10
                });
                break;
            }
            case 11: {
                this.setState({
                    checkbox_11: !this.state.checkbox_11
                });
                break;
            }
            case 12: {
                this.setState({
                    checkbox_12: !this.state.checkbox_12
                });
                break;
            }
            case 13: {
                this.setState({
                    checkbox_13: !this.state.checkbox_13
                });
                break;
            }
            case 14: {
                this.setState({
                    checkbox_14: !this.state.checkbox_14
                });
                break;
            }
            case 15: {
                this.setState({
                    checkbox_15: !this.state.checkbox_15
                });
                break;
            }
            case 16: {
                this.setState({
                    checkbox_16: !this.state.checkbox_16
                });
                break;
            }
            case 17: {
                this.setState({
                    checkbox_17: !this.state.checkbox_17
                });
                break;
            }
            case 18: {
                this.setState({
                    checkbox_18: !this.state.checkbox_18
                });
                break;
            }
            case 19: {
                this.setState({
                    checkbox_19: !this.state.checkbox_19
                });
                break;
            }
            default: {

            }
        }
    },

    render() {
        return (
            <OHView useAlertBar={false} ref={ref => { this.ohView = ref; }}>
                <KeyboardAwareScrollView keyboardShouldPersistTaps='always'>
                    <View style={{ backgroundColor: 'white' }}>
                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'THỜI GIAN'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                <ListItem onPress={() => { this.onPressCheckBox(0) }}>
                                    <CheckBox checked={this.state.checkbox_0} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(0) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'05:00 - 10:00'}</Text>
                                </ListItem>
                                <ListItem onPress={() => { this.onPressCheckBox(1) }}>
                                    <CheckBox checked={this.state.checkbox_1} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(1) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'10:00 - 14:00'}</Text>
                                </ListItem>
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                <ListItem onPress={() => { this.onPressCheckBox(2) }}>
                                    <CheckBox checked={this.state.checkbox_2} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(2) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'14:00 - 17:00'}</Text>
                                </ListItem>
                                <ListItem onPress={() => { this.onPressCheckBox(3) }}>
                                    <CheckBox checked={this.state.checkbox_3} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(3) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'17:00 - 22:00'}</Text>
                                </ListItem>
                            </View>
                        </View>
                        <View style={{flexDirection: 'column'}}>
                            <Text style={{margin: 20}}>{'Giờ chi tiết'}</Text>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'ĐỊA ĐIỂM'}</Text>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'BỘ MÔN TẬP'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                <ListItem onPress={() => { this.onPressCheckBox(0) }}>
                                    <CheckBox checked={this.state.checkbox_0} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(0) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Thể dục thẫm mỹ'}</Text>
                                </ListItem>
                                <ListItem onPress={() => { this.onPressCheckBox(1) }}>
                                    <CheckBox checked={this.state.checkbox_1} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(1) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Gym'}</Text>
                                </ListItem>
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                <ListItem onPress={() => { this.onPressCheckBox(2) }}>
                                    <CheckBox checked={this.state.checkbox_2} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(2) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Bơi'}</Text>
                                </ListItem>
                                <ListItem onPress={() => { this.onPressCheckBox(3) }}>
                                    <CheckBox checked={this.state.checkbox_3} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(3) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Yoga'}</Text>
                                </ListItem>
                            </View>
                        </View>

                        <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                            <Text style={styles.title}>{'TIỆN ÍCH ĐI KÈM'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                <ListItem onPress={() => { this.onPressCheckBox(0) }}>
                                    <CheckBox checked={this.state.checkbox_0} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(0) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Bãi giữ xe'}</Text>
                                </ListItem>
                                <ListItem onPress={() => { this.onPressCheckBox(1) }}>
                                    <CheckBox checked={this.state.checkbox_1} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(1) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'HLV cá nhân'}</Text>
                                </ListItem>
                            </View>
                            <View style={{ flex: 1, flexDirection: 'column' }}>
                                <ListItem onPress={() => { this.onPressCheckBox(2) }}>
                                    <CheckBox checked={this.state.checkbox_2} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(2) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Phòng tắm'}</Text>
                                </ListItem>
                                <ListItem onPress={() => { this.onPressCheckBox(3) }}>
                                    <CheckBox checked={this.state.checkbox_3} color={OHConfig.OHColor} onPress={() => { this.onPressCheckBox(3) }}/>
                                    <Text style={{ marginLeft: 10 }}>{'Khăn tập'}</Text>
                                </ListItem>
                            </View>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
            </OHView>
        );
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    title: {
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 10, color: '#7f7f7f',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        fontSize: 14
    },
    content: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#cccccc',
        paddingBottom: 10
    }
});

module.exports = OHFitnessFilter;
AppRegistry.registerComponent('OHFitnessFilter', () => OHFitnessFilter);