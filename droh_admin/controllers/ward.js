/**
 * Created by Admin on 7/7/2017.
 */
var wardModel  = require("../models/ward");
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "ward",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var WardController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            var options = req.query || {};
            wardModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    FindByDistrict : function (req,res) {
        logController.funcName = "FindByProvinceAndDistrict";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByProvinceAndDistrict!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidFindWardByDistrict(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            wardModel.FindByDistrict(data.district.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })

        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = WardController
