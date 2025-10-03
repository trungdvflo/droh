import React, { Component } from 'react';
import { View, Image, TextInput, ScrollView, Text } from 'react-native';
import Carousel from 'react-native-snap-carousel';
import SliderEntry from './components/SliderEntry';
import { sliderWidth, itemWidth } from './styles/SliderEntry.style';
import styles, { colors } from './styles/index.style';

class index extends Component {
  constructor(props) {
    super(props);
    this._renderItemWithParallax = this._renderItemWithParallax.bind(this);
  }

  _renderItemWithParallax ({item, index}, parallaxProps) {
      return (
          <SliderEntry
            data={item}
            even={(index + 1) % 2 === 0}
          />
      );
  }

  render() {
    const { source } = this.props;
    return (
      <View style={{flex:1}}>
        <View style={{flex:1}}>
          <Carousel
            //ref={c => this._slider1Ref = c}
            ref={c => {
                this.props.currentIndex(c)
              }
            }
            data={ source }
            renderItem={this._renderItemWithParallax}
            sliderWidth={sliderWidth}
            itemWidth={itemWidth}
            inactiveSlideScale={0.9}
            inactiveSlideOpacity={1}
            firstItem={1}
            enableMomentum={true}
            activeSlideAlignment={'center'}
            //containerCustomStyle={styles.slider}
            //contentContainerCustomStyle={styles.sliderContentContainer}
            //activeAnimationType={'spring'}
            activeAnimationOptions={{
                friction: 4,
                tension: 40
            }}
          />
        </View>
      </View>
    );
  }
}

export default index;
