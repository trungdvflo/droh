var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');
import { Platform } from 'react-native';
import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from '@react-native-community/async-storage';

export function getSocialNetworkCache(data) {
    return new Promise((resolve, reject) => {
        AsyncStorage.getItem("JSON_SOCIAL_CACHE").then((result) => {
            if (result) {
                resolve(result)
            }
        }).done();
    });
}

export function setSocialNetworkCache(data) {
    return new Promise((resolve, reject) => {
        AsyncStorage.setItem("JSON_SOCIAL_CACHE", JSON.stringify(data.dataNewsFeed));
        resolve()
    });
}

export function isNetworkConnected(data) {
    return new Promise((resolve, reject) => {
        NetInfo.fetch().then(state => {
            if(state.isConnected){
                resolve(true);
            } else {
                resolve(false);
            }
        });
    });
}

export function checkID(data) {
    return new Promise((resolve, reject) => {
        AsyncStorage.getItem("ID").then((result) => {
            resolve(result)
        }).done();
    });
}

export function getAsyncStorage(data) {
    if (typeof (data.key) === 'string') {
        return AsyncStorage.getItem(data.key)
            .then(response => ({ response }))
            .catch(error => ({ error }));;
    }
}

export function setAsyncStorage(data) {
    if (data) {
        return AsyncStorage.setItem(data.key, data.value)
            .then(response => ({ response }))
            .catch(error => ({ error }));
    }
}

function convertBodyMsg(body) {
    var _body = {
        one_health_msg: body
    };
    return _body;
}

export function sendMsgToBackend(url, ohmsg, type) {
    return new Promise((resolve, reject) => {
        OHModel.sendMsgToBackend(url, ohmsg, type, (responseData) => {
            resolve(responseData)
        }, (error) => {
            reject(error)
        })
    })
        .then(response => ({ response }))
        .catch(error => ({ error }));
}

