/**
 * Created by Admin on 4/21/2017.
 */
/**
 * Created by Admin on 4/16/2017.
 */
/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "token_app",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var tokenAppSchema = new Schema({
    token_key : String,
    user : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    created_time : Date,
},{ versionKey : false });

var tokenAppModel = mongoose.model("TokenApp",tokenAppSchema,"token_app")
var UserModel = require("./user");

var TokenApp = {
    GetAll : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            tokenAppModel.find({}).populate({ path : "user" ,select : "username"}).exec(function (err,result) {
                    if (err){
                        callback(err,null);
                        logger.error(err,logObj);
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
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            tokenAppModel.find({ _id : id}).populate({ path : "user" ,select : "username"}).exec(function (err,result) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    Create  :function (token) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            tokenAppModel.create(token,function (err,result) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            tokenAppModel.remove({_id : id},function (err,result) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByTokenAndUserID : function (token,userID,callback) {
        logModel.funcName = "FindOneByToken";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByToken!!!",logObj);
        try{
            tokenAppModel.find({token_key : token, user : userID}).populate({ path : "user" ,select : "username"}).exec(function (err,result) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = TokenApp;