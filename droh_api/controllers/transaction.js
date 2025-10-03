/**
 * Created by Admin on 4/15/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var TransactionModel = require("../models/transaction");
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "transaction",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var TransactionController = {
    GetAll  : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Transaction Controller", req.headers, req.body);
        try{
            TransactionModel.GetAll(function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID :function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Transaction Controller", req.headers, req.body);
        try{
            var id = req.param("id")
            TransactionModel.FindOneByID(id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length ==0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("T001","Transaction is not existed"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = TransactionController;