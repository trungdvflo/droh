/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "rate",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var requestOtherSystemSchema = new Schema({
    request_code : {
        type : String,
        require : true
    },
    type : {
        type : Number,
        require : true
    },
    status : {
        type : Number,
        require  : true,
        default : 1
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{versionKey : false});

var requestOtherSystemModel = mongoose.model("Request",requestOtherSystemSchema,"request_other_system");
var userModel = require("./user");
var imageModel = require("./image");
//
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


var RequestOherSystem = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1)*limit
                }
            }
            var query = requestOtherSystemModel.find({});
            query.limit(limit).skip(offset).sort({ created_time : -1 })
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    Create : function (request,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            requestOtherSystemModel.create(request,function (err,result) {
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
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,updateInfo,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            requestOtherSystemModel.update({ _id : id },{ $set : updateInfo },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    }
}

module.exports = RequestOherSystem;