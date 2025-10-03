import React, { Component } from 'react';
import {
  Dimensions,
  PanResponder,
  View,
  Button,
  Animated,
  Image,
  Vibration,
  ImageBackground,
  Text,
  TouchableOpacity,
  Easing,
  SafeAreaView,
  Modal,
  StyleSheet,
  AppState
} from 'react-native';
import OHDiceRollerDetailGift from './OHDiceRollerDetailGift';
import { transformOrigin, rotateXY, rotateXZ } from './utils';
import {
  accelerometer,
  setUpdateIntervalForType,
  SensorTypes
} from "react-native-sensors";
import { map, filter, concatMapTo } from "rxjs/operators";
const Sound = require('react-native-sound');
import AsyncStorage from '@react-native-community/async-storage';
import OHDiceRollerHistory from "./OHDiceRollerHistory";
var OHConfig = require("../../controls/OHConfig");
var OHView = require("../../component/OHView");
var OHModel = require("../../controls/OHModel");

const HEIGHT = Dimensions.get('window').height;
const WIDTH = Dimensions.get('window').width;

const styles = {
  container: {
    position: 'absolute',
    left: WIDTH / 2 - 50,
    top: HEIGHT / 2 - 50,
    width: 100,
    height: 100,
  },
  rectangle: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 100,
    height: 100,
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'black',
  },
  image: {
    width: 98,
    height: 98,
  },
};



export default class OHDiceRollerMain extends Component {

  constructor(props) {
    super(props)
    // normal variable
    this.runningDiceRoller = false;
    this.pressedButton = false;
    this.cancelAnimationFrame = false;
    this.position = 0;
    this.arr = [];
    this.widthLayout = 0;
    this.heightLayout = 0;
    this.hidingMenu = true;
    
    
    // state
    this.state = {
      moveX: new Animated.Value(0),
      // scaleXY: new Animated.Value(0),
      // flipCard: new Animated.Value(0),
      translateX: [],
      translateY: [],
      darkBackground: false,
      hideInitialScreen: false,
      hideBoxAnimated: false,
      stateMusic: 'playMusic',
      hideFireWork: true,
      stopScale: true,
      scaleCongratulation: new Animated.Value(0),
      scaleCong: new Animated.Value(0),
      isShowCategory: true,
      appState: AppState.currentState,
      stateBackground: false,
      keyOHView: '1',
      redeemGift: {},
      sixFaceDiceRoller : null,
      gamerInfo : {}
    }
    // khai báo function
    setUpdateIntervalForType(SensorTypes.accelerometer, 100);
    this.handleDiceRollerMove = this.handleDiceRollerMove.bind(this);
    this.handleTurnDiceRoller = this.handleTurnDiceRoller.bind(this);
    this.step = this.step.bind(this);
    this.finishFace = this.finishFace.bind(this);
    this.backHistory = this.backHistory.bind(this);
    this.handlerShakeDevice = this.handlerShakeDevice.bind(this);
    this.pressPlayButton = this.pressPlayButton.bind(this);
    this.receivedGamer = this.receivedGamer.bind(this);
    this.onPressGiftDetail = this.onPressGiftDetail.bind(this);
  }

  componentWillMount() {
    this.panResponder = PanResponder.create({
      onMoveShouldSetPanResponder: () => false,
      onPanResponderMove: this.handlePanResponderMove.bind(this)
    });
    this.overwriteNavBar();
  }

  overwriteNavBar() {
    let { navigator } = this.props;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      route.rightButtonIcon = require("../../image/foundation/ic_history.png");
      route.onRightButtonPress = this.onPressRightButton;

      navigator.replaceAtIndex(route, navigator.getCurrentRoutes() - 1);
    }
  }

  overwriteNavBarNotMenu() {
    let { navigator } = this.props;
    if (navigator && navigator.navigationContext && navigator.navigationContext.currentRoute) {
      var route = navigator.navigationContext.currentRoute;
      route.rightButtonIcon = null;
      // route.onRightButtonPress = this.onPressRightButton;

      navigator.replaceAtIndex(route, navigator.getCurrentRoutes() - 1);
    }
  }

  renderModalCategory() {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={this.state.isShowCategory}
        onRequestClose={() => { }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: OHConfig.backgroundColor }}>
          <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
              <View style={{ width: 20 }}></View>
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Đợt khám'}</Text>
              </View>
              <TouchableOpacity onPress={() => {
                this.setState({
                  isShowCategory: false
                });
              }}>
                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ width: '100%', alignItems: 'center', height: 80, flexDirection: 'row', justifyContent: 'space-around', borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>

              </View>
              <View style={{ width: '100%', alignItems: 'center', height: 25, flexDirection: 'row', justifyContent: 'space-around', borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                <Text style={{ fontSize: 12 }}>{'15'}</Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    );
  }

  backHistory() {
    this.hidingMenu = true;
  }

  onPressRightButton = () => {
    console.log('onPressRightButton__');
    this.hidingMenu = false;
    this.props.navigator.push({
      title: "Lịch sử",
      name: "OHDiceRollerHistory",
      component: OHDiceRollerHistory,
      passProps: {
        parameters: {
          backHistory: this.backHistory,
          gamerInfo: this.state.gamerInfo
        }
      }
    });
  }

  _handleAppStateChange = (nextAppState) => {
    console.log("AppState___",nextAppState);
    if (
      this.state.appState.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      console.log('App has come to the foreground!');
    }else{
      console.log('background! App');
      //this.handlerBackground();
    }
    this.setState({appState: nextAppState});
  };

  handlerBackground(){
    console.log("dice roller running",this.pressedButton);
    if(this.pressedButton){
      this.setState({stateBackground: true, darkBackground: true, keyOHView: '2'});
    }
  }

  handlerShakeDevice(){
    this.timer = setTimeout(() => {
      this.subscription = accelerometer
        .pipe(map(({ x, y, z }) => x + y + z), filter(speed => speed > 20))
        .subscribe(
          speed => {
            // console.log(`You moved your phone with ${speed}`, this.runningDiceRoller);
            /**
             * code cũ
             */
            // if(!this.runningDiceRoller){
            //   //this.handleDiceRollerMove()
            //   this.runningDiceRoller = true;
            //   setTimeout(()=>{
            //     this.runningDiceRoller = false;
            //   },5000);
            // }
            /**
             * Xử lý tương tự khi nhấn nút play
             */
            console.log("hidingMenu__", this.hidingMenu);
            if (!this.pressedButton && this.state.hideInitialScreen && !this.state.darkBackground && this.hidingMenu) {
              // console.log("pressedButton",this.pressedButton);
              // setTimeout(()=>{
              //   this.pressedButton = false;
              // },5000);
              let { current_turn = '' } = this.state.gamerInfo;
              console.log("current_turn1",this.state);
              this.pressedButton = true;
              this.getSixFace();
              if(current_turn > 0){
                this.getRedeemGift();
                this.overwriteNavBarNotMenu();
              }
              //this.handleSoundDiceRoller();
              // randomZigZag
              // this.randomZigZag(this.handleDiceRollerMove);
              //this.handleShakeDiceRoller();
            }
            //this.handlePressDemo();
          }
          ,
          error => {
            // console.log("The sensor is not available");
          }
        );
    }, 1000);
  }

  storeData = async () => {
    try {
      await AsyncStorage.setItem('dice_roller', '1')
    } catch (e) {
      // saving error
    }
  }

  getData = async () => {
    try {
      const value = await AsyncStorage.getItem('dice_roller')
      if (value !== null) {
        // value previously stored
        if (value == 1) {
          this.setState({ hideInitialScreen: true }, () => {
            this.inititalBox();
          })
        }
        // console.log("value_storage",value);
      } else {
        this.storeData();
        // console.log("value_storage1",value);
      }
    } catch (e) {
      // error reading value
    }
  }

  inititalBox() {
    this.handlePressButton({ dx: -10, dy: 0 });
  }

  handlePanResponderMove(e, gestureState) {
    // console.log("handlePanResponderMove__",gestureState.dx, gestureState.dy);
    const { dx, dy } = gestureState;
    const origin = { x: 0, y: 0, z: -50 };
    let matrix = rotateXY(dx, dy);
    transformOrigin(matrix, origin);
    if (this.refViewFront) {
      this.refViewFront.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXY(dx + 180, dy);
    transformOrigin(matrix, origin);
    if (this.refViewBack) {
      this.refViewBack.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXY(dx + 90, dy);
    transformOrigin(matrix, origin);
    if (this.refViewRight) {
      this.refViewRight.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }
    matrix = rotateXY(dx - 90, dy);
    transformOrigin(matrix, origin);
    if (this.refViewLeft) {
      this.refViewLeft.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXZ(dx, dy - 90);
    transformOrigin(matrix, origin);
    if (this.refViewTop) {
      this.refViewTop.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXZ(-dx, dy + 90);
    transformOrigin(matrix, origin);
    if (this.refViewBottom) {
      this.refViewBottom.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }
  }

  /**
   * Hàm xử lý chuyển động của dice roller
   */
  handlePressButton(gestureState) {
    // console.log("handlePressButton___",gestureState);
    const { dx, dy } = gestureState;
    const origin = { x: 0, y: 0, z: -50 };
    let matrix = rotateXY(dx, dy);
    transformOrigin(matrix, origin);
    if (this.refViewFront) {
      this.refViewFront.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXY(dx + 180, dy);
    transformOrigin(matrix, origin);
    if (this.refViewBack) {
      this.refViewBack.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXY(dx + 90, dy);
    transformOrigin(matrix, origin);
    if (this.refViewRight) {
      this.refViewRight.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }
    matrix = rotateXY(dx - 90, dy);
    transformOrigin(matrix, origin);
    if (this.refViewLeft) {
      this.refViewLeft.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXZ(dx, dy - 90);
    transformOrigin(matrix, origin);
    if (this.refViewTop) {
      this.refViewTop.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }

    matrix = rotateXZ(-dx, dy + 90);
    transformOrigin(matrix, origin);
    if (this.refViewBottom) {
      this.refViewBottom.setNativeProps({ style: { transform: [{ perspective: 1000 }, { matrix: matrix }] } });
    }
  }

  /**
   * Demo handlePressButton
   * Chưa chính thức
   */
  handlePressDemo() {
    // console.log("handlePressButton___");
    // const { dx, dy } = gestureState;
    // const origin = { x: 0, y: 0, z: -50 };
    // let matrix = rotateXY(dx, dy);
    // transformOrigin(matrix, origin);

    // matrix = rotateXY(dx + 180, dy);
    // transformOrigin(matrix, origin);
    // if(this.refViewBack){
    //   this.refViewBack.setNativeProps({style: {transform: [{perspective: 1000}, {matrix: matrix}]}});
    // }

    // matrix = rotateXY(dx + 90, dy);
    // transformOrigin(matrix, origin);
    // if(this.refViewRight){
    //   this.refViewRight.setNativeProps({style: {transform: [{perspective: 1000}, {matrix: matrix}]}});
    // }
    // matrix = rotateXY(dx - 90, dy);
    // transformOrigin(matrix, origin);
    // if(this.refViewLeft){
    //   this.refViewLeft.setNativeProps({style: {transform: [{perspective: 1000}, {matrix: matrix}]}});
    // }

    // matrix = rotateXZ(dx, dy - 90);
    // transformOrigin(matrix, origin);
    // if(this.refViewTop){
    //   this.refViewTop.setNativeProps({style: {transform: [{perspective: 1000}, {matrix: matrix}]}});
    // }

    // matrix = rotateXZ(-dx, dy + 90);
    // transformOrigin(matrix, origin);
    // if(this.refViewBottom){
    //   this.refViewBottom.setNativeProps({style: {transform: [{perspective: 1000}, {matrix: matrix}]}});
    // }
  }

  // --------------------- SIX FACE ------------------------

  renderLeft(color) {
    let url = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiTWyNLmKjgh2xQxsFb6zQXzT9cDVghFmJ24n53cW8Q7yOnmSSlA&s';
    if(this.state.sixFaceDiceRoller){
      url = this.state.sixFaceDiceRoller.face_one.url;
    }
    return (
      <View
        ref={component => this.refViewRight = component}
        style={[styles.rectangle, (color) ? { backgroundColor: color } : null,
          // {transform: [{rotateY: '87deg'}, {translateX: -1000}]}
        ]
        }
        {...this.panResponder.panHandlers}
        backfaceVisibility={'hidden'}
      >
        <Image
          style={styles.image}
          // local 
          //source={{ uri:  }}
          source={{ uri: url }}
        />
      </View>
    )
  }

  renderRight(color) {
    let url = 'https://cdn4.vectorstock.com/i/1000x1000/77/43/young-man-head-avatar-cartoon-face-character-vector-21757743.jpg';
    if(this.state.sixFaceDiceRoller){
      url = this.state.sixFaceDiceRoller.face_two.url;
    }
    return (
      <View
        ref={component => this.refViewLeft = component}
        style={[styles.rectangle, (color) ? { backgroundColor: color } : null,
          // {transform: [{rotateY:'85deg'},{translateX:610}]}
        ]
        }
        {...this.panResponder.panHandlers}
        backfaceVisibility={'hidden'}
      >
        <Image
          style={styles.image}
          source={{ uri: url}}
        />
      </View>
    )
  }

  renderFront(color) {
    let url = 'https://png.pngtree.com/png-clipart/20190705/original/pngtree-cartoon-european-and-american-character-avatar-design-png-image_4366075.jpg';
    if(this.state.sixFaceDiceRoller){
      url = this.state.sixFaceDiceRoller.face_three.url;
    }
    return (
      <View
        ref={component => this.refViewFront = component}
        style={[styles.rectangle, (color) ? { backgroundColor: color } : null,
          // {transform: []}
        ]}
        {...this.panResponder.panHandlers}
        backfaceVisibility={'hidden'}
      >
        <Image
          style={styles.image}
          source={{ uri:  url}}
        />
      </View>
    )
  }

  renderBack(color) {
    let url = 'https://cdn1.vectorstock.com/i/1000x1000/78/80/young-woman-head-avatar-cartoon-face-character-vector-21787880.jpg' ;
    if(this.state.sixFaceDiceRoller){
      url = this.state.sixFaceDiceRoller.face_four.url;
    }
    return (
      <View
        ref={component => this.refViewBack = component}
        style={[styles.rectangle, (color) ? { backgroundColor: color } : null,
          // { transform: [{translateY:0}]}
        ]}
        {...this.panResponder.panHandlers}
        backfaceVisibility={'hidden'}
      >
        <Image
          style={styles.image}
          source={{ uri: url }}
        />
      </View>
    )
  }

  renderTop(color) {
    let url = 'https://st3.depositphotos.com/1007566/13129/v/1600/depositphotos_131295836-stock-illustration-businessman-character-avatar-icon.jpg';
    if(this.state.sixFaceDiceRoller){
      url = this.state.sixFaceDiceRoller.face_five.url;
    }
    return (
      <View
        ref={component => this.refViewTop = component}
        style={[styles.rectangle, (color) ? { backgroundColor: color } : null,
          // { transform: [{rotateX: '90deg'},{translateY:-255}]}
        ]}
        {...this.panResponder.panHandlers}
        backfaceVisibility={'hidden'}
      >
        <Image
          style={styles.image}
          source={{ uri: url }}
        />
      </View>
    )
  }

  renderBottom(color) {
    let url = 'https://cdn4.vectorstock.com/i/1000x1000/75/33/flat-style-character-avatar-icon-vector-19367533.jpg';
    if(this.state.sixFaceDiceRoller){
      url = this.state.sixFaceDiceRoller.face_six.url;
    }
    return (
      <View
        ref={component => this.refViewBottom = component}
        style={[styles.rectangle, (color) ? { backgroundColor: color } : null,
          // {
          // transform: [{rotateX: '90deg'},{translateY:550},{translateX: 0}]}
        ]}
        {...this.panResponder.panHandlers}
        backfaceVisibility={'hidden'}
      >
        <Image
          style={styles.image}
          source={{ uri: url }}
        />
      </View>
    )
  }

  // --------------------- END SIX FACE ------------------------

  /**
   * Lấy vị trí xúc xắc từ server
   */

  getFaceFromServer(){
    // console.log('this.sixFaceDiceRoller',this.state.sixFaceDiceRoller);
    // if(this.state.sixFaceDiceRoller){
    //   var filtered = Object.keys(this.state.sixFaceDiceRoller).filter((key) => {
    //     console.log('keys',key);
    //     return this.state.sixFaceDiceRoller[key].is_primary === true;
    //   })
    //   console.log('getFaceFromServer__',filtered);
    //   let faceSelected = 1;
    //   switch(filtered[0]){
    //     case 'face_one':
    //       faceSelected = 1
    //       break
    //     case 'face_two':
    //       faceSelected = 2
    //       break
    //     case 'face_three':
    //       faceSelected = 3
    //       break
    //     case 'face_four':
    //       faceSelected = 4
    //       break
    //     case 'face_five':
    //       faceSelected = 5
    //       break
    //     case 'face_six':
    //       faceSelected = 6
    //       break
    //     default:
    //       break
    //   }

    //   return faceSelected
    // }else{
    //   return 1;
    // }
    let redeemGift = this.state.redeemGift;
    let {gift, wishes} = redeemGift;
    console.log("redeemGift_Face",redeemGift);
    let numberFace = 0;
    if(gift){
      var filtered = Object.keys(this.state.sixFaceDiceRoller).filter((key) => {
        console.log('keys',key);
        return this.state.sixFaceDiceRoller[key].is_primary === true;
      })
      console.log('getFaceFromServer__',filtered);
      let faceSelected = 1;
      switch(filtered[0]){
        case 'face_one':
          faceSelected = 1
          break
        case 'face_two':
          faceSelected = 2
          break
        case 'face_three':
          faceSelected = 3
          break
        case 'face_four':
          faceSelected = 4
          break
        case 'face_five':
          faceSelected = 5
          break
        case 'face_six':
          faceSelected = 6
          break
        default:
          break
      }
      console.log("faceSelected__-",faceSelected);
      return faceSelected
    }else if(wishes){
      let face = wishes.face;
      switch(face){
        case 'face_one':
          numberFace = 1
          break
        case 'face_two':
          numberFace = 2
          break
        case 'face_three':
          numberFace = 3
          break
        case 'face_four':
          numberFace = 4
          break
        case 'face_five':
          numberFace = 5
          break
        case 'face_six':
          numberFace = 6
          break
        default:
          break
      }

      console.log("numberFace__-",numberFace);

      return numberFace;
    }
  }

  /**
   * Xử lý xúc xắc di chuyển 
   */

  handleDiceRollerMove() {
    // console.log("handleDiceRollerMove__",this.state.moveX);
    if (this.state.moveX._animation == null) {
      this.state.moveX.setValue(0);
    }
    // debug 6000
    // release 4500
    Animated.timing(
      this.state.moveX,
      {
        toValue: 3,
        duration: 4500,
        //easing: Easing.bezier(0,1.96,1,-0.62),
        easing: Easing.linear,
        useNativeDriver: true,
      }
    ).start();
    let arr = [];
    //let faceRandom = Math.floor(Math.random() * 6) + 1;
    let faceRandom = this.getFaceFromServer();
    // for(var i = 0; i < 1000; i++){
    //   arr.push({dx: -i, dy: 14})
    // }
    // for(var i = 0; i < 300; i++){
    //   arr.push({dx: -i, dy: i})
    // }
    // for(var i = 0; i < 120; i++){
    //   arr.push({dx: -i, dy: i})
    // }
    // debug 520
    // for(var i = 0; i < 520; i++){
    //   arr.push({dx: -i, dy: i})
    // }
    arr = this.showArrPosition(faceRandom);
    let position = 0;
    this.timerId = setInterval(() => {
      for (var i = 0; i < 4; i++) {
        let handle = position < (arr.length - 1) ? arr[position] : undefined;
        if (!handle) {
          clearInterval(this.timerId);
          this.timerId = 0;
        }
        if (handle) {
          this.handlePressButton(handle)
        }
        else {
          this.randomFaceDiceRoller(faceRandom);
          this.pressedButton = false;
          /**
           * Box và câu chúc xuất hiện cùng lúc
           */
          // this.setState({darkBackground: true},()=>{
          //   /**
          //    * Chuyển động về lại vị trí trung tâm ( giao diện chúc mừng )
          //    * debug 500, 1000 -> 0,500
          //    */
          //   setTimeout(()=>{
          //     this.setState({ hideBoxAnimated : true },()=>{
          //       // Animated.timing(
          //       //   this.state.moveX,
          //       //   {
          //       //     toValue: 4,
          //       //     duration: 1000,
          //       //     //easing: Easing.bezier(0,1.96,1,-0.62),
          //       //     easing: Easing.linear,
          //       //     useNativeDriver: true,
          //       //   }
          //       // ).start(()=>{
          //       //   //this.setState({ hideBoxAnimated : false })
          //       // });
          //       setTimeout(()=>{
          //         this.setState({ hideBoxAnimated : false },()=>{
          //           this.finishFace(faceRandom);
          //         })
          //       },1000)
          //     })
          //   },500);

          // });
          this.setState({ hideFireWork: false }, () => {
            this.handleSoundDiceRoller();
          })
          this.timer1 = setTimeout(() => {
            this.setState({ hideBoxAnimated: true, darkBackground: true, hideFireWork: true, stopScale: false }, () => {
              Animated.timing(
                // Animate value over time
                this.state.scaleCongratulation, // The value to drive
                {
                  toValue: 1, // Animate to final value of 1
                  duration: 3000,
                  useNativeDriver: true,
                },
              ).start();
              Animated.timing(
                // Animate value over time
                this.state.scaleCong, // The value to drive
                {
                  toValue: 1, // Animate to final value of 1
                  duration: 3000,
                  useNativeDriver: true,
                },
              ).start();
              this.timer2 = setTimeout(() => {
                // this.setState({ hideBoxAnimated: false }, () => {
                //   this.finishFace(faceRandom);
                // })
                this.finishFace(faceRandom);
              }, 500)
            })
          }, 4000);
          /**
           * release 4000
           */
        }
        position = position + 1;
      }
    }, 0);
    // requestAnimationFrame(this.step);
  }

  finishFace(faceRandom) {
    // {dx: -180, dy: 0}
    let position = null;
    if (faceRandom == 1) {
      position = { dx: -89, dy: 0 }
    } else if (faceRandom == 2) {
      position = { dx: 90, dy: 0 }
    } else if (faceRandom == 3) {
      position = { dx: -360, dy: 0 }
    } else if (faceRandom == 4) {
      position = { dx: -180, dy: 0 }
    } else if (faceRandom == 5) {
      position = { dx: 0, dy: 89 }
    } else if (faceRandom == 6) {
      position = { dx: 0, dy: -89 }
    }
    if (position !== null) {
      this.handlePressButton(position);
    }
  }

  showArrPosition(faceRandom) {
    let temp = [];
    // {dx: -180, dy: 0}
    let position = null;
    if (faceRandom == 1) {
      position = { dx: -89, dy: 0 }
    } else if (faceRandom == 2) {
      position = { dx: 90, dy: 0 }
    } else if (faceRandom == 3) {
      position = { dx: -360, dy: 0 }
    } else if (faceRandom == 4) {
      position = { dx: -180, dy: 0 }
    } else if (faceRandom == 5) {
      position = { dx: 0, dy: 89 }
    } else if (faceRandom == 6) {
      position = { dx: 0, dy: -89 }
    }
    //debug 521
    // for(var i = 0; i < 1000; i++){
    //   temp.push({dx: -i, dy: i})
    // }
    if (position !== null) {
      // console.log("position__",position);
      if (position.dx >= 0) {
        for (var i = 521; i >= position.dx; i--) {
          temp.push({ dx: -i, dy: i })
        }
      } else if (position.dx < 0) {
        for (var i = 521; i >= (-position.dx); i--) {
          temp.push({ dx: -i, dy: i })
        }
      }
    }

    let arrAddLength = 1000 - temp.length;
    let arrNew = 521 + arrAddLength;
    let tp = [];
    for (var i = arrNew; i >= 521; i--) {
      tp.push({ dx: -i, dy: i });
    }
    let sumArr = tp.concat(temp);
    // console.log('concat___',sumArr);
    return sumArr;
  }

  randomFaceDiceRoller(number) {
    // if (faceRandom == 1) {
    //   position = { dx: -89, dy: 0 }
    // } else if (faceRandom == 2) {
    //   position = { dx: 90, dy: 0 }
    // } else if (faceRandom == 3) {
    //   position = { dx: -360, dy: 0 }
    // } else if (faceRandom == 4) {
    //   position = { dx: -180, dy: 0 }
    // } else if (faceRandom == 5) {
    //   position = { dx: 0, dy: 89 }
    // } else if (faceRandom == 6) {
    //   position = { dx: 0, dy: -89 }
    // }
    switch (number) {
      case 1: {
        //this.handlePressButton({dx: -170, dy: 0});
        this.handlePressButton({ dx: -89, dy: 0 });
        break
      }
      case 2: {
        //this.handlePressButton({dx: -350, dy: 0});
        this.handlePressButton({ dx: 90, dy: 0 });
        break
      }
      case 3: {
        //this.handlePressButton({dx: -280, dy: 0});
        this.handlePressButton({ dx: -360, dy: 0 });
        break
      }
      case 4:
        //this.handlePressButton({dx: 260, dy: 0});
        this.handlePressButton({ dx: -180, dy: 0 });
        break
      case 5: {
        //this.handlePressButton({dx: 1, dy: 99});
        this.handlePressButton({ dx: 0, dy: 89 });
        break
      }
      case 6: {
        this.handlePressButton({ dx: 0, dy: -89 });
        //this.handlePressButton({dx: 0, dy: -81});
        break
      }
      default:
        break
    }
  }


  step(timestamp) {
    // do something for every frame
    // console.log("timestamp__",timestamp);
    for (var i = 0; i < 4; i++) {
      let handle = this.position < (this.arr.length - 1) ? this.arr[this.position] : undefined;
      // console.log("handler___",handle);
      this.handlePressButton(handle)
      this.position = this.position + 1;
    }

    if (!this.cancelAnimationFrame) {
      requestAnimationFrame(this.step);
    } else {
      cancelAnimationFrame(this.requestFrame);
    }
  }

  topZigZag() {
    let halfY = (HEIGHT / 2 - 60);
    let halfX = (WIDTH / 2 - 60);
    let arr = [
      {
        translateY: this.state.moveX.interpolate({
          inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
          outputRange: [-halfY, -(halfY - 80), -(halfY - 160), -(halfY - 240), -(halfY - 80), -(halfY - 160), -(halfY - 400), -(halfY - 480), -(halfY - 400), -(halfY - 560), halfY - 120]
        })
      },
      {
        translateX: this.state.moveX.interpolate({
          inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
          outputRange: [0, halfX, -halfX, halfX, -halfX, halfX, -halfX, halfX, -halfX, halfX, 0]
        })
      },
      {
        scale: this.state.moveX.interpolate({
          inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
          outputRange: [1, 0.5, 0.7, 1, 0.5, 0.7, 1, 0.5, 0.7, 0.5, 1]
        }),
      },
    ]
    return arr
  }
  /**
   * Random các khoảng cách quá gần nhau
   */
  randomZigZag(callback) {
    let arrX = [];
    let arrY = [];
    let halfY = (HEIGHT / 2 - 60);
    let halfX = (WIDTH / 2 - 60);
    // let halfX = this.widthLayout/2;
    // let halfY = this.heightLayout/2;
    for (var i = 0; i < 31; i++) {
      if (i == 0) {
        arrX.push(0);
      } else if (i == 30) {
        var numX = Math.floor(Math.random() * halfX); // this will get a number between 1 and 99;
        numX *= Math.floor(Math.random() * 2) == 1 ? 1 : -1;
        arrX.push(numX);
      } else {
        if (i % 2 == 0) {
          arrX.push(halfX + 10);
        } else {
          arrX.push(-(halfX + 10));
        }
      }

      if (i == 0) {
        arrY.push(0);
      } else {
        var num = Math.floor(Math.random() * halfY); // this will get a number between 1 and 99;
        num *= Math.floor(Math.random() * 2) == 1 ? 1 : -1;
        if (num > 0) {
          if (num > Math.floor(halfY - 100)) {
            arrY.push(num - 100);
          } else {
            arrY.push(num);
          }
        } else {
          arrY.push(num);
        }
      }
    }
    // return ({
    //   translateX: arrX,
    //   translateY: arrY
    // })
    arrX.push(0);
    arrY.push(0);
    this.setState({ translateX: arrX, translateY: arrY }, () => {
      if (callback) {
        callback();
      }
    })
  }

  // randomZigZag(callback){
  //   var arrX = [];
  //   var arrY = [];
  //   let halfY = (HEIGHT/2 - 60);
  //   let halfX = (WIDTH/2 - 60);
  //   var randomXArr = [-80,-halfY/2, -(halfY/2 + 70), -halfY, 10, halfY/2 - 100, halfY/2 + 40, halfY/2 - 50, 10, -80, -halfY,-80];
  //   var randomYArr = [0,halfX,-halfX,0,halfX, -halfX, halfX, -halfX, halfX, -halfX, halfX/2 + 20,0];
  //   // for(var i = 0; i < 12; i++){
  //   //   var numX = Math.floor(Math.random()*12);
  //   //   arrX.push(numX);
  //   // }
  //   while(arrX.length < 12){
  //     var numX = Math.floor(Math.random()*12); 
  //     arrX.push(randomXArr[numX]);
  //   }

  //   this.setState({translateX: arrX, translateY: randomYArr},()=>{
  //     if(callback){
  //       callback();
  //     }
  //   });
  // }

  randomInputRange() {
    let temp = [];
    for (let i = 0; i < 31; i++) {
      let e = i / 10;
      temp.push(e);
    }
    temp.push(4);
    return temp;
  }

  randomScale() {
    let temp = [];
    temp.push(1);
    for (let i = 0; i < 29; i++) {
      let randomNumber = Math.floor(Math.random() * 3) + 1;
      if (randomNumber == 1) {
        temp.push(0.6);
      }
      else if (randomNumber == 2) {
        temp.push(0.8);
      }
      else if (randomNumber == 3) {
        temp.push(1.2);
      }
    }
    temp.push(1);
    temp.push(1);
    // [1, 0.6, 1, 0.6, 1, 1.5, 0.6, 1, 0.6, 0.8, 1, 1, 0.6, 1, 0.6, 1, 1.5, 0.6, 1, 0.6, 1]
    return temp;
  }

  centerZigZag() {
    let halfY = (HEIGHT / 2 - 60);
    let halfX = (WIDTH / 2 - 60);
    // [-80,-halfY/2, -(halfY/2 + 70), -halfY, 10, halfY/2 - 100, halfY/2 + 40, halfY/2 - 50, 10, -80, -halfY,-80]
    // [0,halfX,-halfX,0,halfX, -halfX, halfX, -halfX, halfX, -halfX, halfX/2 + 20,0]
    // [0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,0.95,1]
    let inputRange = this.randomInputRange();
    let randomScale = this.randomScale();
    let scaleValue = this.state.stopScale ? {
      scale: this.state.moveX.interpolate({
        inputRange: inputRange,
        //outputRange: [1, 0.6, 0.8, 1, 0.6, 0.8, 1, 0.6, 0.8, 0.6, 1]})},
        outputRange: randomScale
      })
    } : {
        scale: this.state.scaleCongratulation.interpolate({
          inputRange: [0, 0.5, 1],
          //outputRange: [1, 0.6, 0.8, 1, 0.6, 0.8, 1, 0.6, 0.8, 0.6, 1]})},
          outputRange: [0, 0.5, 1]
        })
      }

    if (this.state.translateX.length > 0) {
      // console.log('this.state.moveX',this.state.translateX);
      let arr = [
        {
          translateY: this.state.moveX.interpolate({
            inputRange: inputRange,
            outputRange: this.state.translateY
          })
        },
        {
          translateX: this.state.moveX.interpolate({
            inputRange: inputRange,
            outputRange: this.state.translateX
          })
        },
        scaleValue,
      ]
      return arr;
    } else {
      return []
    }
  }

  /**
   * Function: Xoay dice roller xung quang trục x
   */
  handleTurnDiceRoller1() {
    let arr = [];
    // for(var i = 0; i < 1000; i++){
    //   arr.push({dx: -i, dy: 14})
    // }
    for (var i = 0; i < 900; i++) {
      arr.push({ dx: -i, dy: -180 })
    }
    let position = 0;
    this.timerId = setInterval(() => {
      for (var i = 0; i < 4; i++) {
        let handle = position < (arr.length - 1) ? arr[position] : undefined;
        if (!handle) {
          clearInterval(this.timerId);
          this.timerId = 0;
        }
        if (handle) {
          this.handlePressButton(handle)
        } else {
          this.handlePressButton({ dx: -170, dy: 0 });
        }
        position = position + 1;
      }
    }, 0);
  }

  handleTurnDiceRoller() {
    let arr = [];
    // for(var i = 0; i < 1000; i++){
    //   arr.push({dx: -i, dy: 14})
    // }
    for (var i = 0; i < 1000; i++) {
      arr.push({ dx: -i, dy: -180 })
    }
    let position = 0;
    this.timerId = setInterval(() => {
      for (var i = 0; i < 4; i++) {
        let handle = position < (arr.length - 1) ? arr[position] : undefined;
        if (!handle) {
          clearInterval(this.timerId);
          this.timerId = 0;
        }
        if (handle) {
          this.handlePressButton(handle)
        } else {
          this.handlePressButton({ dx: -170, dy: 0 });
        }
        position = position + 1;
      }
    }, 0);
  }

  handleShakeDiceRoller() {
    let arr = [];
    // for(var i = 0; i < 1000; i++){
    //   arr.push({dx: -i, dy: 14})
    // }
    for (var i = 0; i < 123; i++) {
      arr.push({ dx: -i, dy: -i })
    }
    for (var i = 123; i >= 0; i--) {
      arr.push({ dx: -i, dy: -i })
    }
    for (var i = 0; i < 123; i++) {
      arr.push({ dx: -i, dy: -i })
    }
    for (var i = 123; i >= 0; i--) {
      arr.push({ dx: -i, dy: -i })
    }
    let position = 0;
    this.timerId = setInterval(() => {
      for (var i = 0; i < 4; i++) {
        let handle = position < (arr.length - 1) ? arr[position] : undefined;
        if (!handle) {
          clearInterval(this.timerId);
          this.timerId = 0;
        }
        if (handle) {
          this.handlePressButton(handle)
        } else {
          this.handlePressButton({ dx: -170, dy: 0 });
        }
        position = position + 1;
      }
    }, 0);
  }


  handleSoundDiceRoller() {
    // Play some sound here
    if (this.state.stateMusic == 'playMusic') {
      this.musicDiceRoller = new Sound('so_ring01.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          // console.log(error)
        }
        if (this.musicDiceRoller) {
          this.musicDiceRoller.play((success) => {
            if (!success) {
              // console.log('Sound did not play')
            }
          })
        }
      })
    }
    // setTimeout(()=>{
    //   hello.stop();
    // },15000);
  }

  



  renderShadow() {
    return (
      <View
        ref={component => this.refViewShadow = component}
        style={[styles.rectangle, { backgroundColor: 'green', marginTop: 150 }]}
        {...this.panResponder.panHandlers}
      // backfaceVisibility={'hidden'}
      >
      </View>
    )
  }

  imageCongratulation(t){
    let redeemGift = this.state.redeemGift;
    let { wishes , gift } = redeemGift;
    let type = t;
    let urlImage = null;
    if(gift){
      type = gift.level;
      if(type == 'CHUOT_VANG'){
          return (
            <Image
                style={{width: 100, height: 100 }}
                source={require('./images/vang.png')}
            />
          )
        }else if(type == 'CHUOT_XAM'){
          return (
            <Image
                style={{width: 100, height: 100 }}
                source={require('./images/xam.png')}
            />
          )
        }else if(type == 'CHUOT_BAC'){
          return (
            <Image
                style={{width: 100, height: 100 }}
                source={require('./images/bac.png')}
            />
          )
        }else if(type == 'CHUOT_DONG'){
          return (
            <Image
                style={{width: 100, height: 100 }}
                source={require('./images/dong.png')}
            />
          )
        }else if(type == 'CHUOT_KIM_CUONG'){
          return (
            <Image
                style={{width: 100, height: 100 }}
                source={require('./images/bachkim.png')}
            />
          )
        }else{
          return null;
        }
      }else if(wishes){
          urlImage = wishes.image;
          return (
            <Animated.Image
                style={[{width: 100, height: 100 },{
                  transform: ([{ scale: this.state.scaleCong }])
                }]}
                source={{uri: urlImage}}
            />
          )
      }
  }

  /**
   * Chuyển màn hình chi tiết quà
   */

  onPressGiftDetail = () => {
    this.props.navigator.push({
        title: "Chi tiết quà",
        name: 'OHDiceRollerDetailGift',
        component: OHDiceRollerDetailGift,
        passProps: {
            parameters: {
                // itemData: item,
                // callbackHistory: this.reloadData
            }
        },
    });
  }
  /**
   * Hiệu ứng pháo hoa
  */

  renderCongratulations() {
    let { gamer_info = {} } = this.state.gamerInfo;
    let { name = '' } = gamer_info;
    let message = '';
    let { gift = null , wishes = null} = this.state.redeemGift;
    let image = this.imageCongratulation();
    if(gift){
      message = 'Gift';
    }else if(wishes){
      message = wishes.name;
    }
    if (this.state.darkBackground) {
      return (
        <ImageBackground
          style={{ width: '100%', height: '100%', backgroundColor: 'rgba(1,1,1,0.3)', position: 'absolute', justifyContent: 'center', alignItems: 'center' }}
          //source={{uri: 'https://i.pinimg.com/736x/cd/8f/7b/cd8f7bc84cc9fe27505dedae3a0d6ef6.jpg'}}
          source={require('./images/falling_firework.gif')}
        >
          <View style={{ width: '100%', height: '45%', justifyContent: 'center', alignItems: 'center' }}>
            <Image
              style={{ width: 300, height: 200 }}
              source={require('./images/happy_new_year.png')}
            >
            </Image>
            <Text style={{ fontSize: 13, color: 'white' }}>Chúc mừng <Text style={{fontWeight: 'bold', color:'#FFFF99'}}>{name}</Text> </Text>
            <Text style={{ fontSize: 13, color: 'white' }}>Bạn đã nhận được phần quà của DrOH</Text>
            <Text style={{ fontSize: 13, color: 'white' }}>Click vào hình ảnh bên dưới để biết thêm thông tin</Text>
            {/* <Text style={{ fontSize: 13, color: '#FFFF99' }}>{'Quà của tôi'}</Text> */}
          </View>
          <View style={{ width: '100%', height: '55%', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 20 }}>
            <View style={{flex: 1}}>
              <TouchableOpacity
                onPress={()=>{ this.onPressGiftDetail() }}
              >
                {image}
              </TouchableOpacity>
            </View>
            <View style={{flex: 1, justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => {
                this.overwriteNavBar();
                if (this.state.stateMusic == 'playMusic') {
                  if (this.musicDiceRoller) {
                    this.musicDiceRoller.stop();
                    this.musicDiceRoller = null;
                  }
                }
                if(this.state.stateBackground){
                  this.setState({ darkBackground: false, hideBoxAnimated: false,stateBackground: false }, ()=>{
                    this.inititalBox();
                  });
                }else{
                  this.setState({ darkBackground: false, hideBoxAnimated: false },()=>{
                    this.inititalBox();
                  });
                }
              }} style={{ width: 100, height: 50, borderRadius: 20, borderColor: '#FFFF99', borderWidth: 3, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#444444', fontWeight: 'bold' }}>Xác nhận</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ImageBackground>
      )
    } else {
      return null;
    }
  }

  pressPlayButton(){
    if (!this.pressedButton) {
      // console.log("pressedButton",this.pressedButton);
      // setTimeout(()=>{
      //   this.pressedButton = false;
      // },5000);
      this.pressedButton = true;
      //this.handleSoundDiceRoller();
      this.getSixFace();
      this.getRedeemGift();
      this.overwriteNavBarNotMenu();
      // this.randomZigZag(this.handleDiceRollerMove);
      //this.handleShakeDiceRoller();
    }
    //this.handlePressDemo();
  }

  playButton() {
    return (
      <TouchableOpacity onPress={this.pressPlayButton}
      >
        <Image
          style={{ width: 30, height: 30 }}
          source={require('./images/play.png')}
        />
      </TouchableOpacity>
    )
  }

  renderGroupButton() {
    let play = null;
    let { current_turn = ''} = this.state.gamerInfo;
    console.log("current_turn_render",this.state);
    if (current_turn > 0 && !this.pressedButton) {
      play = this.playButton();
    }
    return (
      <View style={{ flexDirection: 'row', paddingTop: 20, paddingRight: 20}}>
        {
          play
        }
        <TouchableOpacity onPress={() => {
          if (this.state.stateMusic == 'playMusic') {
            this.setState({ stateMusic: 'notPlayMusic' }, () => {
              if (this.musicDiceRoller) {
                this.musicDiceRoller.pause();
              }
            })
          } else {
            this.setState({ stateMusic: 'playMusic' }, () => {
              if (this.musicDiceRoller) {
                this.musicDiceRoller.play();
              }
            })
          }
        }}>
          {
            this.state.stateMusic == 'playMusic' ? (
              <Image
                style={{ width: 30, height: 30, marginLeft: 30 }}
                source={require('./images/music.png')}
              />
            ) : (
                <Image
                  style={{ width: 30, height: 30, marginLeft: 30 }}
                  source={require('./images/stop.png')}
                />
              )
          }
        </TouchableOpacity>
      </View>
    )
  }

  renderImageBackground() {
    let groupButton = null;
    let { current_turn = '' } = this.state.gamerInfo;
    if (!this.state.darkBackground) {
      groupButton = this.renderGroupButton();
    }
    return (
      <ImageBackground source={require("./images/image3.jpg")} style={{ width: '100%', height: '100%' }}>
        <View style={{ flex: 1, backgroundColor: 'transparent', alignItems: 'flex-end'}}>
          <View style={{flexDirection: 'row', width: '100%', justifyContent: 'space-between'}}>
            <Text style={{marginTop: 20, marginLeft: 25, fontSize: 27, fontWeight: 'bold', color: 'white'}}>{current_turn}</Text>
            {groupButton}
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: 'transparent', justifyContent: 'flex-end' }}>
        </View>
      </ImageBackground>
    )
  }

  renderBoxAnimated() {
    let transformTopZigzag = this.centerZigZag();
    return (
      <Animated.View style={[styles.container,
      // {
      //   top:this.state.moveX.interpolate({
      //   inputRange: [0, 0.2, 0.4, 0.6, 1],
      //   outputRange: [0, 100, 300, 400, 500],}),
      //   left:this.state.moveX.interpolate({
      //     inputRange: [0, 0.2, 0.4, 0.6, 1],
      //     outputRange: [WIDTH/2 - 50, WIDTH - 110, 10, WIDTH/2 - 50, 0],})
      // }
      {
        // top: this.state.moveX.interpolate({
        //   inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        //   outputRange: [0, 80, 160, 240, 80, 160, 400, 480, 400, 560, 560]}),
        // left: this.state.moveX.interpolate({
        //   inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        //   outputRange: [WIDTH/2 - 50, WIDTH - 110, 10, WIDTH - 110, 10, WIDTH -110, 10, WIDTH - 110, 10, WIDTH/2 - 50, WIDTH/2 - 50]}),
        // transform: [
        //   { scale: this.state.moveX.interpolate({
        //     inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        //     outputRange: [1, 0.3, 0.7, 1, 0.3, 0.7, 1, 0.3, 0.7, 0.5, 1]}), },
        //   { translateY: this.state.moveX.interpolate({
        //     inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        //     outputRange: [-halfY, -(halfY + 80) , -(halfY + 160), -(halfY + 240), -(halfY + 80), -(halfY + 160), -(halfY + 400), -(halfY + 480), -(halfY + 400), -(halfY + 560), -(halfY + 560)]})},
        //   { translateX: this.state.moveX.interpolate({
        //     inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        //     outputRange: [0, WIDTH - 110, 10, WIDTH - 110, 10, WIDTH -110, 10, WIDTH - 110, 10, WIDTH/2 - 50, WIDTH/2 - 50]})},
        // ],
        transform: transformTopZigzag
      },
      ]}>
        {/* {this.renderFront('#4c72e0')}
        {this.renderBack('#8697df')}
        {this.renderLeft('#b5bce2')}
        {this.renderRight('#e5afb9')}
        {this.renderTop('#de7c92')}
        {this.renderBottom('#d1426b')} */}
        {this.renderFront('white')}
        {this.renderBack('white')}
        {this.renderLeft('white')}
        {this.renderRight('white')}
        {this.renderTop('white')}
        {this.renderBottom('white')}
      </Animated.View>
    )
  }

  renderAnimated() {
    if (this.state.hideInitialScreen) {
      if (this.state.hideBoxAnimated) {
        return null;
      }
      return this.renderBoxAnimated();
    } else {
      return null
    }
  }

  renderInitialScreen() {
    if (!this.state.hideInitialScreen) {
      return (
        <View
          style={{ width: '100%', height: '100%', backgroundColor: 'rgba(1,1,1,0.3)', position: 'absolute', justifyContent: 'center', alignItems: 'center' }}
        //source={{uri: 'https://i.pinimg.com/736x/cd/8f/7b/cd8f7bc84cc9fe27505dedae3a0d6ef6.jpg'}}
        >
          <Image
            style={{ width: 150, height: 150 }}
            source={{ uri: 'https://cdn3.iconfinder.com/data/icons/glyph-hand-gestures/512/shake-512.png' }}
          >
          </Image>
          <Text style={{ color: 'white', marginVertical: 20 }}>Rung thiết bị hoặc nhấn nút play để lắc xúc xắc</Text>
          <TouchableOpacity onPress={() => {
            this.setState({ hideInitialScreen: true }, () => {
              this.inititalBox();
            })
          }} style={{ width: 100, height: 50, borderRadius: 20, borderColor: '#FFFF99', borderWidth: 3, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: '#444444', fontWeight: 'bold' }}>Xác nhận</Text>
          </TouchableOpacity>
        </View>
      )
    } else {
      return null
    }
  }

  renderFirework() {
    if (!this.state.hideFireWork) {
      return (
        <ImageBackground
          style={{ width: '100%', height: '100%', backgroundColor: 'rgba(1,1,1,0.3)', position: 'absolute', justifyContent: 'center', alignItems: 'center' }}
          source={require('./images/firework2.gif')}
        >

        </ImageBackground>
      )
    } else {
      return null;
    }
  }

  // render() {
  //   return !this.state.stateBackground ? (
  //     <OHView style={{
  //       width: '100%', height: '100%',
  //       //paddingHorizontal: 10, paddingVertical: 10, 
  //       //backgroundColor: 'orange'
  //     }}
  //       onLayout={(e) => {
  //         let width = e.nativeEvent.layout.width;
  //         let height = e.nativeEvent.layout.height;
  //         this.widthLayout = width;
  //         this.heightLayout = height;
  //       }}

  //     >
  //       {this.renderImageBackground()}
  //       {this.renderInitialScreen()}
  //       {this.renderFirework()}
  //       {this.renderCongratulations()}
  //       {this.renderAnimated()}
  //       {/* {this.renderModalCategory()} */}
  //     </OHView>
  //   ) : (
  //     <OHView style={{
  //       width: '100%', height: '100%',
  //       //paddingHorizontal: 10, paddingVertical: 10, 
  //       //backgroundColor: 'orange'
  //     }}
  //       onLayout={(e) => {
  //         let width = e.nativeEvent.layout.width;
  //         let height = e.nativeEvent.layout.height;
  //         this.widthLayout = width;
  //         this.heightLayout = height;
  //       }}
  //     >
  //       {this.renderImageBackground()}
  //       {this.renderCongratulations()}
  //     </OHView>
  //   );
  // }

  // ----------------------- DATA --------------------------------------

  /**
   * Lấy 6 mặt xúc xắc
  */
  
  getSixFace = () => {
    
    var url = OHConfig.ohDomainDiceRoller + "/dice/setting/list-six-face";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedSixFace(response) });
  };

  receivedSixFace(response){
    console.log('response_six_face',response);
    if (response.result == "true" && response.one_health_msg ) {
      let allData = response.one_health_msg;
      this.setState({sixFaceDiceRoller: allData})
    } else {
        
    }
  }

  /**
   * Nhận thông tin người chơi game
   */

  getGamer = () => {
    var url = OHConfig.ohDomainDiceRoller + "/dice/gamer";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedGamer(response) });
  };

  receivedGamer(response){
    console.log('response_gamer',response);
    if (response.result == "true" && response.one_health_msg ) {
      let allData = response.one_health_msg;
      this.setState({gamerInfo : allData}, ()=>{
        console.log("gamerInfo__",this.state)
      })
    } else {
        
    }
  }

  /**
   * Lấy phần quà hoặc lời chúc
   */

  getRedeemGift = () => {
    var url = OHConfig.ohDomainDiceRoller + "/dice/gamer/play-redeem-gift";
    var _body = {};
    OHModel.sendMsgToBackend(url, _body, "GET", (response) => { this.receivedRedeemGift(response) });
  };

  receivedRedeemGift(response){
    console.log('response_RedeemGift',response);
    if (response.result == "true" && response.one_health_msg ) {
      let allData = response.one_health_msg;
      this.setState({redeemGift: allData}, ()=>{
        this.randomZigZag(this.handleDiceRollerMove);
      })
    } else {
        
    }

    this.getGamer();
  }

  // ----------------------- FINISH DATA --------------------------------------

  render(){
    return(
      <OHView 
        key={this.state.keyOHView}
        style={{
          width: '100%', height: '100%',
        //paddingHorizontal: 10, paddingVertical: 10, 
        //backgroundColor: 'orange'
        }}
        onLayout={(e) => {
          let width = e.nativeEvent.layout.width;
          let height = e.nativeEvent.layout.height;
          this.widthLayout = width;
          this.heightLayout = height;
        }}

      >
        {this.renderImageBackground()}
        {this.renderInitialScreen()}
        {this.renderFirework()}
        {this.renderCongratulations()}
        {this.renderAnimated()}
        {/* {this.renderModalCategory()} */}
      </OHView>
    ) 
  }

  componentDidMount() {
    this.handlerShakeDevice();
    AsyncStorage.removeItem('dice_roller', () => {
      // console.log('finish_delete_dice_roller');
    });
    this.getData();
    //this.inititalBox();
    this.randomZigZag();
    AppState.addEventListener('change', this._handleAppStateChange);
    this.getSixFace();
    this.getGamer();
  }


  componentWillUnmount() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = 0;
    }
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = 0;
    }
    if (this.timer1) {
      clearTimeout(this.timer1);
      this.timer1 = 0;
    }
    if (this.timer2) {
      clearTimeout(this.timer2);
      this.timer2 = 0;
    }
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.musicDiceRoller) {
      this.musicDiceRoller.stop();
      this.musicDiceRoller = null;
    }
    AppState.removeEventListener('change', this._handleAppStateChange);
  }

}
