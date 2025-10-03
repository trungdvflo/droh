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
    ListView
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import SearchBox from 'react-native-search-box';

var OHReactToNative = require('../../../native/OHReactToNative');
var OHNavigation = require('../../../controls/OHNavigation');
var OHModel = require('../../../controls/OHModel');
var OHConfig = require('../../../controls/OHConfig');
var OHView = require('../../../component/OHView');
var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var createReactClass = require('create-react-class');

var OHSearchPhysics = createReactClass({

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

    },

    componentWillUnmount: function () {

    },

    searchPhysicsByProprietaryName(txtSearch) {
        try {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            let body = {
                proprietary_name: txtSearch
            };
            OHModel.sendMsgToBackend(OHConfig.ohDomain + "/drugs/find-proprietary-name", body, "POST", this.onResponseProprietaryName, this.showAlertError)
        } catch (ex) {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-searchPhysicsByProprietaryName-ex: " + JSON.stringify(ex), true);
        }
    },

    searchPhysicsByOriginalName(txtSearch) {
        try {
            if (this.ohView) {
                this.ohView.showProgressBar();
            }
            let body = {
                original_search: txtSearch
            };
            OHModel.sendMsgToBackend(OHConfig.ohDomain + "/drugs/find-original-name", body, "POST", this.onResponseOriginalName, (error) => {
                this.showAlertError(error);
            })
        } catch (ex) {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-searchPhysicsByOriginalName-ex: " + JSON.stringify(ex), true);
        }
    },

    onResponseProprietaryName(dataResponse) {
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
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-onResponseProprietaryName-ex: " + JSON.stringify(ex), true);
        }
    },

    onResponseOriginalName(dataResponse) {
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
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-onResponseOriginalName-ex: " + JSON.stringify(ex), true);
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

    onCancelOriginal() {
        return new Promise((resolve, reject) => {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-onCancelOriginal");
            resolve();
        });
    },

    afterDeleteOriginal() {
        return new Promise((resolve, reject) => {
            OHModel.ShowFullLog("OHSearchPhysics.js-OHSearchPhysics-afterDeleteOriginal => toggle keyboard");
            this.searchBarOriginal().focus();
            resolve();
        });
    },

    onSearchOriginal(text) {
        return new Promise((resolve, reject) => {
            console.log('onSearch', text);
            this.searchPhysicsByOriginalName(text)
            resolve();
        });
    },

    onChangeTextOriginal(text) {
        return new Promise((resolve, reject) => {
            console.log('onChangeText', text);
            resolve();
        });
    },

    onCancelProprietary() {
        return new Promise((resolve, reject) => {
            console.log('onCancel');
            resolve();
        });
    },

    afterDeleteProprietary() {
        return new Promise((resolve, reject) => {
            console.log('afterDelete => toggle keyboard');
            this.searchBarProprietary.focus();
            resolve();
        });
    },

    onSearchProprietary(text) {
        return new Promise((resolve, reject) => {
            console.log('onSearch', text);
            this.searchPhysicsByProprietaryName(text)
            resolve();
        });
    },

    onChangeTextProprietary(text) {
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
            this.props.navigator.push({
                title: "Kê toa",
                name: 'OHMakePrescription',
                component: require('./OHMakePrescription'),
                passProps: {
                    parameters: {
                        data: item,
                        returnPrescription: this.props.parameters ? this.props.parameters.returnPrescription : null
                    }
                },
            });
        }
    },

    renderCell: function (item, sectionID, rowID) {
        return (
            <TouchableOpacity style={{ flexDirection: "column", marginVertical: 8, alignItems: "flex-start" }} onPress={() => { this.onPressItem(item) }}>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{"Tên thuốc: " + item.proprietary_name}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{"Hoạt tính: " + item.original_name}</Text>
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
                <View style={{ marginTop: 5 }}>
                    <SearchBox
                        ref={ref => { this.searchBarProprietary = ref; }}
                        placeholder="Tìm kiếm theo tên thuốc"
                        cancelTitle="Huỷ"
                        onSearch={this.onSearchProprietary}
                        onChangeText={this.onChangeTextProprietary}
                        afterDelete={this.afterDeleteProprietary}
                        onCancel={this.onCancelProprietary}
                        backgroundColor={OHConfig.backgroundColor}
                        placeholderTextColor={OHConfig.textColor}
                        tintColorSearch={OHConfig.OHColor}
                        tintColorDelete={OHConfig.OHColor}
                        titleCancelColor={OHConfig.OHColor}
                        marginLeftNon={true}
                    />
                </View>
                <View style={{ marginVertical: 5 }}>
                    <SearchBox
                        ref={ref => { this.searchBarOriginal = ref; }}
                        placeholder="Tìm kiếm theo hoạt tính thuốc"
                        cancelTitle="Huỷ"
                        onSearch={this.onSearchOriginal}
                        onChangeText={this.onChangeTextOriginal}
                        afterDelete={this.afterDeleteOriginal}
                        onCancel={this.onCancelOriginal}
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
                title: 'OHSearchPhysics',
                name: 'OHSearchPhysics',
                component: OHSearchPhysics,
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
            return <OHSearchPhysics navigator={navigator} parameters={parameters} />;
        } else {
            return <Text>{"Render Fail"}</Text>;
        }
    },

});

module.exports = OHNarBar;
AppRegistry.registerComponent('OHNarBar', () => OHNarBar);
