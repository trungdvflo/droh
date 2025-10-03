import React, { Component } from "react";
import { AppRegistry, StyleSheet } from "react-native";

import OHApptHospitalUser from "./OHApptHospitalUser";

var OHConfig = require("../../controls/OHConfig");
var OHContext = require("../../controls/OHContext");
var OHNavigation = require("../../controls/OHNavigation");

class OHApptHospitalUserRoot extends Component {
  render() {
    var initialRoute = {
      name: "OHApptHospitalUser",
      title: "Thông tin bệnh nhân",
      component: OHApptHospitalUser,
      leftButtonIcon: require("../../image/navigation/ic_back.png"),
      onLeftButtonPress: () => {
        OHContext.finishActivity("OHApptHospitalUserRoot", {});
      },
      passProps: {
        parameters: {
          data: JSON.parse(this.props.REACT_DEFAULT)
        }
      }
    };

    return (
      <OHNavigation
        initialRoute={initialRoute}
        navigationBarColor={OHConfig.OHColor}
      />
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});

module.exports = OHApptHospitalUserRoot;
AppRegistry.registerComponent(
  "OHApptHospitalUserRoot",
  () => OHApptHospitalUserRoot
);
