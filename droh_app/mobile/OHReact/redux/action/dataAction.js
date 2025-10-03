let actions = {
    initializationDataSaga: ()=>({
        type: "initializationDataSaga",
    }),
    saveAccountSaga: (data)=>({
        type: "saveAccountSaga",
        data: data,
    }),
    sendMsgToBackendListNewsfeed: ()=>({
        type: "ListNewsfeedSaga",
        data: [],
    }),
}

export default actions;
