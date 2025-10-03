/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var DepartmentModel = require('../models/department');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "department",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var departments =  {
    GetAll : function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        Helper.ConsoleLog("getAll - Department Controller", req.headers, req.body);
        try{
            DepartmentModel.GetAll(function (err,result) {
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
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Department Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if ( !Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }

            DepartmentModel.FindOneByID(id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            });

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }
}

module.exports = departments;