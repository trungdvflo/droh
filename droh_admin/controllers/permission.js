//  PermissionController
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var PermissionModel = require('../models/permission');
var repoCommon = require('../service/common');
var logController = {
    funcName : "",
    fileName : "permission",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var permissionController = {
    GetAll: function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        var limit = (req.param('limit') || req.body.limit || 100);
        try{
            PermissionModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }
                Helper.ResponseFormat(res,true,result);
            },{ limit : limit })
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    FindOneByID: function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var id = req.param("id");
            if (!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            PermissionModel.FindOneByID(id,function (err,result) {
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
    FindOneByGroupID: function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        try {
            var id = req.param("id");
            if (!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            PermissionModel.FindOneByGroupID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }
                Helper.ResponseFormat(res,true,result);
            })
        } catch (ex) {
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    remove: function (request, response) {
        var data = {_id: request.param('id')};
        return PermissionModel.remove(data, function(result) {
            Helper.ResponseFormat(response, true, true);
        });
    },
    getItemByPage: function (request, response) {
        return permissionController.search(request, response);
    },
    count: function (request, response) {
        return PermissionModel.count({deleted:{$ne:1}}, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    update: function (request, response) {
        var data = request.body;
        return PermissionModel.update(data, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    add: function (request, response) {
        var data = request.body;
        return PermissionModel.add(data, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    search: function(request, response) {
        var searchvalue = request.body.searchvalue || '';
        var data = {page: request.body.page};
        if(request.body.sort)
            data.sort = request.body.sort;
        data = repoCommon.getQueryParams(data);
        data.search = permissionController.getSearchParams(searchvalue);
        PermissionModel.count(data.search, function(numberRow) {
            return PermissionModel.getItemByPage(data, function(result) {
                Helper.responseJson(response,true,result,200, {totalitem:numberRow,curpage:data.page});
            });
        });
    },
    getSearchParams: function(searchvalue) {
        if(searchvalue=='')
            return {deleted : { $ne: 1 }};
        return { 
            $or : [
                { alias: new RegExp(searchvalue, 'i') },
                { name: new RegExp(searchvalue, 'i') },
                { description: new RegExp(searchvalue, 'i') }
            ],
            deleted : { $ne: 1 }
        }
    },
    getSearchShowParams: function(searchvalue) {
        if(searchvalue=='')
            return {deleted : { $ne: 1} , show: 1 };
        return { 
            $or : [
                { alias: new RegExp(searchvalue, 'i') },
                { name: new RegExp(searchvalue, 'i') },
                { description: new RegExp(searchvalue, 'i') },
                { show: 1 }
            ],
            deleted : { $ne: 1} , 
            show: 1
        }
    }
}

module.exports = permissionController;