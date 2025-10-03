/**
 * Created by Admin on 5/14/2017.
 */
try{
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName : "",
        fileName : "paraclinical",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var napasSchema = new Schema({
        vpc_version : Number,
        vpc_locale : String,
        vpc_command : String,
        vpc_merchant : String,
        vpc_merchatxnref : String,
        vpc_amount : Number,
        vpc_currencycode : String,
        vpc_cardtype : String,
        vpc_orderinfo : String,
        vpc_responsecode : Number,
        vpc_transactionno : Number,
        vpc_batchno : Number,
        vpc_acqresponsecode : Number,
        vpc_message : String,
        vpc_additionaldata : String,
        vpc_securehash : String,
        vpc_return : String,
        type : Number,
        created_time : Date,
        modified_time : Date
    })

//    var napasModel = mongoose.model("Napas",napasSchema,"napas_payment");
try{
    var napasModel  = require('../schema')['napas']
}catch(ex){
    console.log(ex);
}
var Napas ={
        Model : napasModel,
        GetAll : function (callback,options) {
            logModel.funcName = "GetAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetAll!!!",logObj);
            try{
                var query = napasModel.find()
                query.exec(function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        return;
                    }

                    callback(null,result);
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        FindByOption  : function (condition,callback) {
            logModel.funcName = "FindByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByOption!!!",logObj);
            try{
                var query =  napasModel.find(condition)
                query.exec(function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        logger(err,logObj);
                        return
                    }

                    callback(null,result)
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        Create : function (napas,callback) {
            logModel.funcName = "Create";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call Create!!!",logObj);
            try{
                napas.created_time = Helper.GetCurrentDate();
                var query = napasModel.create(napas,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        logger(err,logObj);
                        return
                    }

                    callback(null,result);
                })
            }catch(ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        UpdateByID : function (id,napas,callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!",logObj);
            try{
                var query = napasModel.update({_id : id},{$set : napas },function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        logger(err,logObj);
                        return
                    }

                    callback(null,result);
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        UpdateByOption : function (option,napas,callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!",logObj);
            try{
                var query = napasModel.update(option,{$set : napas },function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        logger(err,logObj);
                        return
                    }

                    callback(null,result);
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
    }
    module.exports = Napas;
}catch (ex){
    Helper.ConsoleLog(ex)
}
