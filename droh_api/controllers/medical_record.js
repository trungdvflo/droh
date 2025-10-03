/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var MedicalRecordModel = require('../models/medical_record');
var UserModel = require('../models/user');
var logger = require('../helper/logger');
var nconf = require('nconf');
var fs = require('fs');
var logController = {
    funcName : "",
    fileName : "medical_record",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
// load config
nconf.argv()
    .env()
    .file({ file: appRoot +'/config/config.json' });

var MedicalRecordController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("getAll - Medical Record Controller", req.headers, req.body);
        try{
            var options = {};
            var page = req.query.page;
            if(page){
                options.page = page;
            }

            MedicalRecordModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Medical Record Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var medical_record = body.one_health_msg.medical_record;
            var user = body.one_health_msg.user;
            var valid = Validator.ValidMedicalRecord(medical_record);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            if (!user || !user.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            //Check user exist
            UserModel.GetOneByID(user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U003","User id invalid"));
                    return;
                }

                medical_record.user = result[0]._id
                MedicalRecordModel.Create(medical_record,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                })
            })


        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindNewRecordByUserID : function (req,res) {
        logController.funcName = "FindNewRecordByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindNewRecordByUserID!!!",logObj);
        Helper.ConsoleLog("FindNewRecordByUserID - Medical Record Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var user = body.one_health_msg.user;
            //valid
            if(!user || !user.id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            MedicalRecordModel.FindNewRecordByUserID(user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Medical Record Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if(!id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            MedicalRecordModel.FindOneByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = MedicalRecordController