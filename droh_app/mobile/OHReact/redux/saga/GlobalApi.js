var OHModel = require('../../controls/OHModel');

export function sendMsgToBackend(url, ohmsg, type) {
    return new Promise((resolve,reject) => {
        OHModel.sendMsgToBackend(url, ohmsg, type,(responseData)=>{
            resolve(responseData)
        }, (error)=>{
            reject(error)
        })
    })
    .then(response => ({ response }))
    .catch(error => ({ error }));
}

