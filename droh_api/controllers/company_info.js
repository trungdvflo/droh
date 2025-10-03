/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var CompanyInfoModel = require('../models/company_info');
var UserModel = require('../models/user');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "company_info",
    type : "Controller"
}

var Validator = require('../helper/validator');
var logObj = "";
var CompanyInfoController = {
    GetCompanyInfo : function (req,res) {
        logController.funcName = "GetConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetConfig!!!",logObj);
        try{
            CompanyInfoModel.FindOne(function (err,result) {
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
    UpdateCompanyInfo : function (req,res) {
        logController.funcName = "UpdateConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateConfig!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var company_info = body.one_health_msg.company_info;
            //Valid config
            var valid = Validator.ValidCompanyInfo(company_info);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            // Check user and permission
            UserModel.GetOneByID(company_info.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ConsoleLog(result);
                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U003","User id invalid"));
                    return;
                }

                var userInfo = result[0];
                if(userInfo.type != 1 && userInfo.type != 4){
                    Helper.ResponseFormat(res,false,{},Error.GetError("CG001","User have not permission"));
                    return;
                }

                CompanyInfoModel.UpdateConfig(company_info.update,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                    cash_info  = result.cash_info;
                    notification_message = result.notification_message;
                    Helper.ConsoleLog(cash_info)
                })
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = CompanyInfoController;