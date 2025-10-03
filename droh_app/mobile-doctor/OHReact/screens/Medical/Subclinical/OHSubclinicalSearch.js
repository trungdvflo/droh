/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/25/17
 * Time: 10:55 AM
 *
 */

import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    Text,
    ListView,
    Platform
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import SearchBox from 'react-native-search-box';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');

var OHPatientInfo = require('../../VideoCall/OHPatientInfo');

var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');

var OHSubclinicalSearch = createReactClass({

    getDefaultProps: function () {
        return {};
    },

    getInitialState: function () {
        return {
            dataSource: new ListView.DataSource({
                rowHasChanged: (row1, row2) => row1 !== row2,
                sectionHeaderHasChanged: (s1, s2) => s1 !== s2
            })
        };
    },

    componentWillMount: function () {

    },

    componentDidMount: function () {
        setTimeout(() => {
            this.getAllData();
        }, 800);
    },

    componentWillUnmount: function () {

    },

    getAllData() {
        try {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            var url = OHConfig.ohDomain + '/services';
            var _body = {}
            OHModel.sendMsgToBackend(url, _body, 'GET', this.onResponseSubclinicalName, this.showAlertError)
        } catch (ex) {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-searchPhysicsBySubclinicalName-ex: " + JSON.stringify(ex), true);
        }
    },

    searchPhysicsBySubclinicalName(txtSearch) {
        try {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            var url = OHConfig.ohDomain + '/services/find';
            var _body = {
                "search": {
                    "keyword": txtSearch,
                }
            }
            OHModel.sendMsgToBackend(url, _body, 'POST', this.onResponseSubclinicalName, this.showAlertError)
        } catch (ex) {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-searchPhysicsBySubclinicalName-ex: " + JSON.stringify(ex), true);
        }
    },

    onResponseSubclinicalName(dataResponse) {
        try {
            if (this.ohView) {
                this.ohView.hideProgressBar();
            }
            if (dataResponse) {
                let { one_health_msg, result, error } = dataResponse;
                if (result == "true") {
                    this.setState({
                        dataSource: this.state.dataSource.cloneWithRows(one_health_msg)
                    });
                } else {
                    this.showAlertError("Code: " + error.code + " - " + error.description);
                }
            }
        } catch (ex) {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-onResponseSubclinicalName-ex: " + JSON.stringify(ex), true);
        }
    },

    showAlertError(msg) {
        if (this.ohView) {
            this.ohView.hideProgressBar();
            this.ohView.showAlert("", msg, ["ĐỒNG Ý"], (indexSelected) => {
                OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-showAlertError-indexSelected: " + indexSelected);
            })
        } else {

        }
    },

    onCancelSubclinical() {
        return new Promise((resolve, reject) => {
            console.log('onCancel');
            this.getAllData();
            resolve();
        });
    },

    afterDeleteSubclinical() {
        return new Promise((resolve, reject) => {
            console.log('afterDelete => toggle keyboard');
            //this.searchBarSubclinical.focus();
            this.getAllData();
            resolve();
        });
    },

    onSearchSubclinical(text) {
        return new Promise((resolve, reject) => {
            console.log('onSearch', text);
            this.searchPhysicsBySubclinicalName(text)
            resolve();
        });
    },

    onChangeTextSubclinical(text) {
        return new Promise((resolve, reject) => {
            console.log('onChangeText', text);
            resolve();
        });
    },

    onPopReturn(item) {

    },

    onPressItem(item) {
        OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-onPressItem-item: " + JSON.stringify(item));
        if (this.props.navigator) {
            this.props.parameters.returnSubclinical(item);
            this.props.navigator.pop();

            // this.props.navigator.push({
            //     title: "Chỉ định cận lầm sàng",
            //     name: 'OHSubclinicalMain',
            //     component: require('./OHSubclinicalMain'),
            //     passProps:{
            //         parameters:{
            //             data:item,
            //             returnPrescription: this.props.parameters ? this.props.parameters.returnPrescription : null,
            //             userId: this.props.parameters.userId,
            //             roomId: this.props.parameters.roomId,
            //             type: this.props.parameters.type
            //         }
            //     },
            // });
        }

        // if(this.props.navigator){
        //     this.props.navigator.push({
        //         title: "Chỉ định cận lầm sàng",
        //         name: 'OHSubclinicalMain',
        //         component: require('./OHSubclinicalMain'),
        //         passProps:{
        //             parameters:{
        //                 data:item,
        //                 returnPrescription: this.props.parameters ? this.props.parameters.returnPrescription : null,
        //                 userId: this.props.parameters.userId,
        //                 roomId: this.props.parameters.roomId,
        //                 type: this.props.parameters.type
        //             }
        //         },
        //     });
        // }

    },

    renderCell: function (item, sectionID, rowID) {

        var name = (item.vi_name) ? item.vi_name : ((item.en_name) ? item.en_name : item.insurance_name);

        return (
            <TouchableOpacity style={{ flexDirection: "column", marginVertical: 8, alignItems: "flex-start" }} onPress={() => { this.onPressItem(item) }}>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{"Loại: " + item.vi_group_name}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{"Tên: " + name}</Text>
            </TouchableOpacity>
        )
    },

    renderSeparator(sectionID, rowID) {
        return (
            <View style={{ marginLeft: 0, backgroundColor: '#E6E6E6', height: 1 }} key={sectionID + rowID.toString()} />
        );
    },

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ marginVertical: 5 }}>
                    <SearchBox
                        ref={ref => { this.searchBarSubclinical = ref; }}
                        placeholder="Tìm kiếm theo tên CLS"
                        cancelTitle="Huỷ"
                        onSearch={this.onSearchSubclinical}
                        onChangeText={this.onChangeTextSubclinical}
                        afterDelete={this.afterDeleteSubclinical}
                        onCancel={this.onCancelSubclinical}
                        backgroundColor={OHConfig.backgroundColor}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.OHColor}
                        tintColorDelete={OHConfig.OHColor}
                        titleCancelColor={OHConfig.OHColor}
                        marginLeftNon={true}
                    />
                </View>
                <ListView
                    enableEmptySections={true}
                    renderSeparator={this.renderSeparator}
                    dataSource={this.state.dataSource}
                    renderRow={this.renderCell}
                    style={{ backgroundColor: 'white', flex: 1, paddingLeft: OHConfig.marginHorizontalApp }}
                />
            </OHView>
        );
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
});

var OHNarBar = createReactClass({

    render: function () {
        let { parameters, navigator, REACT_DEFAULT } = this.props;

        if (!navigator) {
            parameters = OHModel.parseJsonStringToJson(REACT_DEFAULT);
            var initialRoute = {
                title: 'OHSubclinicalSearch',
                name: 'OHSubclinicalSearch',
                component: OHSubclinicalSearch,
                leftButtonIcon: require('../../../image/navigation/ic_back.png'),
                onLeftButtonPress: () => OHReactToNative.finish(),
                passProps: {
                    parameters: parameters
                }
            };

            return (
                <OHNavigation initialRoute={initialRoute} navigationBarColor={OHConfig.navBarColor} />
            );
        } else if (navigator) {
            return <OHSubclinicalSearch navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
