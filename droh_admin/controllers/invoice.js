var moment = require('moment');
var cosntApp = require('../constant');
var Helper = require('../helper/helper');
var request = require('request');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var Config = require('../config/config.json');
var InvoiceModel = require('../models/invoice');
var UserModel = require('../models/user');
var AccountModel = require('../models/account');
var deliveryInfo = require('../models/delivery_info');
var InvoiceService = require('../service/invoice');
var ErrUtil = require('../error_code');
var OHCardModel = require('../models/oh_card');
var GroupUser = require('../models/group_user');
var RedisService = require('../service/redis');
var ConfigModel = require('../models/config');
var AccountWithdrawModel = require('../models/account_withdraw');
var fs = require('fs');
var logController = {
    funcName: "",
    fileName: "image",
    type: "Controller"
}

var logObj = "";
var path = require('path');
var scriptName = path.basename(__filename);
const SendsmsService = require('../service/send_sms')

async function filterKeepDrawMoney(invoice, paymentMethod) {
    try {
        if (invoice.invoiceType != 'debit' || !paymentMethod) return invoice;
        let configInfo = await ConfigModel.Model.findOne();
        console.log("configInfo ===", configInfo);
        if (!configInfo) return invoice;
        paymentMethod = paymentMethod.split("/")[0];
        let drawMoneyConfig = configInfo.draw_money[paymentMethod];
        if (!drawMoneyConfig) return invoice;
        let keepAmount = drawMoneyConfig.draw_value;
        //Type %
        if (drawMoneyConfig.draw_type == 'percent') {
            keepAmount = invoice.totalMoney * drawMoneyConfig.draw_value / 100;
        }

        invoice.keep_draw_money = {
            keep_amount: keepAmount,
            return_amount: invoice.totalMoney - keepAmount,
            rate: {
                draw_type: drawMoneyConfig.draw_type,
                draw_value: drawMoneyConfig.draw_value,
            }
        }

        console.log("invoice.keep_draw_money ===", invoice.keep_draw_money);
        return invoice;

    } catch (ex) {
        console.log(ex);
        return invoice;
    }
}

async function CreateInvoice(invoiceType, cashType, payment, money, credit, creator, userId, createdTime, note, invCashback, paymentMethod) {
    var invoiceChat = new InvoiceModel.Model();
    invoiceChat.invoiceType = invoiceType;
    invoiceChat.cashType = cashType;
    invoiceChat.payment = payment;
    invoiceChat.creator = creator
    invoiceChat.user = userId;
    invoiceChat.created_time = createdTime || (new Date()).toISOString();
    invoiceChat.note = note || "";
    invoiceChat.originMoney = invoiceChat.totalMoney = money;
    invoiceChat.originCredit = invoiceChat.totalCredit = credit;
    if (invCashback)
        invoiceChat.inv_debit = invCashback
    return await filterKeepDrawMoney(invoiceChat, paymentMethod);
}

function ChangeInvoiceTypeToRefund(invocieType) {
    switch (invocieType) {
        case 'prescription':
            return 'refund_prescription';
        case 'appointment':
            return 'refund_appointment';
        case 'paraclinical':
            return 'refund_paraclinical';
        case 'service':
            return 'refund_service';
        case 'schedule_appointment':
            return 'refund_schedule_appointment';
        case 'his_thuho_ngoaitru':
        case 'his_tamung_noitru':
            return 'refund_from_his';
        case 'his_thuho_toathuoc':
            return 'refund_his_thuho_toathuoc';
        default:
            return 'refund_other';
    }
}

function ResponseException(res, error) {
    console.log(error);
    logger.error(error, logObj);
    return Helper.ResponseFormat(res, false, {}, {
        code: "UnknowError",
        status: 500,
        message: "Unknow error"
    });
}

function InvalidFormat(res) {
    var error = "Request invalid format";
    console.log("Request invalid format");
    logger.error(error, logObj);
    return Helper.ResponseFormat(res, false, {}, {
        code: "RequestInvalid",
        status: 500,
        message: "Request invalid format"
    });
}

function RequestProblemData(res, error) {
    console.log("error problem with data ", error);
    logger.error(error, logObj);
    return Helper.ResponseFormat(res, false, {}, error);
}


module.exports = {
    List: async function (req, res, next) {
        // logController.funcName = "List";
        // logObj = Helper.NewObjLogType(logController);
        // logger.info("call List!!!", logObj);
        // console.log(scriptName + " - List")
        try {
            var query = req.query || {};
            var countCond = { deleted: { $ne: 1 } }
            var creator = null;
            var creators = [];
            let groupFind = null;
            // Get Count
            if (query.userid) countCond.user = mongoose.Types.ObjectId(query.userid);
            if (query.status) countCond.status = query.status;
            if (query.invoiceType && query.invoiceType != 'all') countCond.invoiceType = query.invoiceType;
            if (query.invocieType === 'recharge') { countCond.invoiceType = { $in: ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_atm", "onepay_visa"] } }
            let invoicePayment = [
                "prescription",
                "paraclinical",
                "service",
                "promotion",
                "call_his",
                "chat",
                "appointment",
                "napas",
                "oh_foundation",
                "schedule_appointment",
                "onepay_visa",
                "onepay_atm",
                "his_thuho_ngoaitru",
                "his_tamung_noitru",
                "his_thuho_toathuoc"
            ]

            let invoiceRefund = [
                "refund_prescription",
                "refund_appointment",
                "refund_paraclinical",
                "refund_service",
                "refund_other",
                "refund_schedule_appointment",
                "refund_from_his",
                "refund_his_thuho_toathuoc",
                "debit"
            ]

            let invoiceCashIn = [
                "one_pay",
                "top-up",
                "oh_card",
                "epay_bank",
                "nganluong",
                "onepay_visa",
                "onepay_atm"
            ]
            if (query.payment && query.payment != 'all') {
                countCond.payment = query.payment;
            }

            if (query.from) {
                if (countCond["$and"]) {
                    countCond["$and"].push({ 'created_time': { $gte: new Date(query.from) } })
                } else {
                    countCond["$and"] = [{ 'created_time': { $gte: new Date(query.from) } }]
                }
            }

            if (query.to) {
                if (countCond["$and"]) {
                    countCond["$and"].push({ 'created_time': { $lte: new Date(query.to) } })
                } else {
                    { match["$and"] = [{ 'created_time': { $lte: new Date(query.to) } }] }
                }
            }

            if (query.search && query.search != "") {
                var users = await UserModel.Model.find({
                    $or: [
                        { username: { $regex: `.*${query.search}.*`, } },
                        { last_name: { $regex: `.*${query.search}.*`, } },
                        { first_name: { $regex: `.*${query.search}.*`, } }
                    ]
                }, { _id: 1 }).lean();

                if (users.length > 0) {
                    var ids = [];
                    users.forEach(item => {
                        if (ids.indexOf(item._id) == -1)
                            ids.push(item._id);
                    })

                    if (ids.length > 0)
                        countCond["$or"] = [
                            { creator: { $in: ids } },
                            { user: { $in: ids } }
                        ]
                }
            }

            if (query.group) {
                groupFind = await GroupUser.Model.findOne({ name: query.group }).select('_id').lean();

                if (!groupFind) { return Helper.ResponseFormat(res, true, { list: [], count: 0, report: null, report_recharge: null }); }

                let groupCreators = await UserModel.Model.find({ group: groupFind }).select('_id').lean();

                if (groupCreators.length !== 0) {
                    groupCreators.forEach(creatoruser => { creators.push(creatoruser._id) });
                }
            }

            if (query.username_creator) {
                creator = await UserModel.Model.findOne({ username: query.username_creator }).select({ _id: 1 }).lean();
                if (!creator) {
                    return Helper.ResponseFormat(res, true, { list: [], count: 0, report: null, report_recharge: null });
                }
                creators.push(creator._id);
            }

            if (query.username_user) {
                var userFind = await UserModel.Model.findOne({ username: query.username_user }).lean();
                if (userFind) {
                    query.user = userFind._id
                } else {
                    return Helper.ResponseFormat(res, true, {
                        list: [],
                        count: 0,
                        report: null,
                        report_recharge: null
                    });
                }
            }

            if (query.debit_type) {
                countCond['debit_info.type'] = query.debit_type
            }

            if (query.hasOwnProperty("debit_returned")) {
                countCond['debit_info.transfer.isReturned'] = query.debit_returned
            }

            if (query.debit_serial) {
                countCond['debit_info.serial'] = query.debit_serial;
            }
            if (query.payment_method) {
                countCond['debit_info.payment_method'] = query.payment_method;
            }

            if (query.cash_in_source) {
                countCond['cash_in_source'] = query.cash_in_source;
            }

            if (creators.length !== 0) {
                query.creators = creators;
            }

            if (query.sources) {
                query.sources = Helper.convertUrlArray(query.sources);
            }

            if (query.debit_sources) {
                query.debit_sources = Helper.convertUrlArray(query.debit_sources);
            }

            const listPromise = InvoiceModel.GetListV2(query);
            const reportPromise = InvoiceModel.GetReport(query);
            let [list, report] = await Promise.all([listPromise, reportPromise])
            var countTotal = report && report.totalInvoice ? report.totalInvoice : null;
            // if (query.cache){
            //     console.log(" query.cache ",query.cache)
            //     var catchkey = {... query};
            //     catchkey.page = null,
            //     catchkey.limit = null
            //     catchkey.offset = null
            //     var strKey = RedisService.ChangeObjTo(catchkey)
            //     console.log(strKey)
            //     var countTotal = await RedisService.GeTCacheJson(strKey + '_count');
            //     console.log("Cache Load countTotal ",countTotal)


            //     var report = await RedisService.GeTCacheJson(strKey + '_report')
            //     console.log("Cache Load report ",report)
            //     if(!report){
            //         report = await InvoiceModel.GetReport(query);;
            //         await RedisService.SetCacheJson(strKey + '_report',report)
            //         if(!countTotal){
            //             countTotal = report.totalInvoice;
            //             await RedisService.SetCacheJson(strKey + '_count',countTotal)
            //         }
            //     }
            // }else{

            // }

            var report_recharge = null
            if (query.stat == 'recharge') {
                var invDebitIds = [];
                list.forEach(i => {
                    if (i.debit_by)
                        invDebitIds.push(i.debit_by._id)
                })

                var inv_debit = await InvoiceModel.Model.aggregate([
                    {
                        $match: {
                            _id: { $in: invDebitIds }
                        }
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "creator",
                            foreignField: "_id",
                            as: "creator"
                        }
                    },
                    {
                        $unwind: { path: "$creator", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "user",
                            foreignField: "_id",
                            as: "user"
                        }
                    },
                    {
                        $unwind: { path: "$user", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $lookup: {
                            from: "invoices",
                            localField: "inv_debit",
                            foreignField: "_id",
                            as: "inv_debit"
                        }
                    },
                    {
                        $unwind: { path: "$inv_debit", preserveNullAndEmptyArrays: true }
                    }
                ])

                list = list.concat(inv_debit);
                var reportRechage = await InvoiceModel.GetReportRecharge(query);
                if (reportRechage && reportRechage.length > 0) {
                    report_recharge = reportRechage[0];
                    countTotal = report_recharge.total;
                }
            }
            var listIds = [];
            list.forEach(item => {
                if (listIds.indexOf(item._id) == -1)
                    listIds.push(item._id);
            })

            var refundInvs = await InvoiceModel.Model.find({
                invoiceRefund: { $in: listIds },
                status: 'paid'
            })

            if (refundInvs && refundInvs.length > 0) {
                list = JSON.parse(JSON.stringify(list));
                list.map(item => {
                    var filter = refundInvs.filter(ele => ele.invoiceRefund.toString() == item._id.toString())
                    if (filter.length > 0) {
                        item.invoice_refund = filter;
                        // console.log("item.invoice_refund ", item.invoice_refund)
                    }
                    return item;
                })
            }

            if (query.export == 'excel') {
                let dataExport = {
                    from: query.from ? moment(query.from).format('DD-MM-YYYY') : moment(new Date().toString()).format('DD-MM-YYYY'),
                    to: query.to ? moment(query.to).format('DD-MM-YYYY') : moment(new Date().toString()).format('DD-MM-YYYY'),
                    total_cash_basic: 0,
                    total_refund: 0,
                    total_cash_in: 0,
                    total_widthdraw: 0,
                    keep_amount: 0,
                    return_amount: 0,
                    list: []
                };
                let template = "INVOICE";
                if (query.title) {
                    dataExport.title = query.title;
                }
                // dataExport.from = new Date(query.from);
                // dataExport.to = new Date(query.to);
                let route = "/ex/bytemplatedata";
                let url = cosntApp.SERVER_REPORT + route;
                let total_payment = 0;
                let total_refund = 0;
                let total_cash_in = 0;

                if (query.invoiceType === "debit") {
                    template = "TRANSFER_WIDTHDRAW";
                    dataExport.title = "Báo cáo chuyển/trả tiền cho khách";
                    let total_widthdraw = 0;
                    let keep_amount = 0;
                    let return_amount = 0;
                    list.forEach(item => {
                        // let isReturned = item.debit_info && item.debit_info.transfer && item.debit_info.transfer.isReturned ? "Đã xác nhận" : "Chưa xác nhận";
                        dataExport.list.push({
                            isReturned: item.debit_info && item.debit_info.transfer && item.debit_info.transfer.isReturned ? Helper.ConvertReturnTransfer(item.debit_info.transfer.isReturned) : 'Chưa xác nhận',
                            invoice_code: item.code || "",
                            customer_username: item.user && item.user.username ? item.user.username : "",
                            customer_name: `${item.user && item.user.last_name ? item.user.last_name : ""} ${item.user && item.user.first_name ? item.user.first_name : ""}`,
                            creator_username: item.creator && item.creator.username ? item.creator.username : "",
                            creator_name: `${item.creator && item.creator.last_name ? item.creator.last_name : ""} ${item.creator && item.creator.first_name ? item.creator.first_name : ""}`,
                            payment_method: item.debit_info && item.debit_info.payment_method ? Helper.convertPaymentMethod(item.debit_info.payment_method) : "",
                            created_time: item.created_time || "",
                            totalCredit: item.totalCredit || 0,
                            keep_amount: item.keep_draw_money && item.keep_draw_money.keep_amount ? item.keep_draw_money.keep_amount : 0,
                            return_amount: item.keep_draw_money && item.keep_draw_money.return_amount ? item.keep_draw_money.return_amount : 0,
                            reason: item.debit_info && item.debit_info.reason ? item.debit_info.reason : "",
                            customerName: item.debit_info && item.debit_info.bank_info && item.debit_info.bank_info.customerName ? item.debit_info.bank_info.customerName : 0,
                            cardNumber: item.debit_info && item.debit_info.bank_info && item.debit_info.bank_info.cardNumber ? item.debit_info.bank_info.cardNumber : 0,
                            accountNumber: item.debit_info && item.debit_info.bank_info && item.debit_info.bank_info.accountNumber ? item.debit_info.bank_info.accountNumber : 0,
                            bankName: item.debit_info && item.debit_info.bank_info && item.debit_info.bank_info.bankName ? item.debit_info.bank_info.bankName : 0,
                            receive_method: item.debit_info && item.debit_info.receive_method ? Helper.convertPaymentMethod(item.debit_info.receive_method) : '',
                        });
                        total_widthdraw += item.totalCredit || 0;
                        keep_amount += item.keep_draw_money && item.keep_draw_money.keep_amount && !isNaN(item.keep_draw_money.keep_amount) ? item.keep_draw_money.keep_amount : 0;
                        return_amount += item.keep_draw_money && item.keep_draw_money.return_amount && !isNaN(item.keep_draw_money.return_amount) ? item.keep_draw_money.return_amount : 0;
                    });
                    dataExport.total_widthdraw = total_widthdraw && !isNaN(total_widthdraw) ? total_widthdraw.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                    dataExport.keep_amount = keep_amount && !isNaN(keep_amount) ? keep_amount.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                    dataExport.return_amount = return_amount && !isNaN(return_amount) ? return_amount.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                } else {
                    list.forEach(item => {
                        dataExport.list.push({
                            invoice_code: item.code || '',
                            creator: item.creator && item.creator.username ? item.creator.username : '',
                            user: item.user && item.user.username ? item.user.username : '',
                            name: item.user ? (item.user.last_name ? item.user.last_name + " " : "") + (item.user.first_name ? item.user.first_name : "") : "",
                            created_time: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                            discountCredit: item.discountCredit || 0,
                            // payment : invoicePayment.indexOf(item.invoiceType)  !== -1 ? item.totalCredit : 0,
                            cash_in: invoiceCashIn.indexOf(item.invoiceType) !== -1 ? item.totalCredit : 0,
                            refund: invoiceRefund.indexOf(item.invoiceType) !== -1 ? item.totalCredit : 0,
                            refund_code: item.inv_debit && item.inv_debit.code ? `HĐ nạp tiền: ${item.inv_debit.code}` : (item.debit_by && item.debit_by.code ? `HĐ trừ tiền: ${item.debit_by.code}` : ''),
                            reason: item.inv_debit && item.debit_info && item.debit_info.reason ? item.debit_info.reason : "",
                            type: Helper.convertInvoiceType(item.invoiceType)
                        })
                        // total_payment += invoicePayment.indexOf(item.invoiceType)  !== -1 ? item.totalCredit : 0;
                        total_refund += invoiceRefund.indexOf(item.invoiceType) !== -1 ? item.totalCredit : 0;
                        total_cash_in += invoiceCashIn.indexOf(item.invoiceType) !== -1 ? item.totalCredit : 0;
                    })
                    dataExport.total_cash_in = total_cash_in ? total_cash_in.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                    // dataExport.total_payment = total_payment ? total_payment.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                    dataExport.total_refund = total_refund ? total_refund.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                    dataExport.total_cash_basic = (total_cash_in - total_refund).toLocaleString(undefined, { maximumFractionDigits: 0 });
                }

                res.setHeader('Content-Type', 'application/vnd.ms-excel');
                res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                return request({ url: url, method: 'POST', body: { template: template, data: dataExport }, timeout: 240000, json: true }).pipe(res);
            }
            var result = {
                list: list,
                count: countTotal,
                report: report,
                report_recharge: report_recharge
            }
            Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindById: async function (req, res, result) {
        logController.funcName = "FindById";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindById!!!", logObj);
        console.log(scriptName + "- FindById")
        try {
            var params = req.params || {}
            if (!params.id) return Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            var result = await InvoiceModel.FindById(params.id, {});
            var promotion = null;
            result = JSON.parse(JSON.stringify(result));
            if (result.promotion) {
                console.log("oh_token ===", req.user.token)
                console.log(req.user);
                var url = Config.url_server + "/api/exchange/users/" + req.user._id
                url += "?promotionid=" + result.promotion;
                var resPromotion = await Helper.RequestPromise({
                    method: "GET",
                    url: url,
                    headers: {
                        oh_token: req.user.token
                    },
                    params: {
                        promotionid: result.promotion
                    },
                    json: true
                })


                console.log("resPromotion  == ", resPromotion)


                if (resPromotion && resPromotion.result == "true" && resPromotion.one_health_msg.length > 0) {
                    result.promotion = resPromotion.one_health_msg[0]
                }
            }

            console.log("test prescription ", result.prescription)
            if (result.prescription) {
                var deliveryInfoResult = await deliveryInfo.Model.find({ prescription: result.prescription._id }).sort({ created_time: -1 });

                console.log(" have delivery ", deliveryInfoResult ? true : false);
                if (deliveryInfoResult.length > 0) {
                    result.prescription.deliveryInfo = deliveryInfoResult[0];
                }
            }

            // Find refund invoice 
            var refundInv = await InvoiceModel.Model.find({ invoiceRefund: result._id, status: 'paid' });
            result.invoice_refund = refundInv;

            Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.log(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByUserId: async function (req, res, next) {
        logController.funcName = "FindById";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindById!!!", logObj);
        console.log(scriptName + "- FindById")
        try {
            var params = req.params || {};
            var query = req.query || {};
            var countCond = {}
            if (!params.userid) return Helper.ResponseFormat(res, false, {}, Error.GetError("001"));

            if (query.from) {
                if (countCond["$and"]) {
                    countCond["$and"].push({ 'created_time': { $gte: new Date(query.from) } });
                } else {
                    countCond["$and"] = [{ 'created_time': { $gte: new Date(query.from) } }]
                }
            }

            if (query.to) {
                if (countCond["$and"]) {
                    countCond["$and"].push({ 'created_time': { $lte: new Date(query.to) } })
                } else {
                    { countCond["$and"] = [{ 'created_time': { $lte: new Date(query.to) } }] }
                }
            }

            countCond.user = params.userid;
            query.userid = params.userid;
            let queryCount = InvoiceModel.GetInvoiceByUserCount(query)
            let countTotal = await InvoiceModel.Model.aggregate(queryCount);
            let queryList = InvoiceModel.GetInvoiceByUser(query);
            let list = [];
            let listRefund = [];
            let listCodeRefund = [];
            await InvoiceModel.Model.aggregate(queryList).cursor({ batchSize: 100 }).exec().eachAsync(async function (item) {
                if (item.invoiceRefund) {
                    item.refund_code = item.invoiceRefund.code;
                    listRefund.push(item.invoiceRefund.code);
                    listCodeRefund.push(item.code);
                }
                list.push(item);
            })

            if (query.export) {
                let route = "/ex/bytemplatedata";
                let dataExport = { from: moment(query.from).format('DD/MM/YYYY') || null, to: moment(query.to).format('DD/MM/YYYY') || null, list: [], username: query.username, name: query.name };
                let bodyData = { template: query.template, data: dataExport };

                list.forEach(item => {
                    let indexInvoiceRefund = listRefund.indexOf(item.code);
                    let toltaCredit = item.totalCredit ? (item.refund_code ? -item.totalCredit : item.totalCredit) : 0;
                    let refundCode = item.refund_code ? `HĐ thanh toán : ${item.refund_code}` : (indexInvoiceRefund !== -1 ? `HĐ hoàn tiền : ${listCodeRefund[indexInvoiceRefund]}` : "");
                    dataExport.list.push({
                        'invoice_code': item.code,
                        'type': Helper.convertInvoiceType(item.invoiceType),
                        'created_time': item.created_time,
                        'payment': toltaCredit,
                        'payment_type': Helper.convertPaymentTypeVI(item.payment),
                        'refund_code': refundCode,
                    })
                });

                res.setHeader("Content-Type", "application/vnd.ms-excel");
                res.setHeader("Content-disposition", "attachment; filename=response.xls");

                return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
            }

            // var list = await InvoiceModel.GetListV2(query);
            let result = {
                list: list,
                listRefund: listRefund,
                listCodeRefund: listCodeRefund,
                count: countTotal && countTotal.length !== 0 ? countTotal[0].count : 0,
                totalCredit: countTotal && countTotal.length !== 0 ? countTotal[0].totalCredit : 0,
            }

            Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.log(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    CHECK_INVOICE: async function (req, res, next) {
        logController.funcName = "CHECK_INVOICE";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CHECK_INVOICE!!!", logObj);
        console.log(scriptName + "- CHECK_INVOICE")
        try {
            var body = req.body && req.body.one_health_msg;
            if (!body || !body.invoiceType || !body.cashType || !body.checkId)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            var filter = CheckFieldExists(body);
            filter.user = req.user._id;
            var invoice = await InvoiceModel.Model.find(filter);
            if (invoice && invoice.length) {
                return Helper.ResponseFormat(res, true, invoice[0]);
            } else {
                var newInvoice = await InvoiceModel.Model.create(filter);
                return Helper.ResponseFormat(res, true, newInvoice);
            }
        } catch (error) {
            console.log(error);
            logger.error(error, logObj);
            return Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    /* @name@ REFUND_INVOICE
       @param@ id {String} Id of invoice will refund
       @param@ data {Object} Data to accesst refund
       @param@ data.type { String } Type of refund ('all_bill','multi_time').
       @param@ data.amount { Number } Amount will refund (apply for tupe 'multi_time')
       @param@ data.time_otp { String } Selected time opt ('current_date', 'same_date_invocie', 'custom_date')
       @parma@ data.date { Date } Time to created invoice refund.
       @param@ data.amount_type { String } Type of amount ('credit','money')
    */
    REFUND_INVOICE: async function (req, res, next) {
        logController.funcName = "RefundInvoice";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call RefundInvoice!!!", logObj);
        console.log(scriptName + "- RefundInvoice")
        try {
            var params = req.params;
            var query = req.query;
            var user = req.user;
            var data = req.body.one_health_msg;
            if (!params.id || !data)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Dữ liệu không đúng định dạng.'))

            var invoice = await InvoiceModel.Model.findOne({ _id: params.id });
            console.log("invoice  == ", invoice);
            // Require cashOut = "out", status = "paid", isRefund != true
            if (!invoice || invoice.cashType != "out" || invoice.status != "paid")
                return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidInvoide', 'vi', 'Hóa đơn thanh toán không đúng'))

            // if (invoice.isRefund)
            //     return Helper.successHandler(res,true,500,{},ErrUtil.GetERR('InvalidInvoide','vi','Hóa đơn đã thoàn tiền'))
            var refundInvs = await InvoiceModel.Model.find({ invoiceRefund: invoice._id, status: 'paid' })
            var totalRefund = 0;
            if (data.type == 'all_bill') {
                data.amount = invoice.totalCredit;
                totalRefund = data.amount
            }

            if (refundInvs && refundInvs.length > 0) {
                refundInvs.forEach(item => {
                    totalRefund += item.totalCredit;
                })

                totalRefund += parseInt(data.amount)


                if (totalRefund > invoice.totalCredit) {
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Không thể hoàn tiền. Số tiền hoàn lớn hơn số tiền hóa đơn thanh toán.'))
                }
            } else {
                totalRefund = data.amount;
            }

            console.log(" totalRefund ", totalRefund)

            var invoiceType = ChangeInvoiceTypeToRefund(invoice.invoiceType);
            var amountRefund = data.amount || invoice.totalMoney;
            var createdTime = new Date();
            // date_otp : same_invoice_date, current_date, custom_date. 
            if (data.date_opt == 'same_invoice_date')
                createdTime = invoice ? invoice.created_time : new Date();
            else if (data.date_opt == 'custom_date')
                createdTime = (new Date(data.date)).toISOString()
            else
                createdTime = (new Date()).toISOString();
            // refund type 'all_bill' , 'multi_time'

            var note = data.note || "";
            var payment = 'prepay'
            // prepay to paid for credit
            // postpaid to paid for money
            if (data.amount_type == 'credit')
                payment = 'prepay'
            else
                payment = 'postpaid'


            var refundInvoice = await CreateInvoice(invoiceType, 'in', payment, amountRefund, amountRefund, user._id, invoice.user, createdTime, note);
            refundInvoice.invoiceRefund = invoice._id;
            var createdInvoice = await InvoiceModel.Model.create(refundInvoice)
            if (!refundInvoice)
                return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Có lỗi khi tạo hóa đơn hoàn tiền'));

            // Payment 
            // case 1 refund credit
            if (refundInvoice.payment == 'prepay') {
                var payment = await InvoiceService.PaymentInvoice(createdInvoice._id)
                if (!payment)
                    return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Có lỗi khi tạo hóa đơn hoàn tiền'));
            } else {
                var payment = await InvoiceModel.Model.update({ _id: createdInvoice._id }, {
                    $set: {
                        status: 'paid',
                        modified_time: new Date()
                    }
                })

                if (!payment)
                    return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Có lỗi khi tạo hóa đơn hoàn tiền'));
            }

            var updateRefunded = await InvoiceModel.Model.update({ _id: invoice._id }, {
                $set: {
                    isRefund: true,
                    amount_refund: totalRefund
                }
            })

            if (data.amount_type == 'credit')
                AccountWithdrawModel.updateBalanceByInv(refundInvoice).then();

            Helper.successHandler(res, true, 200, {
                code: createdInvoice.code
            });

        } catch (ex) {
            ResponseException(res, ex);
        }
    },
    UpdateById: async function (req, res, next) {
        logController.funcName = "UpdateById";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateById!!!", logObj);
        console.log(scriptName + "- UpdateById")
        try {
            var params = req.params;
            var query = req.query;
            var data = req.body.one_health_msg || {};
            console.log("data == ", data);
            if (!params.id)
                return InvalidFormat(res);

            var accountant_verify = data.accountant_verify || false
            var invoice = await InvoiceModel.Model.findOne({ _id: params.id });
            var updateResult = {}
            if (invoice && !invoice.accountant_verify && accountant_verify)
                updateResult = await InvoiceModel.Model.update({ _id: params.id }, { $set: { accountant_verify: accountant_verify } });
            Helper.ResponseFormat(res, true, updateResult)
        } catch (ex) {
            ResponseException(res, ex);
        }
    },
    UpdateManyById: async function (req, res, next) {
        logController.funcName = "UpdateManyById";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateManyById!!!", logObj);
        console.log(scriptName + "- UpdateManyById")
        try {
            var data = req.body.one_health_msg || {};

            if (!data.invoices || data.invoices.length === 0 || !data.accounting) { return InvalidFormat(res); }

            var updateResult = await InvoiceModel.Model.updateMany({ _id: { $in: data.invoices } }, { $set: { accounting: data.accounting } });

            Helper.ResponseFormat(res, true, updateResult || {})
        } catch (ex) {
            ResponseException(res, ex);
        }
    },
    Debit: async function (req, res, next) {
        try {
            var data = req.body.one_health_msg;
            var user = req.user;
            let token = req.headers.oh_token;
            if (!data || !user || !data.amount || !data.type)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

            console.log('data ', data);
            console.log('user ', user);
            var payment = data.payment || 'prepay';
            var customer = await UserModel.Model.findOne({ username: data.username });
            if (!customer)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en', 'Phone is invalid'));

            var account = await AccountModel.Model.findOne({ user: customer._id });
            if (!account || (payment != 'postpaid' && account.balance < data.amount))
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en', 'Account not enought balance'));

            var newInv = null;
            var invDebit = null;

            if (data.type != 'withdraw' && data.type != 'noi_4') {
                invDebit = await InvoiceModel.Model.findOne({ code: data.inv_code });
                if (!invDebit)
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Mã hóa đơn nạp tiền không đúng'));
            }



            if (data.type == 'oh_card') {
                if (!data.serial)
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Bạn cần phải điền mã thẻ.'));
                var card = await OHCardModel.Model.findOne({ serial: data.serial });
                if (!card || card.invoke || card.status != 2)
                    return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('DataInvalid', 'vi', 'Không thể thu hồi card này vì trạng thái không phù hợp.'))


                newInv = await CreateInvoice('debit', 'out', payment, data.amount, data.amount, user._id, customer._id, new Date(), data.reason, invDebit ? invDebit._id : null)
                newInv.debit_info = {
                    type: 'oh_card',
                    serial: data.serial,
                    inv_debit_code: invDebit ? invDebit.code : ''
                }

        
                var updateCard = await OHCardModel.Model.update({ serial: data.serial }, { $set: { revoke: true, modified_time: new Date() } });

            } else if (data.type == 'topup') {
                newInv = await CreateInvoice('debit', 'out', payment, data.amount, data.amount, user._id, customer._id, new Date(), data.reason, invDebit ? invDebit._id : null)
                newInv.debit_info = {
                    type: 'top_up',
                    reason: data.reason,
                    inv_debit_code: invDebit ? invDebit.code : ''
                }
            } else if (data.type == 'withdraw') {
                let payment_method = data.payment_method;
                let bank_info = data.bank_info;
                payment = 'prepay';
                newInv = await CreateInvoice('debit', 'out', payment, data.amount, data.amount, user._id, customer._id, new Date(), data.reason, invDebit ? invDebit._id : null, payment_method)
                newInv.debit_info = {
                    type: 'withdraw',
                    reason: data.reason,
                    payment_method: payment_method,
                    inv_debit_code: invDebit ? invDebit.code : ''
                }
                //bank info
                if (bank_info && (payment_method == 'atm' || payment_method == 'visa/master')) {
                    newInv.debit_info.bank_info = bank_info;
                }
            } else if (data.type == 'noi_4') {
                newInv = await CreateInvoice('debit', 'out', payment, data.amount, data.amount, user._id, customer._id, new Date(), data.reason, invDebit ? invDebit._id : null)
                newInv.debit_info = {
                    type: 'noi_4',
                    reason: data.reason
                }
            }

            if (!newInv)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));


            if (data.meta) {
                newInv.meta = data.meta;
            }

            var createdInv = await InvoiceModel.Model.create(newInv);
            // Payment
            var result = null;
            if (payment == 'prepay')
                result = await InvoiceService.PaymentInvoice(createdInv);
            else
                result = await InvoiceModel.Model.findOneAndUpdate({
                    _id: createdInv._id
                }, {
                    $set: { status: 'paid' }
                })

            var resp = {}
            if (result && result._id)
                resp.code = createdInv.code

            if (createdInv.inv_debit) {
                let updatedInv = await InvoiceModel.Model.update({ _id: createdInv.inv_debit }, {
                    $set: {
                        debit_by: createdInv._id,
                        debit_inv_code: createdInv.code
                    }
                });

                if (!updatedInv) { return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('Updated Invoice Error', 'en')); }
            }

            // let result = await AccountWithdrawModel.updateBalanceByInv(createdInv).then(async (result) => {
            //     if (result == true && createdInv && createdInv.debit_info && createdInv.debit_info.type === "withdraw") {
            //         const key = "WIDTHDRAW";
            //         let keyReplace = [
            //             { "key": "CREDIT", "value": data.amount && !isNaN(Number(data.amount)) ? Helper.ConvertCurrency(Number(data.amount)) : 0 }, 
            //             { "key": "BALANCE", "value": account.balance && !isNaN(account.balance) ? Helper.ConvertCurrency(account.balance) : 0 }
            //         ]
            //         let phones = [customer.username];
            //         let sendsmsService = new SendsmsService(key, keyReplace, phones, token);
            //         let smsResult = await sendsmsService.sendSms();
            //         if (!smsResult) {
            //             return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Send Sms failed.'));
            //         }
            //         // let phone = smsResult && smsResult.one_health_msg && smsResult.one_health_msg.phones && smsResult.one_health_msg.phones.length !== 0 ? smsResult.one_health_msg.phones[0] : "";
            //         console.log(smsResult);
            //         return Helper.successHandler(res, true, 200, smsResult);
            //     }
            // });
            createdInv = JSON.parse(JSON.stringify(createdInv))
            if (user && user.username && createdInv)
                createdInv.creator_username = user.username;
            let accountWithdraw = await AccountWithdrawModel.updateBalanceByInv(createdInv);
            if (accountWithdraw == true && createdInv && createdInv.debit_info && createdInv.debit_info.type === "withdraw") {
                const key = "WIDTHDRAW";
                let keyReplace = [
                    { "key": "CREDIT", "value": data.amount && !isNaN(Number(data.amount)) ? Helper.ConvertCurrency(Number(data.amount)) : 0 },
                    { "key": "BALANCE", "value": account.balance && !isNaN(account.balance) ? Helper.ConvertCurrency(account.balance) : 0 }
                ]
                let phones = [customer.username];
                let sendsmsService = new SendsmsService(key, keyReplace, phones, token);
                let smsResult = await sendsmsService.sendSms();
                if (!smsResult) {
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Send Sms failed.'));
                }
                console.log(smsResult);
             
                return Helper.successHandler(res, true, 200, createdInv);
            }
         
            Helper.successHandler(res, true, 200, createdInv);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en', ex.message ? ex.message : ""));
        }
    },
    FindByInvType: async function (req, res, next) {
        try {
            let query = req.query;
            let list = [];
            for (let i = 0; i < 12; i++) { list[i] = 0; }
            let result = { list: [] };
            if (!query || !query.type || !query.year) {
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
            }

            let aggregateQuery = InvoiceService.GroupInvByMonth(query);

            let data = await InvoiceModel.Model.aggregate(aggregateQuery);
            if (data.length !== 0) {
                data.forEach(item => { list[item._id - 1] = item.total_credit; });
            }

            result.list = list;

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    FindByCode: async function (req, res, result) {
        try {
            var params = req.params || {}
            if (!params.code) return Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            var result = await InvoiceModel.Model.aggregate([
                {
                    $match: {
                        code: params.code
                    }
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'user',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true
                    }
                }
            ])
            let dataClient = null;
            if (result.length > 0)
                dataClient = result[0]

            Helper.ResponseFormat(res, true, dataClient);
        } catch (ex) {
            console.log(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    InvoicesDebitReturned: async function (req, res, result) {
        try {
            logController.funcName = "InvoicesDebitReturned";
            logObj = Helper.NewObjLogType(logController);
            logger.info("call InvoicesDebitReturned!!!", logObj);
            Helper.ConsoleLog("InvoicesDebitReturned - Invoice Controller", req.headers, req.body);

            let data = req.body.one_health_msg;
            if (!data || !Array.isArray(data.invoices) || !req.user) {
                return Helper.ResponseFormat(res, false, {}, Error.GetError("010", "Invalid Format"));
            }

            let { invoices, receive_method } = data;
            let update = {
                debit_info: {
                    transfer: {
                        isReturned: true
                    }
                }
            }

            // let bulkInvoice = InvoiceModel.Model.collection.initializeUnorderedBulkOp();
            // for (let i = 0; i < invoices.length; i++) {
            //     let  invoice = invoices[i];
            //     bulkInvoice.find({ _id: invoice }).update({ $set: {transfer: update} });
            // }
            // bulkInvoice.execute();
            let result = await InvoiceModel.Model.update({ _id: { $in: invoices } }, {
                $set: {
                    "debit_info.transfer.isReturned": true,
                    "debit_info.transfer.time": new Date(),
                    "debit_info.transfer.user": req.user._id,
                    "debit_info.receive_method": receive_method,
                }
            }, { "multi": true });

            Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.log(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    }
}


function CheckFieldExists(data) {

    var filter = {
        status: 'new',
        invoiceType: data.invoiceType,
        cashType: data.cashType
    };

    switch (data.invoiceType) {
        case 'prescription': {
            filter.prescription = data.checkId
            break;
        }
        case 'paraclinical': {
            filter.paraclinical = data.checkId
            break;
        }
        case 'service': {
            filter.service = data.checkId
            break;
        }
        case 'call_his': {
            filter.callHistory = data.checkId
            break;
        }
        case 'chat': {
            filter.chat = data.checkId
            break;
        }
        case 'appointment': {
            filter.appointment = data.checkId
            break;
        }
    }
    ;
    return filter
}

async function ExportExcel(res, exportType, templateName, data) {
    try {
        var total = 0
        let listExcel = [];
        data.list.forEach((item, index) => {
            // total += item.totalCredit;
            // item.invoice_type_text = InvoiceTypeText(item.invoiceType);
            // item.created_time = moment(item.created_time).format('DD/MM/YYYY HH:mm:ss')
            let inv = {
                stt: index + 1,
                inv: item.code,
                created_time: item.created_time ? moment(item.created_time.getTime()).format("DD/MM/YYYY hh:mm") : "",
                cashType: InvoiceTypeText(item.invoiceType),
                creator: item.creator ? item.creator.username : "",
                fullname: item.user ? item.user.last_name + " " + item.user.first_name : "",
                username: item.user ? item.user.username : "",
                totalCredit: item.totalCredit,
                debitCredit: 0,
                cashier: item.creator ? item.creator.last_name + " " + item.creator.first_name : "",
                cash_in_source: CashInSourceText(item.cash_in_source),
                debit_by: item.debit_by ? item.debit_by.code : ''
            }
            if (templateName == 'oh_inv_card_excel') {
                if (item.invoiceType == 'debit') {
                    inv.totalCredit = 0;
                    inv.debitCredit = item.totalCredit
                    inv.inv_debit_code = item.inv_debit ? item.inv_debit.code : '';
                }

            }
            listExcel.push(inv)
        })


        if (exportType == 'excel') {
            let dataExcel = {
                data: {
                    list: listExcel,
                    total: data.count ? data.count.toLocaleString() : '0',
                    group: data.group || null,
                    creator: data.creator || null,
                    by_ohcash: data.report_recharge && data.report_recharge.oh_card ? data.report_recharge.oh_card.toLocaleString() : '0',
                    by_topup: data.report_recharge && data.report_recharge.top_up ? data.report_recharge.top_up.toLocaleString() : '0',
                    by_onepay: data.report_recharge && data.report_recharge.one_pay ? data.report_recharge.one_pay.toLocaleString() : '0',
                    by_napas: data.report_recharge && data.report_recharge.napas ? data.report_recharge.napas.toLocaleString() : '0',
                    by_epay_bank: data.report_recharge && data.report_recharge.epay_bank ? data.report_recharge.epay_bank.toLocaleString() : '0',
                    by_nganluong: data.report_recharge && data.report_recharge.nganluong ? data.report_recharge.nganluong.toLocaleString() : '0',
                    by_onepay_atm: data.report_recharge && data.report_recharge.onepay_atm ? data.report_recharge.onepay_atm.toLocaleString() : '0',
                    by_onepay_visa: data.report_recharge && data.report_recharge.onepay_visa ? data.report_recharge.onepay_visa.toLocaleString() : '0',
                    debit: data.report_recharge && data.report_recharge.debit ? data.report_recharge.debit.toLocaleString() : '0',
                    from: data.date_from,
                    to: data.date_to
                },
                template: "thuho_topup"
            }
            var filename = "bao_cao_" + moment().format('DD_MM_YYYY');
            res.setHeader("Content-Type", "application/vnd.ms-excel");
            res.setHeader("Content-disposition", `attachment; filename=${filename}.xls`);

            var route = "/ex/bytemplatedata";
            let url = cosntApp.SERVER_REPORT + route;
            return request({ url: url, method: "POST", body: dataExcel, json: true }).pipe(res);
        } else {
            // pdf 
            if (templateName.toUpperCase() == 'OH_INV_CARD_EXCEL') {
                var sendDAta = {
                    name: "Báo cáo thẻ nạp",
                    date_from: moment(data.date_from).format('DD/MM/YYYY HH:mm'),
                    date_to: moment(data.date_to).format('DD/MM/YYYY HH:mm'),
                    total: 10000,
                    list: data.list
                }
            }
        }

    } catch (ex) {
        console.error(ex);

    }
}

function InvoiceTypeText(type) {
    switch (type) {
        case "debit":
            return "Thu hồi";
        case "napas":
            return "Napas";
        case "epay_bank":
            return "ATM-epay";
        case "nganluong":
            return "Visa/Master - NL";
        case "oh_card":
            return "Thẻ OH";
        case "top-up":
            return "Nạp topup";
    }
}


function CashInSourceText(source) {
    switch (source) {
        case "in_cash":
            return "Tiền mặt";
        case "transfer":
            return "Chuyển khoản";
    }
    return "";
}