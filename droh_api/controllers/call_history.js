/**
 * Created by Admin on 5/6/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var callHistoryModel = require('../models/call_history');
var prescriptionModel = require('../models/prescription');
var paraclinicalModel = require('../models/paraclinical');
var InvoiceModel = require('../models/invoice');
//Service
var CallHistoryService = require("../service/call_history");
var mongoose = require('mongoose');
var paymentModel = require('../models/payment_his')
var logger = require('../helper/logger');
var logController = {
    funcName: "",
    fileName: "call_history",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var departments = {
    GetAll: function (req, res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!", logObj);
        Helper.ConsoleLog("getAll - Department Controller", req.headers, req.body);
        try {
            var page = req.query.page;
            var user = req.query.user;
            var query = req.query;
            var options = {}

            if (page) {
                options.page = page;
            }

            if (user) {
                options.user = user;
            }

            if (query) {
                if (query.limit_minutes) {
                    options.limit_minutes = query.limit_minutes;
                }
            }

            callHistoryModel.GetList(function (err, result) {
                //callHistoryModel.GetAll(function (err,result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }
                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindOneByID: function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        Helper.ConsoleLog("FindOneByID - Department Controller", req.headers, req.body);
        try {
            var id = req.param("id");
            var type_user = req.query.type_user;
            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            callHistoryModel.FindOneByID(id, async function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("C001", "Call history invalid"))
                    return;
                }

                var callhisInfo = JSON.parse(JSON.stringify(result[0]));
                // Check prescription
                if (callhisInfo.invoice) {
                    callhisInfo.invoice = await InvoiceModel.FindById(callhisInfo.invoice)
                }
                var prescription_condition = {
                    call_history: id
                }
                prescriptionModel.FindByOption(prescription_condition, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                        return;
                    }

                    if (result.length > 0) {
                        callhisInfo.prescription = result[0];
                    }

                    // Check service paraclinical
                    var paraclinical_condition = {
                        call_history: id
                    }
                    paraclinicalModel.FindByOption(paraclinical_condition, async function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                            return;
                        }


                        if (result.length > 0) {
                            callhisInfo.paraclinical = result;
                        }
                        var invoiceCashOut = null;
                        var invoiceCashIn = null;

                        var condition = {
                            $or: [
                                { 'cash_out.call_history': mongoose.Types.ObjectId(id) },
                                { 'cash_in.call_history': mongoose.Types.ObjectId(id) }
                            ]
                        }

                        if (type_user == "patient") {
                            condition = { 'cash_out.call_history': mongoose.Types.ObjectId(id) }
                            invoiceCashOut = await InvoiceModel.Model.findOne({ callHistory : id, cashType : 'out'});
                        }else if (type_user == "doctor") {
                            condition = { 'cash_in.call_history': mongoose.Types.ObjectId(id) }
                            invoiceCashIn = await InvoiceModel.Model.findOne({ callHistory : id, cashType : 'in'});
                        }else{
                            invoiceCashOut = await InvoiceModel.Model.findOne({ callHistory : id, cashType : 'out'});
                            invoiceCashIn = await InvoiceModel.Model.findOne({ callHistory : id, cashType : 'in'});
                            
                        }

                        if(invoiceCashIn){
                            callhisInfo.user = invoiceCashIn.user;
                            callhisInfo.in_out = 1;
                            callhisInfo.cash_in = {
                                call_history: {
                                    from : callhisInfo.from,
                                    to : callhisInfo.to,
                                    duration : callhisInfo.duration
                                },
                                type: "2"
                            };
                            callhisInfo.status = 1;
                            callhisInfo.value = invoiceCashIn.totalCredit;
                            callhisInfo.state = 'done';
                            callhisInfo.modified_time = invoiceCashIn.modified_time;
                        }else if(invoiceCashOut){
                            callhisInfo.user = invoiceCashOut.user;
                            callhisInfo.in_out = 2;
                            callhisInfo.cash_out = {
                                call_history: {
                                    from : callhisInfo.from,
                                    to : callhisInfo.to,
                                    duration : callhisInfo.duration
                                },
                                type: "1"
                            };
                            callhisInfo.status = 1;
                            callhisInfo.value = invoiceCashOut.totalCredit;
                            callhisInfo.state = 'done';
                            callhisInfo.modified_time = invoiceCashOut.modified_time;
                        }

                        var reponseData = JSON.parse(JSON.stringify(callhisInfo));
                        Helper.ResponseFormat(res, true, [reponseData]);
                        

                        /*paymentModel.FindByOption(condition, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                                return;
                            }

                            if (result.length == 1) {
                                Helper.ConsoleLog(result[0]);
                                Helper.ConsoleLog(JSON.parse(JSON.stringify(result[0])).modified_time)
                                callhisInfo.user = result[0].user;
                                callhisInfo.in_out = result[0].in_out;
                                callhisInfo.from = undefined;
                                callhisInfo.to = undefined;
                                if (result[0].cash_in) {
                                    callhisInfo.cash_in = result[0].cash_in;
                                }

                                if (result[0].cash_out) {
                                    callhisInfo.cash_out = result[0].cash_out;
                                }

                                callhisInfo.status = result[0].status;
                                callhisInfo.balance_before = result[0].balance_before;
                                callhisInfo.value = result[0].value;
                                callhisInfo.balance_after = result[0].balance_after;
                                callhisInfo.state = result[0].state;
                                callhisInfo.modified_time = JSON.parse(JSON.stringify(result[0])).modified_time;

                            }

                            if (result.length > 1) {
                                callhisInfo.payment = result
                            }

                            var reponseData = JSON.parse(JSON.stringify(callhisInfo));
                            Helper.ResponseFormat(res, true, [reponseData]);
                        })*/
                    })
                })



            });

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    GetTest: function (req, res) {
        callHistoryModel.GetTest(function (err, result) {
            if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                return;
            }


            Helper.ResponseFormat(res, true, result);
        })
    },
    GetPageCountByOption: function (req, res) {
        logController.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCountByOption!!!", logObj);
        Helper.ConsoleLog("GetPageCountByOption - Doctor Title Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            if (!search) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (search.name) {
                var regex = new RegExp(search.name, 'i');
                delete search.name;
                search.$or = [
                    {
                        from: {
                            $elemMatch: {
                                $or: [
                                    {
                                        first_name: {
                                            $regex: regex
                                        }
                                    },
                                    {
                                        last_name: {
                                            $regex: regex
                                        }
                                    }
                                ]
                            }
                        }
                    },
                    {
                        to: {
                            $elemMatch: {
                                $or: [
                                    {
                                        first_name: {
                                            $regex: regex
                                        }
                                    },
                                    {
                                        last_name: {
                                            $regex: regex
                                        }
                                    }
                                ]
                            }
                        }
                    }
                ]

            }

            callHistoryModel.GetPageCountByOption(search, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByOption: function (req, res) {
        logController.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByOption!!!", logObj);
        Helper.ConsoleLog("FindByOption - Doctor Title Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            var page = req.query.page;
            var options = {}

            if (page) {
                options.page = page;
            }
            if (!search) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (search.name) {
                var regex = new RegExp(search.name, 'i');
                delete search.name;
                search.$or = [
                    {
                        from: {
                            $elemMatch: {
                                $or: [
                                    {
                                        first_name: {
                                            $regex: regex
                                        }
                                    },
                                    {
                                        last_name: {
                                            $regex: regex
                                        }
                                    }
                                ]
                            }
                        }
                    },
                    {
                        to: {
                            $elemMatch: {
                                $or: [
                                    {
                                        first_name: {
                                            $regex: regex
                                        }
                                    },
                                    {
                                        last_name: {
                                            $regex: regex
                                        }
                                    }
                                ]
                            }
                        }
                    }
                ]

            }



            Helper.ConsoleLog(search)
            callHistoryModel.FindLookup(search, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    StatCallHistoryByDayMonthYear: function (req, res) {
        logController.funcName = "StatCallHistoryByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatCallHistoryByDayMonthYear!!!", logObj);
        try {
            var query = req.query;
            if (!query) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            var day = null;
            var month = null;
            var year = null;
            var type = null;
            if (query.day) {
                day = query.day;
            }

            if (query.month) {
                month = query.month;
            }

            if (query.year) {
                year = query.year;
            }

            if (query.type) {
                type = query.type;
            }
            CallHistoryService.StatCallHistoryByDayMonthYear(type, day, month, year, function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                }

                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    GetTop5DoctorHaveManyCall: function (req, res) {
        logController.funcName = "GetTop5DoctorHaveManyCall";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetTop5DoctorHaveManyCall!!!", logObj);
        try {
            CallHistoryService.GetTop5DoctorHaveManyCall(function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                }

                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    /*
     * Get Video call By ID
     */
    CountVideoCallByCallerID: function (req, res) {
        logController.funcName = "GetTop5DoctorHaveManyCall";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetTop5DoctorHaveManyCall!!!", logObj);
        try {
            var userid = req.query.from;
            callHistoryModel.CheckCallFirst(userid, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }


                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    DeletedByID: function (req, res) {
        logController.funcName = "DeletedByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeletedByID!!!", logObj);
        try {
            var param = req.params;
            if (!param || !param.id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            callHistoryModel.DeleteByID(param.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                    return;
                }

                Helper.ResponseFormat(res, true, {})
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = departments;