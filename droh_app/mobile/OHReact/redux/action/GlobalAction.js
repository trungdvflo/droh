let actions = {
  setStateSaga: (data, callback) => ({
    type: "setStateGlobalSaga",
    data: data,
    callback: callback
  }),
  sendMsgToBackendSaga: (data, onDataReceived, onError) => {
    console.log("[Action] sendMsgToBackendSaga", data);
    return {
      type: "sendMsgToBackendGlobalSaga",
      data: data,
      onDataReceived: onDataReceived,
      onError: onError
    };
  }
};

export default actions;
