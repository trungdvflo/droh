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
    try {
        var napasModel = require('../schema/index')["napas"];
        //console.log(UserModelDB)
    } catch (ex) {
        console.log(ex);
    }
    
    var Napas ={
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
