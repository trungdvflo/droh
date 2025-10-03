/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var VerifyCodeSchema = new Schema({
    phone : {
        type : String,
        required: true
    },
    pin_code : {
        type : String,
        required : true
    },
    expire : {
        type : Date,
        required : true
    },
    created_time : {
        type: Date,
        required : true
    }
})
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "verify_code",
    type : "model"
}
var logObj = "";
//var VerifyCodeModel = mongoose.model("Verify",VerifyCodeSchema,"verify_code");
try{
    var VerifyCodeModel  = require('../schema')['verify_code']
}catch(ex){
    console.log(ex);
}
var Verify_Code = {
    Model : VerifyCodeModel,
    GetAll : function (callback) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            VerifyCodeModel.find({},function (err,result) {
                if (err){
                    // logger.error(err,logObj);
                    Helper.HandleError("get ALL",err,"Model-VerifyCode",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            });
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }

    },
    Create : function (verifyCode,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            VerifyCodeModel.create(verifyCode,function (err, result) {
                if (err){
                    //  logger.error(err,logObj);
                    Helper.HandleError("create",err,"Model-VerifyCode",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            });
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }

    },
    CheckVerifyCode : function (phone,pin_code,callback) {
        logModel.funcName = "CheckVerifyCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CheckVerifyCode!!!",logObj);
        try{
            var currentDate = Helper.GetCurrentDate();
            Helper.ConsoleLog(phone);
            Helper.ConsoleLog(pin_code);
            Helper.ConsoleLog(currentDate);

            VerifyCodeModel.findOne({
                phone : phone,pin_code : pin_code, expire:{ $gte : currentDate  }
            },function (err,result) {
                if (err){
                    //     logger.error(err,logObj);
                    Helper.HandleError("CheckVerifyCode")
                    callback(err,null);
                    return;
                }

                Helper.ConsoleLog(result);
                callback(null,result);
            });
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            VerifyCodeModel.find({
                _id : id
            },function (err,result) {
                if (err){
                    logger.error(err,logObj);
                    Helper.HandleError("FindOneByID")
                    callback(err,null);
                    return;
                }

                Helper.ConsoleLog(result);
                callback(null,result);
            });
        }catch(ex) {
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = Verify_Code;