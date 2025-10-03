/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */

var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "payment_his",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var paymentHisSchema = new Schema({
    transaction: String,
    user: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    in_out: Number,
    cash_in: new Schema({
        type: Number,
        call_history: {
            type: Schema.Types.ObjectId,
            ref: 'CallHistory'
        },
        room_chat: {
            type: Schema.Types.ObjectId,
            ref: 'Room'
        },
        prescription: {
            type: Schema.Types.ObjectId,
            ref: 'Prescription'
        },
        napas: {
            type: Schema.Types.ObjectId,
            ref: 'Napas'
        },
        one_pay: {
            type: Schema.Types.ObjectId,
            ref: '1PayPayment'
        },
        promotion_code: String,
        delivery_fee: Number
    }, { _id: false }),
    cash_out: new Schema({
        type: Number,
        call_history: {
            type: Schema.Types.ObjectId,
            ref: 'CallHistory'
        },
        room_chat: {
            type: Schema.Types.ObjectId,
            ref: 'Room'
        },
        prescription: {
            type: Schema.Types.ObjectId,
            ref: 'Prescription'
        }
    }, { _id: false }),
    accountant_received : {
        type : Number,
        default : 0
    },
    accountant_confrim : {
        type : Schema.Types.ObjectId,
        ref : "User"
    }, 
    status: Number,
    balance_before: Number,
    value: Number,
    balance_after: Number,
    state: String,
    modified_time: Date
});

//var paymentHisModel = mongoose.model("PaymentHis", paymentHisSchema, "payment_his");
try{
    var paymentHisModel  = require('../schema')['payment_his']
}catch(ex){
    console.log(ex);
}
var userModel = require("./user");
var callHisModel = require("./call_history");
var transactionModel = require("./transaction");
var roomModel = require("./room-list");
var prescription = require('./prescription');
var napas = require('./napas');
var nconf = require("nconf");
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
/*
* Paging
 */

var limit = 100;
var paging_option = nconf.get("paging_option")
if (paging_option) {
    limit = paging_option.limit
}

// Cash out service

var PaymentHis = {
    Model:paymentHisModel,
    GetAll: function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!", logObj);
        try {
            paymentHisModel.find({}).populate([
                { path: "user", select: ["username"] },
                {
                    path: "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.chat_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                }
            ]).exec(function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindOneByID: function (id, callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {
            paymentHisModel.find({ _id: id }).populate([
                { path: "user", select: ["username"] },
                {
                    path: "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.chat_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.prescription",
                    select: ["_id"]
                },
                {
                    path: "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.prescription",
                    select: ["_id"]
                },
                {
                    path: "cash_in.napas"
                },
                {
                    path: "cash_in.one_pay"
                }
            ]).exec(function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateByID: function (id, payment_his, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            var currentDate = Helper.GetCurrentDate();
            payment_his.modified_time = currentDate;
            paymentHisModel.update({ _id: id }, { $set: payment_his }, function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    Create: function (payment_his, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            var currentDate = Helper.GetCurrentDate();
            payment_his.modified_time = currentDate;
            paymentHisModel.create(payment_his, function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    DeleteByID: function (id, callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!", logObj);
        try {
            paymentHisModel.remove({ _id: id }, function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindByUser: function (userid, callback) {
        logModel.funcName = "FindByUser";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByUser!!!", logObj);
        try {

            paymentHisModel.find({ user: userid }).populate([
                { path: "user", select: ["username"] },
                {
                    path: "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.chat_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                }
            ]).exec(function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }
                Helper.ConsoleLog(result);
                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindByOption: function (condition, callback) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!", logObj);
        try {
            var userField = ["username"]
            Helper.ConsoleLog(condition);
            paymentHisModel.find(condition).populate([
                { path: "user", select: ["username"] },
                {
                    path: "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.chat_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.chat_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.napas"
                },
                {
                    path: "cash_in.one_pay"
                }
            ]).exec(function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                Helper.ConsoleLog(result.length)
                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    ReportCreditByDayMonthYear: function (condition, groupFeild, callback, options) {
        logModel.funcName = "ReportCreditByDayMonthYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportCreditByDayMonthYear!!!", logObj);
        try {
            paymentHisModel.aggregate([
                { $match: condition },
                {
                    $group: {
                        _id: groupFeild,
                        total_cash: {
                            $sum: {
                                $multiply: ["$value", "$money_per_credit"]
                            }
                        }
                    }
                },
                {
                    $project: {
                        "total_cash": 1,
                        "_id": 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                if (result && result.length > 0) {
                    if (!result[0].total_cash) {
                        result[0].total_cash = 0;
                    } else {
                        result[0].total_cash = Math.abs(result[0].total_cash)
                    }
                }
                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    StatDayMonthYear: function (callback) {
        logModel.funcName = "StatDayMonthYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatDayMonthYear!!!", logObj);
        try {

            var currentDate = Helper.GetCurrentDate();
            Helper.ConsoleLog(currentDate);
            var strDate = Helper.FindDateFromToByType("day", currentDate.getDate(), currentDate.getMonth() + 1, currentDate.getFullYear())
            var strMonth = Helper.FindDateFromToByType("month", currentDate.getDate(), currentDate.getMonth() + 1, currentDate.getFullYear())

            Helper.ConsoleLog("strDate");
            Helper.ConsoleLog(strDate);
            Helper.ConsoleLog("strMonth");
            Helper.ConsoleLog(strMonth);
            paymentHisModel.aggregate([
                { $match: { $or: [{ 'cash_in.type': 1 }, { 'cash_in.type': 5 }] } },
                {
                    $group: {
                        _id: "$in_out",
                        total_cash: { $sum: { $multiply: ["$value", "$money_per_credit"] } },
                        total_day: {
                            $sum: {
                                $cond: [{
                                    $and: [
                                        { $gt: ["$modified_time", strDate.data.fromDate] },
                                        { $lt: ["$modified_time", strDate.data.toDate] }
                                    ]
                                }, { $multiply: ["$value", "$money_per_credit"] }, 0]
                            }
                        },
                        total_month: {
                            $sum: {
                                $cond: [{
                                    $and: [
                                        { $gt: ["$modified_time", strMonth.data.fromDate] },
                                        { $lt: ["$modified_time", strMonth.data.toDate] }
                                    ]
                                }, { $multiply: ["$value", "$money_per_credit"] }, 0]
                            }
                        }
                    }
                },
                {
                    $project: {
                        "total_cash": 1,
                        "total_day": 1,
                        "total_month": 1,
                        "_id": 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    StatMonthInYear: function (year, callback) {
        logModel.funcName = "StatMonthInYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatMonthInYear!!!", logObj);
        try {
            Helper.ConsoleLog(year);
            year = parseInt(year);
            paymentHisModel.aggregate(
                [
                    { $match: { $or: [{ 'cash_in.type': 1 }, { 'cash_in.type': 5 }] } },
                    {
                        $project:
                            {
                                year: { $year: "$modified_time" },
                                month: { $month: "$modified_time" },
                                value: 1,
                                money_per_credit: 1,
                                'cash_in.type': 1
                            }
                    },
                    { $match: { year: { $eq: year } } },
                    { $group: { _id: "$month", total_in_month: { $sum: { $multiply: ["$value", "$money_per_credit"] } } } }
                ]
                , function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err);
                        return;
                    }

                    callback(null, result);
                })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    FindByUserAndDateRange: function (user_id, dateFrom, dateTo, callback, options) {
        logModel.funcName = "FindByUserAndDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByUserAndDateRange!!!", logObj);
        try {
            user_id = mongoose.Types.ObjectId(user_id)
            var showAll = false;
            var condition = {
                user: user_id,
                $and: [{ modified_time: { $gte: new Date(dateFrom) } }, { modified_time: { $lte: new Date(dateTo) } }]

            }
            var offset = 0;
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit;
                }

                if (options.showAll && options.showAll == 1) {
                    showAll = true
                }
            }

            Helper.ConsoleLog(JSON.stringify(condition))

            var query = paymentHisModel.find(condition)
            if (!showAll) {
                query.limit(limit).skip(offset)
            }
            query.sort({ modified_time: -1 })
            query.populate([
                { path: "user", select: ["username"] },
                {
                    path: "cash_out.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.call_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.chat_history",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_out.prescription",
                    select: ["_id"]
                },
                {
                    path: "cash_out.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.room_chat",
                    populate: [
                        { path: 'from', model: 'User' },
                        { path: 'to', model: 'User' }
                    ]
                },
                {
                    path: "cash_in.prescription",
                    select: ["_id"]
                },
                {
                    path: "cash_in.napas"
                },
                {
                    path: "cash_in.one_pay"
                }
            ])
            query.sort({ modified_time: -1 })
            query.exec(function (err, result) {
                if (err) {
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    TotalPaymentByUserIDAndDateRange: function (userId, dateFrom, dateTo, callback) {
        logModel.funcName = "TotalPaymentByUserIDAndDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call TotalPaymentByUserIDAndDateRange!!!", logObj);
        try {
            userId = mongoose.Types.ObjectId(userId);
            dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);
            paymentHisModel.aggregate([
                {
                    $match: {
                        user: userId,
                        $and: [{
                            modified_time: { $gte: dateFrom }
                        },
                        {
                            modified_time: { $lte: dateTo }
                        }]
                    }
                },
                {
                    $group: {
                        _id: null,
                        total_credit: {
                            $sum: "$value"
                        },
                        count: {
                            $sum: 1
                        }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        total_credit: 1,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    logger.error(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    CountPageByOption: function (condition, callback) {
        logModel.funcName = "CountPageByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CountPageByOption!!!", logObj);
        try {
            Helper.ConsoleLog(JSON.stringify(condition))
            paymentHisModel.aggregate([
                { $match: condition },
                { $group: { _id: null, count: { $sum: 1 } } },
                { $project: { _id: 0, count: 1 } }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    logger.error(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                var count = 0
                Helper.ConsoleLog(result);
                if (result.length > 0) {
                    count = result[0].count;
                }
                var total_page = 1;
                if (count > 0) {
                    total_page = Math.round(count / limit);
                }
                var resultFinal = {
                    pages: total_page,
                    page_size: limit,
                    total: count
                }

                callback(null, resultFinal);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    /*
     *  Report Revenue
     */
    ReportCastInByDateRange: function (callback, options) {
        logModel.funcName = "ReportCastInByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportCastInByDateRange!!!", logObj);
        try {
            var condition = {
                deleted: { $ne: 1 },
                $or: [
                    { 'cash_in.type': 1 },
                    { 'cash_in.type': 5 },
                    { 'cash_in.type': 7 },
                    { 'cash_in.type': 8 },
                ]
            };
            if (options) {
                if (options.fromDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $gte: new Date(options.fromDare) } })
                }

                if (options.toDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $lte: new Date(options.toDate) } })
                }

                if (options.type) {
                    condition["cash_in.type"] = parseInt(options.type);
                }

                if(options.search){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    var regex = new RegExp(options.search, "i");

                    var searchOpts = {
                        $or : [
                            { transaction: regex },
                            { "user.username": regex }
                        ]
                    }
                    condition["$and"].push(searchOpts)
                }
            }
            paymentHisModel.aggregate([
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "user",
                            foreignField: "_id",
                            as: "user"
                        }
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        total_credit: {
                            $sum: "$value"
                        },
                        total_money: {
                            $sum: {
                                $cond: [
                                    { $ne: ["$cash_in.type", 6] },
                                    { $multiply: ["$value", "$money_per_credit"] },
                                    0
                                ]
                            }
                        },
                        oh_card: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$cash_in.type", 7] },
                                    { $multiply: ["$value", "$money_per_credit"] },
                                    0
                                ]
                            }
                        },
                        web_topup: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$cash_in.type", 8] },
                                    { $multiply: ["$value", "$money_per_credit"] },
                                    0
                                ]
                            }
                        },
                        card_charging: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$cash_in.type", 5] },
                                    { $multiply: ["$value", "$money_per_credit"] },
                                    0
                                ]
                            }
                        },
                        visa_master_charging: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$cash_in.type", 1] },
                                    { $multiply: ["$value", "$money_per_credit"] },
                                    0
                                ]
                            }
                        },
                        accountant_received : {
                            $sum: {
                                $cond: [
                                    { $eq: ["$accountant_received", 1] },
                                    { $multiply: ["$value", "$money_per_credit"] },
                                    0
                                ]
                            }
                        },
                        atm_charging: { $sum: 0 },
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        total_credit: 1,
                        oh_card: 1,
                        web_topup: 1,
                        total_money: 1,
                        card_charging: 1,
                        atm_charging: 1,
                        visa_master_charging: 1,
                        accountant_received : 1,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    ReportCastInTransactionByDateRange: function (callback, options) {
        try {
            var offset = 0;
            var showAll = false;
            var limitDoc = limit;
            var condition = {
                deleted : { $ne : 1 },
                $or: [
                    { 'cash_in.type': 1 },
                    { 'cash_in.type': 5 },
                    { 'cash_in.type': 6 },
                    { 'cash_in.type': 7 },
                    { 'cash_in.type': 8 }
                ]
            }
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limitDoc
                }

                if (options.showAll && options.showAll == 1) {
                    showAll = true;
                }


                if (options.fromDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $gte: new Date(options.fromDare) } })
                }

                if (options.toDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $lte: new Date(options.toDate) } })
                }

                if (options.type) {
                    condition["cash_in.type"] = parseInt(options.type);
                }

                if(options.search){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    var regex = new RegExp(options.search, "i");

                    var searchOpts = {
                        $or : [
                            { transaction: regex },
                            { "user.username": regex }
                        ]
                    }
                    condition["$and"].push(searchOpts)
                }
            }

            if (showAll){
                limitDoc = 1000;
                offset = 0;
            }


            var sort = { modified_time: -1 }
            var fields = {
                "_id": 1,
                "user.username": 1,
                "user._id": 1,
                "user.first_name": 1,
                "user.last_name": 1,
                "cash_in": 1,
                "cash_out": 1,
                "transaction": 1,
                "modified_time": 1,
                "value": 1,
                "balance_before": 1,
                "balance_after": 1,
                "money_per_credit": 1,
                "accountant_received" : 1
            }

            Helper.ConsoleLog("condition cash in service: ",JSON.stringify(condition));

            /*   var query = paymentHisModel.find(condition)
               if (!showAll){
                   query.limit(limit).skip(offset)
               }*/

            paymentHisModel.aggregate([
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "user",
                            foreignField: "_id",
                            as: "user"
                        }
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $match: condition
                },
                {
                    $sort: sort
                },
                {
                    $skip: offset
                },
                {
                    $limit: limitDoc
                },
                {
                    $project: fields
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })

            /*   query.sort({ modified_time : -1  })
               query.exec(function (err,result) {
                   if(err){
                       callback(err);
                       Helper.ConsoleLog(err);
                       logger.error(err,logObj);
                       return;
                   }
   
                   callback(null,result);
               })*/
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    CountPageCashInTransactionByDateRange: function (callback,options) {
        logModel.funcName = "CountPageCashInTransactionByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CountPageCashInTransactionByDateRange!!!", logObj);
        try {

            var condition = {
                deleted : { $ne : 1 },
                $or: [
                    { 'cash_in.type': 1 },
                    { 'cash_in.type': 5 },
                    { 'cash_in.type': 6 },
                    { 'cash_in.type': 7 },
                    { 'cash_in.type': 8 }
                ]
            }
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit
                }

                if (options.showAll && options.showAll == 1) {
                    showAll = true;
                }


                if (options.fromDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $gte: new Date(options.fromDare) } })
                }

                if (options.toDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $lte: new Date(options.toDate) } })
                }

                if (options.type) {
                    condition["cash_in.type"] = parseInt(options.type);
                }

                if(options.search){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    var regex = new RegExp(options.search, "i");

                    var searchOpts = {
                        $or : [
                            { transaction: regex },
                            { "user.username": regex }
                        ]
                    }
                    condition["$and"].push(searchOpts)
                }

            }

            paymentHisModel.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err, logObj);
                    return;
                }


                var count = 0;
                if (result.length > 0) {
                    count = result[0].count;
                }


                var total_page = Math.round(count / limit);
                var resultEnd = {
                    pages: total_page,
                    page_size: limit,
                    total: count
                }

                callback(null, resultEnd);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    /*
     *  Report Serive
     */
    ReportServicesByDateRange: function (callback, options) {
        logModel.funcName = "ReportServicesByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportServicesByDateRange!!!", logObj);
        try {
            var listCashOut = Helper.CashOutCondition()
            var condition = {
                $or: listCashOut
            }
            if (options) {
                if (options.fromDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $gte: new Date(options.fromDate) } })
                }

                if (options.toDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $lte: new Date(options.toDate) } })
                }

                if (options.service) {
                    condition["cash_out.type"] = options.service
                }

            }
            paymentHisModel.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        total_credit: {
                            $sum: {
                                $cond: [{
                                    $ne: [
                                        "$value",
                                        NaN
                                    ]
                                },
                                    "$value",
                                    0
                                ]
                            }
                        },
                        total_money: {
                            $sum: {
                                $multiply: [{
                                    $cond: [{
                                        $ne: [
                                            "$value",
                                            NaN
                                        ]
                                    },
                                        "$value",
                                        0
                                    ]
                                }, "$money_per_credit"]
                            }
                        },
                        count: { $sum: 1 },
                        video: {
                            $sum: {
                                $cond: [{
                                    $eq: [
                                        "$cash_out.type",
                                        1
                                    ]
                                },
                                    1,
                                    0
                                ]
                            }
                        },
                        chat: {
                            $sum: {
                                $cond: [{
                                    $eq: [
                                        "$cash_out.type",
                                        2
                                    ]
                                },
                                    1,
                                    0
                                ]
                            }
                        },
                        prescription: {
                            $sum: {
                                $cond: [{
                                    $eq: [
                                        "$cash_out.type",
                                        3
                                    ]
                                },
                                    1,
                                    0
                                ]
                            }
                        },
                        paraclinical: {
                            $sum: {
                                $cond: [{
                                    $eq: [
                                        "$cash_out.type",
                                        5
                                    ]
                                },
                                    1,
                                    0
                                ]
                            }
                        },
                        book_doctor: {
                            $sum: {
                                $cond: [{
                                    $eq: [
                                        "$cash_out.type",
                                        7
                                    ]
                                },
                                    1,
                                    0
                                ]
                            }
                        },
                        book_service: {
                            $sum: {
                                $cond: [{
                                    $eq: [
                                        "$cash_out.type",
                                        8
                                    ]
                                },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        total_credit: { $abs: "$total_credit" },
                        total_money: 1,
                        count: 1,
                        video: 1,
                        chat: 1,
                        prescription: 1,
                        paraclinical: 1,
                        book_doctor: 1,
                        book_service: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    ReportServicesTransactionByDateRange: function (callback, options) {
        logModel.funcName = "ReportServicesTransactionByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportServicesTransactionByDateRange!!!", logObj);
        try {
            var offset = 0;
            var showAll = false;
            var listCashOut = Helper.CashOutCondition()
            var condition = {
                $or: listCashOut
            }
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit
                }

                if (options.showAll && options.showAll == 1) {
                    showAll = true;
                }

                if (options.fromDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $gte: new Date(options.fromDate) } })
                }

                if (options.toDate) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({ modified_time: { $lte: new Date(options.toDate) } })
                }

                if (options.service) {
                    condition["cash_out.type"] = options.service
                }

                if (options.search && options.search.trim() != "") {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    var regex = new RegExp(options.search, "i");
                    condition["$and"].push({
                        $or: [
                            { transaction: regex },
                            { "user.username": regex }
                        ]
                    })
                }
            }

            /*dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);*/
            Helper.ConsoleLog("Query string");
            Helper.ConsoleLog(JSON.stringify(condition));

            var query = paymentHisModel.aggregate()
                .lookup({
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "user"
                })
                .unwind({
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                })
                .match(condition)
            if (!showAll) {
                query.limit(limit).skip(offset)
            }

            query.sort({ modified_time: -1 })
            query.project({
                "user.password": 0,
                "user.token": 0,
                "user.secret": 0
            })
            query.exec(function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    CountPageServicesTransactionByDateRange: function (callback, options) {
        logModel.funcName = "CountPageServicesTransactionByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CountPageServicesTransactionByDateRange!!!", logObj);
        try {
            var listCashOut = Helper.CashOutCondition()
            var condition = {
                $or: listCashOut
            }

            if (options) {
                if (options.fromDate) {
                    if (!condition.$and) {
                        condition.$and = [];
                    }

                    condition.$and.push({ modified_time: { $gte: new Date(options.fromDate) } })
                }

                if (options.toDate) {
                    if (!condition.$and) {
                        condition.$and = [];
                    }

                    condition.$and.push({ modified_time: { $lte: new Date(options.toDate) } })
                }

                if (options.service) {
                    condition["cash_out.type"] = options.service
                }

                if (options.search && options.search.trim() != "") {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    var regex = new RegExp(options.search, "i");
                    condition["$and"].push({
                        $or: [
                            { transaction: regex },
                            { "user.username": regex }
                        ]
                    })
                }
            }

            paymentHisModel.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err, logObj);
                    return;
                }


                var count = 0;
                if (result.length > 0) {
                    count = result[0].count;
                }


                var total_page = Math.round(count / limit);
                var resultEnd = {
                    pages: total_page,
                    page_size: limit,
                    total: count
                }

                callback(null, resultEnd);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    ReportAccountByListUserID: function (listUser, callback) {
        logModel.funcName = "ReportAccountByListUserID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportAccountByListUserID!!!", logObj);
        try {
            paymentHisModel.aggregate()
                .match({ user: { $in: listUser } })
                .group({
                    _id: "$user",
                    credit_used: {
                        $sum: {
                            $cond: [{ $eq: ["$in_out", 2] }, "$value", 0]
                        }
                    }
                })
                .exec(function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger(err, logObj);
                        return;
                    }

                    console.log("Account adadasdas", result);
                    callback(null, result);
                })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    AccountCheckMoney : function(paymentid,isCheck,userCheck,callback,options){
        var checked = isCheck === true ? 1: 0;
        paymentHisModel.update({_id : paymentid},{ $set : 
            { 
                 accountant_received : checked,
                 accounttant_confrim : userCheck
            } 
        },function(err,result){
            if (err) {
                callback(err);
                Helper.ConsoleLog(err);
                logger(err, logObj);
                return;
            }

            callback(null,result);
        })
    },
    FindByCashinType(condition, callback) {
        var populate = { path: "user", select: ["username"] }
        paymentHisModel.find(condition).populate([populate]).exec((err, result) => {
            return (err) ? callback(err) : callback(result)
        })
    }
}
module.exports = PaymentHis