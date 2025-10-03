import { call, put, all, takeEvery } from 'redux-saga/effects'

import {
  saveAccountSagas,
  initializationDataSagas,
  sendMsgToBackendListNewsfeedSagas,
  //setDataNewsFeedSagas
} from './dataSagas';

import {
  setStateSagas,
  getAsyncStorageSagas,
  setAsyncStorageSagas,
  sendMsgToBackendSagas,
  delImageSuggestSagas
} from './SocialNetworkSagas';

import {
  sendMsgToBackendGlobalSagas,
  setStateGlobalSagas
} from "./GlobalSagas";

import {
  setStateHealthTrackingBadge
} from './HealthTrackingSagas';

function* saga() {
  yield all([
    call(setStateSagas),
    call(setStateGlobalSagas),
    call(getAsyncStorageSagas),
    call(setAsyncStorageSagas),
    call(sendMsgToBackendSagas),
    call(sendMsgToBackendGlobalSagas),
    call(setStateHealthTrackingBadge),
    call(delImageSuggestSagas)
  ])
}

export default saga;
