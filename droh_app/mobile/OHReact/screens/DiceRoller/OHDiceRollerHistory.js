import React, { PureComponent } from 'react';
import {  View, Text, ScrollView, TouchableOpacity, Image, Dimensions, Animated, ListView, RefreshControl } from 'react-native';
import OHDiceRollerDetailGift from './OHDiceRollerDetailGift';
var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;

const WIDTH_CATA = widthScreen/2;
const HEIGHT_CATA = 60;
var OHView = require("../../component/OHView");
var OHConfig = require("../../controls/OHConfig");
var OHModel = require("../../controls/OHModel");

export default class OHDiceRollerHistory extends PureComponent {
  constructor(props) {
    super(props);
    this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),
    this.state = {
      dataCataJson: [{title: "Bảng xếp hạng", _id: 0, urlImage: require('../../image/medicalrecord/information.png')},
              {title: "Lịch sử", _id: 1, urlImage: require('../../image/medicalrecord/stethoscope.png')},
              // {title: "Quà tặng", _id:2, urlImage: require('../../image/medicalrecord/medicine.png')},
            ],
      tabView: new Animated.Value(0),
      listData: [],
      tabSelected: 0,
      isLoading: true,
      gamerInfo: {}
    };
    this.refresh = this.refresh.bind(this);
  }

  static getDerivedStateFromProps(nextProps, prevState){
    if(nextProps.parameters.gamerInfo !== prevState.gamerInfo){
      return { gamerInfo: nextProps.parameters.gamerInfo };
   }
   else return null;
  }

  renderCata() {
    var view = [];
    if (this.state.dataCataJson) {
      for (var i in this.state.dataCataJson) {
        let widthCataItem = WIDTH_CATA;
        view.push(this.renderCataItem(this.state.dataCataJson[i],widthCataItem));
      }
      return (
        <ScrollView
          ref={ref => (this.scrollViewCata = ref)}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={{ backgroundColor: 'white' }}
        >
          {view}
        </ScrollView>
      );
    }
  }

  renderCataItem(data,widthCataItem) {
      let urlImage = data?.urlImage ?? require('../../image/medicalrecord/information.png');
      return (
        <View
          key={"cataItem" + data._id}
          style={{
            flexDirection: "column",
            height: HEIGHT_CATA,
            width: widthCataItem,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            style={{
              position: 'absolute',
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: 'transparent',
              marginTop: 7,
            }}
            
            onPress={() => {
              // this.colorBackground = '#99999930';
              Animated.timing(this.state.tabView, {
                toValue: (widthScreen / 2) * data._id,
                duration: 100
              }).start();
              this.setState({tabSelected: data._id, listData: [], isLoading: true},()=>{
                if(this.state.tabSelected == 0){
                  this.getBoardChart();
                }else if(this.state.tabSelected == 1){
                  this.getListHistoryOfTurn();
                }
              })
            }}
          >
            <Image style={{width: 24, height: 24, tintColor: this.state.tabSelected === data._id
                      ? OHConfig.OHColor
                      : OHConfig.secondTextColor}} source={urlImage} />
            <Text
              numberOfLines={1}
              style={{
                width: widthCataItem,
                height: 25,
                marginTop: 2,
                color:
                  this.state.tabSelected === data._id
                    ? OHConfig.OHColor
                    : OHConfig.secondTextColor,
                textAlign: "center",
                fontSize: 14
              }}
            >
              {data.title}
            </Text>
          </TouchableOpacity>
        </View>
      );
  }

  renderItem(rowData, sectionID, rowID) {
    if (this.state.tabSelected == 1) {
        return this.renderItemMe(rowData, rowID);
    } else {
        return this.renderItemTop(rowData, rowID);
    }
  }

  onPressItemSub(item) {
    this.props.navigator.push({
        title: "Chi tiết quà",
        name: 'OHDiceRollerDetailGift',
        component: OHDiceRollerDetailGift,
        passProps: {
            parameters: {
                itemData: item,
                callbackHistory: this.reloadData
            }
        },
    });
  }

  renderItemMe(item, index) {
    console.log("renderItemMe___",item,index);
    //let name = (item.gamer_info && item.gamer_info.name) ? item.gamer_info.name : "";
    let time = (item.created_time) ? OHModel.convertTime(new Date(item.created_time).getTime()) : "";
    let { wishes , gift } = item;
    let message = '';
    if(wishes.name){
      message = wishes.name;
    }else{
      message = gift.name;
    }
    return (
        <View style={{ width: widthScreen, paddingVertical: 10, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingLeft: OHConfig.marginHorizontalApp, paddingRight: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
            <TouchableOpacity style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onPress={() => this.onPressItemSub(item)}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }} >
                    <Text style={{ width: widthScreen - 150, color: OHConfig.OHColor, fontSize: 14, marginRight: 10 }}>{message}</Text>
                    <Text style={{ width: 100, color: OHConfig.secondTextColor, fontSize: 12, textAlign: 'right' }}>{time}</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
  }

  renderItemTop(item, index) {
    console.log("itemTop",item,index);
    let name = (item.gamer_info && item.gamer_info.name && (item.gamer_info.name.trim() != "")) ? item.gamer_info.name : "";
    let number_of_gift = item.number_of_gift ? item.number_of_gift : "";
    let topIndex = parseInt(index) + 1;
    let topColor = "#66ccff";
    let topImg = require('../../image/foundation/ic_star.png');
    if (topIndex == 1) {
        topColor = "#ff704d";
    } else if (topIndex == 2) {
        topColor = "#ffcc01";
    } else if (topIndex == 3) {
        topColor = "#96c63f";
    }
    return (
        <View style={{ width: widthScreen, borderBottomWidth: 1, borderColor: OHConfig.borderColor, paddingVertical: 10, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 35, height: 35, alignItems: 'center', justifyContent: 'center' }}>
                    <Image style={{ flexDirection: 'column', position: 'absolute', left: 0, top: 0, width: 35, height: 35, tintColor: topColor }} source={topImg} />
                    <Text style={{ marginTop: 3, fontSize: 12, fontWeight: 'bold', color: 'white' }}>{topIndex}</Text>
                </View>
                <View style={{ flex: 1, flexDirection: 'column', marginLeft: 20 }}>
                    <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14 }}>{name}</Text>
                    <Text style={{ color: 'red', fontSize: 14 }}>{'Số lượng quà: ' + number_of_gift}</Text>
                </View>
            </View>
        </View>
    );
  }

  renderListItem() {
    let dataSource = this.ds.cloneWithRows(this.state.listData);
    return (
        <ListView
            style={{ flex: 1 }}
            dataSource={dataSource}
            renderRow={(rowData, sectionID, rowID) => this.renderItem(rowData, sectionID, rowID)}
            refreshControl={this.renderRefreshControl()}
            onEndReached={this.loadMoreData}
            onEndReachedThreshold={100}
        />
    );
  }

  refresh() {
    // this.pageCount = 1;
    console.log("refresh_1",this.state);
    if(this.state.tabSelected == 0){
      this.getBoardChart();
    }else{
      this.getListHistoryOfTurn();
    }
    this.setState({
        isLoading: true
    });
    setTimeout(() => {
        this.setState({
            isLoading: false
        });
    }, 10000);
  }

  renderRefreshControl() {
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

  // ----------------------- DATA --------------------------------------
  
  /**
   * Lấy danh sách quà của người chơi
   */

  getListGiftOfGamer = () => {
    var url = OHConfig.ohDomainDiceRoller + "/dice/gamer/list-gift";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedListGiftOfGamer(response) });
  };

  receivedListGiftOfGamer(response){
    console.log('response_ListGiftOfGamer',response);
    if (response.result == "true" && response.one_health_msg ) {
      let allData = response.one_health_msg;
    } else {
        
    }
  }

  /**
   * Lấy danh sách bảng xếp hạng
   */

  getBoardChart = () => {
    var url = OHConfig.ohDomainDiceRoller + "/dice/gamer/board-chart";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedBoardChart(response) });
  };

  receivedBoardChart(response){
    console.log('response_BoardChart',response);
    if (response.result == "true" && response.one_health_msg ) {
      let allData = response.one_health_msg;
      this.setState({listData: allData, isLoading: false});
    } else {
      this.setState({isLoading: false});
    }
  }

  /**
   * Lấy danh sách lịch sử chơi
   */

  getListHistoryOfTurn = () => {
    var url = OHConfig.ohDomainDiceRoller + "/dice/gamer/list-history-played";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedListHistoryOfTurn(response) });
  };

  receivedListHistoryOfTurn(response){
    console.log('response_ListHistoryOfTurn',response);
    if (response.result == "true" && response.one_health_msg ) {
      let allData = response.one_health_msg;
      this.setState({listData: allData, isLoading: false})
    } else {
      this.setState({isLoading: false});
    }
  }

  // ----------------------- FINISH DATA --------------------------------------

  render() {
    let view = null;
    if (this.state.listData.length > 0) {
        view = this.renderListItem();
    } else if (this.state.isLoading == true) {
        //view = this.renderLoading();
    } else {
        //view = this.renderEmpty();
    }
    let { current_turn = '', total_turn = ''} = this.state.gamerInfo;
    return (
      <View style={{flex:1, backgroundColor:'white'}}>
        {/* <View style={{width: '100%', height: 60}}>
            {this.renderCata()}
          <View
            style={{
              width: widthScreen,
              height: 3,
              backgroundColor: OHConfig.backgroundColor,
              alignItems: "flex-start",
              justifyContent: "flex-start"
            }}
          >
              <Animated.View
                style={{
                  width: widthScreen / 2,
                  height: 3,
                  marginLeft: this.state.tabView,
                  backgroundColor: OHConfig.OHColor
                }}
              />
          </View>
        </View> */}
        <View style={{flex:0.4, alignItems:'center', justifyContent:'center'}}>
          <Text style={{ fontSize: 20, fontWeight: 'bold'}}>Số lượt chơi còn lại của bạn là: </Text>
          <Text style={{ fontSize: 50, fontWeight: 'bold'}}>{current_turn}</Text>
          <Text style={{ fontSize: 13, padding: 5 }}>Số lượt bạn đã lắc là: {total_turn}</Text>
          <View style={{borderRadius: 30, borderWidth: 3, borderColor: 'yellow', padding: 10}}>
            <Text style={{ fontSize: 15 }}>Quà tặng của tôi</Text>
          </View>
        </View>
        <View style={{flex:0.6}}>
          {view}
        </View>
      </View>
    );
  }

  componentDidMount(){
    this.getListGiftOfGamer();
    if(this.state.tabSelected == 0){
      this.getBoardChart();
    }else{
      this.getListHistoryOfTurn();
    }
    setTimeout(() => {
      this.setState({
          isLoading: false
      });
  }, 10000);
  }
}
