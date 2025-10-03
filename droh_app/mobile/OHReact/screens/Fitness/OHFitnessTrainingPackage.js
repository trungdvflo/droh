import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/dist/MaterialCommunityIcons';
import OHConfig from '../../controls/OHConfig';
import OHModel from '../../controls/OHModel';
import OHButton from'../../component/OHButton';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

import OHFitnessPayment from './OHFitnessPayment';

export class OHFitnessPackageItem extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    const { index, data, onPress } = this.props;
    const { title, price, discount, isSelect } = data;
    const priceDiscount = price - price*discount/100;
    const priceString = OHModel.formatNumberToMoney(price);
    const priceDiscountString = OHModel.formatNumberToMoney(priceDiscount);
    const iconName = isSelect ? 'check-circle' : 'check-circle-outline';
    return (
      <View style={{backgroundColor: 'white'}}>
        <TouchableOpacity 
          style={styles.contentContainer}
          onPress={()=> {
            if (onPress) {
              onPress(data, index);
            }
          }}
        >
          <Icon name={iconName} style={styles.icon}/>
          <Text style={styles.text}>{title}</Text>
          <View style={styles.line}/>
          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>{`${priceString}đ`}</Text>
            <Text style={styles.discountText}>{`${priceDiscountString}đ`}</Text>
          </View>
        </TouchableOpacity>
      </View>
    )
  }
}

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHFitnessTrainingPackage extends Component {
  constructor(props) {
    super(props)
    this.state = {
      data: [
        {title: 'Goi tap 1 thang khong gioi han', price: 1000000, discount: 20, isSelect: true},
        {title: 'Goi tap 3 thang khong gioi han', price: 3000000, discount: 20, isSelect: false},
        {title: 'Goi tap 6 thang khong gioi han', price: 6000000, discount: 20, isSelect: false},
      ]
    }
    this.onPressitem = (item, selectedIndex) => {
      this.state.data.forEach((item, index) => {
        item.isSelect = selectedIndex == index;
      })
      this.setState({
        data: this.state.data,
      })
    }
  }

  componentWillMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_CAC_GOI_TAP,{note:FacebookAppEventKeys.FT + ', ' + FacebookAppEventKeys.MH})
    tracker.trackScreenView('DrFitness - Màn hình các gói tập');
  }

  onPressBuyButton = ()=> {
    let packageData = this.state.data.find(packageData => packageData.isSelect);
    this.props.navigator.push({
      title: "Xác nhận gói tập",
      name: 'OHFitnessPayment',
      component: OHFitnessPayment,
      passProps: {
        parameters: {
          packageData
        }
      },
  });
  }

  renderItem = ({item, index})=> {
    return (
      <OHFitnessPackageItem 
        data={item}
        index={index}
        onPress={this.onPressitem}
      />
    )
  }

  render() {
    return (
      <View style={styles.container}>
        <FlatList
          style={styles.list}
          renderItem={this.renderItem}
          keyExtractor={(item, index)=> `${index}`}
          data={this.state.data}
          extraData={this.state}
        />
        <OHButton 
          name="MUA GÓI TẬP" 
          onPress={this.onPressBuyButton} 
          color={'white'}
          containerStyle={styles.button}
        />
      </View>
    )
  }
}

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor,
  },
  list: {
    flex: 1,
  },
  button: {
    backgroundColor: OHConfig.OHColor,
    flex: 0,
    padding: OHConfig.marginHorizontalApp/2,
    margin: OHConfig.marginHorizontalApp/2,
    borderRadius: 6,
  },
  contentContainer: {
    borderColor: 'lightgray',
    borderWidth: StyleSheet.hairlineWidth,
    padding: OHConfig.marginHorizontalApp/2,
    margin: OHConfig.marginHorizontalApp/2,
  },
  icon: {
    fontSize: 20,
    color: OHConfig.OHColor
  },
  text: {
    textAlign: 'center',
    flex: 1,
    fontSize: 18,
    color: OHConfig.textColor,
  },
  priceText: {
    color: OHConfig.secondTextColor,
  },
  discountText: {
    fontSize: 18,
    color: OHConfig.textColor,
  },
  priceContainer: {
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
  },
  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'gray',
    marginVertical: OHConfig.marginHorizontalApp/2,
  }
});
