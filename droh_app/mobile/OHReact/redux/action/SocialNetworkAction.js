let actions = {
  setStateSaga: (data,callback)=>({
    type: "setStateSaga",
    data: data,
    callback: callback
  }),
  setStateAction: (data,callback)=>({
    type: "setStateAction",
    data: data,
    callback: callback
  }),
  getAsyncStorageSaga: (data,callback)=>({
    type: "getAsyncStorageSaga",
    data: data,
    callback: callback
  }),
  setAsyncStorageSaga: (data,callback)=>({
    type: "setAsyncStorageSaga",
    data: data,
    callback: callback
  }),
  sendMsgToBackendSaga: (data,onDataReceived, onError)=>({
    type: "sendMsgToBackendSaga",
    data: data,
    onDataReceived: onDataReceived,
    onError: onError
  }),
  delImageSuggestSaga: () => ({
    type: "delImageSuggestSaga",
  })
}

export default actions;
