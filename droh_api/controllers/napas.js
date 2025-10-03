/**
 * Created by Admin on 5/13/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var NapasModel = require('../models/napas');
var UserModel = require('../models/user');
var AccountModel = require('../models/account');
var FirebaseModel = require('../models/firebase_token');
var PaymentHisModel = require('../models/payment_his');
var PushNotification = require('../helper/push_notification');
var Transaction = require('../helper/transaction')
var hash  = require('crypto-js');
var nconf =  require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var logController = {
    funcName : "",
    fileName : "napas",
    type : "Controller"
}
var napasInfo = {
    url : "https://sandbox.napas.com.vn/gateway/vpcpay.do",
    merchantID  : "SMLTEST",
    accessCode : "ECAFAB",
    secureHash : "198BE3F2E8C75A53F38C1C4A5B6DBA27"
}

if(nconf.get("napas")){
    napasInfo = nconf.get("napas");
}
var Validator = require('../helper/validator');
var logObj = "";
var Napas =  {
    RequestNapasCashIn : function (req,res) {
        logController.funcName = "RequestNapasCashIn";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call RequestNapasCashIn!!!",logObj);
        Helper.ConsoleLog("RequestNapasCashIn - Napas Controller", req.headers, req.body);
        try{
            /*Virtual Payment Client
            URL:  https://sandbox.napas.com.vn/gateway/vpcpay.do
            Merchant ID:   SMLTEST
            Access Code:   ECAFAB
            Secure Hash:   198BE3F2E8C75A53F38C1C4A5B6DBA27 */
            var body = Helper.RequestFormatBody(req);
            var napas = body.one_health_msg.napas;
            var user = body.one_health_msg.user;
            var server_url = "https://mobile.onehealth.vn:3000"
            if(nconf.get("url_server")){
                server_url = nconf.get("url_server")
            }
            if (Validator.isNumber(napas.amount)){
                napas.amount = napas.amount * 100;
            }
            var url = napasInfo.url;
            var merchantID = napasInfo.merchantID;
            var accessCode =napasInfo.accessCode;
            var secureHash = napasInfo.secureHash;
            var version = "2.0";
            var command = "pay";
            var cardtype = "Visa";
            var locate = "vn";
            var currencyCode = "VND";
            var ticketNo = "112.109.91.131";
            var returnURL = server_url+ "/napas/return/"+ user.id;
            var orderInfo = "OH" + (new Date).getTime().toString();
            var merchTxnRef = (new Date).getTime().toString();
            var backURL = server_url+"/napas/back?vpc_OrderInfo="+orderInfo;
            var strKey = ""
            var keys = [];

            napas.merchantID = merchantID;
            napas.accessCode = accessCode;
            napas.command =command;
            napas.version = version;
            napas.locate =locate;
            napas.currencyCode = currencyCode;
            napas.ticketNo = ticketNo;
            napas.returnUrl = returnURL;
            napas.backUrl = backURL;
            napas.orderInfo = orderInfo;
            napas.merchTxnRef = merchTxnRef;
            //napas.paymentGateway = "ATM"




            for (key in napas) {
                if (napas.hasOwnProperty(key)) {
                    keys.push(key);
                }
            }

            keys.sort();

            strKey =secureHash
            for (i = 0; i < keys.length; i++) {
                var key = keys[i];
                strKey +=  napas[key]
            }
            Helper.ConsoleLog(strKey);
            var hashStr =  hash.MD5(strKey).toString()
            hashStr = hashStr.toString().toUpperCase();
            url += "?vpc_Merchant=" + merchantID
                +"&vpc_Version=" + version
                +"&vpc_Command=" + command
                +"&vpc_AccessCode=" + accessCode
                +"&vpc_Amount=" + napas.amount
                +"&vpc_Locale=" + locate
                +"&vpc_CurrencyCode=" + currencyCode
                +"&vpc_TicketNo=" + ticketNo
                +"&vpc_ReturnURL=" + returnURL
                +"&vpc_BackURL=" + backURL
                +"&vpc_OrderInfo=" + orderInfo
                //+"&vpc_PaymentGateway=" + "ATM"
                +"&vpc_MerchTxnRef=" + merchTxnRef
                +"&vpc_SecureHash=" + hashStr

            var response = {
                url : url,
                hash : hashStr
            }

            var napas_create = {
                vpc_version : version,
                vpc_locale : locate,
                vpc_command : command,
                vpc_merchant : merchantID,
                vpc_merchatxnref : merchTxnRef,
                vpc_amount : napas.amount,
                vpc_currencycode : currencyCode,
                vpc_securehash : hashStr,
                vpc_ticketno : ticketNo,
                vpc_return : returnURL,
                vpc_back : backURL,
                type : 1,
                vpc_orderinfo : orderInfo,
                user : user.id
            }

            NapasModel.Create(napas_create,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,response);
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    ReturnFromNapas : function (req,res) {
        logController.funcName = "RequestNapasCashIn";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call RequestNapasCashIn!!!",logObj);
        Helper.ConsoleLog("RequestNapasCashIn - Napas Controller", req.headers, req.body);
        try{
            var user_id = req.param("userid");
            var queries = req.query;
            var secureHash=napasInfo.secureHash;
            var keys = [];
            var vpc_SecureHash =  queries.vpc_SecureHash
            queries.vpc_SecureHash = undefined;
            for (key in queries) {
                if (queries.hasOwnProperty(key)) {
                    keys.push(key);
                }
            }
            var strKey =secureHash
            for (var i = 0; i < keys.length; i++) {
                var key = keys[i];
                if ( queries[key] != undefined){
                    strKey +=  queries[key]
                }
            }
            keys.sort();
            Helper.ConsoleLog(strKey);
            var hashStr =  hash.MD5(strKey).toString();
            if (hashStr.toString().toUpperCase() == vpc_SecureHash.toString().toUpperCase()){
                AccountModel.FindOneByUserID(user_id,function (err,result) {
                    if(err){
                        res.sendFile(appRoot +"/views/napas_error.html")
                        //Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if (result.length == 0){
                        res.sendFile(appRoot +"/views/napas_error.html")
                        //Helper.ResponseFormat(res,false,{},Error.GetError("A001","Account is not exsited"));
                        return;
                    }
                    var accountInfo = result[0];
                    if (!queries.vpc_ResponseCode || !queries.vpc_MerchTxnRef || !queries.vpc_OrderInfo ){
                        res.sendFile(appRoot +"/views/napas_error.html")
                        //Helper.ResponseFormat(res,false,Error.GetError("N002","Napas transaction invalid"));
                        return;
                    }

                    console.log("queries ",queries);
                    var condition = {
                        vpc_orderinfo : queries.vpc_OrderInfo
                    }
                    console.log("conditions ",condition);
                    NapasModel.FindByOption(condition,function (err,result) {
                        if(err){
                            res.sendFile(appRoot +"/views/napas_error.html")
                            //Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        if(result.length ==0){
                            res.sendFile(appRoot +"/views/napas_error.html")
                            //Helper.ResponseFormat(res,false,Error.GetError("N002","Napas transaction invalid"));
                            return;
                        }

                        var napasRequest = result[0];
                        if (napasRequest.type != 1){
                            res.sendFile(appRoot +"/views/napas_error.html")
                            //Helper.ResponseFormat(res,false,Error.GetError("N004","Can not access transaction"));
                            return;
                        }

                        var napas = {}
                        for (key in queries) {
                            if (queries.hasOwnProperty(key)) {
                                napas[key.toString().toLowerCase()] = queries[key]
                            }
                        }
                        napas.type = 2;
                        NapasModel.UpdateByID(napasRequest._id,napas,function (err,result) {
                            if (err){
                                res.sendFile(appRoot +"/views/napas_error.html")
                                //Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if (queries.vpc_ResponseCode && queries.vpc_ResponseCode  == 0){
                                napasRequest.vpc_amount =  napasRequest.vpc_amount/ 100;
                                // 1000 = 1 credit
                                var cashValue = napasRequest.vpc_amount / cash_info.money_per_credit;
                                var cash_in = {
                                    cash : {
                                        type : 1,
                                        napas : napasRequest._id
                                    },
                                    value : cashValue
                                }
                                var tran_id = queries.vpc_TransactionNo;
                                Helper.ConsoleLog(JSON.stringify(cash_in));
                                Helper.ConsoleLog(tran_id);

                                res.sendFile(appRoot +"/views/napas_success.html")
                                /*Transaction.CashInOut(accountInfo._id,cash_in,"in",tran_id,1,function (err,result) {
                                    if (err) {
                                        res.sendFile(appRoot +"/views/napas_error.html")
                                        //Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        Helper.ConsoleLog("Cash In fail !!!");
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    Helper.ConsoleLog(result);
                                    if (!result) {
                                        res.sendFile(appRoot +"/views/napas_error.html")
                                        //Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                        Helper.ConsoleLog("Cash In fail please check data !!!");
                                        return;
                                    }

                                    Helper.ConsoleLog("Cash In success !!!");
                                 //   Helper.ResponseFormat(res,true,{});

                                    res.sendFile(appRoot +"/views/napas_success.html")
                                    FirebaseModel.FindOneByUser(user_id,function (err,result) {
                                        if(err ){
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        if (result.length ==0){
                                            Helper.ConsoleLog("not found token firebase !!!");
                                            return;
                                        }

                                        firebashInfo = result[0];

                                        data = {
                                            title : "Nạp tiền thành công",
                                            body : "Bạn đã nạp thành công "+cashValue +" credit vào tài khoản."
                                        }

                                        if(nconf.get('notification_message')){
                                            var notification_message = nconf.get('notification_message');
                                            if(notification_message.cash_in_napas){
                                                if(notification_message.cash_in_napas.title){
                                                    data.title =notification_message.cash_in_napas.title;
                                                }

                                                if (notification_message.cash_in_napas.body){
                                                    data.body =notification_message.cash_in_napas.body
                                                    if (data.body && data.body.indexOf("@value@") > -1){
                                                        data.body = data.body.toString().replace("@value@",cashValue);
                                                    }
                                                }

                                            }
                                        }
                                        data.type = 6;
                                        data.extra = null;
                                        data.os = result[0].os;
                                        Helper.ConsoleLog(JSON.stringify(data));
                                        PaymentHisModel.FindByOption({ transaction : queries.vpc_TransactionNo },function (err,result) {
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
                                })*/
                            }else{
                                res.sendFile(appRoot +"/views/napas_error.html")
                                //Helper.ResponseFormat(res,false,Error.GetError("N002","Napas transaction invalid"));
                            }
                        })
                    })
                })


            }else{
                Helper.ResponseFormat(res,false,Error.GetError("N001","Hash code invalid"));
            }
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    BackFromNapas : function (req,res) {
        logController.funcName = "BackFromNapas";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call BackFromNapas!!!",logObj);
        Helper.ConsoleLog("BackFromNapas - Napas Controller", req.headers, req.body);
        try{
            var vpc_OrderInfo = req.query.vpc_OrderInfo;
            if (!vpc_OrderInfo){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            var condition = {
                vpc_orderinfo : vpc_OrderInfo
            }
            NapasModel.FindByOption(condition,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("N003","Napas transaction invalid"));
                    return;
                }

                NapasModel.UpdateByID(result[0].id,{ type  : 3 },function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    //Helper.ResponseFormat(res,true,{});
                    res.sendFile(appRoot +"/views/napas_back.html")
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports  = Napas;