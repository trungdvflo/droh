/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}

var logModel = {
    funcName : "",
    fileName : "payment_his",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
try {
    var paymentHisModel   = require('../schema/index')["payment_his"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

var PaymentHis = {
    Model : paymentHisModel,
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            options = options || {};
            var offset = 0;
            if(options.page && options.page > 1 ){
                offset = (options.page - 1)*limit
            }
            paymentHisModel.find({})
            .skip(offset)
            .limit(limit)
            .populate([
                { path : "user" , select : ["username"] },
                {
                    path : "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_out.chat_history",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                }
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            paymentHisModel.find({_id : id}).populate([
                { path : "user" , select : ["username"] },
                {
                    path : "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_out.room_chat",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_out.order",
                    populate : [
                        { path: 'user', model: 'user' , select : ["_id","sex","first_name","last_name"]},
                        { path: 'service' , model: 'health_service', select : ["title"] }
                    ]
                },
                {
                    path : "cash_in.call_history",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_in.chat_history",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_in.order",
                    populate : [
                        { path: 'user', model: 'user' , select : ["_id","sex","first_name","last_name"]},
                        { path: 'service' , model: 'health_service', select : ["title"] }
                    ]
                },
                {
                    path : "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_out.prescription",
                    select : ["_id"]
                },
                {
                    path : "cash_out.room_chat",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_out.appointment",
                    populate : [
                        { path: 'doctor', model: 'user', select : ["username" , "last_name" ,"first_name", "doctor_profile"]},
                        { path: 'patient' , model: 'user', select : ["username" , "last_name" ,"first_name"] }
                    ]
                },
                {
                    path : "cash_in.room_chat",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_in.room_chat",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_in.prescription",
                    select : ["_id"]
                },
                {
                    path : "cash_in.napas"
                },
                {
                    path : "cash_in.one_pay"
                },
                {
                    path : "cash_in.appointment",
                    populate : [
                        { path: 'doctor', model: 'user', select : ["username" , "last_name" ,"first_name", "doctor_profile"]},
                        { path: 'patient' , model: 'user', select : ["username" , "last_name" ,"first_name"] }
                    ]
                },
                {
                    path : "cash_in.invoice"
                },
                {
                    path : "cash_out.invoice"
                }
            ]).exec(function (err,result) {
                if(err){
                    console.log(err);
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByIDV2 : function(id){
        logModel.funcName = "FindOneByIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIDV2!!!",logObj);
        return new Promise(function(resolve, reject) {
            try{
                paymentHisModel.findOne({_id : id})
                .populate([
                    { path : "user" , select : ["username"] },
                    { path : "cash_in.invoice"  },
                    { path : "cash_out.invoice" }
                ]).then(function(result){
                    resolve(result);
                }).catch(function(err){
                    throw err;
                })

            }catch(ex){
                console.log(ex);
                logger.error(ex);
                reject(ex);
            }
        })
    },
    UpdateByID : function (id,payment_his,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var currentDate = Helper.GetCurrentDate();
            payment_his.modified_time = currentDate;
            paymentHisModel.update({_id : id},{ $set : payment_his },function (err,result) {
                if(err){
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    Create : function (payment_his,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            var currentDate = Helper.GetCurrentDate();
            payment_his.modified_time = currentDate;
            paymentHisModel.create(payment_his,function (err,result) {
                if(err){
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            paymentHisModel.remove({_id : id},function (err,result) {
                if(err){
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindByUser : function (userid,callback,options) {
        logModel.funcName = "FindByUser";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByUser!!!",logObj);
        console.log("options ",options);
        try{

            var showAll = false;
            var offset = 0;
            var limitRecord = limit;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1 )* limitRecord;
                }

                if (options.show_all){
                    showAll = true;
                }
            }

            if (showAll){
                limitRecord = 1000;
                offset = 0;
            }

            console.log("offset", offset)
            console.log("showAll", showAll)
            paymentHisModel.find({ user : userid })
            .sort({ modified_time : -1 })
            .skip(offset)
            .limit(limitRecord)
            .populate([
                { path : "user" , select : ["username"] },
                {
                    path : "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_out.invoice"
                },
                {
                    path : "cash_in.invoice"
                }
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err);
                    console.log(err);
                    callback(err);
                    return;
                }
                //Helper.ConsoleLog(result);
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
            console.log(ex);
        }
    },
    FindByOption : function (condition,callback) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!",logObj);
        try{
            var userField = ["username"]
            Helper.ConsoleLog(condition);
            paymentHisModel.find(condition).populate([
                {path : "user" , select : ["username"] },
                {
                    path : "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_out.chat_history",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user' }
                    ]
                },
                {
                    path : "cash_in.call_history",
                    populate: [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_in.chat_history",
                    populate : [
                        { path: 'from', model: 'user'},
                        { path: 'to' , model: 'user'}
                    ]
                },
                {
                    path : "cash_in.napas"
                },
                {
                    path : "cash_in.one_pay"
                }
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err);
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                Helper.ConsoleLog(result.length)
                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    ReportCreditByDayMonthYear : function (condition,groupFeild,callback,options) {
        logModel.funcName = "ReportCreditByDayMonthYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportCreditByDayMonthYear!!!",logObj);
        try{
            paymentHisModel.aggregate([
                { $match: condition },
                {
                    $group:{
                        _id : groupFeild,
                        total_cash : {
                            $sum : {
                                $multiply: [ "$value", "$money_per_credit" ]
                            }
                        }
                    }
                },
                {
                    $project : {
                        "total_cash" : 1,
                        "_id" : 1
                    }
                }
            ],function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                if(result && result.length > 0 ){
                    if(!result[0].total_cash){
                        result[0].total_cash = 0;
                    }else{
                        result[0].total_cash = Math.abs(result[0].total_cash)
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    StatDayMonthYear : function (callback) {
        logModel.funcName = "StatDayMonthYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatDayMonthYear!!!",logObj);
        try{

            var currentDate = Helper.GetCurrentDate();
            Helper.ConsoleLog(currentDate);
            var strDate = Helper.FindDateFromToByType("day",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())
            var strMonth = Helper.FindDateFromToByType("month",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())

            Helper.ConsoleLog("strDate");
            Helper.ConsoleLog(strDate);
            Helper.ConsoleLog("strMonth");
            Helper.ConsoleLog(strMonth);
            paymentHisModel.aggregate([
                { $match: { 'cash_in.type' : 1 } },
                {
                    $group:{
                        _id : "$cash_in.type",
                        total_cash : { $sum : { $multiply: [ "$value", "$money_per_credit" ] } },
                        total_day : { $sum : {
                            $cond : [ { $and : [
                                { $gt : ["$modified_time",strDate.data.fromDate] },
                                { $lt : ["$modified_time",strDate.data.toDate] }
                            ]
                            }, { $multiply: [ "$value", "$money_per_credit" ] },0 ]
                        }
                        },
                        total_month : { $sum : {
                            $cond : [ { $and : [
                                { $gt : ["$modified_time",strMonth.data.fromDate] },
                                { $lt : ["$modified_time",strMonth.data.toDate] }
                            ]
                            },{ $multiply: [ "$value", "$money_per_credit" ] },0 ]
                        }
                        }
                    }
                },
                {
                    $project : {
                        "total_cash" : 1,
                        "total_day" : 1,
                        "total_month" : 1,
                        "_id" : 1
                    }
                }
            ],function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    StatMonthInYear : function (year,callback) {
        logModel.funcName = "StatMonthInYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatMonthInYear!!!",logObj);
        try{
            Helper.ConsoleLog(year);
            year = parseInt(year);
            paymentHisModel.aggregate(
                [
                    { $match: {   'cash_in.type' : 1 }},
                    {
                        $project:
                            {
                                year: { $year: "$modified_time" },
                                month: { $month: "$modified_time" },
                                value : 1,
                                money_per_credit : 1,
                                'cash_in.type' : 1
                            }
                    },
                    { $match: {  year : { $eq :  year }} },
                    { $group: { _id : "$month", total_in_month : { $sum : { $multiply: [ "$value", "$money_per_credit" ] } } }}
                ]
            ,function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    }
}
module.exports = PaymentHis