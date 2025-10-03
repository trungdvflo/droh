/**
 * Created by DQV on 04/04/17.
 */
import React, { Component } from 'react';
import {
    AppRegistry,
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    TextInput,
    Image,
    Dimensions,
    ScrollView,
    WebView,
    ListView,
    ImageBackground
} from 'react-native';
import OHCheckBox from '../../component/OHCheckBox';
import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
import OHLoading from "../../component/OHLoading";
var OHNullScreen = require("../../component/OHNullScreen");

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var OHView = require('../../component/OHView');

var createReactClass = require('create-react-class');

var TimerMixin = require('react-timer-mixin');

const WIDTH_CATA = 90;
const HEIGHT_CATA = 60;

const BOX_HEIGHT = (widthScreen - 40) / 3;

var OHPromotionSelectServices = createReactClass({

    ds: new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 }),

    getInitialState: function () {
        return {
            listServices: [],
            isLoading: true,
        };
    },

    componentDidMount: async function () {
        await this.sendMsgToBackendListServices();
    },

    sendMsgToBackendListServices: function () {
        var url = OHConfig.ohDomain + '/healthService';
        var _body = {};
        OHModel.sendMsgToBackend(url, _body, 'GET', this.onDataReceivedListServices)
    },

    onDataReceivedListServices: function (responseData) {
        console.log("onDataReceivedListServices__",responseData);
        if (responseData.result == "true" && responseData.one_health_msg && responseData.one_health_msg.length > 0) {
            setTimeout(()=>{
                this.setState({
                    listServices: responseData.one_health_msg,
                    isLoading: false
                })
            },2000)
        } else if (responseData.result == "true" && responseData.one_health_msg &&
            responseData.one_health_msg.length == 0) {
            setTimeout(()=>{
                this.setState({
                    listServices: [],
                    isLoading: false
                })
            },2000)
        } else {
            setTimeout(()=>{
                this.setState({
                    isLoading: false
                })
            },2000)
        }
        
    },

    renderLoading: function () {
       return <OHLoading type={6} number={9} />;
    },

    renderServiceItem: function (data, sectionID, rowID) {
        // if (data.isLoading) {
        //   return this.renderLoading();
        // } else if (data.isEmpty) {
        //   return this.renderEmpty();
        // }
        let marginBot = 10;
        if (rowID == this.state.listServices.length - 1) {
          marginBot = 30;
        }
        return (
          <View style={{ marginBottom: marginBot,marginTop: 20, marginHorizontal: 20 }}>
            <TouchableOpacity onPress={() => {}}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  borderRadius: 10,
                  overflow: "hidden"
                }}
              >
                <ImageBackground
                  style={{ flex: 2, height: BOX_HEIGHT }}
                  source={{
                    uri:
                      data && data.service_img && data.service_img.url
                        ? data.service_img.url
                        : ""
                  }}
                >
                  <View
                    style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.2)" }}
                  />
                </ImageBackground>
                <View
                  style={{
                    flex: 1,
                    height: BOX_HEIGHT,
                    paddingHorizontal: 5,
                    flexDirection: "column",
                    justifyContent: "center",
                    backgroundColor: OHConfig.OHColor
                  }}
                >
                  <Text
                    numberOfLines={2}
                    style={{
                      color: "white",
                      fontWeight: "bold",
                      fontSize: 14,
                      textAlign: "center"
                    }}
                  >
                    {data.title}
                  </Text>
                  <View
                    style={{
                      flexDirection: "column",
                      alignItems: "center",
                      marginTop: 5
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        paddingHorizontal: 5,
                        color: "white",
                        fontSize: 14,
                        fontWeight: "bold",
                        borderColor: "white",
                        borderWidth: 1,
                        borderRadius: 10
                      }}
                    >
                      {OHModel.formatNumberToMoney(data.price) + "đ"}
                    </Text>
                    {data.originPrice ? (
                      <Text
                        style={{
                          marginTop: 4,
                          color: "white",
                          fontSize: 12,
                          textDecorationLine: "line-through"
                        }}
                      >
                        {OHModel.formatNumberToMoney(data.originPrice) + "đ"}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        );
      },

      renderEmpty: function () {
        return (
          <View style={{ flex: 1 }}>
            <OHNullScreen text={"Chưa có dịch vụ"} backgroundColor={"white"} />
          </View>
        );
      },

    renderContent() {
        let dataSource = [];
        console.log("this.state.listS",this.state.listServices.length);
        if (this.state.listServices.length > 0) {
          dataSource = this.ds.cloneWithRows(this.state.listServices);
        } else{
          dataSource = this.ds.cloneWithRows([]);
        }
        return (
          <View style={{ flex: 1, backgroundColor: "white" }}>
            <ListView
                dataSource={dataSource}
                renderRow={(rowData, sectionID, rowID) =>
                    this.renderServiceItem(rowData, sectionID, rowID)
                }
            />
          </View>
        );
      },

    render() {
        // var radios = [];
        // for (var i = 0; i < this.state.listServices.length; i++) {
        //         let index = i;
        //         // var radio = (
        //         //         <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20, marginBottom: 10 }} onPress={() => {  }}>
        //         //             <OHCheckBox isRadio={true} checked={true} color={OHConfig.OHColor} size={20} />
        //         //             <Text style={{ color: OHConfig.textColor, fontSize: 14, marginLeft: 5 }}>{this.state.listServices[i].title}</Text>
        //         //         </TouchableOpacity>
        //         // );
        //         radios.push(this.renderCataItem(this.state.listServices[i]));
        // }
        let view = [];
        if (this.state.listServices.length > 0) {
            view.push(this.renderContent());
        } else if (this.state.isLoading == true) {
            view.push(this.renderLoading());
        } else {
            view.push(this.renderEmpty());
        }
        return (
            <OHView ref={ref => { this.ohView = ref; }} style={styles.container}>
                {/* <ScrollView
                    ref={ref => (this.scrollViewCata = ref)}
                    style={{ width:'100%', backgroundColor: "white" }}
                >
                    {radios}
                </ScrollView> */}
                {view}
            </OHView>
        )
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    }
});

module.exports = OHPromotionSelectServices;
AppRegistry.registerComponent('OHPromotionSelectServices', () => OHPromotionSelectServices);
