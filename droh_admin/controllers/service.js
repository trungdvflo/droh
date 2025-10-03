/**
 * Created by Admin on 4/24/2017.
 */
var serviceModel  = require("../models/service");
var ConfigModel  = require("../models/config");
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
            var options = req.query || {};
            serviceModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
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
    FindOneByIDV2 : function (req,res) {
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

            serviceModel.FindOneByIDV2(id,function (err,result) {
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
    Update : function (req,res) {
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

            var data = req.body.one_health_msg;
            serviceModel.FindOneByIDV2(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var update = {};
                update['vi_name']      = data.vi_name;
                update['en_name']      = data.en_name ;
                update['item_type']    = data.item_type ;
                update['payment_type'] = data.payment_type;
                update['disabled']     = data.disabled ;
                update['oh_price']     = data.oh_price ;
                update['normal_price'] = data.normal_price ;
                update['drkhoa_price'] = data.drkhoa_price ;

                serviceModel.UpdateById(update, data.service_id).then();
                Helper.ResponseFormat(res,true, update);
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
    },
    ListV1 : async function(req,res){
        var options = req.query || {};
        try{
            var result = await serviceModel.GetAllWithPromise(options);
            successHandler(res,true,200,result)
        }catch(ex){
            console.log(ex)
            successHandler(res,false,500,{},{
                message: "Problem with data",
                status: 500,
                name: "ProblemData" 
            })
        }
    },
    ListV2 : async function(req,res){
        var options = req.query || {};
        try{
            var result = await serviceModel.GetAllWithPromiseV2(options);
            successHandler(res,true,200,result)
        }catch(ex){
            console.log(ex)
            successHandler(res,false,500,{},{
                message: "Problem with data",
                status: 500,
                name: "ProblemData" 
            })
        }
    },
    ListV3 : async function(req,res){
        var options = req.query || {};
        try{
            var result = await serviceModel.GetAllWithPromise(options);
            let list = result.list;
            let config = await ConfigModel.Model.findOne();
            if(list.length == 0 || !config.service_info) successHandler(res,true,200,result)
            
            for (var i = 0; i < list.length; i++) {
                let item_type = list[i].item_type;
                if(config.service_info[item_type]){
                    list[i].his_price = list[i].his_price - config.service_info[item_type]*list[i].his_price/100; 
                }
            }
            result.list = list;
            return successHandler(res,true,200,result);
            
        }catch(ex){
            console.log(ex)
            successHandler(res,false,500,{},{
                message: "Problem with data",
                status: 500,
                name: "ProblemData" 
            })
        }
    },
}

function successHandler(res, isSuccess, status, data, error) {
    res.send({
        result: isSuccess.toString(),
        one_health_msg: data,
        error: error,
        status: status
    });
};


module.exports = ServiceController;