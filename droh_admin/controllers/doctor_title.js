/**
 * Created by Admin on 5/30/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var DoctorTitleModel = require('../models/doctor_title');
var logController = {
    funcName : "",
    fileName : "doctor_title",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var DoctorTitleController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - GetAll Controller", req.headers, req.body);
        try{
            var options = {};
            var page = req.query.page;
            if (page){
                options.page = page;
            }

            DoctorTitleModel.GetAll(function (err,result) {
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
        Helper.ConsoleLog("Create - Doctor Title Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var doctor_title =  body.one_health_msg.doctor_title;
            var valid = Validator.ValidDoctorTitle(doctor_title);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            DoctorTitleModel.Create(doctor_title,function (err,result) {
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
        logController.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByID!!!",logObj);
        Helper.ConsoleLog("FindByID - Doctor Title Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if(!id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            DoctorTitleModel.FindOneByID(id,function (err,result) {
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
    FindByOption : function (req,res) {
        logController.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByID!!!",logObj);
        Helper.ConsoleLog("FindByID - Doctor Title Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var page = req.query.page;
            var options = {};
            var search = body.one_health_msg.search;
            if(!search){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            if(page){
                options.page = page;
            }

            if (search.name){
                var regex = new RegExp(search.name, 'i');
                search.name = { $regex : regex }
            }

            DoctorTitleModel.FindByOption(search,function (err,result) {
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
    UpdateByID : function (req,res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        Helper.ConsoleLog("UpdateByID - Doctor Title Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var doctor_title = body.one_health_msg.doctor_title;
            var id = req.param("id");
            if(!id && !doctor_title ){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            DoctorTitleModel.UpdateByID(id,doctor_title,function (err,result) {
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
    DeleteByID : function (req,res) {
        logController.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteByID!!!",logObj);
        Helper.ConsoleLog("DeleteByID - Doctor Title Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if(!id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            DoctorTitleModel.DeleteByID(id,function (err,result) {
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
    GetPageCountByOption : function (req,res) {
        logController.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCountByOption!!!",logObj);
        Helper.ConsoleLog("GetPageCountByOption - Doctor Title Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            if(!search){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            if(search.name){
                var regex = new RegExp(search.name,'i');
                search.name = { $regex : regex }
            }

            DoctorTitleModel.GetPageCountByOption(search,function (err,result) {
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

module.exports = DoctorTitleController;