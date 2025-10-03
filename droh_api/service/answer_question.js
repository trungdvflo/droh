/**
 * Created by Admin on 7/3/2017.
 */
var mongoose = require('mongoose');
var UserModel = require('../models/user');
var AnswerQuestionModel = require('../models/question_answer');
var FireBaseModel = require('../models/firebase_token')
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification')
var logModel = {
    funcName : "",
    fileName : "answer_question",
    type : "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
var AnswerQuestionService = {
    StatQuestionByDayMonthYear : function (type,day,month,year,callback) {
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
                question_time : {
                    $gt : dateResult.data.fromDate.toISOString(),
                    $lt : dateResult.data.toDate.toISOString()
                }
            }

            Helper.ConsoleLog(JSON.stringify(condition));

            AnswerQuestionModel.ReportQuestionByOption(condition,function (err,result) {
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
    PushNotiForSpecicality : function () {
        logModel.funcName = "PushNotiForSpecicality";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushNotiForSpecicality!!!",logObj);
        try{

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }

}

module.exports = AnswerQuestionService