import React, { PureComponent } from 'react';
import {  View, Text, ImageBackground, Image } from 'react-native';

export default class OHDiceRollerDetailGift extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      itemData: null,
      urlImage: null,
    };
  }

  static getDerivedStateFromProps(nextProps, prevState){
  //   if(nextProps.parameters.itemData !== prevState.itemData){
  //     let {gift, wishes} = nextProps.parameters.itemData;
  //     let url = null;
  //     if(gift._id){
  //       url = gift.image.url;
  //     }else {
  //       url = wishes.image.url;
  //     }
  //     return { itemData: nextProps.parameters.itemData, urlImage: url };
  //  }
  //  else return null;
    return null;
  }

  componentDidMount(){
      //console.log("itemData___",this.props.parameters.itemData);
  }

  render() {
    return (
      <View style={{flex:1, backgroundColor: 'white'}}>
        {/* <ImageBackground source={{uri: this.state.urlImage }} style={{width: '100%', height: '100%'}}
          resizeMode={'stretch'}
        >
        </ImageBackground> */}
        <Text>Welcome!</Text>
      </View>
    );
  }
}
