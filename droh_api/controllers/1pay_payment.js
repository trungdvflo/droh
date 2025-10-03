/**
 * Created by Admin on 7/18/2017.
 */
    var Helper = require('../helper/helper');
    var Error = require('../helper/error');
    var OnePayPaymentModel = require('../models/account');
    var PaymentHisModel = require('../models/payment_his');
    var FirebaseModel = require('../models/firebase_token');
    var AccountModel = require('../models/account');
    var Transaction = require('../helper/transaction');
    var PushNotification = require('../helper/push_notification')
    var OnePayService = require('../service/1pay_service')
    var logger = require('../helper/logger');
    var Contanst = require('../contants');
    var logController = {
        funcName: "",
        fileName: "1pay_payment",
        type: "Controller"
    }
    var Validator = require('../helper/validator');
    var logObj = "";
    var mongoose = require('mongoose');
    var OnePayPaymentController = {
        Create: function (req, res) {
            logController.funcName = "Create";
            logObj = Helper.NewObjLogType(logController);
            logger.info("call Create!!!", logObj);
            try {
                var body = Helper.RequestFormatBody(req);
                var data = body.one_health_msg.data;
                var valid = Validator.ValidOnePayCreate(data);
                if (!valid.status) {
                    Helper.ResponseFormat(res, false, {}, valid.error);
                    return;
                }

                OnePayService.CardCharging(data, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    var onePayInfo =  JSON.parse(JSON.stringify(result)) ;
                    Helper.ConsoleLog(onePayInfo)
                    if (onePayInfo.status_1pay =="00" && onePayInfo.amount > 0 ){
                        Helper.ResponseFormat(res,true,onePayInfo);
                        /*AccountModel.FindOneByUserID(data.user.id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            if (result.length == 0){
                                Helper.ResponseFormat(res, false, {}, Error.GetError("A009", "User not have account"));
                                return;
                            }
                            var accountInfo = result[0];

                            Helper.ConsoleLog(onePayInfo.amount)
                            Helper.ConsoleLog(cash_info.money_per_credit)

                            var onePayRate = [
                                {
                                    "type" : "viettel",
                                    "rate" : 0.8325
                                },
                                {
                                    "type" : "mobifone",
                                    "rate" : 0.8375
                                },
                                {
                                    "type" : "vinaphone",
                                    "rate" : 0.8375
                                },
                                {
                                    "type" : "vnmobile",
                                    "rate" : 0.8625
                                },
                                {
                                    "type" : "gate",
                                    "rate" : 0.8525
                                },
                                {
                                    "type" : "vcoin",
                                    "rate" : 0.8625
                                }
                            ]

                            onePayRate = Contanst.ONEPAY_RATE;

                            if (cash_info.one_pay){
                                onePayRate = cash_info.one_pay;
                            }

                            var rate = 0.8;
                            for ( var i=0;i < onePayRate.length;i++ ){
                                var infoRate = onePayRate[i];
                                if(infoRate.type ==  onePayInfo.type){
                                    Helper.ConsoleLog( onePayInfo.type);
                                    rate = infoRate.rate
                                    break;
                                }
                            }

                            var moneyCash  = Math.floor( onePayInfo.amount * rate);
                            Helper.ConsoleLog(moneyCash);
                            var creditCash = Math.floor(moneyCash / cash_info.money_per_credit);
                            Helper.ConsoleLog(creditCash)
                            var cashValue = Math.round(creditCash)
                            var cash_in = {
                                cash : {
                                    type : 5,
                                    one_pay : onePayInfo._id
                                },
                                value : cashValue
                            }
                            var tran_id = onePayInfo.transId;
                            Helper.ConsoleLog(JSON.stringify(cash_in));
                            Helper.ConsoleLog(tran_id);
                            Transaction.CashInOut(accountInfo._id,cash_in,"in",tran_id,1,function (err,result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                onePayInfo.credit = cashValue;
                                Helper.ResponseFormat(res,true,onePayInfo)
                                FirebaseModel.FindOneByUser(data.user.id,function (err,result) {
                                    if(err ){
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    if (result.length ==0){
                                        Helper.ConsoleLog("not found token firebase !!!");
                                        return;
                                    }

                                    var firebashInfo = result[0];
                                    data = {
                                        title : "Nạp tiền thành công",
                                        body : "Bạn đã nạp thành công "+cashValue +" credit vào tài khoản."
                                    }

                                    if(notification_message){
                                        if(notification_message.cash_in_card){
                                            if(notification_message.cash_in_card.title){
                                                data.title =notification_message.cash_in_card.title;
                                            }

                                            if (notification_message.cash_in_card.body){
                                                data.body =notification_message.cash_in_card.body
                                                if (data.body && data.body.indexOf("@value@") > -1){
                                                    data.body = data.body.toString().replace("@value@",cashValue);
                                                }
                                            }

                                        }
                                    }
                                    data.type = 17;
                                    data.extra = null;
                                    data.os = firebashInfo.os;
                                    PaymentHisModel.FindByOption({ transaction : onePayInfo.transId },function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        Helper.ConsoleLog(result);
                                        Helper.ConsoleLog(JSON.stringify(data));
                                        if (result.length > 0){
                                            data.extra = {
                                                payment_his : {
                                                    id : result[0]._id
                                                }
                                            }

                                            PushNotification.SendNotification(data,firebashInfo.token,function (err,result) {
                                                if (err){
                                                    Helper.ConsoleLog(err);
                                                    return;
                                                }

                                                Helper.ConsoleLog(result);
                                            })
                                        }


                                    })


                                })

                                OnePayPaymentModel.UpdateByID(onePayInfo._id,{ status : 4 },function (err,result) {
                                    if(err){
                                        Helper.ConsoleLog(err);
                                        return
                                    }

                                    Helper.ConsoleLog(result);
                                })
                            })
                        })*/
                    }else{
                        Helper.ResponseFormat(res, false, onePayInfo,Error.GetError("1P002","Thẻ không đúng vui lòng check lại serial và pin."));
                    }


                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            }
        }
    }

module.exports = OnePayPaymentController;