/**
 * Created by Admin on 5/30/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "doctor_title",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var doctorTitleSchema = new Schema({
    name : String,
    description : String,
    status : Number,
    created_time : Date,
    modified_time : Date
})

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

//var doctorTitleModel = mongoose.model("DoctorTitle",doctorTitleSchema,'doctor_titles');
try {
    var doctorTitleModel = require('../schema/index')["doctor_title"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}


var DoctorTitle = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            if  (options){
                if (options.page  && options.page > 1 ){
                    offset = (options.page -1) * limit;
                }
            }

            var condition = {
                 status : { $ne : -9 }
            }
            var query = doctorTitleModel.find(condition)
            query.limit(limit).skip(offset)
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    Create : function (doctor_title,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            doctor_title.created_time =  Helper.GetCurrentDate();
            doctor_title.modified_time = Helper.GetCurrentDate();
            if(!doctor_title.status){
                doctor_title.status = 1;
            }
            var query = doctorTitleModel.create(doctor_title,function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var query = doctorTitleModel.find({ _id : id  },function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    FindByOption : function (condition,callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            if  (options){
                if (options.page  && options.page > 1 ){
                    offset = (options.page -1) * limit;
                }
            }

            condition.status = { $ne : -9 }
            var query = doctorTitleModel.find(condition)
            query.limit(limit).skip(offset)
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    GetPageCountByOption : function (condition,callback) {
        logModel.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCountByOption!!!",logObj);
        try{
            if(!condition.status){
                condition.status = { $ne : -9 }
            }
            var query  = doctorTitleModel.find(condition).count(function (err,count) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }
                var pageCount =  Math.ceil(count/limit)
                var result = {
                    total : count,
                    pages : pageCount,
                    page_size : limit
                }
                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,doctor_title,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            doctorTitleModel.update({_id : id},{ $set : doctor_title },function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByOption : function (condition,doctor_title,callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            doctorTitleModel.update(condition,{ $set : doctor_title },function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdatePushByOption : function (condition,dataPush,callback) {
        logModel.funcName = "UpdatePushByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdatePushByOption!!!",logObj);
        try{
            doctorTitleModel.update(condition,{ $push : dataPush },function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            doctorTitleModel.update({ _id : id },{ $set : { status : -9}},function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    DeleteByOption : function (condition,callback) {
        logModel.funcName = "DeleteByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByOption!!!",logObj);
        try{
            doctorTitleModel.update(condition,{ $set : { status  : -9 }},function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = DoctorTitle;
