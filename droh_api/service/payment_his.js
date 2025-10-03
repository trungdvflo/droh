/**
 * Created by Admin on 7/3/2017.
 */
var mongoose = require('mongoose');
var PaymentHistoryModel = require('../models/payment_his');

var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification')
var logModel = {
    funcName : "",
    fileName : "payment_his",
    type : "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
var PaymentHistoryService = {
    TotalCash : function (type,callback) {
        logModel.funcName = "TotalCashIn";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call TotalCashIn!!!",logObj);
        try{
            if(!type || type == ""){
                callback(null,null,Error.GetError("001" , "Request invalid format"))
                return;
            }
            var condition = null;
            var groupFeild = ""

            switch (type.toString().toLowerCase()){
                case "napas" :
                    condition = {
                        'cash_in.type' : 1
                    }
                    groupFeild = "$cash_in.type"
                    break;
                case "paraclinical":
                    condition ={
                        'cash_out.type' : 5
                    }
                    groupFeild = "$cash_out.type"
                    break;
                case "drug" :
                    condition = {
                        'cash_out.type' : 4
                    }
                    groupFeild = "$cash_out.type";
                    break;

            }

            if(!condition){
                callback(null,null,Error.GetError("001" , "Request invalid format"))
                return;
            }

            PaymentHistoryModel.ReportCreditByDayMonthYear(condition,groupFeild,function (err,result) {
                if (err){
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
    },
    StatRevenue : function (callback) {
        logModel.funcName = "StatRevenue";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatRevenue!!!",logObj);
        try{
            PaymentHistoryModel.StatDayMonthYear(function (err,result) {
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

module.exports = PaymentHistoryService