/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "config",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var configSchema = new Schema({
    notification_message : {
    },
    cash_info : {},
    pac_server : {},
    his_server : {},
    drfitness : {},
    versions :{},
    created_time : Date,
    modified_time : Date,
    deleted : Number
})

//var configModel = mongoose.model('Config',configSchema,'config');
try {
    var configModel = require('../schema/index')["config"];
    //console.log(configModel)
} catch (ex) {
    console.log(ex);
}
var Config = {
    Model : configModel,
    FindOne : function (callback) {
         logModel.funcName = "getAll";
         logObj = Helper.NewObjLogType(logModel);
         logger.info("call get all!!!",logObj);
         try{
            var query = configModel.find({}).limit(1).sort( {created_time : -1 });
            query.exec(function (err,result) {
                if(err){
                    callback(err,null);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return
                }

                callback(null,result);
            })
         }catch (ex){
             Helper.ConsoleLog(ex);
             callback(ex,null);
             logger.error(ex,logObj);
         }
     },
     UpdateByID : function (id,config,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            if(config.status){
                delete config.status;
            }

            config.modified_time  = Helper.GetCurrentDate();
            configModel.update({ _id : id },{ $set : config },function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
     },
     FindUpdateByID : function (id,config,callback) {
         logModel.funcName = "FindUpdateByID";
         logObj = Helper.NewObjLogType(logModel);
         logger.info("call FindUpdateByID!!!",logObj);
         try{
             if(config.status){
                 delete config.status;
             }

             config.modified_time  = Helper.GetCurrentDate();
             configModel.findOneAndUpdate({ _id : id },{ $set : config },{ new : true },function (err,result) {
                 if(err){
                     Helper.ConsoleLog(err);
                     logger.error(err,logObj);
                     callback(err);
                     return
                 }

                 callback(null,result);
             })
         }catch (ex){
             callback(ex);
             logger.error(ex,logObj);
             Helper.ConsoleLog(ex);
         }
     },
     UpdateConfig : function (config,callback) {
        try{
            Config.FindOne(function (err,result) {
                if(err){
                    callback(err);
                    return
                }

                if(result.length == 0 ){
                    Helper.ConsoleLog("Not found config");
                    callback('Not found config');
                    return;
                }

                Config.UpdateByID(result[0]._id,config,function (err,result) {
                    if(err){
                        callback(err);
                        return
                    }

                    callback(null,result);
                })
            })
        }catch (ex){
            callback(ex);
            logger.error(ex,logObj);
        }
     }
}

module.exports = Config;