/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var ConfigModel = require('../models/config');
var UserModel = require('../models/user');
var tokenSecurity = require('../helper/token_security')
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "config",
    type : "Controller"
}
var request = require("request");
var nconf = require("nconf");
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var url_server_mobile  = "http://localhost:3000";
if (nconf.get("url_server_mobile")){
    url_server_mobile =nconf.get("url_server_mobile");
}
var Validator = require('../helper/validator');
var logObj = "";

var ConfigController = {
    GetConfig : function (req,res) {
        logController.funcName = "GetConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetConfig!!!",logObj);
        try{
            ConfigModel.FindOne(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003"));
        }
    },
    UpdateConfig : function (req,res) {
        logController.funcName = "UpdateConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateConfig!!!",logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var config = body.one_health_msg.config;
            //Valid config
            var valid = Validator.ValidConfig(config);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            // Check user and permission
            UserModel.GetOneByID(config.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002"));
                    return;
                }

                Helper.ConsoleLog(result);
                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U003"));
                    return;
                }

                var userInfo = result[0];
                if(userInfo.type != 1 && userInfo.type != 4){
                    Helper.ResponseFormat(res,false,{},Error.GetError("CG001"));
                    return;
                }

                ConfigModel.UpdateConfig(config.update,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002"));
                        return;
                    }


                    cash_info  = result.cash_info;
                    notification_message = result.notification_message;
                    pac_server = result.pac_server;
                    his_server = result.his_server;
                    Helper.ConsoleLog(cash_info)

                    var url = url_server_mobile + "/config/reload"
                    tokenSecurity.CreateTokenSend(function (err,result) {
                        if(err){
                            logger.error(err)
                            Helper.ConsoleLog("Create token fail")
                            Helper.ConsoleLog(err);
                            return;
                        }

                        var tokenInfo = result;
                        var token = result.token + "[$]" + result.time;
                        var header  = {
                            token : token
                        }
                        request({
                            url: url,
                            method: "GET",
                            headers: header,
                        },function (err,res,body) {
                            if(err){
                                callback(err);
                                Helper.ConsoleLog(err);
                                return;
                            }

                            var result = JSON.parse(body)
                            //Helper.ConsoleLog(result);
                            if(!result || !result.result){
                                callback("Fail request  mobile server");
                                Helper.ConsoleLog("Fail request mobile server")
                                return;
                            }

                            Helper.ConsoleLog("Success request mobile server")

                        });
                    })


                    Helper.ResponseFormat(res,true,result);
                })
            })


        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003"));
        }
    },
    FindMoneyPerCredit : function (req,res) {
        logController.funcName = "GetConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetConfig!!!",logObj);
        try{
            ConfigModel.FindOne(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002"));
                    return;
                }

                Helper.ResponseFormat(res,true,{ money_per_credit :  result[0].cash_info.money_per_credit });
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003"));
        }
    },
    saveCashInfo: function(request, response) {
        var data = request.body
        return console.log(data)
        //ConfigModel.saveCashInfo()
        
        var findObj = {
            app_code: data.finditem._id
        }
        
        var updateObj = {
            app_code: data.finditem._id
        }
        
        //VersionModel.updateAttr(findObj, updateObj, callback);
        
        
        ConfigModel.FindOne(function (err, result) {
            if(err)
                return Helper.ResponseFormat(response, false, {}, Error.GetError("002"))
            ConfigModel.saveCashInfo(data, function(result){
                Helper.ResponseFormat(response, true, result)
            })
        })
    }
    
}

module.exports = ConfigController;