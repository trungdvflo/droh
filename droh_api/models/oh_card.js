/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var OHCardHelper = require('../helper/oh_card');
var logModel = {
    funcName : "",
    fileName : "config",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var ohCardSchema = new Schema({
    lot_number : {
        type : Number,
        required : true
    },
    lot_code: {
        type : String,
        required : true
    },
    serial : {
        type : String,
        requried : true
    },
    seq : {
        type : Number,
        required : true
    },
    code : {
        type : String,
        required : true
    },
    pin : {
        type : String
    },
    hash : {
        type : String
    },
    money : {
        type : Number
    },
    credit : {
        type : Number
    },
    money_per_credit : {
        type : Number
    },
    status : {
        type : Number
    },
    hashed : {
       type : Number,
       default : 0
    },
    deleted : {
        type : Number
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
})

//var ohCardModel = mongoose.model("OHCard",ohCardSchema,"oh_card");
try {
    var ohCardModel = require('../schema/index')["oh_card"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}
// config
var limit = 100;
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}

var OHCard = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var condition = {
                deleted : { $ne : 1 }
            }
            var query =  ohCardModel.find(condition)
            query.limit(limit)
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    logger(err,logObj);
                    Helper.ConsoleLog(err);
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
    CreateByLot : function (lot_number,quantity,money,callback) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var money_per_credit = 1000;
            if(cash_info.money_per_credit){
                money_per_credit = cash_info.money_per_credit;
            }
            var credit = Math.floor(money/money_per_credit);
            OHCardHelper.CreateOHCardByLot(lot_number,quantity,money,credit,money_per_credit,function (err,result) {
                if(err){
                    callback(err);
                    logger(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                if (!result){
                    callback("Create OH Card Fail.");
                    logger("Create OH Card Fail.",logObj);
                    Helper.ConsoleLog("Create OH Card Fail.");
                    return;
                }

                callback(null,result);
            });

        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    FindByHashNumber : function (lot_number,callback,options) {
        logModel.funcName = "FindByHashNumber";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByHashNumber!!!",logObj);
        try{
            var condition = {
                deleted  : {
                    $ne : 1
                },
                lot_number : lot_number
            }
            ohCardModel.find(condition,function (err,result) {
                if(err){
                    callback(err);
                    logger(err,logObj);
                    Helper.ConsoleLog(err);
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
    UpdateByOptionNotMulti : function(condition,updateInfo,callback) {
        try{
            ohCardModel.update(condition,{ $set :  updateInfo },function (err,result) {
                if(err){
                    console.error(err);
                    return callback(err);
                }
                    
                callback(null,result);
            })
        }catch(ex){
            console.error(ex);
            callback(ex);
        }
    },
    UpdateByOption : function (condition, updateInfo, callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            ohCardModel.update(condition,{ $set :  updateInfo },{ multi : true },function (err,result) {
                if(err){
                    callback(err);
                    logger(err,logObj);
                    Helper.ConsoleLog(err);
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
    FindBySerial : function (serial,callback) {
        logModel.funcName = "FindBySerial";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindBySerial!!!",logObj);
        try{
            var condition = {
                deleted  : {
                    $ne : 1
                },
                serial : serial
            }
            ohCardModel.find(condition,function (err,result) {
                if(err){
                    callback(err);
                    logger(err,logObj);
                    Helper.ConsoleLog(err);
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

module.exports = OHCard;






