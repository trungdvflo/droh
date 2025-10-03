/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var groupUserModel = require('../models/group_user');
var UserModel = require('../models/user');
var RoleModel = require('../models/role');
var logController = {
    funcName : "",
    fileName : "health_service",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var GroupUserController = {
    GetAll: function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Group Controller", req.headers, req.body);
        try{
            var page = req.query.page;
            var options = {}
            if(page){
                options.page = page;
            }
            groupUserModel.GetAll(function (err,result) {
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
    GetGroupByType : function (req,res) {
        logController.funcName = "GetGroupByType";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetGroupByType!!!",logObj);
        Helper.ConsoleLog("GetGroupByType - Group Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            if (!search || !search.type){
                Helper.ResponseFormat(req,false,{},Error.GetError("001" , "Request invalid format"));
                return
            }

            groupUserModel.GetGroupByType(search.type,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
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
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Group Controller", req.headers, req.body);
        try{
            var id = req.param("id");
                if(!id){
                    Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                    return;
                }

            groupUserModel.FindOneByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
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
        Helper.ConsoleLog("Create - Group Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidGroupUser(data)
            if(!valid.status){
                Helper.ResponseFormat(req,true,{},valid.error);
                return
            }
            //Check User
            UserModel.GetOneByID(data.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U003","User id invalid"));
                    return;
                }

                // Permission
                var userInfo = result[0]
                if(userInfo.type != 1 && userInfo.type != 4){
                    Helper.ResponseFormat(res,false,{},Error.GetError("CG001","User have not permission"));
                    return;
                }

                //check Role exist
                RoleModel.FindOneByID(data.group.role,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length ==0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("R001","Role have not existed"));
                        return;
                    }

                    groupUserModel.Create(data.group,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,result);
                    })
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    UpdateByID : function (req,res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        Helper.ConsoleLog("UpdateByID - Group Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if(!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }
            // valid group update
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if(!data){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            //Check user
            UserModel.GetOneByID(data.user.id,function (err,result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U003", "User id invalid"));
                    return;
                }

                // Permission
                var userInfo = result[0]
                if (userInfo.type != 1 && userInfo.type != 4) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("CG001", "User have not permission"));
                    return;
                }

                RoleModel.FindOneByID(data.group.role,function (err,result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("R001", "Role have not existed"));
                        return;
                    }

                    groupUserModel.UpdateByID(id,data.group,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,result);
                    })
                })
            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }
}

module.exports = GroupUserController;
