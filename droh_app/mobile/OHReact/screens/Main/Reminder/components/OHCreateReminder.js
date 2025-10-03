import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  TouchableOpacity,
  TextInput,
  Switch,
  Modal,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import Icon from 'react-native-vector-icons/dist/MaterialCommunityIcons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import OHConfig from '../../../../controls/OHConfig';
import OHModel from '../../../../controls/OHModel';
import OHButton from '../../../../component/OHButton';
import OHView from '../../../../component/OHView';
import OHPickerView from '../../../../component/OHPickerView';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';
import DatePicker from 'react-native-datepicker'
import { REMINDER_KEY, DATE_FORMAT, REMINDER_ACTION, REMINDER_TYPE } from '../Constants';

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../../../utils/AppEventKeys';  
const { width, height } = Dimensions.get("window");

import moment from 'moment';

export default class OHCreateReminder extends Component {
  constructor(props) {
    super(props)

    moment.locale('en'); // impotant

    const { id, type, time, repeat, message, note } = props.parameters.reminder || {};
    const typesList = [
      REMINDER_TYPE.MEDICINES,
      REMINDER_TYPE.INJECT,
      REMINDER_TYPE.EXAMINATION,
      REMINDER_TYPE.ANALYSE,
      REMINDER_TYPE.OTHERS,
    ];
    let timeString = moment(new Date()).format(DATE_FORMAT);
    if (time != null) {
      timeString = time;
    }
    
    this.state = {
      id,
      type,
      repeat,
      message,
      note,
      typesList,
      time: timeString,
      typePickerVisible: false,
      selectedType: type,
    }
  }

  componentWillMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.TAO_NHAC_NHO)
    tracker.trackScreenView('Tạo nhắc nhở');
  }

  onPressSaveButton = async () => {
    let { id, type, time, repeat, message, note, selectedType } = this.state;
    const { onSaveReminder } = this.props.parameters;
    let result = await AsyncStorage.getItem('ID_REMINDER');
    if (this.checkDateTime() == false) {
      this.showAlertWithMessage("Đã tồn tại lịch nhắc với thời gian này. Vui lòng chọn lại thời gian.");
    } else if (!(selectedType || type)) {
      this.showAlertWithMessage("Bạn chưa chọn loại nhắc.");
    } else if (!message) {
      this.showAlertWithMessage("Bạn chưa nhập lời nhắc.");
    } else {
      var idCount = 0;
      if (id != null) {
        idCount = id;
      } else {
        if (result) {
          idCount = parseInt(result) + 1;
        } else {
          idCount = 0;
        }
        AsyncStorage.setItem("ID_REMINDER", idCount.toString());
      }
      let reminder = {
        time,
        repeat,
        message,
        note,
        type: selectedType || type,
        id: idCount
      };
      console.log("reminder_data",reminder);
      if (onSaveReminder) {
        onSaveReminder(reminder, REMINDER_ACTION.SAVE)
      }
      this.props.navigator.pop();
    }
  }

  showAlertWithMessage = (message) => {
    if (this.ohView) {
                    this.ohView.showAlert(
      "Chú ý",
      message,
      ["ĐỒNG Ý"]
    )}
  }

  renderSelectType(selectedType) {
    let text = selectedType || 'Chọn loại nhắc nhở'
    return (
      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          this.setState({ typePickerVisible: true })
        }}
      >
        <Text style={styles.buttonText}>{text}</Text>
      </TouchableOpacity>
    )
  }

  renderRepeater() {
    return (
      <Switch
        style={styles.switch}
        value={this.state.repeat}
        tintColor="white"
        onValueChange={(repeat) => {
          this.setState({ repeat })
        }}
      />
    )
  }

  renderInputMessage(message) {
    return (
      <TextInput
        multiline
        style={[styles.inputMessage, { height: height * 0.15 }]}
        placeholder="VD: Uống thuốc"
        value={message}
        underlineColorAndroid='transparent'
        onChangeText={(message) => {
          this.setState({ message })
        }}
      />
    )
  }

  renderDatePickerView(time) {
    const minDate = new Date();
    return (
      <DatePicker
        hideText={true}
        style={styles.datePicker}
        customStyles={Platform.select({ios: { btnCancel: {padding: 0, paddingLeft:20}, btnConfirm: {padding: 0, paddingRight:20} } , android: {}})}
        date={time}
        mode="datetime"
        format={DATE_FORMAT}
        minDate={minDate}
        confirmBtnText="Chọn"
        cancelBtnText="Hủy"
        onDateChange={(localTime) => {
          this.setState({ time: localTime })
        }}
      >
      </DatePicker>
    )
  }

  displayConfirmAlert = () => {
    let { id } = this.state;
    if (this.ohView) {
                    this.ohView.showAlert(
      "Thông báo",
      "Bạn có chắc chắn muốn xoá lời nhắc này ra khỏi lịch nhắc nhở của mình?",
      ["ĐỒNG Ý", "HỦY"],
      (selectedIndex) => {
        if (selectedIndex == 0) {
          if (this.props.parameters.onDeleteReminder) {
            this.props.parameters.onDeleteReminder({ id }, REMINDER_ACTION.DELETE)
          }
          this.props.navigator.pop();
        }
      }
    );}
  }

  checkDateTime = () => {
    const { listReminder } = this.props.parameters;
    const { id, time } = this.state;
    if (listReminder) {
      for (let i = 0; i < listReminder.length; i++) {
        if (id == null || id != listReminder[i].id) {
          if (listReminder[i].repeat) { // check hours, minutes
            let dateOld = new Date(moment(listReminder[i].time, DATE_FORMAT));
            let dateNew = new Date(moment(time, DATE_FORMAT));
            if (dateOld.getHours() == dateNew.getHours() && dateOld.getMinutes() == dateNew.getMinutes()) {
              return false;
            }
          } else {
            if (listReminder[i].time == time) { // check datetime
              return false;
            }
          }
        }
      }
    }
    return true;
  }

  render() {
    const { id, type, time, repeat, message, note, typePickerVisible, typesList, selectedType } = this.state;
    const { onSaveReminder, onDeleteReminder } = this.props.parameters;
    return (
      <OHView style={styles.container} ref={ref => { this.ohView = ref; }}>
        <OHPickerView
          visible={typePickerVisible}
          data={typesList}
          onClose={() => {
            this.setState({ typePickerVisible: false })
          }}
          onSelect={(index) => {
            const selectedType = typesList[index];
            this.setState({
              selectedType,
              typePickerVisible: false
            })
          }}
        />
        <KeyboardAwareScrollView>
          <View style={styles.contentContainer}>
            <Text style={styles.text}>{'LOẠI NHẮC:'}</Text>
            {
              this.renderSelectType(selectedType)
            }
            <Text style={styles.text}>{'THỜI GIAN:'}</Text>
            {
              this.renderDatePickerView(time)
            }
            <Text style={styles.text}>{'LẶP LẠI HẰNG NGÀY?'}</Text>
            {
              this.renderRepeater()
            }
            <Text style={styles.text}>{'LỜI NHẮC:'}</Text>
            {
              this.renderInputMessage(message)
            }
          </View>
          {
            (id != null) ?
              <OHButton
                name="Xoá lời nhắc"
                onPress={this.displayConfirmAlert}
                color={'red'}
                containerStyle={[styles.saveButton, { backgroundColor: 'white' }]}
              /> : null
          }
          <OHButton
            name="LƯU"
            onPress={this.onPressSaveButton}
            color={'white'}
            containerStyle={[styles.saveButton, { marginBottom: 20 }]}
          />
        </KeyboardAwareScrollView>
      </OHView>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor,
  },
  contentContainer: {
    flexDirection: 'column',
    marginBottom: 20
  },
  text: {
    color: OHConfig.textColor,
    fontSize: 12,
    marginHorizontal: OHConfig.marginHorizontalApp,
    marginVertical: OHConfig.marginHorizontalApp / 2,
  },
  button: {
    backgroundColor: 'white',
    paddingHorizontal: OHConfig.marginHorizontalApp,
    paddingVertical: OHConfig.marginHorizontalApp / 2,
  },
  buttonText: {
    fontSize: 14,
  },
  input: {
    backgroundColor: 'white',
    paddingHorizontal: OHConfig.marginHorizontalApp,
    paddingVertical: OHConfig.marginHorizontalApp / 2,
    textAlign: 'justify',
    textAlignVertical: 'top',
  },
  inputMessage: {
    backgroundColor: 'white',
    paddingHorizontal: OHConfig.marginHorizontalApp,
    paddingVertical: OHConfig.marginHorizontalApp / 2,
    textAlignVertical: 'top'
  },
  switch: {
    marginLeft: OHConfig.marginHorizontalApp,
    alignSelf: 'flex-start',
  },
  saveButton: {
    backgroundColor: OHConfig.OHColor,
    flex: 0,
    padding: OHConfig.marginHorizontalApp / 2,
    marginTop: OHConfig.marginHorizontalApp / 2,
    marginHorizontal: OHConfig.marginHorizontalApp,
    borderRadius: 6
  },
  datePicker: {
    width: '100%',
    paddingHorizontal: OHConfig.marginHorizontalApp,
    backgroundColor: 'white'
  }
});