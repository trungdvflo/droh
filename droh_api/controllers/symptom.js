/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var SymptomModel = require('../models/symptom');

var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "symptom",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var SymptomController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("getAll - Symptom Controller", req.headers, req.body);
        try{
            var options = {}
            var page =  req.query.page;
            options.show_all = true;
            if(page){
                options.page = page;
                options.show_all = false;
            }



            SymptomModel.GetAll(function (err,result) {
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
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Symptom Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var symptom = body.one_health_msg.symptom;
            //valid
            var valid = Validator.ValidSymptom(symptom);

            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            symptom.status = 1
            SymptomModel.Create(symptom,function (err,result) {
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
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Symptom Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("004" , "ID invalid"));
                return;
            }

            SymptomModel.FindOneByID(id,function (err,result) {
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
    }
}

module.exports = SymptomController;