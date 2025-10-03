/**
 * Created by Admin on 7/7/2017.
 */
var districtModel  = require("../models/district");
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "district",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var DistrictController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        //logger.info("call GetAll!!!",logObj);
        try{
            var options = req.query || {};
            districtModel.GetAll(function (err,result) {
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
    FindByProvince : function (req,res) {
        logController.funcName = "FindByProvince";
        logObj = Helper.NewObjLogType(logController);
        //logger.info("call FindByProvince!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if(!data || !data.province || !data.province.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            districtModel.FindByProvince(data.province.id,function (err,result) {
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

module.exports = DistrictController
