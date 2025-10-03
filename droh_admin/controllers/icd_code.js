/**
 * Created by Admin on 6/28/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var IcdModel = require('../models/icd_code');
var logController = {
    funcName : "",
    fileName : "icd_code",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var IcdController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            var query = req.query;
            var options = {}
            if(query){
                if (query.key){
                    options.key = query.key
                }

                if(query.show_all){
                    options.show_all = query.show_all;
                }
            }

            IcdModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindByKey : function (req,res) {
        logController.funcName = "FindByKey";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByKey!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var key = body.one_health_msg.key;

            var options = {}
            if(key){
                var options = {
                    key : key
                }
            }

            IcdModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FinOneByID  : function (req,res) {
        logController.funcName = "FinOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FinOneByID!!!",logObj);
        try{
            var id = req.param("id");

            if(!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return
            }

            IcdModel.FinOneByID(id, function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    UpdateByID : function (req,res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var id = req.param("id");
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if(!id || !data){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return
            }
            //valid data update ?
            IcdModel.UpdateByID(id,data,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                    return
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidCreateICD(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            data.code = data.code.toString().toUpperCase();

            IcdModel.FindOneByCode(data.code,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                    return
                }

                if(result.length > 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("ICD001" , "ICD code existed"))
                    return
                }

                IcdModel.Create(data,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                        return
                    }

                    Helper.ResponseFormat(res,true,result);
                })
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    DeleteByID :function (req,res) {
        logController.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteByID!!!",logObj);
        try{
            var id = req.param("id");
            if(!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return
            }

            IcdModel.DeleteByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                    return
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = IcdController;
