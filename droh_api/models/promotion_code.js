/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "promotion_code",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
try {
    var promotionCodeModel   = require('../schema/index')["promotion_code"];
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

var PromotionCode = {
    Model : promotionCodeModel,
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var query = promotionCodeModel.find({})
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
    Create : function (promotion_code,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
          var query = promotionCodeModel.create(promotion_code,function (err,result) {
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
            var query = promotionCodeModel.update({_id : id },{ $addToSet: { users: userID }},function (err,result) {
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
    GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var offset = 0;
            var limitRecord = 100;
            var showAll = false;
            var condition = { deleted : { $ne : 1 } }
            var sort =  { created_time : -1 }
            var limitField = {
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
                "user._id" : 1,
                "user.username" : 1,
                "once_work" : 1
            }
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit;
                }

                if(options.showAll){
                    showAll = true;
                }

                if(options.status){
                    condition["status"] = parseInt(options.status);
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

            Helper.ConsoleLog(JSON.stringify(condition));

            promotionCodeModel.aggregate([
                {
                    $lookup : {
                        from: "users",
                        localField: "users",
                        foreignField: "_id",
                        as: "users"

                    }
                },
                {
                    $match : condition
                },
                {
                    $sort : sort
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : limitField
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
    }
}

module.exports = PromotionCode;

