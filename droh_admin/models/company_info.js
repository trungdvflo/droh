/**
 * Created by Admin on 6/9/2017.
 */
/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "company_info",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var companyInfoSchema = new Schema({
    name : String,
    address : String,
    phone : String,
    website : String,
    email : String,
    status : Number,
    created_time : Date,
    modified_time : Date
})

var companyInfoModel = mongoose.model('CompanyInfo',companyInfoSchema,'company_info');
var CompanyInfo = {
    FindOne : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var query = companyInfoModel.find({}).limit(1).sort( {created_time : -1 });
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
            companyInfoModel.update({ _id : id },{ $set : config },function (err,result) {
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
            companyInfoModel.findOneAndUpdate({ _id : id },{ $set : config },{ new : true },function (err,result) {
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
            CompanyInfo.FindOne(function (err,result) {
                if(err){
                    callback(err);
                    return
                }

                if(result.length == 0 ){
                    Helper.ConsoleLog("Not found config");
                    callback('Not found config');
                    return;
                }

                CompanyInfo.FindUpdateByID(result[0]._id,config,function (err,result) {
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

module.exports = CompanyInfo;