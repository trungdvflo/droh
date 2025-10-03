/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:45 AM
 *
 */

import React, {Component} from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    Image,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;
var TexboxKeyValue = require('../../../component/TextBoxKeyValue');
var TexboxKeyValueItem = require('../../../component/Item/TextBoxKeyValueItem');
var OHInputText = require('../../../component/OHInputText');

import Pdf from 'react-native-pdf';

var createReactClass = require('create-react-class');

var OHSubclinicalResultFile = createReactClass({
    doctorID:0,

    getDefaultProps: function () {
        return {

        };
    },

    getInitialState: function () {
        return {
            file: "",
        };
    },

    componentDidMount: function () {

    },

    componentWillUnmount: function () {

    },

    componentWillMount: function () {
        if(this.props.parameters.pdf) {
            for(var i in this.props.parameters.pdf) {
                if(this.props.parameters.pdf.url_mobile) {
                    this.sendMsgToBackendSubclinicalResultFile(this.props.parameters.pdf.url_mobile);
                }
            }
        }

    },

    sendMsgToBackendSubclinicalResultFile: function(url_mobile) {
        var url = OHConfig.ohDomain + '/' + url_mobile;
        var _body = {};
        console.log("[React] _body: "+ JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedSubclinicalResultFile);
    },

    onDataReceivedSubclinicalResultFile: function(responseData) {
        console.log("[React] Received result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg.url) {
                this.setState({
                    file: responseData.one_health_msg.url
                });
            }
        }
    },

    render() {

        let source = {uri: this.state.file, cache:true};

        return (
            <OHView ref={ref => { this.ohView = ref; }}>

                    <Pdf ref={(pdf)=>{this.pdf = pdf;}}
                        source={source}
                        page={1}
                        horizontal={false}
                        scale={1}
                        onLoadComplete={(pageCount)=>{
                            this.setState({pageCount: pageCount});
                            console.log(`total page count: ${pageCount}`);
                        }}
                        onPageChanged={(page,pageCount)=>{
                            this.setState({page:page});
                            console.log(`current page: ${page}`);
                        }}
                        onError={(error)=>{
                            console.log(error);
                        }}
                        style={styles.pdf}/>

            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor,
    },
    containerView: {
        flex: 1,
        backgroundColor: 'white',
        alignItems:'stretch',
        flexDirection:'column'
    },
    pdf: {
        flex: 1,
        width: Dimensions.get('window').width,
    }
});

var OHNarBar = createReactClass({

    render: function () {
        let {parameters, navigator, REACT_DEFAULT} = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHSubclinicalResultFile',
                name: 'OHSubclinicalResultFile',
                component: OHSubclinicalResultFile,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor}/>
            );
        } else if (navigator) {
            return <OHSubclinicalResultFile navigator={navigator} parameters={parameters}/>;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
