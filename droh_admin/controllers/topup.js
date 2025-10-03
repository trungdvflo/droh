/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var Transaction = require('../helper/transaction');
// Model
var UserModel = require('../models/user');
var AccountModel = require('../models/account');
var FirebaseModel = require('../models/firebase_token');
var InvoiceModel = require('../models/invoice');
var InvoiceModel = require('../models/invoice');
var AccountWithdrawModel = require('../models/account_withdraw');
// Service
var InvoiceService = require('../service/invoice');

var PushNotification = require('../helper/push_notification')
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "topup",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
const SendsmsService = require('../service/send_sms')

var TopupController = {
    CashInByWebAdmin : function (req,res) {
        logController.funcName = "CashInByWebAdmin";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashInByWebAdmin!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid =  Validator.TopupByWebAdmin(data);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }
            let token = req.headers.oh_token;
            // Check User Access
            UserModel.GetOneByID(data.access_by,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length ==0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                    return;
                }

                var accessInfo = result[0];
                // Check Phone
                UserModel.CheckExistUserByUsername(data.phone,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if (result.length ==0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U010","Phone invalid"));
                        return;
                    }

                    var patientInfo = result[0];

                    // find Account
                    AccountModel.FindOneByUserID(patientInfo._id, async function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A001", "Account is not exsited."));
                            return;
                        }

                        var accountInfo = result[0];
                        var credit = 0;

                        if (accountInfo.user.type !== 3) { return Helper.ResponseFormat(res, false, {}, Error.GetError("A002", "Account invalid.")); }

                        // if (cash_info.money_per_credit){
                        //     credit = Math.floor(parseFloat(data.money)  /cash_info.money_per_credit);
                        // }
                        credit = data.money
                        // Create Invoice Top Up
                        var newInvoice = InvoiceModel.Model()
                        newInvoice.invoiceType = 'top-up';
                        newInvoice.cashType = 'in';
                        newInvoice.payment = 'prepay';
                        newInvoice.creator = req.user._id;
                        newInvoice.user = patientInfo._id;
                        newInvoice.topUpBy = patientInfo._id;
                        newInvoice.originMoney = newInvoice.totalMoney = data.money;
                        newInvoice.originCredit = newInvoice.totalCredit = credit;
                        newInvoice.note = data.note || null;
                        newInvoice.cash_in_source = data.cash_in_source || 'in_cash';
                        newInvoice.meta = data.meta || {}
                        try {
                            var createdInvocie = await InvoiceModel.Model.create(newInvoice);
                            var result = await InvoiceService.PaymentInvoice(createdInvocie);
                            if (result) { 
                                result.creator =  req.user.username
                                // let resultUpdateBalanceByInv = await AccountWithdrawModel.updateBalanceByInv(createdInvocie);
                                let accountWithdraw = await AccountWithdrawModel.updateBalanceByInv(createdInvocie);
                                if (accountWithdraw == true && createdInvocie.invoiceType && createdInvocie.invoiceType == "top-up") {
                                    const key = "TOP_UP";
                                    let keyReplace = [
                                        { "key": "CREDIT", "value": data.money && !isNaN(data.money) ? Helper.ConvertCurrency(data.money) : 0 }, 
                                        { "key": "BALANCE", "value": result.balance_after && !isNaN(result.balance_after) ? Helper.ConvertCurrency(result.balance_after) : 0 }
                                    ]
                                    let phones = [patientInfo.username ? patientInfo.username : (patientInfo.username2 ? patientInfo.username2 : '') ];
                                    let sendsmsService = new SendsmsService(key, keyReplace, phones, token);
                                    let smsResult = await sendsmsService.sendSms();
                                    if (!smsResult) {
                                        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Send Sms failed.'));
                                    }
                                }
                                Helper.ResponseFormat(res,true,result);
                            }
                        } catch (error) {
                            Helper.ConsoleLog(error);
                            logger.error(error,logObj);
                            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
                        }
                        /*  Test
                        var cash_in = {
                            cash: {
                                type: 8,
                                cash_by : accessInfo._id
                            },
                            value: credit
                        }

                        var tran_id = (new Date).getTime();
                        Transaction.CashInOut(accountInfo._id, cash_in, "in", tran_id, 1, function (err, result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res,true,result);

                            // Send Noti
                            FirebaseModel.FindOneByUser(patientInfo._id,function (err,result) {
                                if(err){
                                    logger.error(err,logObj);
                                    return;
                                }

                                if(result.length == 0){
                                    Helper.ConsoleLog("Not found token")
                                    return;
                                }

                                var firebashInfo = result[0];
                                var dataNoti = {
                                    title : "Nạp tiền thành công",
                                    body : "Bạn đã nạp thành công "+ credit +" credit vào tài khoản."
                                }

                                if(notification_message){
                                    if(notification_message.cash_in_card){
                                        if(notification_message.cash_in_card.title){
                                            dataNoti.title =notification_message.cash_in_card.title;
                                        }

                                        if (notification_message.cash_in_card.body){
                                            dataNoti.body =notification_message.cash_in_card.body
                                            if (dataNoti.body && dataNoti.body.indexOf("@value@") > -1){
                                                dataNoti.body = dataNoti.body.toString().replace("@value@",credit);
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
                        */
                    })

                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}
module.exports = TopupController;