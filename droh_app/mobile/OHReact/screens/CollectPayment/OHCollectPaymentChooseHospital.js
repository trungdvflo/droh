import React, { Component } from "react";
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ImageBackground,
    ScrollView,
    Text,
    ListView,
    RefreshControl,
} from "react-native";

import Icon from "react-native-vector-icons/Ionicons";
import { Item, Input, Button } from "native-base";
import { GoogleAnalyticsTracker } from "react-native-google-analytics-bridge";

import OHCollectPayment from "./OHCollectPayment";
import OHCollectPaymentHistory from "./OHCollectPaymentHistory";
import OHLoading from "../../component/OHLoading";

var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHModel = require("../../controls/OHModel");
var OHReactToNative = require('../../native/OHReactToNative');
var OHNullScreen = require("../../component/OHNullScreen");

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';
import FacebookAppEventKeys from '../../utils/AppEventKeys';

export default class OHCollectPaymentChooseHospital extends Component {
    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            isLoading: true,
            listData: []
        };
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TH_MH_CHON_BV,{note:FacebookAppEventKeys.TH + ', ' + FacebookAppEventKeys.MH + ', ' + FacebookAppEventKeys.BV})
        tracker.trackScreenView("Thu hộ - Màn hình chọn bệnh viện");
        //--------------------------------------------------------------------------
        this.overwriteNavBar();
    }

    componentDidMount() {
        setTimeout(() => {
            this.getListData();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() {

    }

    overwriteNavBar() {
        let { navigator } = this.props;
        if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
            var route = navigator.navigationContext.currentRoute;
            route.rightButtonIcon = require("../../image/foundation/ic_history.png");
            route.onRightButtonPress = this.onPressRightButton;

            navigator.replaceAtIndex(route, navigator.getCurrentRoutes() - 1);
        }
    }

    onPressRightButton = () => {
        this.props.navigator.push({
            title: "Lịch sử thanh toán viện phí",
            name: "OHCollectPaymentHistory",
            component: OHCollectPaymentHistory,
            passProps: {
                parameters: {
                    hospital: this.state.listData
                }
            }
        });
    }

    getListData = () => {
        var url = OHConfig.ohDomain + "/other_hos/sources?thu_ho=true";
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, "GET", this.receivedListData);
    };

    receivedListData = response => {
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.list && response.one_health_msg.list.length > 0) {
            let arrTemp = response.one_health_msg.list;
            this.setState({
                isLoading: false,
                listData: arrTemp
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    };

    onPressItem = itemData => {
        let nameHos = itemData.name ? itemData.name : '';
        this.props.navigator.push({
            title: "Thanh toán viện phí " + nameHos,
            name: "OHCollectPayment",
            component: OHCollectPayment,
            passProps: {
                parameters: {
                    hospital: itemData
                }
            }
        });
    };

    refresh = () => {
        this.getListData();
    }

    renderItem = (item, sectionID, rowID) => {
        let space = { marginTop: 10 };
        if (rowID == this.state.listData.length - 1) {
            space = { marginVertical: 10 };
        }
        let boxWidth = widthScreen - 40;
        let boxHeight = boxWidth / 3;
        return (
            <View style={[{ marginHorizontal: 20, borderRadius: 10, overflow: "hidden" }, space]}>
                <ImageBackground style={{ width: boxWidth, height: boxHeight }} source={{ uri: item.image }}>
                    <TouchableOpacity style={{ flex: 1, flexDirection: "column" }} onPress={() => this.onPressItem(item)}>
                        <View style={{ flex: 1, padding: 20, backgroundColor: "rgba(0, 0, 0, 0.2)", alignItems: "center", justifyContent: "center" }}>
                            <View style={{ justifyContent: "space-between", alignItems: "center" }} >
                                <View style={{ backgroundColor: "rgba(255, 255, 255, 1)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 }} >
                                    <Text style={{ color: "red", fontSize: 18, textAlign: "center" }}  >
                                        {item.name}
                                    </Text>
                                    <View style={{ flexDirection: "row", justifyContent: "center" }}  >
                                        <Text style={{ color: OHConfig.secondTextColor, fontSize: 14, textAlign: "center" }}  >
                                            {" "}
                                            <Icon name="md-pin" style={styles.icon} /> {item.address}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </TouchableOpacity>
                </ImageBackground>
            </View>
        );
    };

    renderListView = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                enableEmptySections={true}
            />
        );
    };

    renderLoading = () => {
        return <OHLoading type={2} text={"Đang tải dữ liệu ..."} />;
    };

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", "#4d4d4d", "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    };

    renderEmpty = () => {
        return (
            <ScrollView
                style={{ flex: 1 }}
                refreshControl={this.renderRefreshControl()}
            >
                <OHNullScreen
                    text={"Không tìm thấy dữ liệu!"}
                    backgroundColor={"white"}
                />
            </ScrollView>
        );
    };

    render() {
        let view = [];
        if (this.state.listData.length > 0) {
            view.push(this.renderListView());
        } else if (this.state.isLoading === false) {
            view.push(this.renderEmpty());
        } else {
            view.push(this.renderLoading());
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor, textAlign: 'center' }}>{'Chọn bệnh viện để thực hiện thanh toán'}</Text>
                </View>
                {/* <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}> */}
                    {view}
                {/* </View> */}
            </OHView>
        );
    }

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        width: widthScreen
    },
    icon: {
        fontSize: 20,
        color: OHConfig.secondTextColor
    }
});
