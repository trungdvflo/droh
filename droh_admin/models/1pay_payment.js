/**
 * Created by Admin on 7/18/2017.
 */
try {
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var nconf = require('nconf');
    nconf.argv()
        .env()
        .file({file: appRoot + '/config/config.json'});
    var limit = 25;
    if (nconf.get('paging_option')) {
        var paging_option = nconf.get('paging_option');
        if (paging_option.limit) {
            limit = paging_option.limit
        }
    }
    var logModel = {
        funcName: "",
        fileName: "1pay_payment",
        type: "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema = mongoose.Schema;
    var OnePaySchema = new Schema({
        access_key: {
            type: String,
            default: ""
        },
        transId: {
            type: String,
            default: ""
        },
        transRef: {
            type: String,
            default: ""
        },
        serial: {
            type: String,
            default: ""
        },
        pin: {
            type: String,
            default: ""
        },
        type: {
            type: String,
            default: ""
        },
        amount: {
            type: Number
        },
        status: {
            type: Number,
            default: 1
        },
        description: {
            type: String,
            default: ""
        },
        status_1pay: {
            type: String,
            default: ""
        },
        created_time: {
            type: Date,
            default: Helper.GetCurrentDate()
        },
        modified_time: {
            type: Date,
            default: Helper.GetCurrentDate()
        }
    })

    var OnePayPaymentModel = mongoose.model("1PayPayment", OnePaySchema, "1pay_payment");

    var OnePayPayment = {
        GetAll: function (callback, options) {
            logModel.funcName = "getAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call get all!!!", logObj);
            try {
                var offset = 0;
                if (options) {
                    if (options.page && options.page > 1) {
                        offset = (options.page - 1) * limit
                    }
                }
                var query = OnePayPaymentModel.find({status: {$ne: -9}})
                query.limit(limit).skip(offset).sort({created_time: -1})
                query.exec(function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err);
                        return;
                    }

                    callback(null, result)
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                callback(ex, null);
                logger.error(ex, logObj);
            }
        },
        Create: function (onePayPayment, callback) {
            logModel.funcName = "Create";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call Create!!!", logObj);
            try {
                OnePayPaymentModel.create(onePayPayment, function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                callback(ex, null);
                logger.error(ex, logObj);
            }
        },
        UpdateByID: function (id, updateInfo, callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!", logObj);
            try {
                OnePayPaymentModel.update({_id: id, status: {$ne: -9}}, {$set: updateInfo}, function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                callback(ex, null);
                logger.error(ex, logObj);
            }
        },
        UpdateByTranRef: function (tranRef, updateInfo, callback) {
            logModel.funcName = "UpdateByTranRef";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByTranRef!!!", logObj);
            try {
                Helper.ConsoleLog(tranRef)
                OnePayPaymentModel.findOneAndUpdate({
                    transRef: tranRef,
                    status: {$ne: -9}
                }, {$set: updateInfo},{ new : true}, function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                callback(ex, null);
                logger.error(ex, logObj);
            }
        }
    }
}catch (ex){
    Helper.ConsoleLog(ex);
}

module.exports = OnePayPayment;