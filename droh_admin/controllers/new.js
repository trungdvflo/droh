/**
 * Created by Admin on 5/19/2017.
 */
/**
 * Created by Admin on 5/19/2017.
 */
var fs = require("fs");
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var newModel = require('../models/new');
var logController = {
    funcName : "",
    fileName : "new",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var NewController = {
    GetList: function (req,res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!",logObj);
        Helper.ConsoleLog("GetList - New Controller", req.headers, req.body);
        try{
            var query = req.query;
            var options = {}

            if(query){
                if(query.page){
                    options.page = query.page;
                }

                if(query.search){
                    options.search = query.search;
                }
            }

            newModel.GetList(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    Create : function(req,res){
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - New Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidCreareNew(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            newModel.Create(data,function(err,result){
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    Export_JSON : function(req,res){
        logController.funcName = "Export_JSON";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Export_JSON!!!",logObj);
        Helper.ConsoleLog("Export_JSON - New Controller", req.headers, req.body);
        try{
            var options = {
                showSpecial : true,
                showAll : true
            }
            newModel.GetList(function(err,result){
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var listNews = result || [];
                var listJson = []
                for(var i=0; i < listNews.length;i++){
                    var newObj = {
                        id : listNews[i]._id,
                        url : listNews[i].url
                    }
                    listJson.push(newObj);
                }

                var path = nconf.get("news_json_path") || "";
                path += "news.json"
                fs.writeFileSync(path,JSON.stringify(listJson),'utf8');

                Helper.ResponseFormat(res,true,{})
            },options)
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    UpdateByID : function(req,res){
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        Helper.ConsoleLog("UpdateByID - New Controller", req.headers, req.body);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return
            }
            
            NewController.UpdateByID(param.id,data,function(err,result){
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);  
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    FindByID : function(req,res){
        logController.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByID!!!",logObj);
        Helper.ConsoleLog("FindByID - New Controller", req.headers, req.body);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return
            }

            newModel.FindByID(param.id,function(err,result){
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }
}

module.exports = NewController;