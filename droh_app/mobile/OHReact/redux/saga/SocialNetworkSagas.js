import { call, put, all, select, takeEvery, takeLatest, throttle } from 'redux-saga/effects'
//import { Save, DateManager } from '../../common/index';
import {
    // initialization,
    // loadAccount,
    // loadCategory,
    // saveAccount,
    // arrangeHomeData,
    // arrangeChartData,
    concatDataNewsFeed,
    isNetworkConnected,
    initDataNewsFeed,
    checkID,
    getSocialNetworkCache,
    setSocialNetworkCache,
    getAsyncStorage,
    setAsyncStorage,
    sendMsgToBackend,
} from './SocialNetworkApi';

function* setStateSaga(ret) {
  console.log("setStateSaga__",ret);
  if(ret.hasOwnProperty('data')){
    yield put({
      type: 'setStateAction',
      data: ret.data,
    });
  }
  if(ret.hasOwnProperty('callback')){
    if(typeof(ret.callback) === 'function'){
        yield ret.callback();
    }
  }
}

function* getAsyncStorageSaga(ret) {
  const { response, error } = yield call(getAsyncStorage,ret.data);
  if(response){
    const asyncStorageData = response;
    if(asyncStorageData && ret.hasOwnProperty('callback')){
      if(typeof(ret.callback) === 'function'){
          yield ret.callback(asyncStorageData);
      }
    }
  }
}

function* setAsyncStorageSaga(ret) {
  const { response, error } = yield call(setAsyncStorage,ret.data);
  if(response){
    if(ret.hasOwnProperty('callback')){
      if(typeof(ret.callback) === 'function'){
          yield ret.callback();
      }
    }
  }
}

function* sendMsgToBackendSaga(ret) {
  const data = ret.data;
  const { response, error } = yield call(sendMsgToBackend,data.url,data.ohmsg,data.type);
  if(response){
    if(ret.hasOwnProperty('onDataReceived')){
      if(typeof(ret.onDataReceived) === 'function'){
          console.log("sendMsgToBackendSaga_____",response);
          if(response.hasOwnProperty("error")){
            const {error} = response;
            if(error.hasOwnProperty("status") && error.status === 400){
              //alert("Vì lý do bảo mật vui lòng đăng nhập lại");
              let retError = {data: {tokenNotFound: true}}
              yield setStateSaga(retError);
            }
          }
          yield call(ret.onDataReceived,response);
      }
    }
  }else{
    if(ret.hasOwnProperty('onError')){
      if(typeof(ret.onError) === 'function'){
          yield call(ret.onError,error);
      }
    }
  }
}

function* delImageSuggestSaga(ret) {
  const getDataNewsFeed = state => state.SocialNetworkReducer.dataNewsFeed
  const dataNewsFeed = yield select(getDataNewsFeed);

  const newValue = dataNewsFeed.map(x => {
    if(x.type == "profile"){
      x.type = "profile_hidePictures"
    }
    return x;
  });

  yield put({
    type: 'setStateAction',
    data: {dataNewsFeed: newValue},
  });
}

export function* setStateSagas() {
  yield takeLatest("setStateSaga", setStateSaga);
}

export function* getAsyncStorageSagas() {
  yield takeLatest("getAsyncStorageSaga", getAsyncStorageSaga);
}

export function* setAsyncStorageSagas() {
  yield takeLatest("setAsyncStorageSaga", setAsyncStorageSaga);
}

export function* sendMsgToBackendSagas() {
  yield throttle(1000, 'sendMsgToBackendSaga', sendMsgToBackendSaga)
}

export function* delImageSuggestSagas() {
  yield takeLatest("delImageSuggestSaga", delImageSuggestSaga);
}
