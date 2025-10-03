import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Keyboard,
    ListView
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { Button, Spinner } from 'native-base';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var OHContext = require('../../../controls/OHContext');
var OHView = require('../../../component/OHView');
var OHConfig = require('../../../controls/OHConfig');
var OHModel = require('../../../controls/OHModel');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../utils/AppEventKeys';  

export default class OHSearchInsuranceHistory extends Component {
    constructor(props) {
        super(props);

        this.data = (props.parameters && props.parameters.data ? props.parameters.data : null);
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.state = {

        }
    }

    componentWillMount() {
        AppEventsLogger.logEvent(FacebookAppEventKeys.TCBH_MH_LICH_SU_BENH_AN,{note:FacebookAppEventKeys.TCBH + ', ' + FacebookAppEventKeys.MH}) 
        tracker.trackScreenView('Tra cứu BHYT - Màn hình lịch sử bệnh án');
        //------------------------------------------------------------------
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    getStringDate = (strDate) => {
        // 201903111438
        let result = '';
        if (strDate.length >= 12) {
            let year = strDate.substr(0, 4);
            let month = strDate.substr(4, 2);
            let day = strDate.substr(6, 2);
            let hour = strDate.substr(8, 2);
            let minute = strDate.substr(10, 2);
            result = hour + ':' + minute + ' ' + day + '/' + month + '/' + year;
        }
        return result;
    }

    renderItem = (item) => {
        return (
            <View style={styles.containerItem}>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-barcode" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Mã hồ sơ:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.colorCancel }}>{(item.maHoSo ? item.maHoSo : '')}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-barcode" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Mã cơ sở KCB:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.colorCancel }}>{(item.maCSKCB ? item.maCSKCB : '')}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-calendar" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Ngày vào:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor }}>{(item.ngayVao ? this.getStringDate(item.ngayVao) : '')}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-calendar" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Ngày ra:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor }}>{(item.ngayRa ? this.getStringDate(item.ngayRa) : '')}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-bug" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Tên bệnh:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor }}>{(item.tenBenh ? item.tenBenh : '')}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-trending-up" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Tình trạng:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor }}>{(item.tinhTrang ? item.tinhTrang : '')}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginVertical: 3 }}>
                    <Icon name="md-list-box" style={styles.icon} />
                    <Text style={{ fontSize: 14, color: OHConfig.secondTextColor, width: 110 }}>{'Kết quả điều trị:'}</Text>
                    <Text style={{ flex: 1, fontSize: 14, color: OHConfig.OHColor }}>{(item.kqDieuTri ? item.kqDieuTri : '')}</Text>
                </View>
            </View>
        );
    }

    renderListView = () => {
        let datasource = this.ds.cloneWithRows(this.data);
        return (
            <ListView
                style={{ flex: 1 }}
                dataSource={datasource}
                renderRow={this.renderItem}
                enableEmptySections={true}
            />
        );
    }

    render() {
        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white' }}>
                    {this.renderListView()}
                </View>
            </OHView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        paddingHorizontal: 20,
        backgroundColor: 'white'
    },
    icon: {
        fontSize: 20,
        width: 30,
        color: OHConfig.secondTextColor
    },
    containerItem: {
        flexDirection: 'column',
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderColor: OHConfig.borderColor,
        borderBottomWidth: StyleSheet.hairlineWidth
    }
});