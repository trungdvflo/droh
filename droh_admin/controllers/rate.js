/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var RateModel = require('../models/rate');
var UserModel = require("../models/user");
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
    }
}

module.exports = RateController;