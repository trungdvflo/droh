/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var RateModel = require('../models/rate');
// Service
var RateService = require('../service/rate');
var UserModel = require("../models/user");
var FirebaseModel = require("../models/firebase_token");
// Helper
var PushNotification = require("../helper/push_notification")
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "rate",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var RateController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Rate Controller", req.headers, req.body);
        try{
            RateModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetList : function (req,res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!",logObj);
        try{
            var query = req.query;
            var options = {}
            if(query){
                if(query.user){
                    options.user = query.user;
                }
            }
            RateModel.GetList(function (err,result) {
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
    },
    Create : function (req,res) {
        try{
            var body = Helper.RequestFormatBody(req);
            var rate = body.one_health_msg.rate;
            if(!rate){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }
            // Valid
            var valid = Validator.ValidCreateRate(rate);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            //check existed doctor
            UserModel.GetOneByID(rate.doctor.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U020","doctor is not existed"));
                    return;
                }
                var doctorInfo = result[0];

                UserModel.GetOneByID(rate.patient.id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length ==0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U023","patient is not existed"));
                        return;
                    }

                    var patientInfo = result[0];

                    var rateNew = {
                        doctor : doctorInfo._id,
                        patient : patientInfo._id,
                        rate : rate.rate
                    }

                    RateModel.Create(rateNew,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        var condition = {
                            doctor : doctorInfo._id
                        }
                        RateModel.CalculateRateByCondition(condition,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            var rate = result.rate;
                            var infoUpdate = {
                                rate : rate
                            }
                            UserModel.UpdateByID(doctorInfo._id,infoUpdate,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res,true,result);
                            })
                        })

                    })
                })

            })

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    RateUserByUserID : function (req,res) {
        logController.funcName = "RateUserByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call RateUserByUserID!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidRatePatient(data)
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            if(!data.comment){
                data.comment = ""
            }

            var type = -1;
            var idObjectRate = null;
            if(data.type){
                type = data.type;
            }

            if(data.id){
                idObjectRate = data.id;
            }

            RateService.RateToUser(data.doctor,data.patient,data.rate,data.comment,type,idObjectRate,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(!result){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result)
                var rateInfo = result;

                //Send notification to
                FirebaseModel.FindOneByUser(data.doctor,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        return;
                    }

                    if(result.length ==0){
                        Helper.ConsoleLog("Token not found");
                        logger.error("Token not found",logObj);
                        return;
                    }

                    var userToken = result[0];
                    var notificationData= {
                        title : "Bạn vừa đươc đánh giá.",
                        body : "Bạn vừa nhận đươc một đánh giá từ bệnh nhân."
                    }

                    if(notification_message){
                        if(notification_message.rating){
                            var notiData = notification_message.rating;
                            notificationData.title = notiData.title;
                            notificationData.body = notiData.body;
                        }
                    }

                    notificationData.type = 18;
                    notificationData.extra = {
                        rate : rateInfo._id
                    }
                    notificationData.os = userToken.os;
                    PushNotification.SendNotification(notificationData,userToken.token,function (err,result) {
                        if(err){
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            return;
                        }

                        logger.info(result,logObj);
                    })
                })
            })

        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    RateUserByPhone : function (req,res) {
        logController.funcName = "RateUserByPhone";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call RateUserByPhone!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidRateUserByPhone(data)
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            UserModel.CheckExistUserByUsername(data.patient,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length ==0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("VC002","phone invalid"));
                    return;
                }

                var patientInfo = result[0];
                UserModel.CheckExistUserByUsername(data.doctor,function (err,result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("VC002", "phone invalid"));
                        return;
                    }

                    var doctorInfo = result[0];
                    if(!data.comment){
                        data.comment = ""
                    }

                    var type = -1;
                    var idObjectRate = null;
                    if(data.type){
                        type = data.type;
                    }

                    if(data.id){
                        idObjectRate = data.id;
                    }

                    RateService.RateToUser(doctorInfo._id,patientInfo._id,data.rate,data.comment,type,idObjectRate,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        if(!result){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,result)
                        var rateInfo = result;
                        //Send notification to
                        FirebaseModel.FindOneByUser(doctorInfo._id,function (err,result) {
                            if(err){
                                Helper.ConsoleLog(err);
                                logger.error(err,logObj);
                                return;
                            }

                            if(result.length ==0){
                                Helper.ConsoleLog("Token not found");
                                logger.error("Token not found",logObj);
                                return;
                            }

                            var userToken = result[0];
                            var notificationData= {
                                title : "Bạn vừa đươc đánh giá.",
                                body : "Bạn vừa nhận đươc một đánh giá từ bệnh nhân."
                            }

                            if(notification_message){
                                if(notification_message.rating){
                                    var notiData = notification_message.rating;
                                    notificationData.title = notiData.title;
                                    notificationData.body = notiData.body;
                                }
                            }

                            notificationData.type = 18;
                            notificationData.extra = {
                                rate : rateInfo._id
                            }
                            notificationData.os = userToken.os;
                            PushNotification.SendNotification(notificationData,userToken.token,function (err,result) {
                                if(err){
                                    Helper.ConsoleLog(err);
                                    logger.error(err,logObj);
                                    return;
                                }

                                logger.info(result,logObj);
                            })
                        })
                    })
                })
            })
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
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
            var query = req.query;
            var options = {}
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            if(query){
                if(query.page){
                    options.page = query.page;
                }

                if(query.showAll){
                    options.showAll = query.showAll;
                }
            }

            RateModel.FindOneByIdV2(param.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch(ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
            Helper.ConsoleLog(ex);
        }
    },
    FindOneByUserID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var param = req.params;
            var query = req.query;
            var options = {}
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            if(query){
                if(query.page){
                    options.page = query.page;
                }

                if(query.showAll){
                    options.showAll = query.showAll;
                }
            }

            RateModel.FindOneByUserID(param.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = RateController;