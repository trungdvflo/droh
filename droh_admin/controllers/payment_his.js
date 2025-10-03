
/**
 * Created by Admin on 4/13/2017.
 */
var moment = require('moment')
var mongoose = require('mongoose');
var Helper = require('../helper/helper');
var ExportHelper = require("../helper/export_helper");
var Error = require('../helper/error');
var PaymentHisModel = require('../models/payment_his');
var CallHisModel = require('../models/call_history');
var PrescriptionModel = require('../models/prescription');
var paraclinicalModel = require('../models/paraclinical');
var RoomListModel = require('../models/room-list');
var InvoiceModel = require('../models/invoice');
var CONSTANT_HELPER = require('./../helper/constantHelper');
//Service
var PaymentHistoryService = require('../service/payment_his');
var logger = require('../helper/logger');
var logController = {
    funcName: "",
    fileName: "payment_his",
    type: "Controller"
}

var nconf = require("nconf");
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
var separateFolder = "\\"
if (nconf.get("separateFolder")) {
    separateFolder = nconf.get("separateFolder");
}
var Validator = require('../helper/validator');
var logObj = "";
var PaymentHisController = {
    GetAll: function (req, res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!", logObj);
        Helper.ConsoleLog("getAll -  Payment History Controller", req.headers, req.body);
        try {
            PaymentHisModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }
                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindOneByID: function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        Helper.ConsoleLog("FindOneByID -  Payment History Controller", req.headers, req.body);
        try {
            var id = req.param("id")

            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("P001", "Payment id invalid."));
                return;
            }

            PaymentHisModel.FindOneByID(id, function (err, result) {
                if (err) {
                    Helper.ConsoleLog("Find payment error");
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                var paymentInfo = JSON.parse(JSON.stringify(result[0]));
                var typeCashForService = null;
                if (paymentInfo.cash_out && paymentInfo.cash_out.type) {
                    typeCashForService = paymentInfo.cash_out.type
                }

                if (paymentInfo.cash_in && paymentInfo.cash_in.type) {
                    typeCashForService = paymentInfo.cash_in.type
                }

                if (paymentInfo.in_out == 1 && typeCashForService) {
                    typeCashForService = typeCashForService - 1
                }
                Helper.ConsoleLog(typeCashForService)
                if (typeCashForService == 1) { // video call - call history
                    var call_history = null;

                    if (paymentInfo.cash_out && paymentInfo.cash_out.call_history && paymentInfo.cash_out.call_history._id) {
                        call_history = paymentInfo.cash_out.call_history
                    }

                    if (paymentInfo.cash_in && paymentInfo.cash_in.call_history && paymentInfo.cash_in.call_history._id) {
                        call_history = paymentInfo.cash_in.call_history
                    }

                    if (!call_history) {
                        Helper.ConsoleLog("Call history ID invalid");
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    CallHisModel.FindOneByID(call_history._id, function (err, result) {
                        if (err) {
                            Helper.ConsoleLog("Find call error");
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }
                        var callHitoryInfo = JSON.parse(JSON.stringify(result[0]));
                        var prescription_condition = {
                            call_history: callHitoryInfo._id
                        }
                        PrescriptionModel.FindByOption(prescription_condition, function (err, result) {
                            if (err) {
                                Helper.ConsoleLog("Find prescription error");
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            if (result.length > 0) {
                                paymentInfo.prescription = result;
                            }

                            // Check service paraclinical
                            var paraclinical_condition = {
                                call_history: callHitoryInfo._id
                            }
                            var options = {
                                justShowID: true
                            }
                            paraclinicalModel.FindByOption(paraclinical_condition, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                                    return;
                                }


                                if (result.length > 0) {
                                    paymentInfo.paraclinical = result;
                                }

                                paymentInfo.start_time = callHitoryInfo.start_time;
                                paymentInfo.end_time = callHitoryInfo.end_time;
                                paymentInfo.duration = callHitoryInfo.duration;
                                paymentInfo.room = callHitoryInfo.room;
                                Helper.ResponseFormat(res, true, [paymentInfo])
                            }, options)
                        })

                    })
                } else if (typeCashForService == 2) {
                    var room_chat = null;
                    if (paymentInfo.cash_out && paymentInfo.cash_out.room_chat && paymentInfo.cash_out.room_chat._id) {
                        room_chat = paymentInfo.cash_out.room_chat
                    }

                    if (paymentInfo.cash_in && paymentInfo.cash_in.room_chat && paymentInfo.cash_in.room_chat._id) {
                        room_chat = paymentInfo.cash_in.room_chat
                    }

                    if (!room_chat) {
                        Helper.ConsoleLog("Room Chat ID invalid");
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }


                    RoomListModel.FindOneByID(room_chat._id, function (err, result) {
                        if (err) {
                            Helper.ConsoleLog("Find Room error");
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        var roomInfo = JSON.parse(JSON.stringify(result[0]));
                        var prescription_condition = {
                            room: roomInfo._id
                        }

                        PrescriptionModel.FindByOption(prescription_condition, function (err, result) {
                            if (err) {
                                Helper.ConsoleLog("Find prescription error");
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            if (result.length > 0) {
                                paymentInfo.prescription = result;
                            }

                            // Check service paraclinical
                            var paraclinical_condition = {
                                room: roomInfo._id
                            }
                            var options = {
                                justShowID: true
                            }
                            paraclinicalModel.FindByOption(paraclinical_condition, function (err, result) {
                                if (err) {
                                    Helper.ConsoleLog("Find paraclinical error");
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                                    return;
                                }


                                if (result.length > 0) {
                                    paymentInfo.paraclinical = result;
                                }

                                paymentInfo.chat_info = roomInfo;
                                Helper.ResponseFormat(res, true, [paymentInfo])
                            }, options)
                        })
                    })

                } else if (typeCashForService == 3) { // prescription
                    if (paymentInfo.cash_out && paymentInfo.cash_out.prescription && paymentInfo.cash_out.prescription._id) {
                        paymentInfo.prescription = {
                            _id: paymentInfo.cash_out.prescription._id
                        }
                    }

                    if (paymentInfo.cash_in && paymentInfo.cash_in.prescription && paymentInfo.cash_in.prescription._id) {
                        paymentInfo.prescription = {
                            _id: paymentInfo.cash_in.prescription._id
                        }
                    }

                    Helper.ResponseFormat(res, true, [paymentInfo])
                } else {
                    Helper.ResponseFormat(res, true, [paymentInfo])
                }


            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByUserID: function (req, res) {
        logController.funcName = "FindByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByUserID!!!", logObj);
        Helper.ConsoleLog("FindByUserID - Payment History Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var user = body.one_health_msg.user;
            if (!user || !user.id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (!Validator.isMongoID(user.id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"));
                return;
            }

            PaymentHisModel.FindByUser(user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("P002", "Payment is not exsited"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    TotalCreditCashIn: async function (req, res) {
        logController.funcName = "TotalCreditCashIn";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call TotalCreditCashIn!!!", logObj);
        try {
            var type = "";
            var query = req.query;
            var options = {}
            if (query.type) {
                type = query.type;
            }

            if (query.cashIn) {
                options.cashIn = query.cashIn;
            }

            var currentDate = Helper.GetCurrentDate();
            // var strDate = Helper.FindDateFromToByType("day", , currentDate.getMonth() + 1, currentDate.getFullYear())
            var result = await InvoiceModel.Model.aggregate([
                {
                    $match: {
                        status: 'paid',
                        invoiceType: {
                            $in: [
                                "napas",
                                "one_pay",
                                "top-up",
                                "oh_card",
                                "epay_bank",
                                "nganluong",
                                "onepay_atm",
                                "onepay_visa"
                            ]
                        },
                        cashType: 'in'
                    }
                },
                {
                    $group: {
                        _id: null,

                        total_cash: {
                            $sum: {
                                $cond: [{
                                    $and: [
                                        { $gte: ["$modified_time", new Date(moment().format('MM/DD/YYYY')) ] },
                                        { $lte: ["$modified_time", new Date(moment().add(1,'days').format('MM/DD/YYYY'))] }
                                    ]
                                }, "$totalCredit", 0]
                            }
                        }
                    }
                },
                {
                    $project: {
                        "total_cash": 1,
                        "_id": 1
                    }
                }])

            Helper.ResponseFormat(res, true, result);

            // PaymentHistoryService.TotalCash(type, function (err, result, app_err) {
            //     if (err) {
            //         Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            //         return;
            //     }

            //     if (app_err) {
            //         Helper.ResponseFormat(res, false, {}, app_err);
            //         return;
            //     }

            //     Helper.ResponseFormat(res, true, result);
            // }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    StatByDayMonthYear: async function (req, res) {
        logController.funcName = "StatByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatByDayMonthYear!!!", logObj);
        try {

            var currentDate = Helper.GetCurrentDate();
            var strDate = Helper.FindDateFromToByType("day", currentDate.getDate(), currentDate.getMonth() + 1, currentDate.getFullYear())
            var strMonth = Helper.FindDateFromToByType("month", currentDate.getDate(), currentDate.getMonth() + 1, currentDate.getFullYear())
            var year = (new Date).getFullYear();
            var findDate = `${year}-01-01 00:00:00:000`;

            console.log("findDate ===",findDate);
            console.log("Date ",new Date(findDate));
            var result = await InvoiceModel.Model.aggregate([
                {
                    $match: {
                        status: 'paid',
                        invoiceType: {
                            $in: [
                                "napas",
                                "one_pay",
                                "top-up",
                                "oh_card",
                                "epay_bank",
                                "nganluong",
                            ]
                        },
                        cashType: 'in',
                        modified_time : { $gte : new Date(findDate) }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total_cash: { $sum: "$totalCredit" },
                        total_day: {
                            $sum: {
                                $cond: [{
                                    $and: [
                                        { $gt: ["$modified_time", strDate.data.fromDate] },
                                        { $lt: ["$modified_time", strDate.data.toDate] }
                                    ]
                                }, "$totalCredit", 0]
                            }
                        },
                        total_month: {
                            $sum: {
                                $cond: [{
                                    $and: [
                                        { $gt: ["$modified_time", strMonth.data.fromDate] },
                                        { $lt: ["$modified_time", strMonth.data.toDate] }
                                    ]
                                }, "$totalCredit", 0]
                            }
                        }
                    }
                },
                {
                    $project: {
                        "total_cash": 1,
                        "total_day" :1,
                        "total_month" : 1,
                        "_id": 1
                    }
                }])

            Helper.ResponseFormat(res, true, result);
            // PaymentHistoryService.StatRevenue(function (err, result, app_err) {
            //     if (err) {
            //         Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            //         return;
            //     }

            //     if (app_err) {
            //         Helper.ResponseFormat(res, false, {}, app_errs);
            //         return;
            //     }

            //     Helper.ResponseFormat(res, true, result);
            // })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    StatMonthInYear: async function (req, res) {
        logController.funcName = "StatMonthInYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatMonthInYear!!!", logObj);
        try {
            var year = req.query.year;
            if (!year) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            year = parseInt(year);

            console.log("year ", year)
            var result = await InvoiceModel.Model.aggregate(
                [
                    {
                        $match: {
                            deleted:{"$ne":null},
                            status: 'paid',
                            invoiceType: {
                                $in : CONSTANT_HELPER.INVOICE_LIST_TYPE('CASH_IN')
                            },
                            cashType: 'in'
                        }
                    },
                    {
                        $project:
                        {
                            year:  { $year: { $add: ["$modified_time", 7 * 60 * 60 * 1000] } },
                            month: { $month: { $add: ["$modified_time", 7 * 60 * 60 * 1000] } },
                            totalCredit: 1
                        }
                    },
                    { $match: { year: { $eq: year } } },
                    { $group: { _id: "$month", total_in_month: { $sum: "$totalCredit" } } }
                ])



           // console.log("result in year ", result);
            Helper.ResponseFormat(res, true, result);
            // PaymentHisModel.StatMonthInYear(year, function (err, result) {
            //     if (err) {
            //         Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            //         return;
            //     }

            //     Helper.ResponseFormat(res, true, result);
            // })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    FindByUserAndDateRange: function (req, res) {
        logController.funcName = "FindByUserAndDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByUserAndDateRange!!!", logObj);
        try {
            var options = {}
            var userId = req.params.id;
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            if (!userId) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (query) {
                if (query.fromDate) {
                    dateFrom = query.fromDate;
                }

                if (query.toDate) {
                    dateTo = query.toDate;
                }

                if (query.page) {
                    options.page = query.page;
                }
            }

            PaymentHisModel.FindByUserAndDateRange(userId, dateFrom, dateTo, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    TotalPaymentByUserIDAndDateRange: function (req, res) {
        logController.funcName = "TotalPaymentByUserIDAndDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call TotalPaymentByUserIDAndDateRange!!!", logObj);
        try {
            var userId = req.params.id;
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            if (!userId) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (query) {
                if (query.fromDate) {
                    dateFrom = query.fromDate;
                }

                if (query.toDate) {
                    dateTo = query.toDate;
                }
            }

            PaymentHisModel.TotalPaymentByUserIDAndDateRange(userId, dateFrom, dateTo, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    CountPageByUserIDAndDateRange: function (req, res) {
        logController.funcName = "CountPageByUserIDAndDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CountPageByUserIDAndDateRange!!!", logObj);
        try {
            var userId = req.params.id;
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            if (!userId) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (query) {
                if (query.fromDate) {
                    dateFrom = query.fromDate;
                }

                if (query.toDate) {
                    dateTo = query.toDate;
                }
            }
            dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);
            Helper.ConsoleLog(dateFrom);
            Helper.ConsoleLog(dateTo);
            userId = mongoose.Types.ObjectId(userId);
            var condition = {
                user: userId,
                '$and': [
                    {
                        modified_time: { $gte: dateFrom }
                    },
                    {
                        modified_time: { $lte: dateTo }
                    }
                ]
            }
            Helper.ConsoleLog(condition)
            PaymentHisModel.CountPageByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    ExportExcelByUserIDAndDateRange: function (req, res) {
        logController.funcName = "ExportExcel";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportExcel!!!", logObj);
        try {
            var userId = req.params.id;
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            if (!userId) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (query) {
                if (query.fromDate) {
                    dateFrom = query.fromDate;
                }

                if (query.toDate) {
                    dateTo = query.toDate;
                }
            }
            dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);

            var options = {
                showAll: 1
            }
            PaymentHisModel.FindByUserAndDateRange(userId, dateFrom, dateTo, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                var listData = []
                for (var i = 0; i < result.length; i++) {
                    var payment = result[i];
                    var objData = {}
                    objData["Nội Dung"] = ""
                    if (payment.cash_in && payment.cash_in.type) {
                        switch (parseInt(payment.cash_in.type)) {
                            case 1:
                                objData["Nội Dung"] = "Nạp từ napas"
                                break;
                            case 2:
                                objData["Nội Dung"] = "Cuộc gọi video"
                                break;
                            case 3:
                                objData["Nội Dung"] = "Chat"
                                break;
                            case 4:
                                objData["Nội Dung"] = "Kê Toa"
                                break;
                            case 5:
                                objData["Nội Dung"] = "Thẻ cào"
                                break;

                        }
                    }

                    if (payment.cash_out && payment.cash_out.type) {
                        switch (parseInt(payment.cash_out.type)) {
                            case 1:
                                objData["Nội Dung"] = "Cuộc gọi video"
                                break;
                            case 2:
                                objData["Nội Dung"] = "Chat"
                            case 3:
                                objData["Nội Dung"] = "Toa thuốc"
                                break;
                            case 4:
                                objData["Nội Dung"] = "Giao hàng"
                                break;
                            case 5:
                                objData["Nội Dung"] = "Cận lâm sàn"
                                break;

                        }
                    }

                    // Status
                    if (payment.state == "done") {
                        objData["Trạng Thái"] = "Thành Công"
                    } else {
                        objData["Trạng Thái"] = "Thất bại"
                    }

                    Helper.ConsoleLog(payment.modified_time)
                    if (payment.modified_time) {
                        objData["Ngày"] = Helper.ConvertDateToJavaISO(payment.modified_time);
                    } else {
                        objData["Ngày"] = "";
                    }

                    objData["Credit"] = payment.value;
                    Helper.ConsoleLog(objData);
                    listData.push(objData);
                }
                Helper.ConsoleLog(JSON.stringify(listData));
                if (listData.length > 0) {
                    ExportHelper.writeExcel(listData, "thongke", function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                        }

                        var resEnd = {
                            url: "/excel/" + result
                        }
                        Helper.ResponseFormat(res, true, resEnd);
                    })
                } else {
                    Helper.ConsoleLog("Parse Data fail");
                    Helper.ResponseFormat(res, false, {});
                }
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    /*
     * Report Revenue
     */
    ReportCastInByDateRange: function (req, res) {
        logController.funcName = "ReportCastInByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReportCastInByDateRange!!!", logObj);
        try {
            var options = {};
            var query = req.query;
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.type) {
                    options.type = query.type;
                }
            }

            PaymentHisModel.ReportCastInByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)

        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    ReportCastInTransactionByDateRange: function (req, res) {
        logController.funcName = "ReportCastInTransactionByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReportCastInTransactionByDateRange!!!", logObj);
        try {
            var options = {}
            var query = req.query;
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.type) {
                    options.type = query.type;
                }

                if (query.page) {
                    options.page = query.page;
                }
            }

            PaymentHisModel.ReportCastInTransactionByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    CountPageCashInTransactionByDateRange: function (req, res) {
        logController.funcName = "CountPageCashInTransactionByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CountPageCashInTransactionByDateRange!!!", logObj);
        try {
            var query = req.query;
            var options = {};
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.type) {
                    options.type = query.type;
                }
            }

            PaymentHisModel.CountPageCashInTransactionByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    ExportExcelCashInByDateRange: function (req, res) {
        logController.funcName = "ExportExcelCashInByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportExcelCashInByDateRange!!!", logObj);
        try {
            var options = {}
            var query = req.query;
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.type) {
                    options.type = query.type;
                }
            }
            options.showAll = 1;
            PaymentHisModel.ReportCastInTransactionByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                var listData = []
                for (var i = 0; i < result.length; i++) {
                    var payment = result[i];
                    var objData = {}
                    objData["Mã giao dịch"] = payment.transaction;
                    //console.log("payment.user ", payment.user);
                    objData["Tài khoản"] = "";
                    var firstName = "";
                    var lastName = "";
                    if (payment.user) {
                        objData["Tài khoản"] = payment.user.username;
                        if (payment.user.first_name) {
                            firstName = payment.user.first_name;
                        }

                        if (payment.user.last_name) {
                            lastName = payment.user.last_name;
                        }
                    }
                    objData["Tên"] = "";
                    if (firstName != "" && lastName != "") {
                        objData["Tên"] = lastName + " " + firstName;
                    }

                    if (payment.modified_time) {
                        objData["Ngày"] = Helper.ConvertDateToJavaISO(payment.modified_time);
                    } else {
                        objData["Ngày"] = "";
                    }

                    if (payment.cash_in && payment.cash_in.type) {
                        switch (parseInt(payment.cash_in.type)) {
                            case 1:
                                objData["Phương thức thanh toán"] = "Thẻ ATM/Visa/Master"
                                break;
                            case 5:
                                objData["Phương thức thanh toán"] = "Thẻ cào"
                                break;
                            case 6:
                                objData["Phương thức thanh toán"] = "Mã khuyến mãi"
                                break;
                            case 7:
                                objData["Phương thức thanh toán"] = "OH Card"
                                break;
                            case 8:
                                objData["Phương thức thanh toán"] = "Topup Web"
                                break;

                        }
                    }
                    objData["Số credit"] = payment.value;
                    objData["Số tiền"] = 0;
                    if (payment.total_money) {
                        objData["Số tiền"] = payment.total_money;
                    } else {
                        if (payment.money_per_credit) {
                            objData["Số tiền"] = payment.money_per_credit * payment.value;
                        } else {
                            objData["Số tiền"] = 1000 * payment.value;
                        }

                    }
                    listData.push(objData);
                }
                Helper.ConsoleLog(JSON.stringify(listData));
                if (listData.length > 0) {
                    ExportHelper.writeExcel(listData, "doanhthu", function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                        }


                        res.sendFile(appRoot + "/out_export/doanhthu.xlsx");
                    })
                } else {
                    Helper.ConsoleLog("Parse Data fail");
                    Helper.ResponseFormat(res, false, {});
                }
            }, options)
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    /*
     * Report Service
     */
    ReportServicesByDateRange: function (req, res) {
        logController.funcName = "ReportCastInByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReportCastInByDateRange!!!", logObj);
        try {
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            var options = {}
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.type) {
                    options.type = parseInt(options.type);
                }
            }
            /*dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);*/
            PaymentHisModel.ReportServicesByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)

        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    ReportServicesTransactionByDateRange: function (req, res) {
        logController.funcName = "ReportCastInTransactionByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReportCastInTransactionByDateRange!!!", logObj);
        try {
            var options = {}
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            if (query) {
                if (query.fromDate) {
                    dateFrom = query.fromDate;
                }

                if (query.toDate) {
                    dateTo = query.toDate;
                }


                if (query.page) {
                    options.page = query.page;
                }

                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.service) {
                    options.service = parseInt(query.service);
                }

                if (query.search) {
                    options.search = query.search;
                }
            }
            /*dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);

            Helper.ConsoleLog(dateFrom);
            Helper.ConsoleLog(dateTo);*/
            PaymentHisModel.ReportServicesTransactionByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    CountPageServicesTransactionByDateRange: function (req, res) {
        logController.funcName = "CountPageServicesTransactionByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CountPageServicesTransactionByDateRange!!!", logObj);
        try {
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            var options = {}
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.service) {
                    options.service = parseInt(query.service);
                }

                if (query.search) {
                    options.search = query.search;
                }
            }
            /*dateFrom = new Date(dateFrom);
            dateTo = new Date(dateTo);

            Helper.ConsoleLog(dateFrom);
            Helper.ConsoleLog(dateTo);*/
            PaymentHisModel.CountPageServicesTransactionByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    ExportExcelServicesByDateRange: function (req, res) {
        logController.funcName = "ExportExcelCashInByDateRange";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportExcelCashInByDateRange!!!", logObj);
        try {
            var currentDate = new Date();
            var nextDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
            Helper.ConsoleLog(nextDate);
            var strDateFrom = currentDate.getFullYear() + "-" + (currentDate.getMonth() + 1) + '-' + currentDate.getDate() + "T00:00:00.000Z"
            var strDateTo = nextDate.getFullYear() + "-" + (nextDate.getMonth() + 1) + '-' + nextDate.getDate() + "T00:00:00.000Z"
            var dateFrom = new Date(strDateFrom);
            var dateTo = new Date(strDateTo);
            var query = req.query;
            var options = {
                showAll: 1
            };
            if (query) {
                if (query.fromDate) {
                    options.fromDate = query.fromDate;
                }

                if (query.toDate) {
                    options.toDate = query.toDate;
                }

                if (query.service) {
                    options.service = parseInt(query.service);
                }

                if (query.search) {
                    options.search = query.search;
                }
            }

            PaymentHisModel.ReportServicesTransactionByDateRange(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                var listData = []
                for (var i = 0; i < result.length; i++) {
                    var payment = result[i];
                    var objData = {}
                    objData["Mã giao dịch"] = payment.transaction;
                    if (payment.modified_time) {
                        objData["Ngày"] = Helper.ConvertDateToJavaISO(payment.modified_time);
                    } else {
                        objData["Ngày"] = "";
                    }

                    if (payment.cash_out && payment.cash_out.type) {
                        switch (parseInt(payment.cash_out.type)) {
                            case 1:
                                objData["Dịch vụ"] = "Cuộc gọi Video"
                                break;
                            case 2:
                                objData["Dịch vụ"] = "Chat"
                                break;
                            case 3:
                                objData["Dịch vụ"] = "Toa thuốc"
                                break;
                            case 4:
                                objData["Dịch vụ"] = "Tiền Thuốc"
                                break;
                            case 5:
                                objData["Dịch vụ"] = "Cận lâm sàn"
                                break;

                        }
                    }
                    objData["Số credit"] = payment.value;
                    objData["Số tiền"] = 0;
                    if (payment.total_money) {
                        objData["Số tiền"] = payment.total_money;
                    } else {
                        var value = 0;
                        if (payment.value) {
                            value = payment.value
                        }
                        if (payment.money_per_credit) {
                            objData["Số tiền"] = payment.money_per_credit * value;
                        } else {
                            objData["Số tiền"] = 1000 * value;
                        }
                    }
                    listData.push(objData);
                }
                Helper.ConsoleLog(JSON.stringify(listData));
                if (listData.length > 0) {
                    ExportHelper.writeExcel(listData, "thongkedichvu", function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                        }

                        res.sendFile(appRoot + "/out_export/thongkedichvu.xlsx");
                    })
                } else {
                    Helper.ConsoleLog("Parse Data fail");
                    Helper.ResponseFormat(res, false, {});
                }
            }, options)
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    AccountCheckReceiveMoney: function (req, res) {
        logController.funcName = "AccountCheckReceiveMoney";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call AccountCheckReceiveMoney!!!", logObj);
        try {
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if (!param || !param.id || !data.user) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }


            PaymentHisModel.AccountCheckMoney(param.id, data.check, data.user, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = PaymentHisController;