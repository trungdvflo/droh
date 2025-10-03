/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var db = require('./db');
var logModel = {
    funcName : "",
    fileName : "promotion_code",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var promotionCodeSchema = new Schema({
    code : String,
    description : String,
    credit : Number,
    limit : Number,
    status : Number,
    start_time : Date,
    expired_time : Date,
    created_time : Date,
    modified_time : Date,
    users : [{
        type : Schema.Types.ObjectId,
        ref : "User"
    }],
    deleted : Number,
    once_work : Number,
    event: String,
    other_action : {
        free_video_call : {
            start_time : Date,
            end_time : Date,
        },
        free_chat : {
            start_time : Date,
            end_time : Date
        }
    }
})

//var promotionCodeModel = mongoose.model("PromotionCode",promotionCodeSchema,"promotion_code");
try{
    var promotionCodeModel  = require('../schema')['promotion_code']
}catch(ex){
    console.log(ex);
}
var limit = 100;
var PromotionCode = {
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var offset = 0;
            var limitRecord = 100;
            var showAll = false;
            var condition ={deleted:{$ne:1}}
            var conditionSearch = {}
            if(options){
                if(options.showAll){
                    showAll = true;
                }

                if(options.page && options.page >1  ){
                    offset = (options.page - 1) * limit;
                }

                if(options.search){
                    conditionSearch.$text =  {
                        $search : options.search
                    }
                    Helper.ConsoleLog(conditionSearch);
                }

                if(options.status){
                    condition.status = parseInt(options.status);
                }

                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit;
                }

                if(options.user){
                    condition["users._id"] = mongoose.Types.ObjectId(options.user);
                }

                if(options.once_work || options.once_work == 0){
                    if(options.once_work == 0){
                        if(condition["$or"]){
                            condition["$or"].push(
                                {
                                    once_work : null
                                },
                                {
                                    once_work : { $eq : 0 }
                                }
                            )
                        }else{
                            condition["$or"]  = [
                                {
                                    once_work : null
                                },
                                {
                                    once_work : { $eq : 0 }
                                }
                            ]
                        }
                    }else{
                        condition["once_work"] = parseInt(options.once_work)
                    }

                }
            }

            if(showAll){
                limitRecord = 1000;
                offset = 0;
            }else{
                limitRecord = limit;
            }


            var fields  =  {
                "_id" : 1,
                "code" : 1,
                "description" : 1,
                "event" : 1,
                "limit" : 1,
                "credit" :1,
                "start_time" : 1,
                "expired_time" : 1,
                "created_time" : 1,
                "modified_time" : 1,
                "users._id" : 1,
                "users.username" : 1,
                "once_work" : 1,
                "status" : 1,
                "other_action" : 1
            }

            var query = promotionCodeModel.aggregate([
                {
                    $match : conditionSearch
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "users",
                            foreignField: "_id",
                            as: "users"
                        }
                },
                {
                    $match :condition
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : fields
                }
            ],function (err,result) {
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
    FindOneByID : function (id,callback,options) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            id = mongoose.Types.ObjectId(id);
            var fields  =  {
                'users.password' : 0
            }
            promotionCodeModel.aggregate([
                {
                    $match : { _id : id  }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "users",
                            foreignField: "_id",
                            as: "users"
                        }
                },
                {
                    $project : fields
                }
            ],function (err,result) {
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
    create: function (data, callback) {
        //logModel.funcName = "Create";
        //logObj = Helper.NewObjLogType(logModel);
        //logger.info("call Create!!!",logObj);
        var currentDate = Helper.GetCurrentDate();
        data = {
            code : data.code || '',
            description : data.description || '',
            credit : parseInt(data.credit) || 0,
            limit : parseInt(data.limit) || 0,
            status : parseInt(data.status) || 0,
            start_time : currentDate,
            expire_time : currentDate,
            created_time : currentDate,
            modified_time : currentDate,
            users : data.users || [],
            deleted : 0,
            once_work : parseInt(data.once_work) || 0,
            event: data.event || '',
            other_action : data.other_action,
            start_time : data.start_time,
            expired_time : data.expired_time
        }

        data.code = data.code.toLowerCase();

        return db.addItem(promotionCodeModel, data, function(result){
            callback(result);
        });
    },
    update: function(data, callback) {
        if(data.code){
            data.code = data.code.toLowerCase();
        }
        db.updateItem(promotionCodeModel, data.finditem, data.updateitem, callback);
    },
    remove: function (data, callback) {
        return db.updateItem(promotionCodeModel, { _id: data.id }, { _id: data.id, deleted: 1 }, callback);
    },
    UpdateByID : function (id,promotion_code,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var query = promotionCodeModel.update({_id: id},{ $set : promotion_code},function (err,result) {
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
    PushUserByID : function (id,userID,callback) {
        try{
            var query = promotionCodeModel.update({_id : id },{ $push :{ users : userID }},function (err,result) {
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
    UpdateByOption : function (condition,promotion_code,callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            var query = promotionCodeModel.update(condition,{ $set : promotion_code},function (err,result) {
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
    FindByOption : function (condition,callback) {
        logModel.funcName = "GetByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetByOption!!!",logObj);
        try {
            Helper.ConsoleLog(condition)
            var query = promotionCodeModel.find(condition)
            query.exec(function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj)
                    callback(err);
                    return
                }

                callback(null, result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    GetPageCount : function (callback,options) {
        logModel.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCount!!!",logObj);
        try{
            var offset = 0;
            var limitRecord = 100;
            var showAll = false;
            var condition ={}
            var conditionSearch = {}
            if(options){
                if(options.search){
                    conditionSearch.$text =  {
                        $search : options.search
                    }
                    Helper.ConsoleLog(conditionSearch);
                }

                if(options.status){
                    condition.status = parseInt(options.status);
                }

                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit;
                }

                if(options.user){
                    condition["users._id"] = mongoose.Types.ObjectId(options.user);
                }

                if(options.once_work || options.once_work == 0){
                    if(options.once_work == 0){
                        if(condition["$or"]){
                            condition["$or"].push(
                                {
                                    once_work : null
                                },
                                {
                                    once_work : { $eq : 0 }
                                }
                            )
                        }else{
                            condition["$or"]  = [
                                {
                                    once_work : null
                                },
                                {
                                    once_work : { $eq : 0 }
                                }
                            ]
                        }
                    }else{
                        condition["once_work"] = parseInt(options.once_work)
                    }

                }
            }

            if(showAll){
                limitRecord = 1000;
                offset = 0;
            }else{
                limitRecord = limit;
            }

            var query = promotionCodeModel.aggregate([
                {
                    $match : conditionSearch
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "users",
                            foreignField: "_id",
                            as: "users"
                        }
                },
                {
                    $match :condition
                },
                {
                    $group : {
                        _id : null,
                        count : { $sum  : 1 }
                    }
                },
                {
                    $project : {
                        _id : 0,
                        count : 1
                    }
                }
            ],function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                var count = 0
                if(result.length > 0){
                    count = result[0].count;
                }
                var pageCount =  Math.ceil(count/limit)
                var response = {
                    total : count,
                    pages : pageCount,
                    page_size : limit
                }
                callback(null,response)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = PromotionCode;