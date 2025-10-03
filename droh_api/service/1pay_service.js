/**
 * Created by Admin on 7/14/2017.
 */
var Helper = require('../helper/helper')
var logger = require('../helper/logger');
var request = require('request');
var SHA256 = require("crypto-js/hmac-sha256");
var crypto = require('crypto');
var Contanst = require('../contants');
var logHelper = {
    funcName: "",
    fileName: "1pay_service",
    type: "service"
}
var logObj = "";
// Model
var OnePayModel = require("../models/1pay_payment");
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
var environment = "test";
if (nconf.get("environment")) {
    environment = nconf.get("environment")
}

var UpdateByTranRef = function (conditions, updateData) {
    return new Promise(function (resolve, reject) {
        try {
            OnePayModel.Model.update(conditions, updateData).then(function (updateResult) {
                OnePayModel.Model.findOne(conditions).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    reject(err);
                })
            }).catch(function (err) {
                reject(err)
            })
        } catch (ex) {
            console.log(ex);
            reject(ex)
        }
    })
}

var ReturnCredit = function (onePay) {
    var onePay = JSON.parse(JSON.stringify(onePay))
    function ReturnRate(onePayType) {
        var listRate = Contanst.ONEPAY_RATE;
        for(var i=0;i < listRate.length ;i++){
            var item = listRate[i];
            if (item.type.toString().trim().toUpperCase() == onePayType.toString().trim().toUpperCase()) {
                return parseFloat(item.rate);
            }
        };

        return false;
    }

    var rate = ReturnRate(onePay.type);
    console.log(rate)
    var totalCredit = rate != false ? rate * onePay.amount / cash_info.money_per_credit : onePay.amount;
    onePay.totalCredit = totalCredit;
    onePay.rate = rate != false ? rate : 1;
    console.log("onePay ",onePay)
    return onePay;
}

var Service1Pay = {
    CardCharging: function (data, callback) {
        logHelper.funcName = "CardCharging";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("CardCharging!!!", logObj);
        try {
            if (!data || !data.serial || !data.pin || !data.type || !data.user) {
                callback("Request invalid format");
                return;
            }
            var url = "https://api.1pay.vn/card-charging/v5/topup";
            //var merchantID = "0usz7ugix6wey9x3ymql"
            var merchantID = "5deu2pco794g8qae2ej2"
            if (data.type != "mobifone" && data.type != "viettel" && data.type != "vinaphone"
                && data.type != "vnmobile"
                && data.type != "gate"
                && data.type != "vcoin") {
                callback("type accept mobifone, viettel, vinaphone vnmobile gate vcoin");
                return;
            }
            var type = data.type;
            var pin = data.pin;
            var serial = data.serial;
            var transRef = Helper.GetCurrentDate().getTime();
            var secret = "lfa3k284831p27es2q1f9pcfyy48g8c1"
            //var secret = "f8elsfd9fj565awlnzyac74a5yoihrjc"
            // hash access_key=$access_key&pin=$pin&serial=$serial&transRef=$transRef&type=$type  thuat toan sha

            var strHash = "access_key=" + merchantID
                + "&pin=" + pin
                + "&serial=" + serial
                + "&transRef=" + transRef
                + "&type=" + type
            Helper.ConsoleLog("str raw: " + strHash);
            var hash = SHA256(strHash, secret)
            Helper.ConsoleLog(hash.toString());
            url += "?access_key=" + merchantID
                + "&type=" + type
                + "&pin=" + pin
                + "&serial=" + serial
                + "&transRef=" + transRef
                + "&signature=" + hash
            Helper.ConsoleLog(url);
            var onePayObj = {
                type: type,
                pin: pin,
                serial: serial,
                access_key: merchantID,
                transRef: transRef,
                user: data.user.id
            }

            OnePayModel.Create(onePayObj, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                var onePay = result;
                function UpdateOnePayRequest(body,onePay,callback) {
                    console.log(body);
                    var result = typeof body == "string" ? JSON.parse(body) : body;
                    if (environment && environment == "test") {
                        result.status = "00";
                        result.amount = 50000;
                        result.description = "ok"
                    }

                    if (result.status == "00") {
                        // Cash in



                        var responseData = result
                        onePay.amount =result.amount;
                        var onePay = ReturnCredit(onePay);
                        var updateData = {
                            status: 2,
                            status_1pay: result.status,
                            transId: result.transId,
                            amount: result.amount,
                            description: result.description,
                            rate: onePay.rate,
                            totalCredit: onePay.totalCredit
                        }

                        UpdateByTranRef({
                            transRef: result.transRef,
                            deleted: { $ne: 1 }
                        },
                            {
                                $set: updateData
                            }).then(function (updatedResult) {
                                callback(null, updatedResult)
                            }).catch(function (err) {
                                callback(err);
                            })

                        /*OnePayModel.UpdateByTranRef(result.transRef,updateData,function (err,result) {
                            if(err){
                                callback(err);
                                return;
                            }


                            callback(null,result);
                        })*/
                    } else {
                        // status = 3 : Fail
                        var updateData = {
                            status: 3,
                            status_1pay: result.status,
                            transId: result.transId,
                            amount: result.amount,
                            description: result.description
                        }

                        var responseData = result

                        UpdateByTranRef({
                            transRef: result.transRef,
                            deleted: { $ne: 1 }
                        },
                            {
                                $set: updateData
                            }).then(function (updatedResult) {
                                callback(null, updatedResult)
                            }).catch(function (err) {
                                callback(err);
                            })


                        /*OnePayModel.UpdateByTranRef(result.transRef, updateData, function (err, result) {
                            if (err) {
                                callback(err);
                                return;
                            }

                            callback(null, result);
                        })*/
                    }
                }
                if (environment && environment == "test") {
                    var body = {
                        status: "00",
                        transId: onePay.transId,
                        amount: 50000,
                        description: "Test",
                        rate: onePay.rate,
                        totalCredit: onePay.totalCredit,
                        transRef : onePay.transRef
                    }
                    UpdateOnePayRequest(body,onePay,callback);
                } else {

                    request({
                        url: url,
                        method: "POST",
                        body: JSON.stringify({}),
                        rejectUnhauthorized: false,
                    }, function (err, httpResponse, body) {
                        if (err) {
                            callback(err);
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj)
                            return
                        }
                        /* response example
                         * {
                         "transId": "mã giao dịch do 1pay cung cấp",
                         "transRef": "[mã giao dịch do merchant đăng ký]",
                         "serial": "[số serial]",
                         "status": "[mã trạng thái]",
                         "amount": "[giá trị giao dịch]",
                         "description": "[mô tả trạng thái giao dịch]"
                         } */
                        UpdateOnePayRequest(body,onePay,callback);
                    })
                }
            })


        } catch (ex) {
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    SMSCharging: function (data, callback) {
        logHelper.funcName = "SMSCharging";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("SMSCharging!!!", logObj);
        try {
            if (!data || !data.serial || !data.pin || !data.command) {
                callback("Request invalid format");
                return;
            }
            var url = "https://api.1pay.vn/card-charging/v5/topup";
            var merchantID = "y5h4sairsoe6zcr4fk3e"
            if (data.type != "mobifone" && data.type != "viettel" && data.type != "vinaphone") {
                callback("type accept mobifone, viettel, vinaphone");
                return;
            }
            var command = data.command;
            var mo_message = data.mo_message;
            var msisdn = data.msisdn;
            var request_id = Helper.GetCurrentDate().getTime();
            var request_time = Helper.GetCurrentDate();
            var short_code = 8738
            var secret = "vfkaptb5pzmq8l7cww1iiee6p8jv5m0x"
            // hash access_key=$access_key&command=$command&mo_message=$mo_message&msisdn=$msisdn&request_id=$request_id&request_time=$request_time&short_code=$short_code được hmac bằng thuật toán SHA25

            var strHash = "access_key=" + merchantID
                + "&command=" + command
                + "&mo_message=" + mo_message
                + "&msisdn=" + msisdn
                + "&request_id=" + request_id
                + "&request_time=" + request_time
                + "&short_code=" + short_code
            Helper.ConsoleLog("str raw: " + strHash);
            var hash = SHA256(strHash, secret)
            Helper.ConsoleLog(hash.toString());
            url += "?access_key=" + merchantID
                + "&command=" + command
                + "&mo_message=" + mo_message
                + "&msisdn=" + msisdn
                + "&request_id=" + request_id
                + "&request_time=" + request_time
                + "&short_code=" + short_code
                + "&signature=" + hash
            Helper.ConsoleLog(url);
            request({
                url: url,
                method: "POST",
                body: JSON.stringify({}),
                rejectUnhauthorized: false,
            }, function (err, httpResponse, body) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj)
                    return
                }
                /* response example
                 * {
                 "transId": "mã giao dịch do 1pay cung cấp",
                 "transRef": "[mã giao dịch do merchant đăng ký]",
                 "serial": "[số serial]",
                 "status": "[mã trạng thái]",
                 "amount": "[giá trị giao dịch]",
                 "description": "[mô tả trạng thái giao dịch]"
                 } */
                callback(null, body);
                Helper.ConsoleLog(body)
            })
        } catch (ex) {
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = Service1Pay;