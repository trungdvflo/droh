/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var PaymentHisModel = require('../models/payment_his');
var CallHisModel = require('../models/call_history');
var PrescriptionModel = require('../models/prescription');
var paraclinicalModel = require('../models/paraclinical');
var OrderModel = require('../models/order');
var AppointmentModel = require('../models/appointment');
var RoomListModel = require('../models/room-list');
//Service
var PaymentHistoryService = require('../service/payment_his');
var logger = require('../helper/logger');
var logController = {
    funcName: "",
    fileName: "payment_his",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
function RevertInvoice(invoice) {
    if (!invoice) return false;

    switch (invoice.invoiceType) {
        case "prescription":
            if (invoice.cashType == "out") {
                return {
                    cash_out: {
                        prescription: invoice.prescription,
                        type: "4"
                    }
                }
            }
            break;
        case "paraclinical":
            if (invoice.cashType == "out") {
                return {
                    cash_out: {
                        paraclinical: invoice.paraclinical,
                        type: "5"
                    }
                }
            }
            break;
        case "service":
            if (invoice.cashType == "out") {
                return {
                    cash_out: {
                        order: invoice.order,
                        type: "8"
                    }
                }
            }
            break;
        case "appointment":
            if (invoice.cashType == "out") {
                return {
                    cash_out: {
                        order: invoice.appointment,
                        type: "7"
                    }
                }
            } else {
                return {
                    cash_in: {
                        order: invoice.appointment,
                        type: "10"
                    }
                }
            }
            break;
        case "call_his":
            if (invoice.cashType == "out") {
                return {
                    cash_out: {
                        call_history: invoice.callHistory,
                        type: "1"
                    }
                }
            } else {
                return {
                    cash_in: {
                        call_history: invoice.callHistory,
                        type: "2"
                    }
                }
            }
            break;
        case "chat":
            if (invoice.cashType == "out") {
                return {
                    cash_out: {
                        room_chat: invoice.chat,
                        type: "2"
                    }
                }
            } else {
                return {
                    cash_in: {
                        room_chat: invoice.chat,
                        type: "3"
                    }
                }
            }
        case "napas":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        napas: invoice.napas,
                        type: "1"
                    }
                }
            }
        case "top-up":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        cash_by: invoice.topUpBy,
                        type: "8"
                    }
                }
            }
        case "oh_card":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        serial: invoice.ohSerial,
                        type: "7"
                    }
                }
            }
        case "one_pay":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        one_pay: invoice.onePay,
                        type: "5"
                    }
                }
            }
        case "refund_appointment":
            if (invoice.cashType == "in") {
                return {
                    cash_out: {
                        description: "Cancel appointment.",
                        type: "9"
                    }
                }
            }
            break;
        case "refund_service":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        order: invoice.order,
                        type: "9"
                    }
                }
            }
            break;
        case "refund_prescription":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        description: "Hủy toa thuốc",
                        type: "9"
                    }
                }
            }
            break;
        case "refund_paraclinical":
            if (invoice.cashType == "in") {
                return {
                    cash_in: {
                        description: "Hủy cận lâm sàn",
                        type: "9"
                    }
                }
            }
            break;
    }
}

function ChangeToOldFormat(list) {
    list.forEach((item, index) => {
        if (item.cash_out && item.cash_out.invoice)
            item.invoice = item.cash_out.invoice;
        if (item.cash_in && item.cash_in.invoice) {
            item.invoice = item.cash_in.invoice
        }
        if (item.invoice) {
            var cash = RevertInvoice(item.invoice);
            console.log(cash);
            if (cash.cash_out) {
                list[index].cash_out = cash.cash_out;
            } else {
                list[index].cash_in = cash.cash_in;
            }
        }

    });

    return list;
}

function FindDetailInvoice(paymentHis) {
    return new Promise(async function (resolve, reject) {
        var invoice = null;
        if (paymentHis.cash_out && paymentHis.cash_out.invoice)
            invoice = paymentHis.cash_out.invoice;
        if (paymentHis.cash_in && paymentHis.cash_in.invoice) {
            invoice = paymentHis.cash_in.invoice
        }

        if (invoice) {
            var cash = RevertInvoice(invoice);
            if(cash){
                if (cash.cash_out) {
                    paymentHis.cash_out = cash.cash_out;
                } else {
                    paymentHis.cash_in = cash.cash_in;
                }
            }

            switch (invoice.invoiceType) {
                case "prescription":
                    break;
                case "call_his":

                    console.log(cash);
                    if (cash.cash_out) {
                        var list = await CallHisModel.FindOneByIDV2(paymentHis.cash_out.call_history);
                        if(list.length > 0){
                            paymentHis.cash_out.call_history = list[0];
                        }
                    } else {
                        var list = await CallHisModel.FindOneByIDV2(paymentHis.cash_in.call_history);
                        if(list.length > 0){
                            paymentHis.cash_in.call_history = list[0];
                        }
                        console.log("test ===",paymentHis.cash_in.call_history)
                    }
                    break;
                case "chat":
                    if (cash.cash_out) {
                        var list = await RoomListModel.FindOneByIDV2(paymentHis.cash_out.room_chat);
                        if(list.length > 0){
                            paymentHis.cash_out.room_chat = list[0];
                        }
                    } else {
                        var list = await RoomListModel.FindOneByIDV2(paymentHis.cash_in.room_chat);
                        if(list.length > 0){
                            paymentHis.cash_in.room_chat = list[0];
                        }
                    }
                    break;
                case "service":
                    if (cash.cash_out) {
                        var list = await OrderModel.FindOneByIDV2(paymentHis.cash_out.order);
                        if(list.length > 0){
                            paymentHis.cash_out.order = list[0];
                        }
                    } else {
                        var list = await OrderModel.FindOneByIDV2(paymentHis.cash_in.order);
                        if(list.length > 0){
                            paymentHis.cash_in.order = list[0];
                        }
                    }
                    break;
                case "appointment":
                    console.log(cash);
                    if (cash.cash_out) {
                        var list = await AppointmentModel.FindOneByIDV2(paymentHis.cash_out.appointment);
                        if ( list && list.length > 0){
                            paymentHis.cash_out.appointment = list[0];
                        }
                    } else {
                        var list = await AppointmentModel.FindOneByIDV2(paymentHis.cash_in.appointment);
                        if( list && list.length > 0){
                            paymentHis.cash_in.appointment = list[0];
                        }
                    }
                    break;
                case "paraclinical":
                    if (cash.cash_out) {
                        var list = await paraclinicalModel.FindOneByIDV2(paymentHis.cash_out.paraclinical);
                        if(list.length > 0){
                            paymentHis.cash_out.paraclinical = list[0];
                        }
                    } else {
                        var list = await paraclinicalModel.FindOneByIDV2(paymentHis.cash_in.paraclinical);
                        if(list.length > 0){
                            paymentHis.cash_in.paraclinical = list[0];
                        }
                    }
                    break;
            }
        }

        //console.log(paymentHis);
        resolve(paymentHis);
    })
}

var PaymentHisController = {
    GetAll: function (req, res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!", logObj);
        Helper.ConsoleLog("getAll -  Payment History Controller", req.headers, req.body);
        try {
            var query = req.query || {};
            var headers = req.headers;
            var options = {}
            if (query.page) {
                options.page = query.page;
            }
            PaymentHisModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                // Change to old version
                var result = JSON.parse(JSON.stringify(result));
                result = ChangeToOldFormat(result);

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
        Helper.ConsoleLog("FindOneByID -  Payment History Controller", req.headers, req.body);
        try {
            var id = req.param("id")

            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("P001", "Payment id invalid."));
                return;
            }

            PaymentHisModel.FindOneByID(id, async function (err, result) {
                if (err) {
                    Helper.ConsoleLog("Find payment error");
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    console.log("error... result == ", result)
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                var paymentInfo = JSON.parse(JSON.stringify(result[0]));
                paymentInfo = await FindDetailInvoice(paymentInfo);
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
                                    console.log(err);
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
    FindOneByIDV2: async function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        console.log("FindOneByIDV2");
        try {
            var id = req.param("id")

            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("P001", "Payment id invalid."));
                return;
            }

            var result = await PaymentHisModel.FindOneByIDV2(id);

            if (!result) {
                console.log("result not thing");
                return Helper.RequestFormatBody(res, true, {});
            }

            var paymentInfo = JSON.parse(JSON.stringify(result));
            var invoice = null;
            var callHistory = null;
            var roomChatId = null;
            var callinfo = null;
            var chatInfo = null;
            var prescriptionId = null;
            var prescriptionInfo = null;

            if ((paymentInfo.cash_in && paymentInfo.cash_in.invoice) || (paymentInfo.cash_out && paymentInfo.cash_out.invoice))
                if (paymentInfo.cash_out && paymentInfo.cash_out.invoice) {
                    invoice = paymentInfo.cash_out.invoice
                } else {
                    invoice = paymentInfo.cash_in.invoice
                }


            if (invoice && invoice.invoiceType == "call_his")
                callHistory = invoice.callHistory

            if (callHistory) {
                var callinfo = await CallHisModel.Model.findById(callHistory)

                var prescriptionResult = await PrescriptionModel.FindOneByIDV2({
                    call_history: callHistory
                })

                if (prescriptionResult)
                    paymentInfo.prescription = prescriptionResult;

                var paraclinicalResult = await paraclinicalModel.FindByOptionV2({
                    call_history: callHistory
                })

                if (paraclinicalResult) {
                    paymentInfo.paraclinical = prescriptionResult;

                }

                paymentInfo.start_time = callinfo.start_time;
                paymentInfo.end_time = callinfo.end_time;
                paymentInfo.duration = callinfo.duration;
                paymentInfo.room = callinfo.room;
            }

            if (invoice && invoice.invoiceType == "chat")
                roomChatId = invoice.chat

            if (roomChatId) {
                var chatInfo = await RoomListModel.Model.findById(roomChatId)

                var prescriptionResult = await PrescriptionModel.FindByOptionV2({
                    room: roomChatId
                })

                if (prescriptionResult)
                    paymentInfo.prescription = prescriptionResult;

                var paraclinicalResult = await paraclinicalModel.FindByOptionV2({
                    room: roomChatId
                })

                if (paraclinicalResult) {
                    paymentInfo.paraclinical = prescriptionResult;
                }
            }

            if (invoice && invoice.invoiceType == "prescription")
                paymentInfo.prescription._id = invoice.prescription

            Helper.ResponseFormat(res, true, paymentInfo);
        } catch (ex) {
            console.log(ex);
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
            var options = {};
            var query = req.query;
            if (!user || !user.id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            if (!Validator.isMongoID(user.id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"));
                return;
            }

            if (query) {
                if (query.page) {
                    options.page = query.page;
                }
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

                // Change to old version
                var result = JSON.parse(JSON.stringify(result));
                result = ChangeToOldFormat(result);

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    TotalCreditCashIn: function (req, res) {
        logController.funcName = "TotalCreditCashIn";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call TotalCreditCashIn!!!", logObj);
        try {
            var type = "";
            var query = req.query;
            if (query.type) {
                type = query.type;
            }
            PaymentHistoryService.TotalCash(type, function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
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
    StatByDayMonthYear: function (req, res) {
        logController.funcName = "StatByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatByDayMonthYear!!!", logObj);
        try {
            PaymentHistoryService.StatRevenue(function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_errs);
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
    StatMonthInYear: function (req, res) {
        logController.funcName = "StatMonthInYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatMonthInYear!!!", logObj);
        try {
            var year = req.query.year;
            if (!year) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }
            PaymentHisModel.StatMonthInYear(year, function (err, result) {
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
    }
}

module.exports = PaymentHisController;