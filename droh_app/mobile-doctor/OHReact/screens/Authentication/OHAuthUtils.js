/**
 * Created by IntelliJ IDEA.
 * User: onehealth
 * Date: 4/14/17
 * Time: 8:32 AM
 *
 */

var OHReactToNative = require('../../native/OHReactToNative');
var OHModel = require('../../controls/OHModel');
var OHConfig = require('../../controls/OHConfig');

import AsyncStorage from '@react-native-community/async-storage';
module.exports = {
    setAuthStatus(status, callback){
        try{
            AsyncStorage.setItem("AUTH", status);
            callback(true);
            // OHModel.setPreferencesWithKey("AUTH", status,(result)=>{
            //     callback(result);
            // });
        } catch (ex){
            callback(false);
            OHModel.ShowFullLog("OHAuthUtils.js-exports-setAuthStatus-ex: "+ JSON.stringify(ex),true);
        }
    },

    setAuthID(id,callback){
        try{
            // OHModel.setPreferencesWithKey("ID", id,(result)=>{
            //     callback(result);
            // });
            AsyncStorage.setItem("ID", id);
            callback(true);
        } catch (ex){
            callback(false);
            OHModel.ShowFullLog("OHAuthUtils.js-exports-setAuthID-ex: "+ JSON.stringify(ex),true);
        }
    },

    setAuthResult(response,status,callback){
        try{
            let id=0;
            if(response.one_health_msg && response.one_health_msg.id) {
                id = response.one_health_msg.id;
            }else if(response.one_health_msg && response.one_health_msg._id) {
                id = response.one_health_msg._id;
            }
            this.setAuthID(id,(result)=>{
                if(result == true){
                    if(status){
                        this.setAuthStatus(status,(result)=>{
                            if(result == true){
                                callback(id,true);
                            } else {

                                callback(id,false);
                            }
                        });
                    }else {
                        callback(id,true);
                    }
                } else {
                    callback(id,false);
                }
            });
        } catch (ex){
            OHModel.ShowFullLog("OHAuthUtils.js-exports-setAuthResult-ex: "+ JSON.stringify(ex),true);
        }
    },
};
