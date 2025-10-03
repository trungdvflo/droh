/**
 * Created by Admin on 3/15/2017.
 */
var VerifyModel = require('../models/verify_code');
var UserModel = require('../models/user')
var Helper = require('../helper/helper');
var randomstring = require('randomstring');
var SoapHelper = require('../helper/soap');
var logger = require('../helper/logger');
var Error = require('../helper/error');
var Validator = require('../helper/validator')
var logControllerVerifyCode = {
    funcName : "",
    fileName : "verify_code",
    type : "Controller"
}
var logObj = "";
var VerifyCode = {
    GetAll : async function (req,res) {
        try{
            logControllerVerifyCode.funcName = "getAll";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call get all!!!",logObj);
            Helper.ConsoleLog("getAll - Verify Controller",req.headers,req.body)
            var query = req.query || {};
            var condition = {};
    
            var limit = 1000;
            if(query.search){
                condition["phone"] = { $regex : query.search };
            }

            if (query.limit){
                limit = parseInt(query.limit);
            }
            var result = await VerifyModel.Model.find(condition).sort({ created_time : -1 }).limit(limit);
            if (!result){
                Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                return;
            }

            Helper.ResponseFormat(res,true,result);
            // VerifyModel.GetAll(function (err,result) {
            //     if (err){
            //         Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
            //         return;
            //     }

            //     Helper.ResponseFormat(res,true,result);
            // });
        }catch (ex){
            Helper.ResponseFormat(res, false,{},Error.GetError("003","Unknown error") );
            Helper.HandleError("getAll",ex,"Verify_Code Controller",false);
            logger.error(ex,logObj)
        }
    },
    CheckVerifyCode : function (req,res) {
        try{
            logControllerVerifyCode.funcName = "CheckVerifyCode";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call CheckVerifyCode!!!",logObj);
            Helper.ConsoleLog("CheckVerifyCode - Verify_Code - Controller",req.headers,req.body);
            var body = Helper.RequestFormatBody(req);
            var verifyCode = body.one_health_msg.verify_code;
            var type = "";
            if(req.query.type){
                type = req.query.type;
            }

            if(type){
                type = type.toLowerCase();
            }

            var validVerifyCD = Validator.ValidVerifyCode(verifyCode);
            if (!validVerifyCD.status){
                Helper.HandleError("CheckVerifyCode","value null or undefined","VerifyCode - Controller",true,verifyCode,"verifyCode");
                Helper.ResponseFormat(res, false,{},validVerifyCD.error);
                return;
            }

            UserModel.CheckExistUserByUsername(verifyCode.phone,function (err,result) {
                    if (err){
                        Helper.ResponseFormat(res,false,{ verify : 1 },Error.GetError("002","problem with data"));
                        return;
                    }

                    if(type == "reset"){
                        if (result.length == 0){
                            Helper.ResponseFormat(res,false,{ verify : 1 },Error.GetError("U003","User is invalid"));
                            return;
                        }
                    }else {
                        if (result.length > 0) {
                            Helper.ResponseFormat(res, false, {verify: 1}, Error.GetError("U004", "phone is resgisted"));
                            return;
                        }
                    }

                    VerifyModel.CheckVerifyCode(verifyCode.phone,verifyCode.pin_code,function (err,result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }
                        if (!result) {
                            Helper.ResponseFormat(res, false, {verify: 0}, Error.GetError("VC004", "pin code not found"));
                            return;
                        }

                        Helper.ResponseFormat(res, true, {verify: 1 ,id : result._id });
                    });
                    // if valid true then Create User With No Password.
                   /* UserModel.CreateUserNoPassword(verifyCode.phone,function (err,result) {
                        if (err){
                            Helper.ResponseFormat(res,false,{ verify : 1 },Error.GetError("002","problem with data"));
                            return;
                        }

                       // Helper.ConsoleLog(result);
                        Helper.ResponseFormat(res,true,{ verify : 1,user : result });
                    })*/
            })
        }catch (ex){
            Helper.ResponseFormat(res, false,{},Error.GetError("003","Unknown error") );
            Helper.HandleError("CheckVerifyCode",ex,"Verify_Code Controller",false);
            logger.error(ex,logObj)
        }
    },
    CheckVerifyResetPas : function (req,res) {
        logControllerVerifyCode.funcName = "CheckVerifyResetPas";
        logObj = Helper.NewObjLogType(logControllerVerifyCode);
        logger.info("call CheckVerifyResetPas!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var verifyCode = body.one_health_msg.verify_code;

            var validVerifyCD = Validator.ValidVerifyCode(verifyCode);
            if (!validVerifyCD.status){
                Helper.HandleError("CheckVerifyCode","value null or undefined","VerifyCode - Controller",true,verifyCode,"verifyCode");
                Helper.ResponseFormat(res, false,{},validVerifyCD.error);
                return;
            }

            UserModel.CheckExistUserByUsername(verifyCode.phone,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{ verify : 1 },Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{ verify : 1 },Error.GetError("U003","User is invalid"));
                    return;
                }

                VerifyModel.CheckVerifyCode(verifyCode.phone,verifyCode.pin_code,function (err,result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }
                    if (!result) {
                        Helper.ResponseFormat(res, false, {verify: 0}, Error.GetError("VC004", "pin code not found"));
                        return;
                    }

                    Helper.ResponseFormat(res, true, {verify: 1 ,id : result._id });
                });
            })
        }catch (ex){
            Helper.ResponseFormat(res, false,{},Error.GetError("003","Unknown error") );
            Helper.HandleError("CheckVerifyResetPas",ex,"Verify_Code Controller",false);
            logger.error(ex,logObj)
        }
    },
    Create : function (req,res) {
        try{
            logControllerVerifyCode.funcName = "create";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call create!!!",logObj);
            var body = Helper.RequestFormatBody(req);
            var phone = body.one_health_msg.phone;
            var type = req.query.type;
            Helper.ConsoleLog("create - Verify_Code - Controller",req.headers,req.body);
            if (!Validator.isPhone(phone)){
                Helper.ResponseFormat(res, false,{},Error.GetError("VC002","phone invalid"));
                return;
            }

            // Check if phone registed then not send pin
            UserModel.CheckExistUserByUsername(phone,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length > 0){
                    if(type){
                        if(type != result[0].type){
                            Helper.ResponseFormat(res, false,{},Error.GetError("U009","User type invalid"));
                            return;
                        }
                    }

                    Helper.ResponseFormat(res, false,{},Error.GetError("U004","phone is resgisted"));
                    return;
                }

                var minAdd = 30//Add 30 min expire
                var created_time = Helper.GetCurrentDate();
                var timeStamp = created_time.getTime() + minAdd*60000;
                var expire = new Date(timeStamp);
                var pin_code =  randomstring.generate({
                    length: 5,
                    charset : 'numeric'
                })

                var verifyCode = {
                    phone : phone,
                    pin_code : pin_code,
                    expire : expire,
                    created_time : created_time
                }

                VerifyModel.Create(verifyCode,function (err,result) {
                    if (err){
                        Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    var duration = result.expire.getTime()/1000 - Helper.GetCurrentDate().getTime()/1000;
                    duration = Math.round( duration )
                    Helper.ConsoleLog( duration );

                    Helper.ResponseFormat(res,true,{ phone : result.phone, duration :   duration, id : result._id });
                });

                var sms = "Verify code: " + pin_code;
                var testNotSendSMS  = body.test;
                if (body.test){
                    return;
                }
                SoapHelper.SendSMS(phone,sms,function (err,result) {});
            });

        }catch (ex){
            Helper.ResponseFormat(res, false,{},Error.GetError("003","Unknown error"));
            Helper.HandleError("create",ex,"Verify_Code Controller",false);
            logger.error(ex,logObj)
        }
    },
    CreatePinResetPas : function (req,res) {
        logControllerVerifyCode.funcName = "CreatePinIfResetPas";
        logObj = Helper.NewObjLogType(logControllerVerifyCode);
        logger.info("call CreatePinIfResetPas!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidSendPinResetPas(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            // Check user exist
            UserModel.CheckExistUserByUsername(data.user.phone,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0 ){
                    Helper.ResponseFormat(res, false,{},Error.GetError("U010" , "phone invalid"));
                    return;
                }

                var userInfo = result[0];
                var minAdd = 30//Add 30 min expire
                var created_time = Helper.GetCurrentDate();
                var timeStamp = created_time.getTime() + minAdd*60000;
                var expire = new Date(timeStamp);
                var pin_code =  randomstring.generate({
                    length: 5,
                    charset : 'numeric'
                })

                var verifyCode = {
                    phone : userInfo.username,
                    pin_code : pin_code,
                    expire : expire,
                    created_time : created_time
                }

                VerifyModel.Create(verifyCode,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                    var sms = "Verify code: " + pin_code;
                    SoapHelper.SendSMS(userInfo.username,sms,function (err,result) {});
                })
            })
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex)
        }
    }
}

module.exports = VerifyCode;