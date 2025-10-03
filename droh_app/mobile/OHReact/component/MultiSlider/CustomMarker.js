import React from 'react';
import { 
  StyleSheet,
  View,
  Image
} from 'react-native';
import OHConfig from '../../controls/OHConfig';

class CustomMarker extends React.Component {
  render() {
    return (
      <View style={{ marginTop: 5, width: 30, height: 30, borderRadius: 20, backgroundColor: OHConfig.OHColor}}></View>
    );
  }
}

const styles = StyleSheet.create({
  image: {
    height: 40,
    width: 40,
  },
});

export default CustomMarker;