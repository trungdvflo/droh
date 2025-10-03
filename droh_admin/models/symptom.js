/* Model */
var Helper = require('../helper/helper')
var logger = require('../helper/logger')
var logModel = {
    funcName : "",
    fileName : "symptom",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var symptomSchema = new Schema({
    name : String,
    description : String,
    group : Number,
    status : {
        type : Number,
        default : 2,
    },
    created_time : Date,
    modified_time : Date
})

var nconf = require('nconf')
nconf.argv().env().file({file: appRoot + '/config/config.json'})
var limit = 25
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option')
    if (paging_option.limit){
        limit = paging_option.limit
    }
}
//var symptomModel = mongoose.model('Symptom',symptomSchema,'symptoms')
try{
    var symptomModel  = require('../schema')['symptom']
}catch(ex){
    console.log(ex);
}
var Symptom = { 
    Create : function (symptom,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            symptom.created_time =  Helper.GetCurrentDate();
            symptom.modified_time = Helper.GetCurrentDate();
            if(!symptom.status){
                symptom.status = 1;
            }
            symptomModel.create(symptom,function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindByOption : function (condition,callback,options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!",logObj);
        try{
            var offset = 0;
            if (options){
                if (options.page && options.page > 1){
                    offset = limit * (page - 1);
                }
            }

            var query = symptomModel.find(condition);
            query.limit(limit).skip(offset);
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var query = symptomModel.find({ _id : id })
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateByID : function (id,symptom,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var query  = symptomModel.update({_id : id},{ $set : symptom  },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateByOption  : function (condition,symptom,callback) {
        try{
            var query  = symptomModel.update(condition,{ $set : symptom  },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateAndPushByOption : function (condition,setData,pushData,callback) {
      try{
          var query  = symptomModel.update(condition,
              {
                  $set : setData,
                  $push :pushData
              }
              ,function (err,result) {
              if(err){
                  callback(err);
                  Helper.ConsoleLog(err);
                  logger.error(err,logObj);
                  return;
              }

              callback(null,result)
          })
      }catch(ex){
          Helper.ConsoleLog(ex);
          logger.error(ex,logObj);
          callback(ex);
      }
    },
    GetPageByOption : function (condition,callback) {
        logModel.funcName = "GetPageByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageByOption!!!",logObj);
        try{
            var query  = symptomModel.find(condition).count(function (err,count) {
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
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            var query = symptomModel.update({_id : id },{ $set : { status : -9 } },function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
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
    GetListAndCount(callback, options) {
        symptomModel.count(options.condition).exec((err, total) => {
            if(err)
                return callback(err)
            var returnValue = {
                total : total,
                pages : Math.ceil(total/limit),
                page_size : limit
            }
            symptomModel.find(options.condition)
                .skip(options.offset)
                .limit(options.limit)
                .sort(options.sort)
                .exec((err, list) => {
                    if(err)
                        return callback(err)
                    returnValue.list = list
                    callback(null, returnValue)
            })
        })
    }
}
module.exports = Symptom