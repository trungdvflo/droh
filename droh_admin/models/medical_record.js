/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "medical_record",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var medicalRecordSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : 'User'
    },
    description : String,
    status : Number,
    date_of_appear : Number,
    symptom : [{ type : Schema.Types.ObjectId, ref : "Symptom"} ],
    symptom_other : {
        type : String,
        default : ""
    },
    icd_codes : [{ type : String }],
    allergies: [{ type : String }],
    medications : [ new Schema({
        drug : String,
        value : Number
    })],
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

//var medicalRecordModel = mongoose.model('MedicalRecord',medicalRecordSchema,'medical_records');
try{
    var medicalRecordModel  = require('../schema')['medical_record']
}catch(ex){
    console.log(ex);
}
//var userModel = require('./user');
//var imageModel = require('./image');

var MedicalRecord = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            if (options){
                if (options.page && options.page > 1){
                    offset = limit * (page - 1);
                }
            }

            var query = medicalRecordModel.find({});
            query.limit(limit).skip(offset);
            query.populate([
                { path : "user" , select: ["first_name","last_name"]},
                { path : "symptom" , select: ["name"]}
                ])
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
    Create : function (medical_record,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            medical_record.created_time = Helper.GetCurrentDate();
            medical_record.modified_time = Helper.GetCurrentDate();
            if (!medical_record.status){
                medical_record.status = 1;
            }
            var query = medicalRecordModel.create(medical_record,function (err,result) {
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

            var query = medicalRecordModel.find(condition);
            query.populate([
                { path : "user" , select: ["first_name","last_name"]},
                { path : "symptom" , select: ["name"]}
            ])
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
            var query = medicalRecordModel.find({ _id : id })
            query.populate([
                { path : "user" , select: ["first_name","last_name"]},
                { path : "symptom" , select: ["name"]}
            ])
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
    UpdateByID : function (id,medical_record,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var query  = medicalRecordModel.update({_id : id},{ $set : medical_record  },function (err,result) {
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
    UpdateByOption  : function (condition,medical_record,callback) {
        try{
            var query  = medicalRecordModel.update(condition,{ $set : medical_record  },function (err,result) {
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
            var query  = medicalRecordModel.update(condition,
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
            var query  = medicalRecordModel.find(condition).count(function (err,count) {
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
            var query = medicalRecordModel.update({_id : id },{ $set : { status : -9 } },function (err,result) {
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
    FindNewRecordByUserID : function (userid,callback) {
        logModel.funcName = "FindNewRecordByUserID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindNewRecordByUserID!!!",logObj);
        try{
            var query = medicalRecordModel.find({ user : userid}).limit(1).sort({modified_time : -1})
            query.populate([
                { path : "user" , select: ["first_name","last_name"]},
                { path : "symptom" , select: ["name"]}
            ])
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
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    }
}

module.exports = MedicalRecord;