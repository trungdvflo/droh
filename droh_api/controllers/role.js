/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var roleModel = require('../models/role');
var logController = {
    funcName : "",
    fileName : "role",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var RoleController = {
    GetAll: function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Promotion Code Controller", req.headers, req.body);
        try{
            var options = {}
            roleModel.GetAll(function (err,result) {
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
    }
}

module.exports = RoleController;