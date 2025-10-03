/**
 * Created by Admin on 4/24/2017.
 */
var unitModel  = require("../models/unit");
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "unit",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var UnitController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("getAll - Unit Controller", req.headers, req.body);
        try{
            unitModel.GetAll(function (err,result) {
                if(err){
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
    FindByDrugID : function (req,res) {
        logController.funcName = "FindByDrugID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByDrugID!!!",logObj);
        Helper.ConsoleLog("FindByDrugID - Unit Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var drug = body.one_health_msg.drug;
            if (!drug || !drug.id || !Validator.isNumber(drug.id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return;
            }

            unitModel.FindByDrugID(drug.id,function (err,result) {
                if(err){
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
    FindByID : function (req,res) {
        logController.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByID!!!",logObj);
        Helper.ConsoleLog("FindByID - Unit Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return;
            }

            unitModel.FindByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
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

module.exports = UnitController;