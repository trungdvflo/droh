import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback
} from 'react-native';
import Picker from 'react-native-wheel-picker';
var PickerItem = Picker.Item;

const { width, height } = Dimensions.get("window");

export default class OHPickerView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedItem: 0,
    }
  }

  onPickerSelect (index) {
		this.setState({
			selectedItem: index,
		})
	}

  render() {
    const { onSelect, onClose, visible, data } = this.props;
    const { selectedItem } = this.state;
    return (
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => {
          if (onClose) {
            onClose()
          }
        }}
      >
        <View style={styles.container}>
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={() => {
              if (onClose) {
                onClose() 
              }
            }}>
              <Text style={[styles.buttonText, {color: 'red'}]}>{'HỦY'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {
              if (onSelect) {
                onSelect(selectedItem)
              }
            }}>
              <Text style={[styles.buttonText, {color: 'green'}]}>{'ĐỒNG Ý'}</Text>
            </TouchableOpacity>
          </View> 
          <Picker 
            style={{width: width, height: height*0.3,backgroundColor: 'white'}}
            selectedValue={selectedItem}
            itemStyle={{color:"black", fontSize: 22}}
            onValueChange={(index) => this.onPickerSelect(index)}>
              {data.map((value, i) => (
                <PickerItem label={value} value={i} key={"money"+value}/>
              ))}
          </Picker>
        </View>
      </Modal>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  buttonContainer: {
    justifyContent: 'space-between',
    backgroundColor: 'white',
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'lightgray',
  },
  buttonText: {
    fontSize: 16,
    paddingVertical: 15,
    paddingHorizontal: 20
  }
});
