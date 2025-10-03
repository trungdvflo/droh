/**
 * Created by Admin on 7/3/2017.
 */
var mongoose = require('mongoose');
var CallHistoryModel = require('../models/call_history');

var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification')
var logModel = {
    funcName : "",
    fileName : "call_history",
    type : "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
var CallHistoryService = {
    StatCallHistoryByDayMonthYear : function (type,day,month,year,callback) {
        logModel.funcName = "StatQuestionByDayWeekMonth";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatQuestionByDayWeekMonth!!!",logObj);
        try{
            var condition = {}
            var currentDate = Helper.GetCurrentDate();
            var newDate = (new Date).getDate();
            if(!type){
                callback(null,null,Error.GetError("001","Request invalid format"));
                return;
            }

            var dateResult =  Helper.FindDateFromToByType(type,day,month,year);
            if(!dateResult.status){
                callback(null,null,Error.GetError("001","Request invalid format"));
                return;
            }

            Helper.ConsoleLog(dateResult)
            condition = {
                created_time : {
                    $gt : dateResult.data.fromDate.toISOString(),
                    $lt : dateResult.data.toDate.toISOString()
                }
            }

            Helper.ConsoleLog(JSON.stringify(condition));

            CallHistoryModel.ReportCallHistoryByOption(condition,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                callback(err,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    GetTop5DoctorHaveManyCall : function (callback,option) {
        logModel.funcName = "GetTop5DoctorHaveManyCall";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetTop5DoctorHaveManyCall!!!",logObj);
        try{
            CallHistoryModel.GetTop5DoctorHaveManyCall(function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = CallHistoryService