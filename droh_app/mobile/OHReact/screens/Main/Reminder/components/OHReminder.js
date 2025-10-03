import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  TouchableOpacity,
  InteractionManager,
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import Icon from 'react-native-vector-icons/dist/MaterialCommunityIcons';
import OHConfig from '../../../../controls/OHConfig';
import OHModel from '../../../../controls/OHModel';
import OHCreateReminder from './OHCreateReminder';
import { setReminder, cancelReminder } from '../functions';
import { DATE_FORMAT, REMINDER_KEY, REMINDER_ACTION, REMINDER_TYPE } from '../Constants';
import { SwipeListView } from 'react-native-swipe-list-view';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import OHView from'../../../../component/OHView';

import moment from 'moment';

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  

export default class OHReminder extends Component {
  constructor(props) {
    super(props)
    this.state = {
      data: [],
    }
    this.onPressItem = (item, selectedIndex) => {
      this.createReminder(item)
    }
    this.onPressHeader = () => {
      this.createReminder();
    }
  }

  onReminderAction = (reminder, action) => {
    InteractionManager.runAfterInteractions(() => {
      let { data } = this.state;
      let { id, message, time, repeat, type } = reminder;
      let foundIndex = this.findReminderIndex(data, reminder);
      switch (action) {
        case REMINDER_ACTION.SAVE:
          if (foundIndex >= 0) {
            data[foundIndex] = reminder;
            // cancel reminder before update schedule
            cancelReminder(id);
          } else {
            data = data ? [...data, reminder] : [reminder];
          }
          setReminder(id, message, time, repeat, type);
          break;
        case REMINDER_ACTION.DELETE:
          if (foundIndex >= 0) {
            data.splice(foundIndex, 1);
          }
          cancelReminder(id)
          break;
        default:
          break;
      }
      this.updateState(data, true);
    });
  }

  updateState = (data, isStoreData = false)=> {
    this.setState({data}, async () => {
      if (isStoreData) {
        try {
          await AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(this.state.data));
        } catch (error) {
          console.log('>>>>>>>>>> store reminder error ', error)
        }
      }
    });
  }

  findReminderIndex = (list, reminder) => {
    return list && list.length ? list.findIndex(e => e.id === reminder.id) : -1;
  }

  createReminder(reminder) {
    this.props.navigator.push({
      title: "Lịch nhắc",
      name: 'OHCreateReminder',
      component: OHCreateReminder,
      passProps:{
          parameters:{
            reminder,
            onSaveReminder: this.onReminderAction,
            onDeleteReminder: this.onReminderAction,
            listReminder: this.state.data
          }
      },
    });
  }

  componentDidMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.MH_NHAC_NHO,{note:FacebookAppEventKeys.MH}) 
    tracker.trackScreenView('Màn hình nhắc nhở');
    this.fetchRemindersData();
  }

  async fetchRemindersData() {
    try {
      let dataString = await AsyncStorage.getItem(REMINDER_KEY);
      let data = JSON.parse(dataString);
      InteractionManager.runAfterInteractions(() => {
        this.updateState(data);
      })
    } catch(error) {
      console.log('>>>> fetch reminders error ', error)
    }
  }

  renderItem = ({item, index})=> {
    const { message, time, type, repeat } = item;
    const { iconName, color } = this.getIcon(type);
    let timeString = time;
    let expired = OHModel.compareDateTime(new Date() , new Date(moment(time, DATE_FORMAT))) > 0;
    let textTimeColor = (expired && !repeat) ? {color: 'firebrick'} : (repeat ? {color: 'limegreen'} : null)
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={styles.itemContainer}
        onPress={() => {
          this.onPressItem(item)
        }}
      >
        <Icon name={iconName} style={[styles.itemIcon, {color}]}/>
        <View style={styles.textContainer}>
          <Text style={styles.titleText}>{message}</Text>
          <Text style={[styles.timeText, textTimeColor]}>{timeString}</Text>
        </View>
        {repeat && <Icon name={'repeat'} style={[styles.itemIcon, {color: 'limegreen', marginLeft: 6}]}/>}
      </TouchableOpacity>
    )
  }

  getIcon = (type) => {
    let iconName = 'calendar-clock';
    let color = 'green';
    switch (type) {
      case REMINDER_TYPE.MEDICINES:
        iconName = 'pill'
        color = 'dodgerblue'
        break;
      case REMINDER_TYPE.EXAMINATION:
        iconName = 'hospital-building';
        color = 'darkgreen'
        break;
      case REMINDER_TYPE.ANALYSE:
        iconName = 'stethoscope'
        color = 'royalblue'
        break;
      case REMINDER_TYPE.INJECT:
        iconName = 'needle'
        color = 'forestgreen'
        break;
      case REMINDER_TYPE.OTHERS:
        iconName = 'hospital'
        color = 'limegreen'
        break;
    }
    return { iconName, color }
  }

  renderEmptyReminder = () => {
    return (
      <View style={styles.emptyContainer}>
        <Image
          source={require('../../../../image/homepage/iconbar/icon_home_book_white.png')}
          resizeMode="contain"
          style={styles.emptyImage}
        />
        <Text style={{color: OHConfig.textColor, fontSize: 16}}>{'Bạn chưa tạo lịch nhắc nhở'}</Text>
      </View>
    )
  }

  renderHeader = () => {
    return (
      <TouchableOpacity
        style={styles.headerContainer}
        onPress={this.onPressHeader}
      >
        <Icon name="calendar-clock" style={styles.headerIcon}/>
        <Text style={styles.headerText}>{'Thêm lịch nhắc mới'}</Text>
      </TouchableOpacity>
    )
  }

  renderHiddenItem = ({item, index}, rowMap) => {
    return (
      <TouchableOpacity
        style={styles.hiddenButton}
        onPress={()=> {
          rowMap[`${index}`].closeRow();
          this.displayConfirmAlert(item)
        }}
      >
        <Icon name="delete" style={styles.deleteIcon}/>
      </TouchableOpacity>
    )
  }
  displayConfirmAlert = (item) => {
    if (this.ohView) {
                    this.ohView.showAlert(
      "Thông báo",
      "Bạn có chắc chắn muốn xoá lời nhắc này ra khỏi lịch nhắc nhở của mình?",
      ["ĐỒNG Ý", "HỦY"],
      (selectedIndex)=>{
        if (selectedIndex == 0) {
          this.onReminderAction({id: item.id}, REMINDER_ACTION.DELETE)
        }
      }
    );}
  }

  render() {
    const { data } = this.state;
    return (
      <OHView
        style={styles.container}
        ref = {ohView => this.ohView = ohView}
      >
        {/* <FlatList
          ListHeaderComponent={this.renderHeader}
          style={styles.list}
          renderItem={this.renderItem}
          keyExtractor={(item, index)=> `${index}`}
          data={this.state.data}
          extraData={this.state}
        /> */}
        <SwipeListView
          disableRightSwipe
          useFlatList={true}
          style={styles.list}
          ListHeaderComponent={this.renderHeader}
          ListEmptyComponent={this.renderEmptyReminder}
          renderItem={this.renderItem}
          renderHiddenItem={this.renderHiddenItem}
          keyExtractor={(item, index)=> `${index}`}
          data={data}
          rightOpenValue={-64}
        />
      </OHView>
    )
  }
}

const { width, height } = Dimensions.get("window");
const IMAGE_WIDTH = width*0.3;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor,
  },
  list: {
    flex: 1,
  },
  headerContainer: {
    backgroundColor: 'white',
    flexDirection: 'row',
    padding: OHConfig.marginHorizontalApp/2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'lightgray',
  },
  headerIcon: {
    fontSize: 22,
    color: 'green',
  },
  headerText: {
    fontSize: 16,
    color: 'green',
    marginLeft: OHConfig.marginHorizontalApp/2,
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    alignItems: 'center',
    paddingHorizontal: OHConfig.marginHorizontalApp,
    paddingVertical: OHConfig.marginHorizontalApp/2,
    borderColor: 'lightgray',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  itemIcon: {
    fontSize: 20,
    color: OHConfig.OHColor,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'space-around',
    marginLeft: OHConfig.marginHorizontalApp/2,
  },
  titleText: {
    fontSize: 14,
    color: OHConfig.textColor
  },
  timeText: {
    fontSize: 13,
    color: 'gray'
  },
  hiddenButton: {
    backgroundColor: 'red',
    justifyContent: 'flex-end',
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  deleteIcon: {
    fontSize: 24,
    color: 'white',
    marginRight: 20,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyImage: {
    width: IMAGE_WIDTH,
    height: IMAGE_WIDTH,
    marginTop: 40,
    tintColor: '#999'
  }
});
