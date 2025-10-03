/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "group_user",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');

try {
    var groupUserModel = require('../schema/index')["group_user"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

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

var GroupUser = {
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1) * limit
                }
            }
            var query = groupUserModel.find({})
            query.limit(limit).skip(offset).sort({created_time : -1})
            query.populate([
                { path :"role" }
            ])
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    Create : function (group_user,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            group_user.created_time = Helper.GetCurrentDate();
            group_user.modified_time = Helper.GetCurrentDate();
            var query = groupUserModel.create(group_user,function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    GetGroupByType : function (type,callback,options) {
        logModel.funcName = "GetGroupByType";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetGroupByType!!!",logObj);
        try {
            var query = groupUserModel.aggregate([
                {
                    $lookup: {
                        from: "roles",
                        localField: "role",
                        foreignField: "_id",
                        as: "group_roles_doc"
                    }
                },
                {
                    $match: { "group_roles_doc.type": { $eq:  type } }
                }
            ])
            query.exec(function (err,result) {
                if (err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "GetGroupByType";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetGroupByType!!!",logObj);
        try{
            var query = groupUserModel.find({ _id : id})
            query.populate([
                { path :"role" }
            ])
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,group,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            groupUserModel.update({_id : id},{ $set : group},function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = GroupUser;

