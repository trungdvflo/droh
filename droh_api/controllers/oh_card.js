var Helper = require('../helper/helper');
var OHHelper = require('../helper/oh_card');
var logger = require('../helper/logger');
var Validator = require("../helper/validator");
// Model
var OHCardModel = require("../models/oh_card");
var AccountModel = require("../models/account");
var FirebaseModel = require("../models/firebase_token");
// Service
var OHCardService = require('../service/oh_card');
// Transaction
var Transaction =  require('../helper/transaction');
var PushNotification = require('../helper/push_notification')
var Error = require('../helper/error');
var mongoose = require('mongoose');
var logController = {
    funcName : "",
    fileName : "oh_card",
    type : "controller"
}
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var OHCardController = {
    GetList : function (req,res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!",logObj)
        try{
            OHCardModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    CreateByLotNumber : function (req,res) {
        logController.funcName = "CreateByLotNumber";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CreateByLotNumber!!!",logObj)
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidCreateByLotNumber(data);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            OHHelper.GenCodeBySeq('oh_card','lot_number',"",function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    Helper.ConsoleLog(err);
                    return;
                }

                if (!result){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    Helper.ConsoleLog("Fail Create");
                    return;
                }

                var lot_number =result.seq;
                OHCardService.CreateOHCardByLot(lot_number,data.quantity,data.money,function (err,result) {
                    if (err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        Helper.ConsoleLog(err);
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    CashInByOHCard : function (req,res) {
        logController.funcName = "CashInByOHCard";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashInByOHCard!!!",logObj)
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if (!data || !data.pin || !data.serial || !data.user){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"))
                return;
            }

            // Find Card
            return OHCardModel.FindBySerial(data.serial,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length ==0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("OH001","Card not found or wrong pin"));
                    return;
                }
                var cardInfo = result[0];
                var hash = OHCardService.CreateHMACFromPin(data.pin,data.serial)

                if (!hash || hash != cardInfo.hash){
                    Helper.ResponseFormat(res,false,{},Error.GetError("OH001","Card not found or wrong pin"));
                    return;
                }

                if(cardInfo.status == 2){
                    Helper.ResponseFormat(res,false,{},Error.GetError("OH002","Card was used."));
                    return;
                }

                //Update status
                return OHCardModel.UpdateByOptionNotMulti ({ _id : cardInfo._id , status : { $ne : 2 }},{
                     status : 2 ,
                     user : data.user,
                     use_time : new Date()
                },function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }
                
                    return Helper.ResponseFormat(res,true,{})
                    // Find Account
                    /*AccountModel.FindOneByUserID(data.user,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        if (result.length == 0){
                            Helper.ResponseFormat(res,false,{},Error.GetError("A001","Account is not exsited"));
                            return;
                        }

                        var accountInfo = result[0];
                        // Cash In
                        var cashOHCard = {
                            cash: {
                                type: 7,
                                serial : data.serial
                            },
                            value: cardInfo.credit
                        }

                        var tran_id = (new Date).getTime();
                        Transaction.CashInOut(accountInfo._id, cashOHCard, "in", tran_id, 1, function (err, result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res,true,{})
                            // Push Notification to user
                            FirebaseModel.FindOneByUser(data.user,function (err,result) {
                                if(err){
                                    logger.error(err,logObj);
                                    Helper.ConsoleLog(err);
                                    return
                                }

                                if(result.length ==0){
                                    Helper.ConsoleLog("Token user not found");
                                    logger.error("Token user not found",logObj);
                                    return
                                }

                                var firebashInfo = result[0];
                                var dataNoti = {
                                    title : "Nạp tiền thành công",
                                    body : "Bạn đã nạp thành công "+ cardInfo.credit +" credit vào tài khoản."
                                }

                                if(notification_message){
                                    if(notification_message.cash_in_card){
                                        if(notification_message.cash_in_card.title){
                                            dataNoti.title =notification_message.cash_in_card.title;
                                        }

                                        if (notification_message.cash_in_card.body){
                                            dataNoti.body =notification_message.cash_in_card.body
                                            if (dataNoti.body && dataNoti.body.indexOf("@value@") > -1){
                                                dataNoti.body = dataNoti.body.toString().replace("@value@",cardInfo.credit);
                                            }
                                        }

                                    }
                                }
                                dataNoti.type = 21;
                                dataNoti.extra = null;
                                dataNoti.os = firebashInfo.os;
                                PushNotification.SendNotification(dataNoti,firebashInfo.token,function (err,result) {

                                })
                            })
                        })
                    })*/
                })

            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = OHCardController;