/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var SpecialityModel = require('../models/speciality');
// Service
var SpecialityService = require('../service/speciality');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "speciality",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var specialities =  {
    GetAll : function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        Helper.ConsoleLog("getAll - Speciality Controller", req.headers, req.body);
        try{
            var page =  req.query.page;
            var query = req.query;
            var options = {}
            if(page){
                options.page = page;
            }

            if(query){
                if(query.show_all){
                   options.show_all = query.show_all;
                }
            }
            SpecialityModel.GetAll(function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Speciality Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }

            SpecialityModel.FindOneByID(id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    UpdateByID : function (req,res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        Helper.ConsoleLog("UpdateByID - Speciality Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            var body = Helper.RequestFormatBody(req);
            var speciality = body.one_health_msg.speciality;
            if (!Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }


            SpecialityModel.UpdateByID(id,speciality,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Speciality Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var speciality = body.one_health_msg.speciality;
            //valid speciality
            var valid = Validator.ValidCreateSpeciality(speciality);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            SpecialityModel.Create(speciality,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                Helper.ResponseFormat(res,true,result);
              })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
  },
    FindByOption : function (req,res) {
        logController.funcName = "FindByName";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByName!!!",logObj);
        Helper.ConsoleLog("FindByName - Speciality Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            var page = req.query.page;
            var options = {}
            if (page){
                options.page = page;
            }
            if (!search){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"))
            }
            var condition = {}
            if (search.name){
                condition.$or = [
                    { name: new RegExp(search.name, 'i') },
                    { description: new RegExp(search.name, 'i') }
                ]
            }
            SpecialityModel.FindByOption(condition,(err, result) => {
                if(err)
                    return Helper.ResponseFormat(res,false,{},Error.GetError("002"))
                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetPageCountByOption : function (req,res) {
        logController.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCountByOption!!!",logObj);
        Helper.ConsoleLog("GetPageCountByOption - Speciality Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            if (!search){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"))
            }
            if (search.name){
                var regex = new RegExp(search.name,'i');
                search.name = { $regex : regex }
                search.description = { $regex : regex }
            }
            SpecialityModel.GetPageByOption(search,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    ExportToJson : function(req,res){
        logController.funcName = "FindByName";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByName!!!",logObj);
        try{

        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }
}

module.exports = specialities;