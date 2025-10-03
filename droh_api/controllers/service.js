/**
 * Created by Admin on 4/24/2017.
 */
var serviceModel  = require("../models/service");
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "service",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var ServiceController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("getAll - Service Controller", req.headers, req.body);
        try{
            var page = req.query.page;
            serviceModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },page)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Service Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!id || !Validator.isNumber(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            serviceModel.FindOneByID(id,function (err,result) {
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
    GetAllGroupService : function (req,res) {
        logController.funcName = "GetAllGroupService";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAllGroupService!!!",logObj);
        Helper.ConsoleLog("GetAllGroupService - Service Controller", req.headers, req.body);
        try{
            var page = req.query.page;
            serviceModel.GetAllServiceGroup(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },page)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindServiceByGroupID : function (req,res) {
        logController.funcName = "FindServiceByGroupID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindServiceByGroupID!!!",logObj);
        Helper.ConsoleLog("FindServiceByGroupID - Service Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!id || !Validator.isNumber(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            serviceModel.FindServiceByGroupID(id,function (err,result) {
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
    SearchByKeyword : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var options = {}
            var search = body.one_health_msg.search;
            if (!search && !search.keyword){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            serviceModel.SearchByKeyWord(search.keyword,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
                Helper.ConsoleLog(result.length)
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    SearchByCode : function (req,res) {
        logController.funcName = "SearchByCode";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call SearchByCode!!!",logObj);
        try{
            var options = {}
            var query = req.query
            var key = "";
            if(query ){
                if(query.key){
                    key = query.key;
                }
            }

            serviceModel.SearchByCode(key,function (err,result) {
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
    }
}

module.exports = ServiceController;