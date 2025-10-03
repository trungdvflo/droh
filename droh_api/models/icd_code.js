/**
 * Created by Admin on 6/28/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "icd_code",
    type : "model"
}
var logObj = "";
// get config
var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({  file: appRoot + '/config/config.json' });
var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}
var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var IcdSchema = new Schema({
    code : {
        type : String,
        require : true
    },
    description : {
        type : String,
        require : true
    },
    status : {
        type : Number,
        default : 2
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    deleted : Number
})

//var IcdModel = mongoose.model("ICD",IcdSchema,"icd_codes");

try {
    var IcdModel = require('../schema/index')["icd_code"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

var ICD = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if (options.page || options.page > 1){
                    offset = (options.page -1 )* limit;
                }
            }


            var condition = {
                status  : {
                    $ne : -9
                }

            }

            if(options && options.key) {
                var regex = new RegExp(options.key, 'i');
                condition.$or = [{code: regex}, {description: regex}]
            }

            var query = IcdModel.find(condition);
            if(options && !options.show_all){
                query.limit(limit).skip(offset)
            }
            query.sort({ code : 1 })
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return
                }

                callback(err,result);
            })

        }catch (ex){
            callback(ex);
            logger.error(ex);
            Helper.ConsoleLog(ex);
        }
    },
    Create : function (icd,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            IcdModel.create(icd,function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return
                }

                callback(err,result);
            })
        }catch (ex){
            callback(ex);
            logger.eror(ex);
            Helper.ConsoleLog(ex);
        }
    },
    FinOneByID : function (id,callback) {
        logModel.funcName = "FinOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FinOneByID!!!",logObj);
        try{
            var query = IcdModel.find({ _id : id,status : { $ne : -9 }});
            query.exec(function (err,result) {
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
            logger.eror(ex);
            Helper.ConsoleLog(ex);
        }
    },
    UpdateByID : function (id,updateInfo,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            IcdModel.update({_id : id , status : { $ne : -9 }},{ $set : updateInfo },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByCode : function (code,callback) {
        logModel.funcName = "FindOneByCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByCode!!!",logObj);
        try{
            IcdModel.find({code : code , status : { $ne : -9 }},function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            IcdModel.update({ _id : id},{ $set : { status : -9 } },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = ICD;

