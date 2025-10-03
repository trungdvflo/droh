/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from "react";
import { AppRegistry, StyleSheet, Text, View } from "react-native";

import { OHReminderRoot } from "./Main/Reminder";
import OHHealthTrackingRoot from "./HealthTracking/OHHealthTrackingRoot";
import OHHealthTrackingUsersRoot from "./HealthTracking/OHHealthTrackingUsersRoot";
import OHHealthTrackingUsersMainRoot from "./HealthTracking/OHHealthTrackingUsersMainRoot";
import OHDrugRoot from "./Main/Drug/OHDrugRoot";
import OHDrugOrderDetailRoot from "./Main/Drug/OHDrugOrderDetailRoot";
import OHDRAIHealthTestingRoot from './Main/DRAI/OHDRAIHealthTestingRoot';
import OHApptHospitalRoot from "./ApptHospital/OHApptHospitalRoot";
import OHApptHospitalHistoryDetailRoot from "./ApptHospital/OHApptHospitalHistoryDetailRoot";
import OHSearchInsuranceRoot from '../screens/Main/SearchInsurance/OHSearchInsuranceRoot';
import OHApptHomeRoot from "./ApptHome/OHApptHomeRoot";
import OHApptHomeRatingRoot from "./ApptHome/OHApptHomeRatingRoot";
import OHApptHomeHistoryDetailRoot from "./ApptHome/OHApptHomeHistoryDetailRoot";
import OHCollectPaymentRoot from "./CollectPayment/OHCollectPaymentRoot";
import OHNumericalOrderRoot from "./NumericalOrder/OHNumericalOrderRoot";

var createReactClass = require("create-react-class");

var Index = createReactClass({
  render() {
    defdata = "";
    if (this.props.REACT_DEFAULT) {
      defdata = this.props.REACT_DEFAULT;
    }

    console.log(
      "current page " +
      this.props.REACT_COMPONENT +
      "; REACT_DEFAULT : " +
      this.props.REACT_DEFAULT
    );

    switch (this.props.REACT_COMPONENT) {
      case "OHAuthRoot": {
        var OHAuthRoot = require("./Authentication/OHAuthRoot");
        return (
          <OHAuthRoot
            ref="OHAuthRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHMainRoot": {
        var OHMainRoot = require("./Main/OHMainRoot");
        return (
          <OHMainRoot
            //ref="OHMainRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHVideoCall": {
        var OHVideoCall = require("./VideoCall/OHVideoCall");
        return (
          <OHVideoCall
            ref="OHVideoCall"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHIncomingCall": {
        var OHIncomingCall = require("./VideoCall/OHIncomingCall");
        return (
          <OHIncomingCall
            ref="OHIncomingCall"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHChatRoot": {
        var OHChatRoot = require("./Chat/OHChatRoot");
        return (
          <OHChatRoot
            ref="OHChatRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAppIntro": {
        var OHAppIntro = require("./AppIntro/OHAppIntro");
        return (
          <OHAppIntro
            ref="OHAppIntro"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHRatingRoot": {
        var OHRatingRoot = require("./RatingDoctor/OHRatingRoot");
        return (
          <OHRatingRoot
            ref="OHRatingRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAppointmentsRoot": {
        var OHAppointmentsRoot = require("./Appointments/OHAppointmentsRoot");
        return (
          <OHAppointmentsRoot
            ref="OHAppointmentsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNewsFeedDetailsRoot": {
        var OHNewsFeedDetailsRoot = require("./Main/SocialNetwork/DetailsPost/OHNewsFeedDetailsRoot");
        return (
          <OHNewsFeedDetailsRoot
            ref="OHNewsFeedDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSocialNetworkWebviewRoot": {
        var OHSocialNetworkWebviewRoot = require("./Main/SocialNetwork/Webview/OHSocialNetworkWebviewRoot");
        return (
          <OHSocialNetworkWebviewRoot
            ref="OHSocialNetworkWebviewRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSocialNetworkViewPhoto": {
        var OHSocialNetworkViewPhoto = require("./Main/SocialNetwork/Photo/OHSocialNetworkViewPhoto");
        return (
          <OHSocialNetworkViewPhoto
            ref="OHSocialNetworkViewPhoto"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSocialNetworkPostRoot": {
        var OHSocialNetworkPostRoot = require("./Main/SocialNetwork/Post/OHSocialNetworkPostRoot");
        return (
          <OHSocialNetworkPostRoot
            ref="OHSocialNetworkPostRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSocialNetworkFollowRoot": {
        var OHSocialNetworkFollowRoot = require("./Main/SocialNetwork/Follow/OHSocialNetworkFollowRoot");
        return (
          <OHSocialNetworkFollowRoot
            ref="OHSocialNetworkFollowRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountUserInfoRoot": {
        var OHAccountUserInfoRoot = require("./Main/Account/OHAccountUserInfoRoot");
        return (
          <OHAccountUserInfoRoot
            ref="OHAccountUserInfoRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSocialNetworkHashtagRoot": {
        var OHSocialNetworkHashtagRoot = require("./Main/SocialNetwork/Search/OHSocialNetworkHashtagRoot");
        return (
          <OHSocialNetworkHashtagRoot
            ref="OHSocialNetworkHashtagRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHMyHealthChatHisRoot": {
        var OHMyHealthChatHisRoot = require("./Main/MyHealth/OHMyHealthChatHisRoot");
        return (
          <OHMyHealthChatHisRoot
            ref="OHMyHealthChatHisRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNewsFeedListProfileRoot": {
        var OHNewsFeedListProfileRoot = require("./Main/SocialNetwork/ListProfile/OHNewsFeedListProfileRoot");
        return (
          <OHNewsFeedListProfileRoot
            ref="OHNewsFeedListProfileRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHServicesRoot": {
        var OHServicesRoot = require("./Main/Services/OHServicesRoot");
        return (
          <OHServicesRoot
            ref="OHServicesRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHHomeRoot": {
        var OHHomeRoot = require("./Main/Home/OHHomeRoot");
        return (
          <OHHomeRoot
            ref="OHHomeRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAboutRoot": {
        var OHAboutRoot = require("./Main/Home/OHAboutRoot");
        return (
          <OHAboutRoot
            ref="OHAboutRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHMedicalRoot": {
        var OHMedicalRoot = require("./Medical/OHMedicalRoot");
        return (
          <OHMedicalRoot
            ref="OHMedicalRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHMedicalRecordRoot": {
        var OHMedicalRoot = require("./MedicalRecord/OHMedicalRecordRoot");
        return (
          <OHMedicalRoot
            ref="OHMedicalRecordRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHDiceRollerRoot": {
        var OHDiceRollerRoot = require("./DiceRoller/OHDiceRollerRoot");
        return (
          <OHDiceRollerRoot
            ref="OHDiceRollerRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNewFeedRoot": {
        var OHNewFeedRoot = require("./Main/NewFeed/OHNewFeedRoot");
        return (
          <OHNewFeedRoot
            ref="OHNewFeedRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNotiRoot": {
        var OHNotiRoot = require("./Main/Noti/OHNotiRoot");
        return (
          <OHNotiRoot
            ref="OHNotiRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAppointmentDetailRoot": {
        var OHAppointmentDetailRoot = require("./Appointments/OHAppointmentDetailRoot");
        return (
          <OHAppointmentDetailRoot
            ref="OHAppointmentDetailRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHPrescriptionDetailsRoot": {
        var OHPrescriptionDetailsRoot = require("./Medical/Prescription/OHPrescriptionDetailsRoot");
        return (
          <OHPrescriptionDetailsRoot
            ref="OHPrescriptionDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSubclinicalDetailsRoot": {
        var OHSubclinicalDetailsRoot = require("./Medical/Subclinical/OHSubclinicalDetailsRoot");
        return (
          <OHSubclinicalDetailsRoot
            ref="OHSubclinicalDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHServicesBagDetailsRoot": {
        var OHServicesBagDetailsRoot = require("./Main/Services/OHServicesBagDetailsRoot");
        return (
          <OHServicesBagDetailsRoot
            ref="OHServicesBagDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNotiDetailsRoot": {
        var OHNotiDetailsRoot = require("./Main/Noti/OHNotiDetailsRoot");
        return (
          <OHNotiDetailsRoot
            ref="OHNotiDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNewFeedDetailsRoot": {
        var OHNewFeedDetailsRoot = require("./Main/NewFeed/OHNewFeedDetailsRoot");
        return (
          <OHNewFeedDetailsRoot
            ref="OHNewFeedDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountPayHisDetailsRoot": {
        var OHAccountPayHisDetailsRoot = require("./Main/Account/OHAccountPayHisDetailsRoot");
        return (
          <OHAccountPayHisDetailsRoot
            ref="OHAccountPayHisDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "QRCodeRoot": {
        var QRCodeRoot = require("./QRCode/QRCodeRoot");
        return (
          <QRCodeRoot
            ref="QRCodeRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHPaymentRoot": {
        var OHPaymentRoot = require("./Payment/OHPaymentRoot");
        return (
          <OHPaymentRoot
            ref="OHPaymentRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHPromotionRoot": {
        var OHPromotionRoot = require("./Promotion/OHPromotionRoot");
        return (
          <OHPromotionRoot
            ref="OHPromotionRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHMyHealthRoot": {
        var OHMyHealthRoot = require("./Main/MyHealth/OHMyHealthRoot");
        return (
          <OHMyHealthRoot
            ref="OHMyHealthRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountPayHisRoot": {
        var OHAccountPayHisRoot = require("./Main/Account/OHAccountPayHisRoot");
        return (
          <OHAccountPayHisRoot
            ref="OHAccountPayHisRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHLockScreenRoot": {
        var OHLockScreenRoot = require("./LockScreen/OHLockScreenRoot");
        return (
          <OHLockScreenRoot
            ref="OHLockScreenRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountNotiConfigRoot": {
        var OHAccountNotiConfigRoot = require("./Main/Account/OHAccountNotiConfigRoot");
        return (
          <OHAccountNotiConfigRoot
            ref="OHAccountNotiConfigRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountChangePassRoot": {
        var OHAccountChangePassRoot = require("./Main/Account/OHAccountChangePassRoot");
        return (
          <OHAccountChangePassRoot
            ref="OHAccountChangePassRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountReportRoot": {
        var OHAccountReportRoot = require("./Main/Account/OHAccountReportRoot");
        return (
          <OHAccountReportRoot
            ref="OHAccountReportRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSpecialtyIntroductionRoot": {
        var OHSpecialtyIntroductionRoot = require("./Main/Home/OHSpecialtyIntroductionRoot");
        return (
          <OHSpecialtyIntroductionRoot
            ref="OHSpecialtyIntroductionRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountPromotionHisRoot": {
        var OHAccountPromotionHisRoot = require("./Main/Account/OHAccountPromotionHisRoot");
        return (
          <OHAccountPromotionHisRoot
            ref="OHAccountPromotionHisRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHSocialNetworkProfileRoot": {
        var OHSocialNetworkProfileRoot = require("./Main/SocialNetwork/Profile/OHSocialNetworkProfileRoot");
        return (
          <OHSocialNetworkProfileRoot
            ref="OHSocialNetworkProfileRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNotiWebviewRoot": {
        var OHNotiWebviewRoot = require("./Main/Noti/OHNotiWebviewRoot");
        return (
          <OHNotiWebviewRoot
            ref="OHNotiWebviewRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHReminderRoot": {
        return (
          <OHReminderRoot
            ref="OHReminderRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHAccountRelativeRoot": {
        var OHAccountRelativeRoot = require("./Main/Account/OHAccountRelativeRoot");
        return (
          <OHAccountRelativeRoot
            ref="OHAccountRelativeRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHHealthTrackingRoot": {
        return (
          <OHHealthTrackingRoot
            ref="OHHealthTrackingRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHHealthTrackingUsersRoot": {
        return (
          <OHHealthTrackingUsersRoot
            ref="OHHealthTrackingUsersRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHHealthTrackingUsersMainRoot": {
        return (
          <OHHealthTrackingUsersMainRoot
            ref="OHHealthTrackingUsersMainRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHDrugRoot": {
        return (
          <OHDrugRoot
            ref="OHDrugRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHDrugOrderDetailRoot": {
        return (
          <OHDrugOrderDetailRoot
            ref="OHDrugOrderDetailRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHDRAIHealthTestingRoot": {
        return (
          <OHDRAIHealthTestingRoot
            ref="OHDRAIHealthTestingRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHApptHospitalRoot": {
        return (
          <OHApptHospitalRoot
            ref="OHApptHospitalRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHApptHomeRoot": {
        return (
          <OHApptHomeRoot
            ref="OHApptHomeRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHApptHomeRatingRoot": {
        return (
          <OHApptHomeRatingRoot
            ref="OHApptHomeRatingRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHApptHomeHistoryDetailRoot": {
        return (
          <OHApptHomeHistoryDetailRoot
            ref="OHApptHomeHistoryDetailRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHCollectPaymentRoot": {
        return (
          <OHCollectPaymentRoot
            ref="OHCollectPaymentRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHNumericalOrderRoot": {
        return (
          <OHNumericalOrderRoot
            ref="OHNumericalOrderRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHApptHospitalHistoryDetailRoot": {
        return (
          <OHApptHospitalHistoryDetailRoot
            ref="OHApptHospitalHistoryDetailRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHFoundationRoot": {
        var OHFoundationRoot = require("./Foundation/OHFoundationRoot");
        return (
          <OHFoundationRoot
            ref="OHFoundationRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHLixiRoot": {
        var OHLixiRoot = require("./Lixi/OHLixiRoot");
        return (
          <OHLixiRoot
            ref="OHLixiRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHLixiRootReceive": {
        var OHLixiRootReceive = require("./Lixi/OHLixiRootReceive");
        return (
          <OHLixiRootReceive
            ref="OHLixiRootReceive"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHServicesDetailsRoot": {
        var OHServicesDetailsRoot = require("./Main/Services/OHServicesDetailsRoot");
        return (
          <OHServicesDetailsRoot
            ref="OHServicesDetailsRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHHomeListDortorRoot": {
        var OHHomeListDortorRoot = require("./Main/Home/OHHomeListDortorRoot");
        return (
          <OHHomeListDortorRoot
            ref="OHHomeListDortorRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case "OHPaymentWebViewRoot": {
        var OHPaymentWebViewRoot = require("./Payment/OHPaymentWebViewRoot");
        return (
          <OHPaymentWebViewRoot
            ref="OHPaymentWebViewRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      case 'OHSearchInsuranceRoot':
        {
          return <OHSearchInsuranceRoot ref="OHSearchInsuranceRoot" REACT_DEFAULT={defdata} REACT_BROADCAST={""} />;
        }

      case "OHApptHospitalUserRoot": {
        var OHApptHospitalUserRoot = require("../screens/ApptHospital/OHApptHospitalUserRoot");
        return (
          <OHApptHospitalUserRoot
            ref="OHApptHospitalUserRoot"
            REACT_DEFAULT={defdata}
            REACT_BROADCAST={""}
          />
        );
      }

      default: {
        return <View />;
      }
    }
  }
});

const styles = StyleSheet.create({});

module.exports = Index;
AppRegistry.registerComponent("Index", () => Index);
