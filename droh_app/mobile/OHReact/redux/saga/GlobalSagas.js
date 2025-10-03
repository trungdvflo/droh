import { call, put, all, select, take, fork, spawn, takeEvery, takeLatest, throttle } from "redux-saga/effects";
//import { Save, DateManager } from '../../common/index';
import { sendMsgToBackend } from "./GlobalApi";

function* setStateGlobalSaga(ret) {
  console.log("setStateGlobalSaga__", ret);
  if (ret.hasOwnProperty("data")) {
    yield put({
      type: "setStateGlobalAction",
      data: ret.data
    });
  }
  if (ret.hasOwnProperty("callback")) {
    if (typeof ret.callback === "function") {
      yield ret.callback();
    }
  }
}

function* sendMsgToBackendGlobalSaga(ret) {
  console.log("[Saga] retData", ret);
  const data = ret.data;
  const { response, error } = yield call(
    sendMsgToBackend,
    data.url,
    data.ohmsg,
    data.type
  );
  if (response) {
    if (ret.hasOwnProperty("onDataReceived")) {
      if (typeof ret.onDataReceived === "function") {
        console.log("[Saga]_response", response);
        if (response.hasOwnProperty("error")) {
          const { error } = response;
          if (error !== null) {
            // if (error.hasOwnProperty("status") && error.status === 400) {
            //   let retError = { data: { tokenNotFound: true } };
            //   //alert("Vì lý do bảo mật vui lòng đăng nhập lại");
            //   yield setStateGlobalSaga(retError);
            // } else 
            if (error.hasOwnProperty("code") && error.code === "007") {
              console.log("code_____global", response);
              let retError = { data: { tokenNotFound: true } };
              yield setStateGlobalSaga(retError);
            }
          }
        }
        yield call(ret.onDataReceived,response);
      }
    }
  } else {
    if (ret.hasOwnProperty("onError")) {
      if (typeof ret.onError === "function") {
        yield call(ret.onError,error);
      }
    }
  }
}

export function* setStateGlobalSagas() {
  yield takeLatest("setStateGlobalSaga", setStateGlobalSaga);
}

export function* sendMsgToBackendGlobalSagas() {
  yield takeEvery("sendMsgToBackendGlobalSaga", sendMsgToBackendGlobalSaga);
}
