/**
 * Created by Admin on 6/27/2017.
 */
var UserModel = require('../models/user');
var SpecailityModel = require('../models/speciality');
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification')
var logModel = {
    funcName : "",
    fileName : "speciality",
    type : "service"
}
var logObj = "";
var SpecialityService = {
    CheckExistByCode : function (code,callback) {
        logModel.funcName = "CheckExistByCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CheckExistByCode!!!",logObj);
        try{
            SpecailityModel.FindSpecialityByCode(code,function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    return;
                }

                if(result.length == 0){
                    callback(null,null,Error.GetError("S002","Speciality is invalid"))
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex);
        }
    }
}

module.exports = SpecialityService;