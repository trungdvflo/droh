/**
 * Created by Admin on 3/20/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "speciality",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var specialitySchema = new Schema({
    name : {
        type : String,
        required : true
    },
    description : {
        type : String
    },
    code : {
        type : String,
        required: true
    },
    status : Number,
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
});
// Map to model
//var SpecialityModel = mongoose.model("Speciality",specialitySchema);
try{
    var SpecialityModel  = require('../schema')['speciality']
}catch(ex){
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

var Speciality  = {
    Model : SpecialityModel,
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var offset = 0;
            var showAll = false;
            var limitRecord = 100;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit;
                }

                if(options.show_all){
                    showAll = true;
                }
            }

            limitRecord = 20;
            if(showAll){
                limitRecord = 1000;
                offset = 0;
            }else{
                limitRecord = limit;
            }
            Helper.ConsoleLog(limitRecord);

            var query = SpecialityModel.find({ status : { $ne : -9 }})
            query.limit(limitRecord).skip(offset)
            query.exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("getAll",err,"Model - speciality",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "findOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call findOneByID!!!",logObj);
        try{
            SpecialityModel.find({ _id : id },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("findOneByID",err,"Model - speciality",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,speciality,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            if (speciality._id){
                delete  speciality._id
            }
            speciality.modified_time  = Helper.GetCurrentDate();
            Helper.ConsoleLog(speciality);
            SpecialityModel.update({_id : id },{ $set : speciality },function (err,result) {
                if (err){
                    logger.error(err,logObj);
                    Helper.HandleError("UpdateByID",err,"Model - speciality",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    Create : function (speciality,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            speciality.created_time = Helper.GetCurrentDate();
            speciality.modified_time = Helper.GetCurrentDate();
            speciality.code = Helper.GetCurrentDate().getTime();
            SpecialityModel.create(speciality,function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("Create",err,"Model - speciality",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindByOption : function (condition,callback,options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit;
                }
            }
            condition.status =  { $ne : -9}
            var query = SpecialityModel.find(condition);
            query.limit(limit).skip(offset)
            query.exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("Create",err,"Model - FindByOption",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    GetPageByOption : function (condition,callback) {
        logModel.funcName = "GetPageByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageByOption!!!",logObj);
        try{
            condition.status = { $ne : -9 }
            var query  = SpecialityModel.find(condition).count(function (err,count) {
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
    FindSpecialityByCode : function (code,callback) {
        logModel.funcName = "FindSpecialityByCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindSpecialityByCode!!!",logObj);
        try{
            SpecialityModel.find({ code : code , status : { $ne : -9 } },function (err,result) {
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
    }
}

module.exports = Speciality
