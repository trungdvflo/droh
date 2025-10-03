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
    ListView,
    RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GoogleAnalyticsTracker, GoogleAnalyticsSettings, GoogleTagManager } from 'react-native-google-analytics-bridge';

var OHReactToNative = require('../../native/OHReactToNative');
var OHNavigation = require('../../controls/OHNavigation');

var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHView = require('../../component/OHView');
var OHNullScreen = require('../../component/OHNullScreen');
var OHHelper = require('../../utils/OHHelper');

var dimensions = Dimensions.get('window');
var widthScreen = dimensions.width;
var heightScreen = dimensions.height;

var TimerMixin = require('react-timer-mixin');
import { SwipeListView } from 'react-native-swipe-list-view';
import StarRating from 'react-native-star-rating';


var createReactClass = require('create-react-class');
let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);

var OHRatingList = createReactClass({
    pageCount: 1,
    doctorId: "",
    ds: new ListView.DataSource({sectionHeaderHasChanged: (row1, row2) => row1 !== row2, rowHasChanged: (row1, row2) => row1 !== row2}),

    getInitialState: function () {
        return {
            isLoading: false,
            JsonData: null,
            rateData: []
        };
    },

    componentWillMount: function () {
      console.log("OHRatingList - component Will Mount");
      tracker.trackScreenView('Danh sách chấm điểm bác sĩ');
      //--------------------------------------------------------------------------

    },

    componentDidMount: function () {
        console.log("OHRatingList - component Did Mount");
        if(this.ohView){
            this.ohView.showProgressBar();
        }
        setTimeout(async () => {
            // AsyncStorage.getItem("ID").then((result) => {
            //     this.doctorId = result;
            //     this.getRatingList(this.pageCount);
            // }).done();
            try {
              const result = await AsyncStorage.getItem('ID')
                this.doctorId = result;
                this.getRatingList(this.pageCount);
            } catch(e) {
              // error reading value
            }
        }, 500);
    },

    componentWillUnmount: function () {
      console.log("OHRatingList - component Will Unmount");
    },

    loadMoreData: function() {
        if(this.state.rateData.length >= 25){
            this.getRatingList(this.pageCount);
        }
    },

    onRefresh: function () {
      this.pageCount = 1;
      this.setState({
          isLoading: true,
      });
      this.getRatingList(this.pageCount);
    },

    getRatingList: function(page) {
        var url = OHConfig.ohDomain + '/rate/user/' + this.doctorId + '?page=' + page;
        var _body = {};
        console.log("OHRatingList - getRatingList - body: "+ JSON.stringify(_body));
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceived);
    },

    onDataReceived: function(responseData) {
        if(this.ohView){
          this.ohView.hideProgressBar();
        }
        console.log("OHRatingList - getRatingList - result: "+ JSON.stringify(responseData));
        if (responseData.result == "true") {
            if(responseData.one_health_msg && responseData.one_health_msg[0]) {
                let arrRateList = [];
                if(this.pageCount == 1){
                    arrRateList = responseData.one_health_msg[0].rate_info;
                }else{
                    arrRateList = this.state.rateData.concat(responseData.one_health_msg[0].rate_info);
                }
                this.setState({
                    JsonData: responseData.one_health_msg[0],
                    rateData: arrRateList,
                    isLoading: false
                });
                this.pageCount ++;
            }
        }
        setTimeout(
          () => {
              this.setState({
                  isLoading: false
              });
          },
          200
        );
    },

    renderRefreshControl(){
      return (
        <RefreshControl
            style={{ backgroundColor:"transparent"}}
            refreshing={this.state.isLoading}
            onRefresh={this.onRefresh}
            tintColor="#4d4d4d"
            title={"Cập nhật"}
            titleColor="#4d4d4d"
            colors={["#4d4d4d", '#4d4d4d', "#4d4d4d"]}
            progressBackgroundColor="#ffffff"
        />
      );
    },

    _renderListViewData(dataList) {
      var data = {};
      var sectionIds = [];

      dataList.map((item) => {
        var section = 'test';
        if (sectionIds.indexOf(section) === -1) {
          sectionIds.push(section);
          data[section] = [];
        }
        data[section].push(item);
      });
      return {data, sectionIds};
    },

    _renderItem: function(data, sectionID, rowID) {
      let name = OHModel.getFullName(data.user);
      let time = OHHelper.getDistanceTimeFormat(data.rate_time) + ' ' + OHHelper.getHourMinutesFormat(data.rate_time);
      let rate = data.rate;
      let comment = data.comment;
      let avatar = '';
      if(data.user.avatar){
        avatar = data.user.avatar.url;
      }

      return(
        <View style={{
              width: widthScreen,
              paddingVertical: 6,
              borderBottomWidth: 1,
              borderColor: OHConfig.borderColor,
              paddingHorizontal: OHConfig.marginHorizontalApp,
              backgroundColor: 'white',
              flexDirection: 'row',
              flex: 1}}>

              <View style={{
                width: 50,
                height: 50,
                marginVertical: 3,
                borderRadius: 25,
                borderWidth: 1,
                borderColor: OHConfig.OHColor}}>

                <Image
                  style={{ width: 50 - 2,
                      height: 50 - 2,
                      borderRadius: 24}}
                      source={(avatar==''?require('../../image/avatar/ic_avatar2.jpg'):{uri: avatar})}/>
              </View>
              <View style={{flexDirection: 'column', flex:1, marginLeft: OHConfig.marginHorizontalApp}}>
                  <Text style={{fontSize: 16, color: '#7f7f7f'}}>{name}</Text>
                  <Text style={{fontSize: 12, color: '#7f7f7f', marginVertical: 3}}>{time}</Text>
                  <View style={{width: 80}}>
                    <StarRating
                        disabled={true}
                        maxStars={5}
                        rating={rate}
                        starSize={14}
                        starColor={'gold'}
                        emptyStarColor={'gold'}
                        starStyle={{marginHorizontal: 3}}
                    />
                  </View>
                  {comment!=''?
                      <View style={{
                          marginVertical: 5,
                          padding: 5,
                          borderRadius: 5,
                          backgroundColor: '#f2f2f2'}}>
                          <Text style={{fontSize: 14, color: '#7f7f7f'}}>{comment}</Text>
                      </View>
                  :null}
              </View>
        </View>
      );
    },

    _renderEmpty: function() {
        var nullText = 'Chưa có chấm điểm';
        return (
            <ScrollView style={styles.container}
              refreshControl={this.renderRefreshControl()}
              >
              <OHNullScreen text={nullText}/>
            </ScrollView>
        );
    },

    _renderListView: function() {
        let dataSource = this.ds.cloneWithRowsAndSections([]);
        if (this.state.rateData.length > 0) {
            let {data, sectionIds} = this._renderListViewData(this.state.rateData);
            dataSource = this.ds.cloneWithRowsAndSections(data, sectionIds);
        }
        var nullText =  'Chưa có chấm điểm';
        return(
            <View style={{flex:1}}>
              <SwipeListView
                dataSource={dataSource}
                renderRow={this._renderItem}
                enableEmptySections={true}
                refreshControl={this.renderRefreshControl()}
                onEndReached={this.loadMoreData}
                onEndReachedThreshold={100}
                rightOpenValue={-75}
                disableRightSwipe={true}
                disableLeftSwipe={true}
              />
              <View>
                { this.renderRate(this.state.JsonData) }
              </View>
            </View>
        );
    },

    renderRate: function(rate){
        return(
          <View  style={{backgroundColor: 'white',width: widthScreen, borderTopWidth: 1, borderColor: '#cccccc', flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
              <View style={{flexDirection: 'row', alignItems:'center', marginHorizontal: OHConfig.marginHorizontalApp, marginVertical: 12}}>
                <StarRating
                    disabled={true}
                    maxStars={5}
                    rating={rate?rate.rate:4}
                    starColor={'gold'}
                    emptyStarColor={'gold'}
                    starSize={24}
                    starStyle={{marginRight: 5}}
                />
                <Text style={{fontSize: 14, color: OHConfig.secondTextColor}}>{'('}</Text>
                <Text style={{fontSize: 14, color: OHConfig.secondTextColor}}>{rate?rate.count:0}</Text>
                <Image style={{width: 12, height: 12}} source={require('../../image/avatar/ic_avatar1.png')} />
                <Text style={{fontSize: 14, color: OHConfig.secondTextColor}}>{')'}</Text>
              </View>
          </View>
        );
    },

    render() {
        return(
          <OHView ref={ref => { this.ohView = ref; }} style={styles.containerSub}>
              {
                this.state.rateData.length > 0 ? this._renderListView() : this._renderEmpty()
              }
          </OHView>
        );
    }

});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: OHConfig.backgroundColor
    },
    containerSub: {
        flex: 1,
        backgroundColor: 'white'
    },
    rowBack: {
        alignItems: 'center',
        backgroundColor: 'red',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingRight: 20,
    }
});

module.exports = OHRatingList;
AppRegistry.registerComponent('OHRatingList', () => OHRatingList);
