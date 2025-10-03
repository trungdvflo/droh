/**
 * Created by Admin on 6/9/2017.
 */
/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');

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

var logModel = {
    funcName : "",
    fileName : "delivery_info",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var DeliveryInfoSchema = new Schema({
    prescription : {
        ref : "Prescription",
        type : Schema.Types.ObjectId
    },
    address  : String,
    first_name : String,
    last_name : String,
    mobile : {
        type : String,
        require : true
    },
    province : new Schema({
        province_id : Number,
        vi_name : String,
        en_name : String,
        code : Number
    }),
    district : new Schema({
        district_id : Number,
        province_id : Number,
        vi_name : String,
        en_name : String
    }),
    ward  : new Schema({
        ward_id : Number,
        district_id : Number,
        auto_suggest_code : String,
        vi_name : String,
        en_name : String
    }),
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

//var prescriptionModel = require('./prescription')
//var deliveryInfoModel = mongoose.model('DeliveryInfo',DeliveryInfoSchema,'delivery_info');
try {
    var deliveryInfoModel = require('../schema/index')["delivery_info"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

var DeliveryInfo = {
    Model : deliveryInfoModel,
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var query = deliveryInfoModel.find({ status : { $ne : -9 } });
            query.limit(limit).skip(offset)
            query .sort({ created_time : -1 })
            query.populate([
                { path : "prescription", select : ["id"] }
            ])
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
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
    Create : function (delivery_info,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            deliveryInfoModel.create(delivery_info,function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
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
    FindByPrescription : function (id,callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var query = deliveryInfoModel.find({ status : { $ne : -9 } , prescription : id});
            query.limit(limit).skip(offset)
            query .sort({ created_time : -1 })
            query.populate([
                { path : "prescription", select : ["id","total","total_credit","delivery_fee", "status"] }
            ])
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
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
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var query =  deliveryInfoModel.find({_id : id,status : { $ne : -9 }})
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
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateByOption : function (condition,updateInfo,callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            deliveryInfoModel.update(condition,{ $set : updateInfo },{ multi : true },function (err,result) {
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
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = DeliveryInfo;