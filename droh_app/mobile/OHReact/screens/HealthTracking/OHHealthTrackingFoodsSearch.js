import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
    Text,
    ListView,
    RefreshControl,
    Animated,
    Keyboard
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Item, Input } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import OHLoading from '../../component/OHLoading';
import OHHealthTrackingFoodsAdd from './OHHealthTrackingFoodsAdd';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingFoodsSearch extends Component {

    constructor(props) {
        super(props);

        this.hasMore = false;
        this.pageCount = 1;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {
            isLoading: true,
            listData: [],
            tabView: new Animated.Value(0),
            tabSelected: 0,
            textSearch: ''
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_TIM_MON_AN,{note:FacebookAppEventKeys.TDSK})
        tracker.trackScreenView('Theo dõi sức khoẻ - Tìm món ăn');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        setTimeout(() => {
            this.getListFoods();
        }, 800);
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    componentWillUnmount() {

    }

    getListFoods = () => {
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/food/food?page=' + this.pageCount;
        if (this.state.tabSelected == 1) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/food/drink?page=' + this.pageCount;
        } else if (this.state.tabSelected == 2) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/food/recent?page=' + this.pageCount;
        } else if (this.state.tabSelected == 3) {
            url = OHConfig.ohDomainHealthTracking + '/health_tracking/owner/food/favorites?page=' + this.pageCount;
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListFoods);
    }

    receivedListFoods = (response) => {
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            var arrResponse = response.one_health_msg;
            let arrTemp = [];
            if (this.pageCount > 1) {
                arrTemp = this.state.listData.concat(arrResponse);
            } else {
                arrTemp = arrResponse;
            }

            if(this.state.tabSelected == 3){
                arrTemp.forEach(element => {
                    element.favorite = true;
                });
            }

            this.hasMore = true;
            this.setState({
                isLoading: false,
                listData: arrTemp
            });
        } else {
            this.hasMore = false;
            if(this.state.listData.length == 1){
                this.setState({
                    listData: [],
                    isLoading: false
                });
            } else {
                this.setState({
                    isLoading: false
                });
            }
        }
    }

    getListSearch = (newText) => {
        let type = 'food';
        if (this.state.tabSelected == 1) {
            type = 'drink';
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/search/' + type + '?name=' + newText;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.receivedListSearch);
    }

    receivedListSearch = (response) => {
        if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
            var arrResponse = response.one_health_msg;
            this.setState({
                isLoading: false,
                listData: arrResponse
            });
        } else {
            this.setState({
                isLoading: false
            });
        }
    }

    onChangeTextSearch = (newText) => {
        if(newText != ""){
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.getListSearch(newText);
            }, 500);
        } else {
            this.pageCount = 1;
            this.getListFoods();
        }
        this.setState({
            textSearch: newText
        });
    }

    loadMoreData = () => {
        if (this.state.listData.length >= 20) {
            this.pageCount = this.pageCount + 1;
            this.getListFoods();
        }
    }

    refresh = () => {
        this.pageCount = 1;
        this.getListFoods();
        this.setState({
            isLoading: true
        });
        setTimeout(() => {
            this.setState({
                isLoading: false
            });
        }, 10000);
    }

    onPressLike = (itemData) => {
        let arrTemp = this.state.listData;
        for (i in arrTemp) {
            if (arrTemp[i]._id == itemData._id) {
                if(arrTemp[i].favorite != null){
                    arrTemp[i].favorite = (arrTemp[i].favorite ? !arrTemp[i].favorite : true);
                }
                arrTemp[i].liked = (arrTemp[i].liked ? !arrTemp[i].liked : true);
            }
        }
        this.setState({
            listData: arrTemp
        });

        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/food/favorite/' + itemData._id;
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'PUT', this.receivedLike);
    }

    receivedLike = (response) => {
        if (response.result == "true") {
            if(this.state.tabSelected == 3){
                this.pageCount = 1;
                this.getListFoods();
            }
        }
    }

    onPressItem = (itemData) => {
        let obj = {};
        if (this.props.parameters.detailCallback) {
            obj = {
                data: itemData,
                detailCallback: this.props.parameters.detailCallback,
                mainCallback: this.props.parameters.mainCallback,
                meal: this.props.parameters.meal
            };
        } else if (this.props.parameters.mainCallback) {
            obj = {
                data: itemData,
                mainCallback: this.props.parameters.mainCallback,
                meal: this.props.parameters.meal
            };
        } else {
            obj = {
                data: itemData,
                meal: this.props.parameters.meal
            }
        }
        this.props.navigator.push({
            title: 'Thêm món ăn',
            name: 'OHHealthTrackingFoodsAdd',
            component: OHHealthTrackingFoodsAdd,
            passProps: {
                parameters: obj
            }
        });
    }

    onPressTabView1 = () => {
        Keyboard.dismiss();
        this.pageCount = 1;
        this.setState({
            tabSelected: 0,
            listData: [],
            isLoading: true,
            textSearch: ''
        }, () => {
            setTimeout(() => {
                this.getListFoods();
            }, 500);
            setTimeout(() => {
                this.setState({
                    isLoading: false
                });
            }, 10000);
        });
        Animated.timing(this.state.tabView, {
            toValue: 0,
            duration: 200
        }).start();
    }

    onPressTabView2 = () => {
        Keyboard.dismiss();
        this.pageCount = 1;
        this.setState({
            tabSelected: 1,
            listData: [],
            isLoading: true,
            textSearch: ''
        }, () => {
            setTimeout(() => {
                this.getListFoods();
            }, 500);
            setTimeout(() => {
                this.setState({
                    isLoading: false
                });
            }, 10000);
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 4,
            duration: 200
        }).start();
    }

    onPressTabView3 = () => {
        Keyboard.dismiss();
        this.pageCount = 1;
        this.setState({
            tabSelected: 2,
            listData: [],
            isLoading: true,
            textSearch: ''
        }, () => {
            setTimeout(() => {
                this.getListFoods();
            }, 500);
            setTimeout(() => {
                this.setState({
                    isLoading: false
                });
            }, 10000);
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 2,
            duration: 200
        }).start();
    }

    onPressTabView4 = () => {
        Keyboard.dismiss();
        this.pageCount = 1;
        this.setState({
            tabSelected: 3,
            listData: [],
            isLoading: true,
            textSearch: ''
        }, () => {
            setTimeout(() => {
                this.getListFoods();
            }, 500);
            setTimeout(() => {
                this.setState({
                    isLoading: false
                });
            }, 10000);
        });
        Animated.timing(this.state.tabView, {
            toValue: widthScreen / 4 * 3,
            duration: 200
        }).start();
    }

    renderSearchBox = () => {
        return (
            <View style={{ marginHorizontal: 20, marginVertical: 10, borderWidth: 1, borderRadius: 5, borderColor: OHConfig.borderColor }}>
                <Item style={{ borderColor: 'transparent' }}>
                    <Icon name="md-search" style={{ fontSize: 22, color: OHConfig.textColor, marginHorizontal: 10 }} />
                    <Input placeholder="Tìm món ăn" onChangeText={(text) => this.onChangeTextSearch(text)} value={this.state.textSearch}/>
                </Item>
            </View>
        );
    }

    renderNote = () => {
        return (
            <View style={{ marginHorizontal: 20, marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: OHConfig.textColor, width: widthScreen - 40 }}>
                    {'Lượng calories được tính cho mỗi 100g thực phẩm.'}
                </Text>
            </View>
        );
    }

    renderTabView = () => {
        return (
            <View style={{ flexDirection: 'column', backgroundColor: "white", alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: widthScreen, height: 40, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <TouchableOpacity style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView1()}>
                        <Text style={{ color: (this.state.tabSelected == 0) ? OHConfig.secondTextColor : OHConfig.OHColor, fontSize: 14 }} numberOfLines={1}>
                            {"MÓN ĂN"}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView2()}>
                        <Text style={{ color: (this.state.tabSelected == 1) ? OHConfig.secondTextColor : OHConfig.OHColor, fontSize: 14 }} numberOfLines={1}>
                            {"ĐỒ UỐNG"}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView3()}>
                        <Text style={{ color: (this.state.tabSelected == 2) ? OHConfig.secondTextColor : OHConfig.OHColor, fontSize: 14 }} numberOfLines={1}>
                            {"GẦN ĐÂY"}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressTabView4()}>
                        <Text style={{ color: (this.state.tabSelected == 3) ? OHConfig.secondTextColor : OHConfig.OHColor, fontSize: 14 }} numberOfLines={1}>
                            {"YÊU THÍCH"}
                        </Text>
                    </TouchableOpacity>
                </View>
                <View style={{ width: widthScreen, height: 3, backgroundColor: OHConfig.backgroundColor, alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <Animated.View style={{ width: widthScreen / 4, height: 3, marginLeft: this.state.tabView, backgroundColor: OHConfig.secondTextColor }} />
                </View>
            </View>
        );
    }

    renderItem = (rowData, sectionID, rowID) => {
        let name = rowData.name ? rowData.name : '';
        let calo = rowData.calo ? (parseInt(rowData.calo) + ' calories') : '';
        let iconHeart = require('../../image/newfeedpage/ic_heart_gray.png');
        if (rowData.favorite || rowData.liked == true) {
            iconHeart = require('../../image/newfeedpage/ic_heart_red.png');
        }
        return (
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: OHConfig.borderColor }}>
                <TouchableOpacity style={{ flex: 1, flexDirection: 'column' }} onPress={() => { this.onPressItem(rowData) }}>
                    <Text style={{ fontSize: 16, color: OHConfig.textColor }}>{name}</Text>
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{calo}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { this.onPressLike(rowData) }}>
                    <Image style={{ width: 30, height: 30, resizeMode: 'cover' }} source={iconHeart} />
                </TouchableOpacity>
            </View>
        );
    }

    renderListView = () => {
        var dataSource = this.ds.cloneWithRows(this.state.listData);
        return (
            <ListView
                style={{ flex: 1, margin: 0, padding: 0 }}
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
                renderFooter={this.renderFooter}
                enableEmptySections={true}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
            />
        );
    }

    renderLoading = () => {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderFooter = () => {
        if (this.hasMore == false || this.state.listData.length < 20) {
            return null;
        }
        return (
            <OHLoading />
        );
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    }

    renderEmpty = () => {
        return (
            <ScrollView style={{ flex: 1 }} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu...'} backgroundColor={'white'} />
            </ScrollView>
        );
    }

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
                {this.renderSearchBox()}
                {this.renderNote()}
                {this.renderTabView()}
                {view}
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
    itemIcon: {
        fontSize: 20,
        width: 20,
        height: 20,
        color: OHConfig.OHColor
    }
});
