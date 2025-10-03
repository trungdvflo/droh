import {
  PushNotificationIOS,
  Platform
} from 'react-native';
import { DATE_FORMAT, DID_RECEIVE_NOTIFICATION, REMINDER_KEY } from './Constants';
import OHModel from '../../../controls/OHModel';
import OHReactToNative from '../../../native/OHReactToNative';
import AsyncStorage from '@react-native-community/async-storage';

import moment from 'moment';

export const storeReceiveNotification = async (id) => {
  try {
    await AsyncStorage.setItem(DID_RECEIVE_NOTIFICATION, id);
  } catch (error) {
    if (onError) {
      onError(error);
    }
  }
}

export const getReceiveNotification = async (onResult) => {
  try {
    let result = await AsyncStorage.getItem(DID_RECEIVE_NOTIFICATION);
    if (onResult) {
      onResult(result);
    }
  } catch (error) {
    if (onResult) {
      onResult(null);
    }
  }
}

export const removeReceiveNotification = async (onError) => {
  try {
    await AsyncStorage.removeItem(DID_RECEIVE_NOTIFICATION)
  } catch (error) {
    if (onError) {
      onError(error)
    }
  }
}

export const getReminderWithId = async (id, onResult) => {
  try {
    let dataString = await AsyncStorage.getItem(REMINDER_KEY);
    let data = JSON.parse(dataString);
    let result;
    if (data) {
      result = data.find(reminder => reminder.id === id);
    }
    onResult(result);
  } catch (error) {
    if (onResult) {
      onResult(null)
    }
  }
}

export const autoCreateReminder = async (time, repeat, message, type, schedule) => {
  let result1 = await AsyncStorage.getItem('ID_REMINDER');
  var idCount = 0;
  if (result1) {
    idCount = parseInt(result1) + 1;
  } else {
    idCount = 0;
  }
  AsyncStorage.setItem("ID_REMINDER", idCount.toString());
  let result2 = await AsyncStorage.getItem(REMINDER_KEY);
  let oldData = [];
  if (result2) {
    oldData = JSON.parse(result2);
  }
  let newData = {
    'time': time,
    'repeat': repeat,
    'message': message,
    'note': '',
    'type': type,
    'id': idCount,
    'schedule': schedule
  };
  oldData.push(newData);
  AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(oldData));  // save data react
  setReminder(idCount, message, time, repeat, type);            // set reminder native
}

export const autoRemoveReminder = async (schedule) => {
  let result = await AsyncStorage.getItem(REMINDER_KEY);
  let listData = [];
  if (result) {
    listData = JSON.parse(result);
    for (let i = listData.length - 1; i >= 0; i--) {
      if (listData[i].schedule === schedule) {
        cancelReminder(listData[i].id);
        listData.splice(i, 1);
      }
    }
    AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(listData));  // save data react
  }
}

// set schedult to display local push.
export const setReminder = (id, message, time, repeat, type, badgeNumber = '0') => {
  if (Platform.OS === "ios") {
    let fireDate = new Date(moment(time, DATE_FORMAT));
    let details = {
      fireDate: fireDate.toJSON(),
      alertBody: "🔔 " + message,
      alertTitle: `🏨 DR.OH nhắc nhở - ${type}`,
      category: 'Reminder',
      userInfo: { id }
    }
    if (repeat) {
      details.repeatInterval = "day";
    }
    let expired = OHModel.compareDateTime(new Date(), fireDate) > 0;
    if (!expired || repeat) {
      PushNotificationIOS.scheduleLocalNotification(details);
    }
  } else if (Platform.OS === "android") {
    let details = {
      fireDate: time,
      alertBody: "🔔 " + message,
      alertTitle: `🏨 DR.OH nhắc nhở - ${type}`,
      category: 'Reminder',
      userInfo: { id }
    }
    if (repeat) {
      details.repeatInterval = "day";
    }
    OHReactToNative.scheduleLocalNotification(details);
  }
}

// cancel schedult local push.
export const cancelReminder = (id) => {
  if (Platform.OS === "ios") {
    PushNotificationIOS.cancelLocalNotifications({ id });
  } else if (Platform.OS === "android") {
    if (id != null) {
      OHReactToNative.scheduleLocalNotificationClear(parseInt(id));
    }
  }
}
