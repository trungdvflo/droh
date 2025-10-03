/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions,
  Slider,
  Alert
} from 'react-native';

import { Container, Header, Title, Content, Button, Item, Label, Input, Body, Left, Right, Icon, Form, Text, Spinner } from 'native-base';

import OHReactToNative from '../../native/OHReactToNative';
import OHModel from '../../controls/OHModel';
import OHConfig from '../../controls/OHConfig';
import OHContext from '../../controls/OHContext';
import OHNavigation from '../../controls/OHNavigation';
import TimerMixin from 'react-timer-mixin';

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

const img_speaker = require('../../image/audioplay/ui_speaker.png');
const img_pause = require('../../image/audioplay/ui_pause.png');
const img_play = require('../../image/audioplay/ui_play.png');
const img_playjumpleft = require('../../image/audioplay/ui_playjumpleft.png');
const img_playjumpright = require('../../image/audioplay/ui_playjumpright.png');

import Sound from 'react-native-sound';
// import AudioRecord from 'react-native-audio-record';

var Me = null;

export default class OHVoiceRecordingPlay extends React.Component{

    static navigationOptions = props => ({
        title:props.navigation.state.params.title,
    })

    constructor(){
        super();
        this.state = {
            playState:'paused', //playing, paused
            playSeconds:0,
            duration:0,
            audioFile: ''
        }
        this.sliderEditing = false;
        Me = this;
    }

    componentDidMount(){
        this.load();
        this.timeout = setInterval(() => {
            if(this.sound && this.sound.isLoaded() && this.state.playState == 'playing' && !this.sliderEditing){
                this.sound.getCurrentTime((seconds, isPlaying) => {
                    this.setState({playSeconds:seconds});
                })
            }
        }, 100);

    }
    componentWillUnmount(){
        if(this.sound){
            this.sound.release();
            this.sound = null;
        }
        if(this.timeout){
            clearInterval(this.timeout);
        }
    }

    onSliderEditStart = () => {
        this.sliderEditing = true;
    }

    onSliderEditEnd = () => {
        this.sliderEditing = false;
    }

    onSliderEditing = value => {
        if(this.sound){
            this.sound.setCurrentTime(value);
            this.setState({playSeconds:value});
        }
    }

    stopAudio() {
        this.pause();
    }

    setAudioFile(audioFile) {
        this.setState({
            audioFile: audioFile,
        }, () => {
            this.load();
        })
    }

    load() {
        if(!this.sound) {
            // let filepath = "https://dev-mobile.onehealth.vn/audio/heniken.wav";
            if(Me.state.audioFile != null && Me.state.audioFile != "") {
                Me.sound = new Sound(Me.state.audioFile, '', (error) => {
                    if (error) {
                        console.log('failed to load the sound', error);
                        Alert.alert('Notice', 'audio file error. (Error code : 1)');
                        Me.setState({playState:'paused'});
                    } else {
                        if(Me.sound) {

                          if(Platform.OS === 'ios') {
                              Me.sound.setCategory('Playback', true)
                          }

                          Me.setState({playState:'paused', duration: Me.sound.getDuration()});
                          // Me.sound.play(Me.playComplete);
                        }
                    }
                });
            }
        }
    }

    play() {
        if(this.sound) {
            this.sound.play(this.playComplete);
            this.setState({playState:'playing'});
        } else {
            // const filepath = this.props.navigation.state.params.filepath;
            // let filepath = await AudioRecord.stop();
            // let filepath = "https://dev-mobile.onehealth.vn/audio/heniken.wav";
            console.log('audioFile', Me.state.audioFile);
            // this.setState({ audioFile });
            console.log('[Play]', Me.state.audioFile);

            if(Me.state.audioFile != null && Me.state.audioFile != "") {
                Me.sound = new Sound(Me.state.audioFile, '', (error) => {
                    if (error) {
                        console.log('failed to load the sound', error);
                        Alert.alert('Notice', 'audio file error. (Error code : 1)');
                        Me.setState({playState:'paused'});
                    } else {
                        if(Me.sound) {

                          if(Platform.OS === 'ios') {
                              Me.sound.setCategory('Playback', true)
                          }

                          Me.setState({playState:'playing', duration: Me.sound.getDuration()});
                          Me.sound.play(Me.playComplete);
                        }
                    }
                });
            }
        }
    }

    playComplete = (success) => {
        if(this.sound){
            if (success) {
                console.log('successfully finished playing');
            } else {
                console.log('playback failed due to audio decoding errors');
                Alert.alert('Notice', 'audio file error. (Error code : 2)');
            }
            this.setState({playState:'paused', playSeconds:0});
            this.sound.setCurrentTime(0);
        }
    }

    pause() {
        if(Me.sound){
            Me.sound.pause();
        }
        Me.setState({playState:'paused'});
    }

    jumpPrev15Seconds = () => {this.jumpSeconds(-15);}
    jumpNext15Seconds = () => {this.jumpSeconds(15);}
    jumpSeconds = (secsDelta) => {
        if(this.sound){
            this.sound.getCurrentTime((secs, isPlaying) => {
                let nextSecs = secs + secsDelta;
                if(nextSecs < 0) nextSecs = 0;
                else if(nextSecs > this.state.duration) nextSecs = this.state.duration;
                this.sound.setCurrentTime(nextSecs);
                this.setState({playSeconds:nextSecs});
            })
        }
    }

    getAudioTimeString(seconds){
        const h = parseInt(seconds/(60*60));
        const m = parseInt(seconds%(60*60)/60);
        const s = parseInt(seconds%60);

        return ((h<10?'0'+h:h) + ':' + (m<10?'0'+m:m) + ':' + (s<10?'0'+s:s));
    }

    onPressReRecording() {
        this.props.onReRecording();
    }

    renderButton(){
        var text = "THU ÂM LẠI";
        var colorText = "gray";
        return(<View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20}}>
                  <TouchableOpacity onPress={() => this.onPressReRecording()} style={{height: 40, width: 100, borderWidth: 1, marginLeft: 5, borderColor: colorText, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <Text style={{color: colorText}}>{text}</Text>
                  </TouchableOpacity>
              </View>);
    }

    render(){

        const currentTimeString = this.getAudioTimeString(this.state.playSeconds);
        const durationString = this.getAudioTimeString(this.state.duration);

        return (
            <View style={{width: (this.props.reRecording) ? widthScreen - OHConfig.marginHorizontalApp * 2 : widthScreen, justifyContent:'center'}}>
                <View style={{width: (this.props.reRecording) ? widthScreen - OHConfig.marginHorizontalApp * 2 : widthScreen, justifyContent:'center', backgroundColor:'#0080FF'}}>
                    <View style={{flexDirection:'row', justifyContent:'center', marginVertical:15}}>
                        <TouchableOpacity onPress={this.jumpPrev15Seconds} style={{justifyContent:'center'}}>
                            <Image source={img_playjumpleft} style={{width:30, height:30}}/>
                            <Text style={{position:'absolute', alignSelf:'center', marginTop:1, color:'white', fontSize:12}}>15</Text>
                        </TouchableOpacity>
                        {this.state.playState == 'playing' &&
                        <TouchableOpacity onPress={this.pause} style={{marginHorizontal:20}}>
                            <Image source={img_pause} style={{width:30, height:30}}/>
                        </TouchableOpacity>}
                        {this.state.playState == 'paused' &&
                        <TouchableOpacity onPress={this.play} style={{marginHorizontal:20}}>
                            <Image source={img_play} style={{width:30, height:30}}/>
                        </TouchableOpacity>}
                        <TouchableOpacity onPress={this.jumpNext15Seconds} style={{justifyContent:'center'}}>
                            <Image source={img_playjumpright} style={{width:30, height:30}}/>
                            <Text style={{position:'absolute', alignSelf:'center', marginTop:1, color:'white', fontSize:12}}>15</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{marginVertical:15, marginHorizontal:15, flexDirection:'row'}}>
                        <Text style={{color:'white', alignSelf:'center'}}>{currentTimeString}</Text>
                        <Slider
                            onTouchStart={this.onSliderEditStart}
                            // onTouchMove={() => console.log('onTouchMove')}
                            onTouchEnd={this.onSliderEditEnd}
                            // onTouchEndCapture={() => console.log('onTouchEndCapture')}
                            // onTouchCancel={() => console.log('onTouchCancel')}
                            onValueChange={this.onSliderEditing}
                            value={this.state.playSeconds} maximumValue={this.state.duration} maximumTrackTintColor='white' minimumTrackTintColor='white' thumbTintColor='white'
                            style={{flex:1, alignSelf:'center', marginHorizontal:Platform.select({ios:5})}}/>
                        <Text style={{color:'white', alignSelf:'center'}}>{durationString}</Text>
                    </View>
                </View>
                {
                    (this.props.reRecording != null && this.props.reRecording) ? this.renderButton() : null
                }
            </View>
        )
    }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  containerSub: {
    width: widthScreen - OHConfig.marginHorizontalApp * 2,
    paddingVertical: 10,
    borderRadius: 7,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "white",
  },
});
