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
    TotalCash : function (type,callback,options) {
        logModel.funcName = "TotalCashIn";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call TotalCashIn!!!",logObj);
        try{
            var cashIn = false;
            if(options){
                if(options.cashIn == 1){
                    cashIn = true
                }
            }

            if((!type || type == "") && !cashIn){
                callback(null,null,Error.GetError("001" , "Request invalid format"))
                return;
            }

            var condition = null;
            var groupFeild = ""

            if(!cashIn){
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
            }else {
                condition = {
                    $or : [{
                        'cash_in.type' : 1
                    },{
                        'cash_in.type' : 5
                    }],

                }
            }

            var currentDate = Helper.GetCurrentDate();
            var strDate = Helper.FindDateFromToByType("day",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())
            condition.modified_time = {
                $gt :  strDate.data.fromDate,
                $lt :   strDate.data.toDate
            }
            Helper.ConsoleLog(condition);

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