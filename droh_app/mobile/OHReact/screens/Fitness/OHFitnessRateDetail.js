import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
} from 'react-native';
import StarRating from 'react-native-star-rating';
import OHConfig from '../../controls/OHConfig';
import { GoogleAnalyticsTracker } from 'react-native-google-analytics-bridge';

let tracker = new GoogleAnalyticsTracker(OHConfig.googleAnalyticsKey);  import {AppEventsLogger} from 'react-native-fbsdk';  
import FacebookAppEventKeys from '../../utils/AppEventKeys';  

export default class OHFitnessRateDetail extends Component {
  constructor(props) {
    super(props)
    let reviewText = `alksjdh ajlshd a;jsdh a;sdjh a;sd ha;sdj aklsdj aksjd a;sdj asldj aklsdj aklsdj aksdj a;skdj askdj aksdjakljd ajsdk askdj asdjak sdklaj sd aklsdak `
    this.state = {
      data: [
        {user: {name: 'abc', avatar: ''}, review: 'abc', rate: 5},
        {user: {name: 'abc', avatar: ''}, review: reviewText, rate: 4},
        {user: {name: 'xyz asaa', avatar: ''}, review: '', rate: 1},
      ]
    };
  }

  componentWillMount() {
    AppEventsLogger.logEvent(FacebookAppEventKeys.FT_MH_CHI_TIET_DANH_GIA,{note:FacebookAppEventKeys.FT + ', ' + FacebookAppEventKeys.MH})
    tracker.trackScreenView('DrFitness - Màn hình chi tiết đánh giá');
  }

  renderHeader = ()=> {
    return (
      <View style={styles.headerContainer}>
        <Text style={styles.headerText}>{'ĐÁNH GIÁ'}</Text>
        <View style={{backgroundColor: 'white'}}>
          <View style={styles.starsContainer}>
            <StarRating
              disabled={true}
              maxStars={5}
              rating={4.5}
              starColor={'gold'}
              emptyStarColor={'gold'}
              starSize={24}
              starsContainerStyle={{flex: 1}}
            />
            <Text style={styles.rateRatioText}>4.5/5</Text>
          </View>
          <Text style={styles.rateText}>378 danh gia</Text>
        </View>
        {
          this.state.data ? <Text style={styles.headerText}>{'CHI TIẾT'}</Text> : null
        }
      </View>
    )
  }

  renderItem = ({item, index}) => {
    const { user: {name, avatar}, review, rate} = item;
    return (
      <View style={styles.commentContainer}>
        <Image style={styles.avatar} source={require('../../image/avatar/ic_avatar1.png')} resizeMode="contain"/>
        <View style={styles.commentContentContainer}>
          <Text style={styles.nameText}>{name}</Text>
          <StarRating
            disabled={true}
            maxStars={5}
            rating={rate}
            starColor={'gold'}
            emptyStarColor={'gold'}
            starSize={16}
            starStyle={{marginRight: OHConfig.marginHorizontalApp/2}}
            starsContainerStyle={{justifyContent: 'flex-start', marginVertical: OHConfig.marginHorizontalApp/2}}
          />
          <Text style={styles.commentText}>{review}</Text>
        </View>
      </View>
    )
  }

  render() {
    return (
      <View style={styles.container}>
        <FlatList
          style={styles.list}
          data={this.state.data}
          keyExtractor={(item, index) => index}
          renderItem={this.renderItem}
          ListHeaderComponent={this.renderHeader}
        />
      </View>
    )
  }
}

const { width, height } = Dimensions.get("window");
const AVATAR_HEIGHT = height*0.07;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OHConfig.backgroundColor,
  },
  list: {
    flex: 1,
  },
  headerContainer: {

  },
  headerText: {
    marginLeft: OHConfig.marginHorizontalApp/2,
    marginVertical: OHConfig.marginHorizontalApp/2,
    color: OHConfig.textColor,
  },
  starsContainer: {
    flexDirection: 'row',
    marginHorizontal: OHConfig.marginHorizontalApp,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: OHConfig.marginHorizontalApp/2,
  },
  rateRatioText: {
    marginHorizontal: OHConfig.marginHorizontalApp,
    fontSize: 24,
    fontWeight: 'bold',
  },
  rateText: {
    marginLeft: OHConfig.marginHorizontalApp,
    marginBottom: OHConfig.marginHorizontalApp/2,
    color: OHConfig.textColor,
    fontSize: 16,
  },
  stars: {
    justifyContent: 'space-between',
  },
  commentContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderColor: 'lightgray',
    borderWidth: StyleSheet.hairlineWidth,
    padding: OHConfig.marginHorizontalApp,
  },
  avatar: {
    height: AVATAR_HEIGHT,
    width: AVATAR_HEIGHT,
    borderRadius: AVATAR_HEIGHT/2,
  },
  commentContentContainer: {
    marginLeft: OHConfig.marginHorizontalApp/2,
    flex: 1,
  },
  nameText: {
    color: OHConfig.textColor,
    fontSize: 16,
  },
  commentText: {
    paddingHorizontal: 8,
    borderColor: 'lightgray',
    borderWidth: StyleSheet.hairlineWidth,
    color: OHConfig.secondTextColor,
  },
});
