
/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var OHCardHelper = require('../helper/oh_card');
var logModel = {
    funcName : "",
    fileName : "new",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var newSchema = new Schema({
    url : {
        type : String,
        default : ""
    },
    active : {
        type : Number,
        default : 1
    },
    special : {
        type : Number,
        default : 0
    },
    deleted : {
        type : Number,
        default : 0
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : "news"} )

var newModel = mongoose.model("New",newSchema,"news");
// config
var limit = 100;
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}

var News = {
    GetList : function(callback,options){
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            options === undefined ? {} : options;
            var offset = 0;
            var sort = { created_time : -1 }
            var condition = {
                active : 1,
                deleted : 0
            }
            if (options.page && options.page > 1){
                offset = (options.page -1)* limit;
            }
            if (options.sort){
                sort =options.sort;
            }
            if(options.showDeactive){
                condition.active = 0;
            }
            if(options.ShowDeleted){
                condition.deleted = 1;
            }
            if(options.showSpecial){
                condition["special"] = 1;
            }
            
            var query = newModel.find(condition)
            .sort(sort);
            if (!options.showAll){
                query.limit(limit)
                query.skip(offset)
            }
            query.exec(function(err,result){
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })

        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    Create : function(newObj,callback){
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            newModel.create(newObj,function(err,result){
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    DeleteByID : function(id,callback){
        logModel.funcName = "DeleteID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteID!!!",logObj);
        try{
            newModel.update({_id : id},{ $set : { deleted : 1 } },function(err,result){
                if (err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(err,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateByID : function(updateInfo,callback){
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            newModel.update({_id : id},{ $set : { deleted : 1 } },function(err,result){
                if (err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(err,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    DeactiveAndActivedByID : function(id,callback){
        newModel.findById(id,function(err,result){
            if(err){
                callback(err);
                logger.error(err,logObj);
                Helper.ConsoleLog(err);
                return;
            }

            var active = 0;
            if(result.active === 0){
                active = 1
            }

            newModel.update({ _id : id  },{ $set : {active : active} },function(err,result){
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        })
    },
    UpdateByOption : function(condition,updateInfo,callback){
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            newModel.update(condition,{ $set : updateInfo },function(err,result){
                if (err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(err,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindByID : function(id,callback){
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            newModel.find({_id : id},function(err,result){
                if (err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(err,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    }
}

module.exports = News;






