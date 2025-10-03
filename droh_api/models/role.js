/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "role",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
// type = 1 : admin , type = 2 : doctor , type =3 : patent, type =4 : staff
try {
    var roleModel  = require('../schema/index')["role"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}
var Role = {
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var query = roleModel.find({})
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
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var query = roleModel.find({ _id : id})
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
    }
}

module.exports = Role;

