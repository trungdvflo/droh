import React, { Component } from "react";
import {
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    ImageBackground,
    ScrollView,
    Text,
    ListView,
    RefreshControl,
} from "react-native";

import Icon from "react-native-vector-icons/Ionicons";

import OHLoading from "../../component/OHLoading";

var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHModel = require("../../controls/OHModel");
var OHNullScreen = require("../../component/OHNullScreen");

var widthScreen = Dimensions.get("window").width;
import OHMedicalRecordChoosePatient from './OHMedicalRecordChoosePatient';

export default class OHMedicalRecordChooseHospital extends Component {
    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            isLoading: true,
            listData: []
        };
    }

    componentDidMount() {
        this.timerHandle = setTimeout(() => {
            this.getListData();
        }, 800);
        this.timerHandle1 = setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount(){
        if (this.timerHandle) {                 
            clearTimeout(this.timerHandle);      
            this.timerHandle = 0;                
        }  
        if (this.timerHandle1) {                 
            clearTimeout(this.timerHandle1);      
            this.timerHandle1 = 0;                
        }  
    }

    getListData = () => {
        //var url = OHConfig.ohDomainMedicalRecord + "/other_hos/sources?is_sync_data=true"+ "&is_debug=1";
        var url = OHConfig.ohDomainMedicalRecord + "/other_hos/sources";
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
        let item = itemData ? itemData : null;
        this.props.navigator.push({
            title: "Bệnh án của tôi",
            name: "OHMedicalRecordChoosePatient",
            component: OHMedicalRecordChoosePatient,
            passProps: {
                parameters: {
                    itemData: item
                }
            }
        });
    };

    refresh = () => {
        this.getListData();
    }

    renderItem = (item, sectionID, rowID) => {
        let space = { marginTop: 10 };
        let is_sync_data = item?.is_sync_data;
        if (rowID == this.state.listData.length - 1) {
            space = { marginVertical: 10 };
        }
        let boxWidth = widthScreen - 40;
        let boxHeight = boxWidth / 3;
        if(is_sync_data == true){
            return (
                <View 
                    key={'bv' + rowID}
                    style={[{ marginHorizontal: 20, borderRadius: 10, overflow: "hidden" }, space]}>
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
        }else{
            return null;
        }
        
    };

    renderListView = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                key={"lsHospital"}
                style={{ flex: 1 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                enableEmptySections={true}
            />
        );
    };

    renderLoading = () => {
        return <OHLoading key={'ldChoosePatient'} type={2} text={"Đang tải dữ liệu ..."} />;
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
                <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 20, marginBottom: 5 }}>
                    <Text style={{ fontSize: 16, color: OHConfig.OHColor, textAlign: 'center' }}>{'Chọn bệnh viện để xem bệnh án điện tử'}</Text>
                </View>
                {/* <View style={{ flex:1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}> */}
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
