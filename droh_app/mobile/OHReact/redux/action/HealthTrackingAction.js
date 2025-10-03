let actions = {
    setStateSaga: (data, callback) => {
        console.log('actions setStateHealthTrackingBadge');
        return ({
            type: "setStateHealthTrackingBadge",
            data: data,
            callback: callback
        });
    }
}

export default actions;