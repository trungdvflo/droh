/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "account",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var accountSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    balance : Number,
    current_payment : {
        type : Schema.Types.ObjectId,
        ref : "PaymentHis"
    },
    pendingPayments : [{
        type : Schema.Types.ObjectId,
        ref : "PaymentHis"
    }],
    created_time : Date,
    modified_time : Date
});

//var accountModel = mongoose.model("Account",accountSchema,"accounts");
try{
    var accountModel = require('../schema')['account']
}catch(ex){
    console.log(ex);
}
// import model
//var userModel = require("./user");
//var paymentHisModel = require("./payment_his");

var Account = {
    Model : accountModel,
    GetAll : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            accountModel.find({}).populate([
                { path : "user" },
                { path : "current_payment" },
                { path: "pendingPayments"}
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
            accountModel.find({_id : id}).populate([
                { path : "user" },
                { path : "current_payment" },
                { path: "pendingPayments"}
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
    FindOneByUserID : function (userid,callback) {
        logModel.funcName = "FindOneByUserID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByUserID!!!",logObj);
        try{
            return accountModel.find({user : userid}).lean().populate([
                { path : "user" },
                { path : "current_payment" },
                { path: "pendingPayments"}
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err);
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,account,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            accountModel.update({_id : id},{ $set : account},function (err,result) {
                if (err){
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
    Create : function(account,callback){
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            accountModel.create(account,function (err,result) {
                if (err){
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null,result);
            });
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
            accountModel.remove({_id : id},function (err,result) {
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
    UpdateBalanceByID : function (id,payment_his,callback) {
        logModel.funcName = "UpdateBalanceByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateBalanceByID!!!",logObj);
        try{

            var currentDate = Helper.GetCurrentDate();
            accountModel.update(
                { _id : id, pendingPayments : { $ne: payment_his._id } },
                { $inc: { balance: payment_his.value }, $push: { pendingPayments: payment_his._id },$set : { modified_time : currentDate}},function (err,result) {
                    if (err){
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
    UpdateByOption : function (condition,update_option,callback) {
        logModel.funcName = "UpdateBalanceByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateBalanceByID!!!",logObj);
        try{
            Helper.ConsoleLog(condition);
            Helper.ConsoleLog(update_option);
            accountModel.update(condition,update_option,function (err,result) {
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
    }
}

module.exports = Account