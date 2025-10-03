import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  SectionList,
} from 'react-native';
import ScrollableTabView from 'react-native-scrollable-tab-view';
import Icon from 'react-native-vector-icons/dist/MaterialCommunityIcons';
import StarRating from 'react-native-star-rating';
import OHConfig from '../../controls/OHConfig';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHFitnessTrainingSchedule extends Component {
  constructor(props) {
    super(props)
    const date = new Date();
    const time = date.toLocaleDateString();
    this.state = {
      sectionList: [
        {key: 'header0', time, data: ['a', 'b']},
        {key: 'header1', time, data: ['c', 'd']},
        {key: 'header2', time, data: ['e', 'f']},
      ],
      trainedList: [
        {key: 'header0', time, data: ['a1', 'b2']},
        {key: 'header1', time, data: ['c3', 'd4']},
        {key: 'header2', time, data: ['e5', 'f6']},
      ]
    }
  }

  componentWillMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_LICH_TAP_CUA_TOI,{note:FacebookAppEventKeys.FT + ', ' + FacebookAppEventKeys.MH}) 
    tracker.trackScreenView('DrFitness - Màn hình lịch tập của tôi');
  }

  renderItem = (itemData) => {
    console.log('render data ', itemData)
    const { item, index, section: {key} } = itemData;
    const marginStyle = index == 0 ? {paddingTop: OHConfig.marginHorizontalApp} : null;
    return (
      <View style={[styles.itemContainer, marginStyle]}>
        <View style={styles.contentContainer}>
          <View style={styles.typeContainer}>
            <Text style={styles.timeText}>{'10:10 (90 phut)'}</Text>
            <Icon style={styles.icon} name="bike" />
          </View>
          <Text style={styles.contentText}>{item}</Text>
          <Text style={styles.contentText}>{'DrFitness'}</Text>
          <Text style={styles.contentText}>{'32/2 Thong Nhat, Go Vap'}</Text>
          <Text style={styles.contentText}>{'Ma checkin: T2000'}</Text>
          <StarRating
            disabled={true}
            maxStars={5}
            rating={4.5}
            starColor={'gold'}
            emptyStarColor={'gold'}
            starSize={16}
            starStyle={{marginRight: OHConfig.marginHorizontalApp/2}}
            starsContainerStyle={{justifyContent: 'flex-start'}}
          />
        </View>
      </View>
    )
  }

  renderSectionHeader = (infor) => {
    const { section: { key, data, time } } = infor;

    return (
      <View style={styles.headerContainer}>
        <Text style={styles.sectionText}>{time}</Text>
      </View>
    )
  }

  renderSectionList = (sections) => {
    return (
      <SectionList
        keyExtractor= {(item, index) => `${index}`}
        sections={sections}
        renderItem={this.renderItem}
        renderSectionHeader={this.renderSectionHeader}
      />
    )
  }

  render() {
    const backgroundTab = OHConfig.OHColor;
    const TabLineStyle = {backgroundColor: 'white', height: 5};
    const ColorTextTabSelected = 'white';
    const ColorTextTabUnSelected = 'white';
    return (
      <ScrollableTabView
        style={styles.container}
        tabBarUnderlineStyle={TabLineStyle}
        tabBarBackgroundColor={backgroundTab}
        tabBarActiveTextColor={ColorTextTabSelected}
        tabBarInactiveTextColor={ColorTextTabUnSelected}
      >
        <View style={{flex:1}} tabLabel="Sắp tới">
          {
            this.renderSectionList(this.state.sectionList)
          }
        </View>
        <View style={{flex:1}} tabLabel="Đã diễn ra">
          {
            this.renderSectionList(this.state.trainedList)
          }
        </View>
      </ScrollableTabView>
    )
  }
}

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor,
  },
  headerContainer: {
    backgroundColor: OHConfig.backgroundColor,
  },
  sectionText: {
    margin: OHConfig.marginHorizontalApp/2,
    color: OHConfig.textColor,
  },
  itemContainer: {
    backgroundColor: 'white',
    paddingHorizontal: OHConfig.marginHorizontalApp,
    paddingBottom: OHConfig.marginHorizontalApp,
  },
  contentContainer: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'lightgray',
    padding: OHConfig.marginHorizontalApp/2,
  },
  typeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  timeText: {
    color: 'green',
    fontSize: 16
  },
  contentText: {
    color: OHConfig.textColor,
    marginBottom: 4,
  },
});
