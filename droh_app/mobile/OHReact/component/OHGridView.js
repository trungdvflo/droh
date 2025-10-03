
import React, { Component } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  InteractionManager,
} from 'react-native';
const { width, height } = Dimensions.get('window');
const NUMBER_ITEM_PER_ROW = 5;
// set default item width
const ITEM_WIDTH = (width / NUMBER_ITEM_PER_ROW) * 0.9;

// set default container height base on item width
const CONTAINER_DEFAULT_HEIGHT = ITEM_WIDTH;
const IMAGE_RATIO = 0.4;
var OHConfig = require('../controls/OHConfig');

export default class OHGridView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedBox: {}
    }
  }

  processData = (data, numberOfRows) => {
    let results = [];
    if (data.length <= NUMBER_ITEM_PER_ROW) {
      results = data.map(e => [e]);
    } else {
      for (let i = 0; i < data.length; i += numberOfRows) {
        results.push(data.slice(i, i + numberOfRows))
      }
    }
    return results;
  }

  containerHeight = (data, numberOfRows) => {
    if (data.length < NUMBER_ITEM_PER_ROW) {
      return CONTAINER_DEFAULT_HEIGHT;
    }
    return CONTAINER_DEFAULT_HEIGHT * numberOfRows;
  }

  imageHeight = (containerHeight, dataLength, numberOfRows) => {
    let imageHeight = containerHeight * IMAGE_RATIO;
    if (dataLength < NUMBER_ITEM_PER_ROW) {
      return imageHeight;
    }
    return imageHeight / numberOfRows;
  }

  renderItem = (item, index, containerHeight) => {
    const { data, numberOfRows, isRenderSelected } = this.props;
    const { selectedBox } = this.state;
    return (
      <View style={styles.itemContainer}>
        {
          item.map(data => {
            const isSelected = (data._id === selectedBox._id || (isRenderSelected && data._id === isRenderSelected._id));
            return this.renderBox(this.onPressBox, data, isSelected, containerHeight, data.length, numberOfRows);
          })
        }
      </View>
    )
  }

  onPressBox = (data) => {
    const { onPressItem } = this.props;
    this.setState({ selectedBox: data }, () => {
      if (onPressItem) {
        onPressItem(data)
      }
    })
  }

  renderBox = (onPress, data, isSelected, containerHeight, dataLength, numberOfRows) => {
    const imageHeight = this.imageHeight(containerHeight - 20, dataLength, numberOfRows);
    const selectStyle = isSelected ? { borderRadius: 5, backgroundColor: OHConfig.OHColor } : { backgroundColor: 'white' }
    const textColor = isSelected ? { color: 'white' } : { color: 'dimgray' }
    const imageColor = isSelected ? { tintColor: 'white' } : { tintColor: 'dimgray' }
    return (
      <TouchableOpacity style={[styles.box, selectStyle]} onPress={() => {
        if (onPress) {
          onPress(data);
        }
      }}>
        <Image style={[{ height: imageHeight, width: imageHeight }, imageColor]} source={this.getImageWithCode(data.code)} resizeMode="contain" />
        <Text style={[styles.text, textColor]} numberOfLines={2}>{data.name}</Text>
      </TouchableOpacity>
    );
  }

  getImageWithCode = (code) => {
    switch (code) {
      case "001": // khoa noi tong quat
        return require('../image/specialities/stomach.png');
      case "002": // khoa mat
        return require('../image/specialities/eye.png');
      case "003": // khoa ngoai tong quat
        return require('../image/specialities/medical.png');
      case "004": // khoa nhi
        return require('../image/specialities/baby.png');
      case "005": // khoa ung buou
        return require('../image/specialities/bacteria.png');
      case "006": // khoa than kinh
        return require('../image/specialities/brain.png');
      case "007": // khoa chuan doan anh chuc nang
        return require('../image/specialities/records.png');
      case "008": // khoa tham my
        return require('../image/specialities/beauty.png');
      case "009": // khoa vat ly tri lieu
        return require('../image/specialities/exercise.png');
      case "010": // khoa dot quy
        return require('../image/specialities/heart.png');
      case "011": // khoa phau thuat gay me
        return require('../image/specialities/scalpel.png');
      case "012": // khoa san
        return require('../image/specialities/pregnancy.png');
      case "013": // khoa dong y
        return require('../image/specialities/mortar.png');
      case "014": // khoa tai mui hong
        return require('../image/specialities/ear.png');
      case "015": // khoa rang ham mat
        return require('../image/specialities/tooth.png');
      case "016": // khoa duoc
        return require('../image/specialities/pharmacy.png');
      case "017": // khoa cap cuu
        return require('../image/specialities/ambulance.png');
      case "018": // khoa kham benh
        return require('../image/specialities/stethoscope.png');
      case "019": // khoa chan thuong chinh hinh
        return require('../image/specialities/bone.png');
      case "020": // khoa xet nghiem
        return require('../image/specialities/test-tubes.png');
      case "021": // khoa da lieu
        return require('../image/specialities/hair.png');
      case "022": // khoa loc than
        return require('../image/specialities/kidney.png');
      case "023": // khoa phong benh
        return require('../image/specialities/patient.png');
      case "024": // khoa tam ly
        return require('../image/specialities/brain3.png');
      case "11111": // khoa tam than
        return require('../image/specialities/brain2.png');
      case "1505351994129": // Bac si nha toi
        return require('../image/specialities/droh.png');
    }
    return require('../image/specialities/droh.png');
  }

  render() {
    const { style, data, numberOfRows } = this.props;
    const gridData = this.processData(data, numberOfRows);
    const containerHeight = this.containerHeight(data, numberOfRows) + 20;
    return (
      <View style={[styles.container, { height: containerHeight, paddingVertical: 10 }, style]}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={gridData}
          renderItem={({ item, index }) => {
            return this.renderItem(item, index, containerHeight)
          }}
        />
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    backgroundColor: 'white'
  },
  itemContainer: {
    width: ITEM_WIDTH
  },
  box: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 5
  },
  image: {

  },
  text: {
    fontSize: 10,
    color: 'dimgray',
    marginTop: OHConfig.marginHorizontalApp / 5,
    textAlign: "center",
  }
})