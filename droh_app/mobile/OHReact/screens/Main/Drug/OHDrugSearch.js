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

export default class OHDrugSearch extends Component {

    constructor(props) {
        super(props);

        this.state = {
            dataSource: new ListView.DataSource({
                rowHasChanged: (row1, row2) => row1 !== row2,
                sectionHeaderHasChanged: (s1, s2) => s1 !== s2
            })
        }
    }

    componentWillMount() {

    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    searchPhysicsByProprietaryName = (txtSearch) => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        let url = OHConfig.ohDomain + "/drugs/find-proprietary-name";
        let body = {
            proprietary_name: txtSearch
        };
        OHModel.sendMsgToBackend(url, body, "POST", this.onResponseProprietaryName);
    }

    searchPhysicsByOriginalName = (txtSearch) => {
        if (this.ohView) {
            this.ohView.showProgressBar();
        }
        let url = OHConfig.ohDomain + "/drugs/find-original-name";
        let body = {
            original_search: txtSearch
        };
        OHModel.sendMsgToBackend(url, body, "POST", this.onResponseOriginalName);
    }

    onResponseProprietaryName = (dataResponse) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (dataResponse) {
            let { one_health_msg, result, error } = dataResponse;
            if (result == "true") {
                this.setState({
                    dataSource: this.state.dataSource.cloneWithRows(one_health_msg)
                });
            }
        }
    }

    onResponseOriginalName = (dataResponse) => {
        if (this.ohView) {
            this.ohView.hideProgressBar();
        }
        if (dataResponse) {
            let { one_health_msg, result, error } = dataResponse;
            if (result == "true") {
                this.setState({
                    dataSource: this.state.dataSource.cloneWithRows(one_health_msg)
                });
            }
        }
    }

    onCancelOriginal = () => {
        return new Promise((resolve, reject) => {
            resolve();
        });
    }

    afterDeleteOriginal = () => {
        return new Promise((resolve, reject) => {
            this.searchBarOriginal().focus();
            resolve();
        });
    }

    onSearchOriginal = (text) => {
        return new Promise((resolve, reject) => {
            this.searchPhysicsByOriginalName(text)
            resolve();
        });
    }

    onChangeTextOriginal = (text) => {
        return new Promise((resolve, reject) => {
            resolve();
        });
    }

    onCancelProprietary = () => {
        return new Promise((resolve, reject) => {
            resolve();
        });
    }

    afterDeleteProprietary() {
        return new Promise((resolve, reject) => {
            this.searchBarProprietary.focus();
            resolve();
        });
    }

    onSearchProprietary = (text) => {
        return new Promise((resolve, reject) => {
            this.searchPhysicsByProprietaryName(text)
            resolve();
        });
    }

    onChangeTextProprietary = (text) => {
        return new Promise((resolve, reject) => {
            resolve();
        });
    }

    onPressItem = (item) => {

    }

    renderCell = (item, sectionID, rowID) => {
        return (
            <TouchableOpacity style={{ paddingHorizontal: 20, flexDirection: "column", marginVertical: 8, alignItems: "flex-start" }} onPress={() => { this.onPressItem(item) }}>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.secondTextColor }}>{"Tên thuốc: " + item.proprietary_name}</Text>
                <Text style={{ flex: 1, fontSize: 14, color: OHConfig.textColor }}>{"Hoạt tính: " + item.original_name}</Text>
            </TouchableOpacity>
        )
    }

    renderSeparator = (sectionID, rowID) => {
        return (
            <View style={{ backgroundColor: '#E6E6E6', height: 1 }} key={sectionID + rowID.toString()} />
        );
    }

    render() {

        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ flexDirection: 'column', backgroundColor: OHConfig.backgroundColor }}>
                    <View style={{ marginTop: 10 }}>
                        <SearchBox
                            ref={ref => { this.searchBarProprietary = ref; }}
                            placeholder="Tìm kiếm theo tên thuốc"
                            cancelTitle="Hủy"
                            onSearch={this.onSearchProprietary}
                            onChangeText={this.onChangeTextProprietary}
                            afterDelete={this.afterDeleteProprietary}
                            onCancel={this.onCancelProprietary}
                            backgroundColor={'transparent'}
                            backgroundColorInput={'white'}
                            placeholderTextColor={OHConfig.secondTextColor}
                            tintColorSearch={OHConfig.OHColor}
                            tintColorDelete={OHConfig.OHColor}
                            titleCancelColor={OHConfig.OHColor}
                            marginLeftNon={true}
                        />
                    </View>
                    <View style={{ marginVertical: 10 }}>
                        <SearchBox
                            ref={ref => { this.searchBarOriginal = ref; }}
                            placeholder="Tìm kiếm theo hoạt tính thuốc"
                            cancelTitle="Hủy"
                            onSearch={this.onSearchOriginal}
                            onChangeText={this.onChangeTextOriginal}
                            afterDelete={this.afterDeleteOriginal}
                            onCancel={this.onCancelOriginal}
                            backgroundColor={'transparent'}
                            backgroundColorInput={'white'}
                            placeholderTextColor={OHConfig.secondTextColor}
                            tintColorSearch={OHConfig.OHColor}
                            tintColorDelete={OHConfig.OHColor}
                            titleCancelColor={OHConfig.OHColor}
                            marginLeftNon={true}
                        />
                    </View>
                </View>
                <ListView
                    enableEmptySections={true}
                    renderSeparator={this.renderSeparator}
                    dataSource={this.state.dataSource}
                    renderRow={this.renderCell}
                    style={{ backgroundColor: 'white', flex: 1 }}
                />
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
});