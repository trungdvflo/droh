/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
  AppRegistry,
  StyleSheet,
  Text,
  View
} from 'react-native';

import OHHealthTrackingUsersRoot from './HealthTracking/OHHealthTrackingUsersRoot';
import OHHealthTrackingUsersMainRoot from './HealthTracking/OHHealthTrackingUsersMainRoot';

var createReactClass = require('create-react-class');

var Index = createReactClass({

  render() {
      defdata = '';
      if (this.props.REACT_DEFAULT) {
          defdata = this.props.REACT_DEFAULT;
      }

      console.log("current page " + this.props.REACT_COMPONENT + "; REACT_DEFAULT : " + this.props.REACT_DEFAULT);

      switch (this.props.REACT_COMPONENT) {
          case 'OHAuthRoot':
          {
              var OHAuthRoot = require('./Authentication/OHAuthRoot');
              return <OHAuthRoot ref="OHAuthRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHMainRoot':
          {
              var OHMainRoot = require('./Main/OHMainRoot');
              return <OHMainRoot ref="OHMainRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHDoctorWaitComfirm':
          {
          var OHDoctorWaitComfirm = require('./Authentication/OHDoctorWaitComfirm');
          return <OHDoctorWaitComfirm ref="OHDoctorWaitComfirm" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHRegisterDoctorStepOne':
          {
          var OHRegisterDoctorStepOne = require('./Authentication/RegisterInfoDoctor/OHRegisterDoctorStepOne');
          return <OHRegisterDoctorStepOne ref="OHRegisterDoctorStepOne" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHAuthPassword':
          {
          var OHAuthPassword = require('./Authentication/OHAuthPassword');
          return <OHAuthPassword ref="OHAuthPassword" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHVideoCall':
          {
              var OHVideoCall = require('./VideoCall/OHVideoCall');
              return <OHVideoCall ref="OHVideoCall" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHIncomingCall':
          {
              var OHIncomingCall = require('./VideoCall/OHIncomingCall');
              return <OHIncomingCall ref="OHIncomingCall" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHChatRoot':
          {
              var OHChatRoot = require('./Chat/OHChatRoot');
              return <OHChatRoot ref="OHChatRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHMedicalRoot':
          {
              var OHMedicalRoot = require('./Medical/OHMedicalRoot');
              return <OHMedicalRoot ref="OHMedicalRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHAppIntro':
          {
              var OHAppIntro = require('./AppIntro/OHAppIntro');
              return <OHAppIntro ref="OHAppIntro" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHRatingRoot':
          {
              var OHRatingRoot = require('./Rating/OHRatingRoot');
              return <OHRatingRoot ref="OHRatingRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHNewsFeedDetailsRoot':
          {
              var OHNewsFeedDetailsRoot = require('./Main/SocialNetwork/DetailsPost/OHNewsFeedDetailsRoot');
              return <OHNewsFeedDetailsRoot ref="OHNewsFeedDetailsRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHSocialNetworkWebviewRoot':
          {
              var OHSocialNetworkWebviewRoot = require('./Main/SocialNetwork/Webview/OHSocialNetworkWebviewRoot');
              return <OHSocialNetworkWebviewRoot ref="OHSocialNetworkWebviewRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHSocialNetworkViewPhoto':
          {
              var OHSocialNetworkViewPhoto = require('./Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto');
              return <OHSocialNetworkViewPhoto ref="OHSocialNetworkViewPhoto" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHSocialNetworkPostRoot':
          {
              var OHSocialNetworkPostRoot = require('./Main/SocialNetwork/Post/OHSocialNetworkPostRoot');
              return <OHSocialNetworkPostRoot ref="OHSocialNetworkPostRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHSocialNetworkFollowRoot':
          {
              var OHSocialNetworkFollowRoot = require('./Main/SocialNetwork/Follow/OHSocialNetworkFollowRoot');
              return <OHSocialNetworkFollowRoot ref="OHSocialNetworkFollowRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHAccountUserInfoRoot':
          {
              var OHAccountUserInfoRoot = require('./Main/Account/OHAccountUserInfoRoot');
              return <OHAccountUserInfoRoot ref="OHAccountUserInfoRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHSocialNetworkHashtagRoot':
          {
              var OHSocialNetworkHashtagRoot = require('./Main/SocialNetwork/Search/OHSocialNetworkHashtagRoot');
              return <OHSocialNetworkHashtagRoot ref="OHSocialNetworkHashtagRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHSocialNetworkProfileRoot':
          {
              var OHSocialNetworkProfileRoot = require('./Main/SocialNetwork/Profile/OHSocialNetworkProfileRoot');
              return <OHSocialNetworkProfileRoot ref="OHSocialNetworkProfileRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHVideoCallTabRoot':
          {
              var OHVideoCallTabRoot = require('./Main/OHVideoCallTab/OHVideoCallTabRoot');
              return <OHVideoCallTabRoot ref="OHVideoCallTabRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }
          
          case 'OHHealthTrackingUsersRoot':
          {
              return <OHHealthTrackingUsersRoot ref="OHHealthTrackingUsersRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          case 'OHHealthTrackingUsersMainRoot':
          {
              return <OHHealthTrackingUsersMainRoot ref="OHHealthTrackingUsersMainRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""}/>;
          }

          default :
          {
              return <View/>;
          }

      }
  },


});

const styles = StyleSheet.create({

});

module.exports = Index;
AppRegistry.registerComponent('Index', () => Index);
