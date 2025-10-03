import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    ListView,
    Modal
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Form, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import Icon from 'react-native-vector-icons/Ionicons';
import OHHealthTrackingChart from './OHHealthTrackingChart';
import OHLandscapeView from './OHLandscapeView';

import OHLoading from '../../component/OHLoading';
var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHHealthTrackingChartDetail extends Component {

    constructor(props) {
        super(props);

        this.userId = '';
        this.state = {
            staticsSelected: 'week',
            data: null,
            type: this.props.parameters.type
        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TDSK_MH_CHI_TIET,{note:FacebookAppEventKeys.TDSK + ', ' + FacebookAppEventKeys.MH})
        tracker.trackScreenView('Theo dõi sức khoẻ - Màn hình chi tiết');
        //--------------------------------------------------------------------------
    }

    componentDidMount() {
        // this.ohView.showProgressBar();
        setTimeout(() => {
            if (this.state.type == 'steps') {
                this.getListSteps();
            } else if (this.state.type == 'foods') {
                this.getListFoods();
            } else if (this.state.type == 'weight') {
                this.getListWeight();
            } else if (this.state.type == 'pressure') {
                this.getListPressure();
            } else if (this.state.type == 'sugar') {
                this.getListSugar();
            } else if (this.state.type == 'heart') {
                this.getListHeart();
            }
        }, 800);
    }

    componentWillUnmount() {

    }

    onPressStatics = (key) => {
        // this.ohView.showProgressBar();
        this.setState({
            staticsSelected: key
        }, () => {
            if (this.state.type == 'steps') {
                this.getListSteps();
            } else if (this.state.type == 'foods') {
                this.getListFoods();
            } else if (this.state.type == 'weight') {
                this.getListWeight();
            } else if (this.state.type == 'pressure') {
                this.getListPressure();
            } else if (this.state.type == 'sugar') {
                this.getListSugar();
            } else if (this.state.type == 'heart') {
                this.getListHeart();
            }
        });
    }

    getListFoods = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/statistic/eats';
        if (this.state.staticsSelected == 'all') {
            url += '?time=all';
        } else if (this.state.staticsSelected == 'week') {

        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg[0];
                this.setState({
                    data: temp
                });
            }
        });
    }

    getListSteps = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/steps';
        if (this.state.staticsSelected == 'week') {
            url += '?time=week';
        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    data: temp.reverse()
                });
            }
        });
    }

    getListWeight = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/weight';
        if (this.state.staticsSelected == 'week') {
            url += '?time=week';
        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    data: temp.reverse()
                });
            }
        });
    }

    getListPressure = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/blood_pressure';
        if (this.state.staticsSelected == 'week') {
            url += '?time=week';
        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    data: temp.reverse()
                });
            }
        });
    }

    getListSugar = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/blood_sugar';
        if (this.state.staticsSelected == 'week') {
            url += '?time=week';
        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    data: temp.reverse()
                });
            }
        });
    }

    getListHeart = () => {
        let user = 'owner';
        if (this.userId != '') {
            user = this.userId;
        }
        var url = OHConfig.ohDomainHealthTracking + '/health_tracking/' + user + '/heartbeat';
        if (this.state.staticsSelected == 'week') {
            url += '?time=week';
        } else if (this.state.staticsSelected == 'month') {
            url += '?time=1';
        } else if (this.state.staticsSelected == 'three_month') {
            url += '?time=3';
        } else if (this.state.staticsSelected == 'six_month') {
            url += '?time=6';
        } else if (this.state.staticsSelected == 'year') {
            url += '?time=12';
        }
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', (response) => {
            this.ohView.hideProgressBar();
            if (response.result == "true" && response.one_health_msg && response.one_health_msg.length > 0) {
                let temp = response.one_health_msg;
                this.setState({
                    data: temp.reverse()
                });
            }
        });
    }

    renderSteps = () => {
        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 16, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 16, color: OHConfig.OHColor };

        return (
            <View style={styles.container}>
                <Text style={{ height: 90 }}></Text>
                <OHLandscapeView>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, flexDirection: 'row', width: heightScreen - 90 }}></View>
                        <OHHealthTrackingChart type={'steps'} statics={select} data={this.state.data} width={heightScreen - 90} height={widthScreen} />
                        <View style={{ position: 'absolute', left: 0, top: 250, width: heightScreen - 90 }}>
                            <View style={{ flex: 1, width: heightScreen - 90, flexDirection: 'row' }}>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => this.onPressStatics('week')} >
                                        <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => this.onPressStatics('month')} >
                                        <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => this.onPressStatics('three_month')} >
                                        <Text style={select == 'three_month' ? styleSelected : style}>{'3 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => this.onPressStatics('six_month')} >
                                        <Text style={select == 'six_month' ? styleSelected : style}>{'6 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => this.onPressStatics('year')} >
                                        <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                </OHLandscapeView>
            </View>
        );
    }

    renderFoods = () => {
        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 16, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 16, color: OHConfig.OHColor };

        return (
            <View style={styles.container}>
                <Text style={{ height: 90 }}></Text>
                <OHLandscapeView>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, flexDirection: 'row', width: heightScreen - 90 }}></View>
                        <OHHealthTrackingChart type={'foods'} statics={select} data={this.state.data} width={heightScreen - 90} height={widthScreen} />
                        <View style={{ position: 'absolute', left: 0, top: 250, width: heightScreen - 90 }}>
                            <View style={{ flex: 1, width: heightScreen - 90, flexDirection: 'row' }}>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('week') }} >
                                        <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('month') }} >
                                        <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('three_month') }} >
                                        <Text style={select == 'three_month' ? styleSelected : style}>{'3 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('six_month') }} >
                                        <Text style={select == 'six_month' ? styleSelected : style}>{'6 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('year') }} >
                                        <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                </OHLandscapeView>
            </View>
        );
    }

    renderWeight = () => {
        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 16, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 16, color: OHConfig.OHColor };

        return (
            <View style={styles.container}>
                <Text style={{ height: 90 }}></Text>
                <OHLandscapeView>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, flexDirection: 'row', width: heightScreen - 90 }}></View>
                        <OHHealthTrackingChart type={'weight'} statics={select} data={this.state.data} width={heightScreen - 90} height={widthScreen} />
                        <View style={{ position: 'absolute', left: 0, top: 250, width: heightScreen - 90 }}>
                            <View style={{ flex: 1, width: heightScreen - 90, flexDirection: 'row' }}>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('week') }} >
                                        <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('month') }} >
                                        <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('three_month') }} >
                                        <Text style={select == 'three_month' ? styleSelected : style}>{'3 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('six_month') }} >
                                        <Text style={select == 'six_month' ? styleSelected : style}>{'6 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('year') }} >
                                        <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                </OHLandscapeView>
            </View>
        );
    }

    renderPressure = () => {
        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 16, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 16, color: OHConfig.OHColor };

        return (
            <View style={styles.container}>
                <Text style={{ height: 90 }}></Text>
                <OHLandscapeView>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, flexDirection: 'row', width: heightScreen - 90 }}></View>
                        <OHHealthTrackingChart type={'pressure'} statics={select} data={this.state.data} width={heightScreen - 90} height={widthScreen} />
                        <View style={{ position: 'absolute', left: 0, top: 250, width: heightScreen - 90 }}>
                            <View style={{ flex: 1, width: heightScreen - 90, flexDirection: 'row' }}>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('week') }} >
                                        <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('month') }} >
                                        <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('three_month') }} >
                                        <Text style={select == 'three_month' ? styleSelected : style}>{'3 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('six_month') }} >
                                        <Text style={select == 'six_month' ? styleSelected : style}>{'6 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('year') }} >
                                        <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                </OHLandscapeView>
            </View>
        );
    }

    renderHeart = () => {
        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 16, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 16, color: OHConfig.OHColor };

        return (
            <View style={styles.container}>
                <Text style={{ height: 90 }}></Text>
                <OHLandscapeView>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, flexDirection: 'row', width: heightScreen - 90 }}></View>
                        <OHHealthTrackingChart type={'heart'} statics={select} data={this.state.data} width={heightScreen - 90} height={widthScreen} />
                        <View style={{ position: 'absolute', left: 0, top: 250, width: heightScreen - 90 }}>
                            <View style={{ flex: 1, width: heightScreen - 90, flexDirection: 'row' }}>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('week') }} >
                                        <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('month') }} >
                                        <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('three_month') }} >
                                        <Text style={select == 'three_month' ? styleSelected : style}>{'3 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('six_month') }} >
                                        <Text style={select == 'six_month' ? styleSelected : style}>{'6 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('year') }} >
                                        <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                </OHLandscapeView>
            </View>
        );
    }

    renderSugar = () => {
        let select = this.state.staticsSelected;
        let styleSelected = { fontSize: 16, color: OHConfig.secondTextColor, borderColor: OHConfig.secondTextColor, borderBottomWidth: 2 };
        let style = { fontSize: 16, color: OHConfig.OHColor };

        return (
            <View style={styles.container}>
                <Text style={{ height: 90 }}></Text>
                <OHLandscapeView>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <View style={{ flex: 1, flexDirection: 'row', width: heightScreen - 90 }}></View>
                        <OHHealthTrackingChart type={'sugar'} statics={select} data={this.state.data} width={heightScreen - 90} height={widthScreen} />
                        <View style={{ position: 'absolute', left: 0, top: 250, width: heightScreen - 90 }}>
                            <View style={{ flex: 1, width: heightScreen - 90, flexDirection: 'row' }}>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('week') }} >
                                        <Text style={select == 'week' ? styleSelected : style}>{'TUẦN'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('month') }} >
                                        <Text style={select == 'month' ? styleSelected : style}>{'THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('three_month') }} >
                                        <Text style={select == 'three_month' ? styleSelected : style}>{'3 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('six_month') }} >
                                        <Text style={select == 'six_month' ? styleSelected : style}>{'6 THÁNG'}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1, alignItems: 'center' }}>
                                    <TouchableOpacity onPress={() => { this.onPressStatics('year') }} >
                                        <Text style={select == 'year' ? styleSelected : style}>{'NĂM'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                </OHLandscapeView>
            </View>
        );
    }

    render() {
        let view = null;
        if (this.state.type == 'steps') {
            view = this.renderSteps();
        } else if (this.state.type == 'foods') {
            view = this.renderFoods();
        } else if (this.state.type == 'weight') {
            view = this.renderWeight();
        } else if (this.state.type == 'pressure') {
            view = this.renderPressure();
        } else if (this.state.type == 'sugar') {
            view = this.renderSugar();
        } else if (this.state.type == 'heart') {
            view = this.renderHeart();
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {view}
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'white',
        width: heightScreen
    },
    itemIcon: {
        fontSize: 20,
        color: OHConfig.OHColor
    },
});