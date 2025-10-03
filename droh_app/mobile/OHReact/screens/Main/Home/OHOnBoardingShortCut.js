
import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableHighlight,
    Animated
} from 'react-native';

var widthScreen = Dimensions.get("window").width;
var heightScreen = Dimensions.get("window").height;
import AsyncStorage from '@react-native-community/async-storage';

import { Circle, Path, Svg } from 'react-native-svg';

export default class OHOnBoardingShortCut extends Component {

    animate = new Animated.Value(1)

    constructor(props) {
        super(props);
        this.state = {
          contentOpacity: new Animated.Value(1),
          text: ""
        };
    }

    async componentWillMount() {
      var shortcutDataTemp = await AsyncStorage.getItem('SHORTCUT_HOME_DATA');

      var shortcutData = JSON.parse(shortcutDataTemp);

      switch (shortcutData.type) {
          case "ApptHospital":
              this.setState({
                  text: "Nhấn vào đây để đến lịch sử Đặt Khám bệnh viện"
              })
          break;
          case "CollectPayment":
              this.setState({
                  text: "Nhấn vào đây để đến lịch sử Thanh toán viện phí"
              })
          break;
        default:

      }
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    onPressClose() {
        Animated.spring(this.animate, {
            toValue: 0
        }).start();
        Animated.timing(this.state.contentOpacity, {
            toValue: 0,
            duration: 200
        }).start(() => {
          this.props.onPressDismiss();
        });
    }

    render() {

        const transform = [
                              {
                                  scaleX: this.animate.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [1, 1]
                                  })
                              },
                              {
                                  scaleY: this.animate.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [0, 1]
                                  })
                              }
                          ]

        const animations = {
          transform,
        };

        return (
          <Animated.View style={[styles.container, {opacity: this.state.contentOpacity}]}>
              <TouchableHighlight underlayColor='none' style={styles.container} onPress={() => this.onPressClose()}>
                  <Animated.View style={[{flexDirection: "column", justifyContent: "center", alignItems: "flex-end"}, animations]}>
                      <View style={{width: 130, height: 130}}>
                          <Svg
                            width="130"
                            height="130"
                            fill="white"
                            stroke="red"
                            color="green"
                            viewBox="-16 -16 544 544"
                          >
                              <Path
                                  d="M200,0 L225,120 L40,120 C40,120 0,120 0,160 L0,160 L0,460 C0,460 0,500 40,500 L40,500 L460,500 C460,500 500,500 500,460 L500,460 L500,160 C500,160 500,120 460,120 L460,120 L275,120 Z"
                                  strokeWidth="5"
                              >

                              </Path>
                              <View style={{position: "absolute", top: 0, right: 0, width: 130, height: 130}}>
                                  <Text style={{marginTop: 40, fontSize: 16, marginHorizontal: 10, color: "gray"}}>
                                    {this.state.text}
                                  </Text>
                              </View>
                          </Svg>
                      </View>
                  </Animated.View>
              </TouchableHighlight>
          </Animated.View>
        );
    }
}

const styles = StyleSheet.create({
  container: {
      position: "absolute",
      top: 0,
      right: 0,
      width: widthScreen,
      height: heightScreen,
      backgroundColor: "#CCCCCC90"
  }
});
