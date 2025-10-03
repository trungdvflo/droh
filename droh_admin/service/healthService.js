/**
 * Created by Admin on 7/3/2017.
 */
var mongoose = require('mongoose');
var UserModel = require('../models/user');
var HealthServiceModel = require('../models/health_service');
var OHHelper = require('../helper/oh_card');
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
//Service
var FireBaseService = require('./firebase');
var logModel = {
    funcName : "",
    fileName : "health_service",
    type : "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
var HealthService = {
    Create : function (collection, codeFormat,newHealthService,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            OHHelper.GenCodeBySeq(collection,"seq",codeFormat,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(!result){
                    callback("Can not gen code.");
                }

                newHealthService.seq = result.seq;
                newHealthService.code = result.code;
                HealthServiceModel.Create(newHealthService,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    callback(null,result);
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = HealthService;