/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var RequestOtherSystemModel=  require("../models/request_other_system");
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "rate",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var RequestOtherSystemController  = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            var options = {}
            RequestOtherSystemModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }
}

module.exports = RequestOtherSystemController;