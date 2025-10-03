// models/permissionModel
try {
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var db = require('./db');
    var logModel = {
        funcName : "",
        fileName : "prescription",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var permissionSchema = new Schema({
        alias: String,
        name: String,
        description: String,
        group : {
            type : Schema.Types.ObjectId,
            ref : "GroupUser"
        },
        rules : [],
        route: String,
        method: String,
        show: Number,
        deleted: Number
    },{versionKey : false});
    var permissionModel = mongoose.model("Permission",permissionSchema,'permissions');
    var groupUser = require('./group_user');
    var nconf = require('nconf');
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

    var Permission = {
        GetAll : function (callback,options) {
            logModel.funcName = "GetAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetAll!!!",logObj);
            try{
                var limit = parseInt(options.limit) || 100;
                var offset = 0;
                var patient = null;
                var doctor = null;
                if (options){
                    if (options.page || options.page > 1){
                        offset = (options.page-1) + limit;
                    }

                }
                var condition = {deleted:{$ne:1}} ;
                Helper.ConsoleLog(condition);
                var query =  permissionModel.find(condition);
                query.limit(limit)
                query.skip(offset);
                query.populate([
                    { path : "group"}
                ])
                query.exec(function (err,result) {
                    if (err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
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
        GetList: function (callback, options) {
            try {
                var showAll = false;
                var limit = limit;
                var offset = 0;
                if (options) {
                    if (options.showAll) {
                        showAll = true;
                    }
    
                    if (options.page && options.page > 1) {
                        offset = (options.page - 1) * limit;
                    }
                }
    
                if (showAll) {
                    var limit = null;
                    var offset = null;
                }
                permissionModel.find()
                    .limit(limit)
                    .skip(offset)
                    .exec(function (err, result) {
                        if (err) {
                            callback(err);
                            Helper.ConsoleLog(err);
                            return;
                        }
    
                        callback(null, result)
                    })
            } catch (ex) {
                callback(ex);
                Helper.ConsoleLog(ex);
            }  
        },
        FindOneByID : function (id,callback) {
            logModel.funcName = "FindOneByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOneByID!!!",logObj);
            try{
                var query = permissionModel.find({_id : id}).populate([
                    { path : "group" }
                ])

                query.exec(function (err,result) {
                        if (err){
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            callback(err);
                            return;
                        }

                        callback(null,result);
                    })
            }catch (ex){
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        FindOneByGroupID : function (groupId,callback) {
            logModel.funcName = "FindOneByGroupID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOneByGroupID!!!",logObj);
            try{
                var query = permissionModel.find({ group : groupId}).populate([
                    { path : "group" }
                ])

                query.exec(function (err,result) {
                    if (err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
                        return;
                    }

                    callback(null,result);
                })
            }catch (ex){
                callback(ex);
                logger.error(ex,logObj);
                Helper.ConsoleLog(ex);
            }
        },
        Create : function (permission,callback) {
            logModel.funcName = "Create";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call Create!!!",logObj);
            try{
                permissionModel.create(permission,function (err,result) {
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
        UpdateByID : function (id,permission,callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!",logObj);
            try{
                permissionModel.update({_id : id},permission,function (err,result) {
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
        getItemByPage : function(data, callback){
            return db.findWithParam(permissionModel, data, callback);
        },
        remove: function (data, callback) {
            return db.updateItem(permissionModel, { _id: data._id }, { _id: data._id, deleted: 1 }, callback);
        },
        add: function (data, callback) {
            db.addItem(permissionModel, data, callback);
        },
        update: function(data, callback) {
            db.updateItem(permissionModel, data.finditem, data.updateitem, callback);
        },
        search: function (data, callback) {
            db.findWithParam(permissionModel, data, callback);
        },
        count: function (data, callback) {
            db.count(permissionModel, data, callback);
        }
    }

    module.exports = Permission
}catch (ex){
    Helper.ConsoleLog(ex)
}
    