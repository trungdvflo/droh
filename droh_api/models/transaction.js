/**
 * Created by Admin on 4/15/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "transaction",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var transactionSchema = new Schema({
    type : Number,
    description : {
        type : String,
        required : true
    },
    card_info : new Schema({
        card_num : String,
        user : {
            type : Schema.Types.ObjectId,
            ref : "User"
        }
    }),
    created_time : {
        type : Date
    },
    modified_time : {
        type : Date
    },
    deleted : Number
});
// Map to model
//var transactionModel = mongoose.model("Transaction",transactionSchema);
try {
    var transactionModel  = require('../schema/index')["transaction"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}
var userModel = require("./user");

var Transaction = {
    GetAll : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            transactionModel.find({}).populate([
                {  path :"card_info.user"   }
            ]).exec(function (err,result) {
                if(err){
                    callback(err);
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
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            if(err){
                callback(err);
                return;
            }

            callback(null,result);
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = Transaction;
