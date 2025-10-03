/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var GroupHealthServiceModel = require('../models/group_health_service');
var UserModel = require('../models/user');
var RoleModel = require('../models/role');
var fs = require('fs');
var logController = {
    funcName : "",
    fileName : "group_health_service",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var GroupHealthService = {
    GetList : function (req,res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!",logObj);
        try{
            var options = {};
            var query = req.query;
            GroupHealthServiceModel.GetList(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var param = req.params;
            var options = {}
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            GroupHealthServiceModel.FindOneByID(param.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        try{

        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    ExportJson : function (req,res) {
        logController.funcName = "ExportJson";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportJson!!!",logObj);
        try{
            var options = {};
            var query = req.query;
            options.fields = {
                "_id" : 1,
                "name" : 1,
                "icon._id" :1,
                "icon.url" : 1
            }
            GroupHealthServiceModel.GetList(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var json = JSON.stringify(result);

                if (!fs.existsSync(appRoot+"/multidata/")){
                    fs.mkdirSync(appRoot+"/multidata/")
                }

                try{
                    //fs.writeFileSync(appRoot+'/multidata/groupServiceIcon.json', json, 'utf8');
                    fs.writeFile(appRoot+'/multidata/groupServiceIcon.json', json, 'utf8', function (err) {
                        if (err) {
                            return console.log(err);
                        }

                        console.log("The file was saved!");
                    });
                }catch (ex){
                    console.log(ex);
                }
                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = GroupHealthService;
