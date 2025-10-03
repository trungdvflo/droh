'use strict'
const profileModel = require('../models/profile');
const Helper = require('../helper/helper');
const Config = require('../config/config.json')
const moment = require('moment');
const path = require('path');
const fs = require('fs');
const mongoose = require("mongoose");

const formatCurrency = require("format-currency");
const Constant = require('../constant');
const ErrUtil = require('../error_code');
const limit = Config.paging_option.limit || 25;
const LogDebug = require('../helper/log_debug');
const CustomerError = require('../helper/custom_error');
const AccountModel = require('../models/account');
const VoiceOtpModel = require('../models/voice_otp');
const request = require("request");
const cosntApp = require("../constant");
const CONSTANT_HELPER = require("../helper/constantHelper");
// const FourZerFourPage = require('../views/PageExportFail.html');
// const ErrorPage = require('../views/Page404.html');
const RedisService = require('../service/redis');
//Model
const UserModel = require('../models/user');
const AccountingModel = require('../models/accounting');
const InvoiceModel = require('../models/invoice');
const OrderModel = require('../models/order');
const ProfileModel = require('../models/profile.js');
const ExchangeModel = require('../models/exchangeVoucher')
const ExchangeVoucherModel = require('../models/exchangeVoucher.js');
const ScheduleAppointModel = require('../schedule_appointment_module/schedule_appointment/schedule_appointment.model');
const ChatHistoryModel = require('../schema')['room-list'];
const CallHistoryModel = require('../schema')['call_history'];
const FeedBackModel = require('../models/feedback');
const QuestionAnswerModel = require('../models/question_answer.js');
// const VoucherTypeModel = require("./voucherType");
//Service
const ReportService = require('../service/reportService');
const ExportUtil = require('../export_module/excelExec')

function Report() {
    /**
      *GET LIST INVOICE BY ACCOUNT
      *@find by 1 phone
      **/
    this.GetUserBalanceList = async (req, res, next) => {
        //http://localhost:3004/invoices/list?code=555&from=2019-05-26T17:00:00.000Z
        //&invoiceType=paraclinical&payment=postpaid&report_type=payment&showall=true&to=2019-06-12T16:59:00.000Z&username_creator=034&username_user=034
        let oh_token = req.headers.oh_token;
        try {
            let query = req.query || {}
            let options = Helper.DefaultListOption(query);
            // let match = { deleted: { $ne: 1 } }

            if (!options.username_creator || options.username_creator == '') {
                Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Vui lòng nhập vào số điện thoại" });
            }


            let userFind = await UserModel.Model.findOne({ username: options.username_creator });
            if (!userFind) {
                return Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Không tồn tại số điện thoại nảy" });
            }

            query.user = userFind._id

            let match = await ReportService.GetUserBalanceQuery(query);
            let aggregateOpt = [{ $match: match }]

            if (options.sort)
                aggregateOpt.push({ $sort: options.sort });
            if (options.offset)
                aggregateOpt.push({ $skip: options.offset });
            if (options.limit)
                aggregateOpt.push({ $limit: options.limit })


            // Default Lookup
            aggregateOpt = aggregateOpt.concat([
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
                // { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
                // { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } }
            ])

            //Get list Invoice
            let list = await InvoiceModel.Model.aggregate(aggregateOpt);

            //Get account
            let account = await AccountModel.Model.findOne({ user: query.creator });
            let balance = account ? account.balance : 0;

            let count = 0;
            let report = { "balance": balance };

            let report_recharge = null;

            let result = {
                list, count, report, report_recharge
            };
            return Helper.ResponseFormat(res, true, result);

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }


    /**
      *GET TOTAL LIST INVOICE BY ACCOUNT
      *@find by 1 phone
      **/
    this.GetUserBalancePageCount = async (req, res, next) => {
        let oh_token = req.headers.oh_token;
        try {
            let query = req.query || {};
            let options = Helper.DefaultListOption(query);
            // let match = { deleted: { $ne: 1 } }

            let match = await ReportService.GetUserBalanceQuery(query);
            InvoiceModel.Model.count(match, (err, result) => {
                let count = result ? result : 0;
                let pageCount = Math.ceil(count / limit)
                let response = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                return Helper.ResponseFormat(res, true, response);
            })

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
        }
    }

    /** GET All ORDER CONFIRMED
      *@get list
      *@Export Excel
      *@Export PDF
      **/

    this.ReportExaminationList = async function (req, res, next) {
        try {
            let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = { $in: ["examination", "request_paraclinical"] };
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;
            //Ma dich vu
            //

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            //------------------- Export Excel/PDF ----------------------
            if (query.export) {
                return ExportExam(query, condition, query.export, res);
                //return Helper.successHandler(res, true, 200, data);
            }
            //-----------------------------------------------------------

            let sqlList = await ReportService.GetSqlExaminationList(condition, query);
            let list = await OrderModel.Model.aggregate(sqlList);


            //------------ Refund check list --------------
            list = await ReportService.RefundCheckList(list);
            //---------------------------------------------

            return Helper.successHandler(res, true, 200, {
                list: list
            });

        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }

    /** GET All ORDER CONFIRMED
      *@get list
      *@Export Excel
      *@Export PDF
      **/

    this.ReportExaminationTotal = async function (req, res, next) {
        try {
            let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = { $in: ["examination", "request_paraclinical"] };
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;
            //Ma dich vu
            //

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            let sqlList = await ReportService.GetSqlExaminationListAll(condition, query);
            let list = await OrderModel.Model.aggregate(sqlList);

            //------------ Refund check list --------------
            list = await ReportService.RefundCheckList(list);
            //---------------------------------------------

            let report = {};
            report['count'] = list.length;
            report['count_service'] = 0;//countService[0].count_service;
            report['count_service_done'] = 0;
            report['count_service_sent'] = 0;
            report['origin'] = 0;
            report['discount'] = 0;
            report['total'] = 0;
            report['refund'] = 0;
            report['cash_basic'] = 0;

            for (var i = 0; i < list.length; i++) {
                let item = list[i];
                report['origin'] += item.invoice.originCredit;
                report['discount'] += item.invoice.discountCredit;
                report['total'] += item.invoice.totalCredit;
                report['refund'] += item.invoice.refund_amount;
                report['cash_basic'] += item.invoice.cash_basic;
                report['count_service'] += item.services.length;
            }
            report['count_service_done'] = report['count_service'];

            return Helper.successHandler(res, true, 200, report);

        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }


    this.ReportExaminationTotalBK = async function (req, res, next) {
        try {
            let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = { $in: ["examination", "request_paraclinical"] };
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;
            //Ma dich vu
            //

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            let sqlCountOrder = ReportService.GetSqlExaminationCountOrder(condition);
            let sqlCountService = ReportService.GetSqlExaminationCountService(condition);
            let sqlReport = ReportService.GetSqlExaminationReport(condition);
            let sqlReportRefund = ReportService.GetSqlExaminationReport(condition);

            let reportService = await OrderModel.Model.aggregate(sqlReport);
            //let reportServiceRefund = await OrderModel.Model.aggregate(sqlReport);
            let countOrder = await OrderModel.Model.aggregate(sqlCountOrder);
            //let countService        = await OrderModel.Model.aggregate(sqlCountService);

            let report = {};
            report['count'] = countOrder[0].count_order;
            report['count_service'] = 0;//countService[0].count_service;
            report['count_service_done'] = report['count_service'];
            report['count_service_sent'] = 0;
            report['origin'] = 0;
            report['discount'] = 0;
            report['total'] = 0;
            report['refund'] = 0;
            report['cash_basic'] = 0;

            if (reportService && reportService.length > 0) {
                report['origin'] = reportService[0].origin;
                report['discount'] = reportService[0].discount;
                report['total'] = reportService[0].total;
                report['refund'] = 0;//reportServiceRefund[0].refund || 0;
                report['cash_basic'] = reportService[0].total - report.refund;
            }

            return Helper.successHandler(res, true, 200, report);

        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }

    this.ReportPromotionList = async function (req, res, next) {
        try {
            const listPayment = ["prescription", "paraclinical", "service", "promotion", "call_his", "chat", "appointment", "napas", "oh_foundation", "schedule_appointment", "debit"];
            const listRefund = ["refund_prescription", "refund_appointment", "refund_paraclinical", "refund_service", "refund_other", "refund_schedule_appointment"];
            const listCashIn = ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong"];
            const listType = ["prescription", "paraclinical", "service", "promotion", "call_his", "chat", "appointment", "napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "oh_foundation", "schedule_appointment", "debit"];

            let query = req.query || {};
            let listIds = [];
            let reportRechage = null;
            let result = { list: [], count: 0, report: null, report_recharge: null };

            //Check user
            if (query.username_creator) {
                let userFind = await UserModel.Model.findOne({ username: query.username_creator });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.creator = userFind._id;
            }
            if (query.username_user) {
                let userFind = await UserModel.Model.findOne({ username: query.username_user });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }
            //Count
            let aggregateCountReport = ReportService.GetSqlReportPromotonCountReport(query);
            if (!aggregateCountReport || aggregateCountReport === {}) { return Helper.ResponseFormat(res, true, result); }
            let count = await InvoiceModel.Model.count(aggregateCountReport);
            //List
            let aggregateList = ReportService.GetSqlReportPromotonList(query);
            console.log('aggregateList', JSON.stringify(aggregateList));

            let list = await InvoiceModel.Model.aggregate(aggregateList);
            let dataExport = {
                date_from: Helper.converDateToVnTime(query.from || new Date().toString()),
                date_to: Helper.converDateToVnTime(query.to || new Date().toString()),
                list: []
            };
            if (list && list.length !== 0) {
                list.forEach(item => {
                    if (query.export) {
                        dataExport.list.push({
                            invoice_code: item.code || "",
                            promotion: item.promotion ? item.promotion.title : "",
                            promotion_code: item.promotionCode || "",
                            user_created: item.creator ? item.creator.username : "",
                            user: item.user ? item.user.username : "",
                            created_at: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                            totalCredit_payment: listPayment.indexOf(item.invoiceType) !== -1 ? item.totalCredit.toLocaleString() : 0,
                            totalCredit_cashin: listCashIn.indexOf(item.invoiceType) !== -1 ? item.totalCredit.toLocaleString() : 0,
                            totalCredit_refund: listRefund.indexOf(item.invoiceType) !== -1 ? item.totalCredit.toLocaleString() : 0,
                            code_refund: item.invoice_refund ? item.invoice_refund.code : "",
                            invoice_type: CONSTANT_HELPER.INVOICE_TYPE_VI(item.invoiceType)
                        });
                    } else {
                        if (listIds.indexOf(item._id) === -1) { listIds.push(item._id); };
                    }
                });
                let refundInvs = await InvoiceModel.Model.find({ invoiceRefund: { $in: listIds }, status: 'paid' });

                if (refundInvs && refundInvs.length > 0) {
                    list = JSON.parse(JSON.stringify(list));
                    list.map(item => {
                        let filter = refundInvs.filter(ele => ele.invoiceRefund.toString() == item._id.toString())
                        if (filter.length > 0) { item.invoice_refund = filter; }
                        console.log("refundInvs item: ", item);
                        return item;
                    })
                }
            }
            //Report
            let aggregateReport = ReportService.GetSqlReportPromotion(query);
            let report = await InvoiceModel.Model.aggregate(aggregateReport);
            let invoiceTypeinvoiceTypes = [];
            let totalPaidInvoice = 0;
            let totalNewInvoice = 0;
            if (report) {
                // const totalCredit = report.reduce((a, b) => a + (b.totalCredit || 0), 0);
                totalPaidInvoice = report.filter(invoice => invoice.status === 'paid').length;
                totalNewInvoice = report.length - totalPaidInvoice;
                for (let i = 0; i < listType.length; i++) {
                    let totalTypeInvoice = {};
                    let item = listType[i];
                    totalTypeInvoice[item] = SumRecord(report, item);
                    invoiceTypeinvoiceTypes.push(totalTypeInvoice);
                }
            }
            //Recharge
            if (query.stat == 'recharge') {
                let aggregateReportRecharge = ReportService.GetSqlReportRecharge(query);

                reportRechage = await InvoiceModel.Model.aggregate(aggregateReportRecharge);

                if (reportRechage && reportRechage.length > 0) { report_recharge = reportRechage[0]; }
            }

            if (query.export) {
                res.setHeader('Content-Type', 'application/vnd.ms-excel');
                res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                return request({ url: cosntApp.SERVER_REPORT + "/excel", method: 'POST', body: { template: "promotion_report", data: dataExport }, timeout: 240000, json: true }).pipe(res);
            }

            result.report = { totalPaidInvoice: totalPaidInvoice, totalNewInvoice: totalNewInvoice, invoiceTypeinvoiceTypes: invoiceTypeinvoiceTypes };
            result.list = list;
            result.count = count;
            result.report_recharge = reportRechage;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);

            Helper.exceptionHandler(res, true, 200, error);
        }

    }

    this.ReportCodList = async function (req, res, next) {
        try {
            let listType = [];
            let query = req.query || {};
            let result = { list: [], count: 0, report: null, report_recharge: null };
            let invoiceTypeQuery = Array.isArray(query.invoiceType) ? (query.invoiceType.length === 1 ? query.invoiceType[0] : "") : (query.invoiceType || "");
            let IsFilterInvType = CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_PAYMENT_LIST").indexOf(invoiceTypeQuery) !== -1;
            let dataExport = {
                data: {
                    list: [],
                    total: 123,
                    from: moment(query.from || new Date().toString()),
                    to: moment(query.to || new Date().toString()),
                },
                template: query.template
            };
            if (query.cod_type === "HIS") {
                listType = CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_LIST");
                dataExport.data.title = "Báo cáo thu hộ";
            } else {
                listType = CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_PRESCIPTION_LIST");
                dataExport.data.title = "Báo cáo thu hộ toa thuốc";
            }
            //Check user
            if (query.username_creator) {
                let userFind = await UserModel.Model.findOne({ username: query.username_creator });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.creator = userFind._id;
            }
            if (query.username_user) {
                let userFind = await UserModel.Model.findOne({ username: query.username_user });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }

            //Count
            // let aggregateCountReport = ReportService.GetSqlReportCodCountReport(query);
            // if (!aggregateCountReport || aggregateCountReport === {} ) { return Helper.ResponseFormat(res, true, result); }
            // let count = await InvoiceModel.Model.aggregate(aggregateCountReport).allowDiskUse(true);

            // if (Array.isArray(count) && count.length === 0) { return Helper.successHandler(res, true, 200, result); }

            //List
            let aggregateList = ReportService.GetSqlReportCodList(query);
            console.log('aggregateList', JSON.stringify(aggregateList));

            // let list = await InvoiceModel.Model.aggregate(aggregateList);
            let list = [];
            let listRefund = [];
            let listCodeRefund = [];
            let listInvRefund = [];
            await InvoiceModel.Model.aggregate(aggregateList).allowDiskUse(true).cursor({ batchSize: 100 }).exec().eachAsync(async function (item) {
                if (item.invoiceRefund && Object.keys(item.invoiceRefund).length !== 0) {
                    listInvRefund.push(item.invoiceRefund);
                    let refundCode = item.invoiceRefund.code;
                    item.refundCode = refundCode;
                    listRefund.push(refundCode);
                    listCodeRefund.push(item.code);
                }
                list.push(item);
            });

            if (IsFilterInvType && listInvRefund.length !== 0) {
                list = list.concat(listInvRefund);
            }

            //Report
            let aggregateReport = ReportService.GetSqlReportCod(query);
            let report = await InvoiceModel.Model.aggregate(aggregateReport);
            let totalTypeInvoices = {};
            let totalTypePrices = {};
            let totalInvoice = 0;
            let totalPaymentCredit = 0;
            let totalPaymentMoney = 0;
            let totalRefundCredit = 0;
            let totalRefundMoney = 0;
            let totalCreditActuallyCollected = 0;
            let totalMoneytActuallyCollected = 0;
            let minDate = 0;
            let maxDate = 0;
            let count = 0;
            let listReport = [];
            for (let i = 0; i < listType.length; i++) {
                const keyType = listType[i];
                totalTypePrices[keyType] = 0;
            }

            if (IsFilterInvType) {
                listReport = report && report.length !== 0 ? report[0].list : [];
                count = report && report.length !== 0 ? report[0].count : 0;
            } else {
                listReport = report || [];
                count = report.length || 0;
            }

            if (listReport && listReport.length !== 0) {
                for (let i = 0; i < listReport.length; i++) {
                    let invoice = listReport[i];
                    let key = listType[listType.indexOf(invoice.invoiceType)];
                    let totalCredit = invoice.totalCredit;
                    let totalMoney = invoice.totalMoney;
                    if (!totalTypeInvoices[key]) { totalTypeInvoices[key] = 0; }

                    if (!totalTypePrices[key]) { totalTypePrices[key] = 0; }
                    if (IsFilterInvType) {
                        if (CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_PAYMENT_LIST").indexOf(invoice.invoiceType) === -1) {
                            invoice.refundCode = invoice.invoiceRefund.code;
                            totalRefundCredit += totalCredit || 0;
                            totalRefundMoney += totalMoney;
                        } else {
                            totalPaymentCredit += totalCredit || 0;
                            totalPaymentMoney += totalMoney;
                        }
                    } else {
                        if (invoice.invoiceRefund) {
                            let refundInv = await InvoiceModel.Model.findOne({ _id: invoice._id });

                            invoice.refundCode = refundInv ? refundInv.code : "";
                            totalRefundCredit += totalCredit || 0;
                            totalRefundMoney += totalMoney;
                        } else {
                            totalPaymentCredit += totalCredit || 0;
                            totalPaymentMoney += totalMoney;
                        }
                    }
                    totalTypePrices[key] += totalCredit || 0;
                    totalTypeInvoices[key] += 1;
                }

                totalInvoice = listReport.length;
                totalCreditActuallyCollected = totalPaymentCredit - totalRefundCredit;
                totalMoneytActuallyCollected = totalPaymentMoney - totalRefundMoney;
            }

            if (query.export) {
                if (list && list.length !== 0) {
                    let index = 0;
                    list.forEach(async (item) => {
                        if (query.export) {
                            if (IsFilterInvType) {
                                dataExport.data.list.push({
                                    index: index += 1,
                                    invoice_code: item.code || "",
                                    ticket_id: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                                    patient_name: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.name : "",
                                    patient_code: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                                    his_invoice: item.his_meta && item.his_meta.invoice ? item.his_meta.invoice.his_invoice : "",
                                    creator: item.creator && !Helper.IsNullOrEmptyObject(item.creator) ? `${item.creator.username ? `${item.creator.username} -` : ""} ${item.creator.first_name || ""} ${item.creator.last_name || ""}` : "",
                                    user_name: item.user && !Helper.IsNullOrEmptyObject(item.user) ? `${item.user.username ? `${item.user.username} -` : ""} ${item.user.first_name || ""} ${item.user.last_name || ""}` : "",
                                    username: item.user ? item.user.username : "",
                                    created_at: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                                    total_payment: checkInvPayment(item.invoiceType) && item.totalCredit ? item.totalCredit : 0,
                                    total_refund: !checkInvPayment(item.invoiceType) && item.totalCredit ? item.totalCredit : 0,
                                    code_refund: item.refundCode || "",
                                    invoice_type: CONSTANT_HELPER.INVOICE_TYPE_VI(item.invoiceType)
                                });
                            } else {
                                dataExport.data.list.push({
                                    index: index += 1,
                                    invoice_code: item.code || "",
                                    ticket_id: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                                    patient_name: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.name : "",
                                    patient_code: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                                    his_invoice: item.his_meta && item.his_meta.invoice ? item.his_meta.invoice.his_invoice : "",
                                    creator: item.creator ? `${item.creator.username} - ${item.creator.first_name} ${item.creator.last_name}` : "",
                                    user_name: item.user ? `${item.user.username} - ${item.user.first_name} ${item.user.last_name}` : "",
                                    username: item.user ? item.user.username : "",
                                    created_at: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                                    total_payment: !item.invoiceRefund && item.totalCredit ? item.totalCredit : 0,
                                    total_refund: item.invoiceRefund && item.totalCredit ? item.totalCredit : 0,
                                    code_refund: item.refundCode || "",
                                    invoice_type: CONSTANT_HELPER.INVOICE_TYPE_VI(item.invoiceType)
                                });
                            }
                            if (item.created_time) {
                                let created_time = item.created_time.getTime();
                                if (minDate === 0) { minDate = created_time; }
                                minDate = Math.min(minDate, created_time);
                                maxDate = Math.max(maxDate, created_time);
                            }
                        }
                    });
                    dataExport.totalActuallyCollected = totalCreditActuallyCollected !== 0 ? totalCreditActuallyCollected.toLocaleString() : 0;
                    dataExport.totalPayment = totalPaymentCredit !== 0 ? totalPaymentCredit.toLocaleString() : 0;
                    if (query.refundType === 'credit') {
                        dataExport.totalRefund = totalRefundCredit !== 0 ? totalRefundCredit.toLocaleString() : 0;
                    } else {
                        // dataExport.totalPayment = totalPaymentMoney !== 0 ? totalPaymentMoney.toLocaleString() : 0;
                        dataExport.totalRefund = totalRefundMoney !== 0 ? totalRefundMoney.toLocaleString() : 0;
                        // dataExport.totalActuallyCollected = totalMoneytActuallyCollected !== 0 ? totalMoneytActuallyCollected.toLocaleString() : 0;
                    }
                    if (query.export === 'excel') {
                        let route = "/ex/bytemplatedata";
                        res.setHeader('Content-Type', 'application/vnd.ms-excel');
                        res.setHeader('Constent-disposition', 'attachment; filename=response.xls');
                        return request({ url: cosntApp.SERVER_REPORT + route, method: 'POST', body: dataExport, timeout: 240000, json: true }).pipe(res);
                    } else if (query.export === 'pdf') {
                        let now = new Date().getTime();
                        dataExport.date = moment(new Date(minDate)).format('DD/MM/YY hh:mm') + ' - ' + moment(new Date(maxDate)).format('DD/MM/YY hh:mm');
                        dataExport.day = moment(now).dates();
                        dataExport.month = moment(now).month() + 1;
                        dataExport.year = moment(new Date()).year();
                    }
                    return Helper.exceptionHandler(res, true, 200, 'Invalid format');
                }
                // res.setHeader('Content-Type', 'application/vnd.ms-excel');
                // res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                // return request({ url: cosntApp.SERVER_REPORT + "/excel", method: 'POST', body: { template: "cod_report", data: dataExport }, timeout: 240000, json: true }).pipe(res);
            }

            result.report = {
                totalInvoice: totalInvoice || null,
                totalTypeInvoices: totalTypeInvoices,
                totalTypePrices: totalTypePrices,
                totalRefundCredit: totalRefundCredit,
                totalRefundMoney: totalRefundMoney,
                totalPaymentCredit: totalPaymentCredit,
                totalCreditActuallyCollected: totalCreditActuallyCollected,
                totalMoneytActuallyCollected: totalMoneytActuallyCollected
            };
            result.list = list;
            result.count = count;
            result.listRefund = listRefund;
            result.listCodeRefund = listCodeRefund;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);

            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.ReportAccountingList = async function (req, res, next) {
        try {
            const listAccoutingType = ["revenue", "expenditure", "accreditative_mb_bank", "accreditative_vcb_bank"];
            let query = req.query || {};
            let result = { list: [], count: 0, report: null, report_recharge: null };

            if (query.inv_code) {
                let invCodeFind = await InvoiceModel.Model.findOne({ code: query.inv_code });

                if (!invCodeFind) { return Helper.ResponseFormat(res, true, result); }
                query.inv_code = invCodeFind._id;
            }
            //List
            let aggregateList = [];
            let list = [];
            if (query.export === 'excel-export') {
                aggregateList = ReportService.GetSqlReportAccountingExcel(query);
                list = await InvoiceModel.Model.aggregate(aggregateList);
            } else {
                aggregateList = ReportService.GetSqlReportAccountingList(query);
                list = await AccountingModel.Model.aggregate(aggregateList);
            }
            console.log('aggregateList', JSON.stringify(aggregateList));
            //Report
            let aggregateReport = ReportService.GetSqlReportAccounting(query);
            let report = await AccountingModel.Model.aggregate(aggregateReport);
            let totalAccounting = 0;
            let totalTypeAccouting = {};

            if (report && query.export !== 'excel-export') {
                for (let i = 0; i < report.length; i++) {
                    const accounting = report[i];
                    let key = listAccoutingType[listAccoutingType.indexOf(accounting.type)];

                    if (!totalTypeAccouting[key]) { totalTypeAccouting[key] = 0; }

                    totalTypeAccouting[key] += 1;
                }
                totalAccounting = report.length;
            }

            if (query.export === 'pdf') {
                let totalPaymentCredit = 0;
                let minDate = 0;
                let maxDate = 0;
                let lstExport = [];
                let styeLocale = { maximumFractionDigits: 0 };
                if (list && list.length !== 0) {
                    let index = 0;
                    list.forEach(item => {
                        if (item.invoices && item.invoices.length !== 0) {
                            let invoices = item.invoices;
                            invoices.forEach(invoice => {
                                lstExport.push({
                                    index: index += 1,
                                    invoice_code: invoice.code || "",
                                    his_invoice: invoice.his_meta && invoice.his_meta.invoice ? invoice.his_meta.invoice.his_invoice : "",
                                    patient_name: invoice.his_meta && invoice.his_meta.patient_info ? invoice.his_meta.patient_info.name : "",
                                    patient_code: invoice.his_meta && invoice.his_meta.patient_info ? invoice.his_meta.patient_info.patient_code : "",
                                    created_at_invoice: invoice.created_time ? Helper.converDateToVnTime(invoice.created_time) : "",
                                    created_at_accounting: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                                    type_accouting: item.type ? Helper.convertAccoutingType(item.type) : "",
                                    total_payment: invoice.totalCredit.toLocaleString(undefined, styeLocale) || "0",
                                    user_confirm: item.confirm_user ? item.confirm_user.username : "",
                                    invoiceRefund: invoice.invoiceRefund,
                                    invoiceType: invoice.invoiceType,
                                    cash_in_source: Helper.convertCashInSource(invoice.cash_in_source),
                                    isShowCashInSource: invoice.cash_in_source ? true : false
                                });
                                if (invoice.created_time) {
                                    let created_time = invoice.created_time.getTime();
                                    if (minDate === 0) { minDate = created_time; }
                                    minDate = Math.min(minDate, created_time);
                                    maxDate = Math.max(maxDate, created_time);
                                }

                                if (invoice.invoiceRefund || invoice.invoiceType === 'debit') {
                                    totalPaymentCredit -= invoice.totalCredit;
                                } else {
                                    totalPaymentCredit += invoice.totalCredit;
                                }
                            });
                        }
                    });
                    lstExport.forEach(item => {
                        if (item.invoiceRefund || item.invoiceType === 'debit') {
                            item.total_payment = '-' + item.total_payment;
                        }
                        // if (query.isCashInSource === "true") {
                        //     item.isShowCashInSource = true;
                        // }
                    });
                    let now = new Date().getTime();
                    let accounting_types = ["revenue", "expenditure", "accreditative_mb_bank", "accreditative_vcb_bank"];
                    let datePDF = {};

                    if (accounting_types.indexOf(query.accounting_type) !== -1) {
                        datePDF = {
                            "date": moment(new Date(minDate)).format('DD/MM/YYYY hh:mm') + ' - ' + moment(new Date(maxDate)).format('DD/MM/YYYY hh:mm'),
                            "day": moment(now).dates(),
                            "month": moment(now).month() + 1,
                            "year": moment(new Date()).year(),
                            "recieve": query.sender,
                            "sender": query.sender,
                            "reason": query.reason || "",
                            "address": "CÔNG TY TNHH DR.OH BỆNH VIỆN ĐA KHOA BỎ TÚI",
                            "ammount": totalPaymentCredit !== 0 ? totalPaymentCredit.toLocaleString(undefined, styeLocale) : 0,
                            "ammount_text": totalPaymentCredit !== 0 ? Helper.convertMoneyToText(totalPaymentCredit) : '0'
                        }
                    } else {
                        datePDF = {
                            "date": moment(new Date(minDate)).format('DD/MM/YY hh:mm') + ' - ' + moment(new Date(maxDate)).format('DD/MM/YY hh:mm'),
                            "day": moment(now).dates(),
                            "month": moment(now).month() + 1,
                            "year": moment(new Date()).year(),
                            "total_credit": totalPaymentCredit !== 0 ? totalPaymentCredit.toLocaleString(undefined, styeLocale) : 0,
                            "isCashInSource": query.isCashInSource === "true" ? query.isCashInSource : null,
                            "name": query.name,
                            "list": lstExport
                        }
                    }
                    return request({ url: cosntApp.SERVER_REPORT + "/pdf?", method: 'POST', body: { template: query.template, data: datePDF }, timeout: 240000, json: true }).pipe(res);
                    // if (query.export === 'pdf') {
                    // } else {
                    //     dataExport.list = lstExport;
                    //     res.setHeader('Content-Type', 'application/vnd.ms-excel');
                    //     res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                    //     return request({ url: cosntApp.SERVER_REPORT + "/excel", method: 'POST', body: { template: "accounting_report", data: dataExport }, timeout: 240000, json: true }).pipe(res);
                    // }
                } else {
                    return Helper.exceptionHandler(res, true, 200, 'Lỗi thấy thông tin hạch toán');
                }
            } else if (query.export === 'excel-export') {
                let dataExport = {
                    data: {
                        list: [],
                        total: 123,
                        from: moment(query.from || new Date().toString()),
                        to: moment(query.to || new Date().toString()),
                        title: query.title
                    },
                    template: query.template
                };
                let index = 0;
                let totalPaymentCredit = 0;
                let totalRefundCredit = 0;
                let totalRefundMoney = 0;
                let totalCreditActuallyCollected = 0;
                let minDate = 0;
                let maxDate = 0;
                list.forEach(item => {
                    dataExport.data.list.push({
                        index: index += 1,
                        invoice_code: item.invoiceRefund ? item.invoiceRefund.code : item.code,
                        ticket_id: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                        patient_name: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.name : "",
                        patient_code: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                        his_invoice: item.his_meta && item.his_meta.invoice ? item.his_meta.invoice.his_invoice : "",
                        creator: item.creator ? `${item.creator.username} - ${item.creator.first_name} ${item.creator.last_name}` : "",
                        user_name: item.user ? `${item.user.username} - ${item.user.first_name} ${item.user.last_name}` : "",
                        username: item.user ? item.user.username : "",
                        created_at: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                        total_payment: !item.invoiceRefund && item.totalCredit ? item.totalCredit : 0,
                        total_refund: item.invoiceRefund && item.invoiceRefund.totalCredit ? item.invoiceRefund.totalCredit : 0,
                        code_refund: item.refundCode || "",
                        invoice_type: CONSTANT_HELPER.INVOICE_TYPE_VI(item.invoiceType)
                    });
                    if (item.created_time) {
                        let created_time = item.created_time.getTime();
                        if (minDate === 0) { minDate = created_time; }
                        minDate = Math.min(minDate, created_time);
                        maxDate = Math.max(maxDate, created_time);
                    }
                });
                dataExport.totalActuallyCollected = totalCreditActuallyCollected !== 0 ? totalCreditActuallyCollected.toLocaleString() : 0;
                dataExport.totalPayment = totalPaymentCredit !== 0 ? totalPaymentCredit.toLocaleString() : 0;
                if (query.refundType === 'credit') {
                    dataExport.totalRefund = totalRefundCredit !== 0 ? totalRefundCredit.toLocaleString() : 0;
                } else { dataExport.totalRefund = totalRefundMoney !== 0 ? totalRefundMoney.toLocaleString() : 0; }

                let route = "/ex/bytemplatedata";
                res.setHeader('Content-Type', 'application/vnd.ms-excel');
                res.setHeader('Constent-disposition', 'attachment; filename=response.xls');
                return request({ url: cosntApp.SERVER_REPORT + route, method: 'POST', body: dataExport, timeout: 240000, json: true }).pipe(res);
            }

            result.report = {
                totalAccounting: totalAccounting,
                totalTypeAccouting: totalTypeAccouting
            };
            result.list = list;
            result.count = report.length;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);

            Helper.exceptionHandler(res, true, 200, error);
        }

    }

    this.ReportOrderStatus = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null, report_recharge: null };

            //Check user
            if (query.username_creator) {
                let userFind = await UserModel.Model.findOne({ username: query.username_creator });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.creator = userFind._id;
            }
            if (query.username_user) {
                let userFind = await UserModel.Model.findOne({ username: query.username_user });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }

            //Count
            let aggregateCountReport = ReportService.GetSqlReportOrderStatusCountReport(query);
            if (!aggregateCountReport || aggregateCountReport === {}) { return Helper.ResponseFormat(res, true, result); }
            let count = await InvoiceModel.Model.aggregate(aggregateCountReport).allowDiskUse(true);

            if (Array.isArray(count) && count.length === 0) { return Helper.successHandler(res, true, 200, result); }
            //List
            let aggregateList = ReportService.GetSqlReportOrderStatusList(query);
            console.log('aggregateList', JSON.stringify(aggregateList));

            let list = await InvoiceModel.Model.aggregate(aggregateList).allowDiskUse(true);

            //Report
            let aggregateReport = ReportService.GetSqlReportOrderStatus(query);
            let report = await InvoiceModel.Model.aggregate(aggregateReport).allowDiskUse(true);

            let totalPaidInvoice = 0;
            let totalNewInvoice = 0;
            let totalMoneyRefund = 0;
            let totalMoneyPayment = 0;
            let totalMoneyActuallyCollected = 0;

            if (query.export) {
                let dataExport = {
                    date_from: Helper.converDateToVnTime(query.from || new Date().toString()),
                    date_to: Helper.converDateToVnTime(query.to || new Date().toString()),
                    list: []
                };
                if (list && list.length !== 0) {
                    list.forEach(item => {
                        dataExport.list.push({
                            sale_prescriptions_code: item.sale_prescriptions ? item.sale_prescriptions.code : "",
                            his_order_info: item.sale_prescriptions && item.sale_prescriptions.his_order_info ? item.sale_prescriptions.his_order_info.order_code : "",
                            code: item.code || "",
                            user_created: item.creator ? item.creator.username + " - " + item.creator.first_name + item.creator.last_name : "",
                            user: item.user ? item.user.username + " - " + item.user.first_name + item.user.last_name : "",
                            created_at: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                            moneyDiscountCredit: item.discountCredit ? item.discountCredit.toLocaleString() : '0',
                            moneyPayment: !item.invoiceRefund && item.totalCredit ? item.totalCredit.toLocaleString() : '0',
                            moneyRefund: item.invoiceRefund && item.invoiceRefund.totalCredit ? item.invoiceRefund.totalCredit.toLocaleString() : '0',
                            code_refund: item.invoiceRefund ? item.invoiceRefund.code : "",
                            invoice_type: CONSTANT_HELPER.INVOICE_TYPE_VI(item.invoiceType)
                        });
                    });
                }
                res.setHeader('Content-Type', 'application/vnd.ms-excel');
                res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                return request({ url: cosntApp.SERVER_REPORT + "/excel", method: 'POST', body: { template: "order_status_report", data: dataExport }, timeout: 240000, json: true }).pipe(res);
            }

            if (report) {
                totalPaidInvoice = report.filter(invoice => invoice.status === 'paid').length;
                totalNewInvoice = report.length - totalPaidInvoice;
                totalMoneyPayment = report.reduce((a, b) => a + (!b.invoiceRefund ? b.totalCredit : 0), 0);
                totalMoneyRefund = report.reduce((a, b) => a + (b.invoiceRefund && b.invoiceRefund.totalCredit ? b.invoiceRefund.totalCredit : 0), 0);
                totalMoneyActuallyCollected = totalMoneyPayment - totalMoneyRefund;
            }

            result.report = {
                totalPaidInvoice: totalPaidInvoice,
                totalNewInvoice: totalNewInvoice,
                totalMoneyRefund: totalMoneyRefund,
                totalMoneyPayment: totalMoneyPayment,
                totalMoneyActuallyCollected: totalMoneyActuallyCollected
            };
            result.list = list;
            result.count = count[0].count;
            // result.report_recharge = reportRechage;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);

            Helper.exceptionHandler(res, true, 200, error);
        }

    }

    this.ReportNewExaminationList = async function (req, res, next) {
        try {
            let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = { $in: ["examination", "request_paraclinical"] };
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;
            //Ma dich vu
            //

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            //------------------- Export Excel/PDF ----------------------
            if (query.export) {
                return ExportExam(query, condition, query.export, res);
                //return Helper.successHandler(res, true, 200, data);
            }
            //-----------------------------------------------------------
            let sqlList = await ReportService.GetSqlNewExaminationList(condition, query);
            let list = [];

            await OrderModel.Model.aggregate(sqlList).allowDiskUse(true).cursor({ batchSize: 100 }).exec().eachAsync(async function (item) {
                let order = item.doc;
                let invoice = order.invoice;
                let paraclinical = order.paraclinical;

                if (paraclinical && paraclinical.services && paraclinical.services.length !== 0 && paraclinical.profile) {
                    order.services = paraclinical.services;
                    let profile = await ProfileModel.Model.findOne({ _id: paraclinical.profile });

                    if (profile) {
                        order.patient_code = profile.his_profile.patient_code;
                        if (invoice.invoiceRefund) {
                            let invoiceRefund = await InvoiceModel.Model.findOne({ _id: invoice.invoiceRefund });
                            invoice.refund_code.push(invoiceRefund.code);
                            invoice.refund_amount += invoiceRefund ? invoiceRefund.totalCredit : 0;
                        }
                        invoice.cash_basic += invoice.totalCredit - invoice.refund_amount;
                        list.push(order);
                    }
                }
            });
            //------------ Refund check list --------------
            // list = await ReportService.RefundCheckList(list);
            //---------------------------------------------
            return Helper.successHandler(res, true, 200, { list: list });
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }

    this.ReportNewExaminationTotal = async function (req, res, next) {
        try {
            let query = req.query || {};
            query.report = true;
            // query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = { $in: ["examination", "request_paraclinical"] };
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };

            if (query.code) condition['code'] = query.code;

            //Ma dich vu

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            let sqlList = await ReportService.GetSqlNewExaminationList(condition, query);
            let list = [];
            let origin = 0;
            let discount = 0;
            let total = 0;
            let refund = 0;
            let cash_basic = 0;
            let count_service = 0;
            // let list = await OrderModel.Model.aggregate(sqlList);
            await OrderModel.Model.aggregate(sqlList).allowDiskUse(true).cursor({ batchSize: 1000 }).exec().eachAsync(async function (item) {
                let order = item.doc;
                let invoice = order.invoice;
                // let paraclinical = order.paraclinical;

                origin += order.invoice ? order.invoice.originCredit : 0;
                discount += order.invoice ? order.invoice.discountCredit : 0;
                total += order.invoice ? order.invoice.totalCredit : 0;
                refund += invoice.invoiceRefund ? await getInvoiceRefund(invoice).totalCredit : 0;
                cash_basic += order.invoice ? order.invoice.totalCredit - refund : 0;
                count_service += item.services ? item.services.length : 0;
                list.push(order);
            });
            //------------ Refund check list --------------
            // list = await ReportService.RefundCheckList(list);
            //---------------------------------------------

            let report = {};
            report['count'] = list.length;
            report['count_service'] = count_service;
            report['count_service_done'] = count_service;
            // report['count_service_sent'] = 0;
            report['origin'] = origin;
            report['discount'] = discount;
            report['total'] = total;
            report['refund'] = refund;
            report['cash_basic'] = cash_basic;

            // for (var i = 0; i < list.length; i++) {
            //     let item = list[i];
            //     report['origin'] += item.invoice.originCredit;
            //     report['discount'] += item.invoice.discountCredit;
            //     report['total'] += item.invoice.totalCredit;
            //     report['refund'] += item.invoice.refund_amount;
            //     report['cash_basic'] += item.invoice.cash_basic;
            //     report['count_service'] += item.services.length;
            // }
            // report['count_service_done'] = report['count_service'];

            return Helper.successHandler(res, true, 200, report);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }

    this.ReportVoiceOtpList = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0 };

            //Count
            // let aggregateCountReport = ReportService.GetSqlReportCodCountReport(query);
            // if (!aggregateCountReport || aggregateCountReport === {} ) { return Helper.ResponseFormat(res, true, result); }
            // let count = await InvoiceModel.Model.aggregate(aggregateCountReport).allowDiskUse(true);

            // if (Array.isArray(count) && count.length === 0) { return Helper.successHandler(res, true, 200, result); }

            //List
            let aggregateList = ReportService.GetSqlReportOtpList(query);

            if (query.export) { aggregateList = ReportService.GetSqlReportOtpListExport(query); }

            console.log('aggregateList', JSON.stringify(aggregateList));

            let list = await VoiceOtpModel.Model.aggregate(aggregateList);

            let dataExport = {
                from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };

            if (query.export) {
                if (list && list.length !== 0) {
                    let index = 0;
                    list.forEach(async (item) => {
                        if (query.export) {
                            dataExport.list.push({
                                'provider': Helper.convertProvider(item.provider),
                                'carrier': item.provider_resp && item.provider_resp.carrier ? Helper.convertProviderNetwork(item.provider_resp.carrier) : "",
                                'status': Helper.convertVoiceOtpStatus(item.status),
                                'created_time': item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                            });
                        }
                    });
                    let route = "/ex/bytemplatedata";
                    let url = cosntApp.SERVER_REPORT + route;

                    res.setHeader('Content-Type', 'application/vnd.ms-excel');
                    res.setHeader('Content-disposition', 'attachment; filename=response.xls');

                    return request({ url: url, method: 'POST', body: { template: "VOICE_OTP", data: dataExport }, timeout: 240000, json: true }).pipe(res);
                }
                return Helper.exceptionHandler(res, true, 200, 'Invalid format');
            }

            for (const key in list[0]) {
                if (list[0].hasOwnProperty(key)) {
                    const element = list[0][key];
                    if (key !== "_id" && key !== "provider") {
                        result.list.push({ provider: list[0]["provider"], ammount: element, status: key });
                    }

                }
            }

            // result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.ReportPrescriptionList = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            //Check user
            if (query.username_creator) {
                let userFind = await UserModel.Model.findOne({ username: query.username_creator });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }
            //List
            let aggregateList = ReportService.GetSqlReportPresciptionList(query);


            let list = await InvoiceModel.Model.aggregate(aggregateList);

            // let dataList = [];
            if (list && list.length !== 0) {
                list.forEach(async (item) => {
                    if (item.invoiceRefund) {
                        let refundInv = await InvoiceModel.Model.findOne({ _id: item.invoiceRefund });

                        if (refundInv) { item.refundCode = refundInv.code; }
                    }
                })
            }

            //Report
            let aggregateReport = ReportService.GetSqlReportPresciption(query);
            let report = await InvoiceModel.Model.aggregate(aggregateReport);
            report = report && report.length !== 0 ? report[0] : {};

            if (query.export) {
                if (list && list.length !== 0) {
                    let index = 0;
                    list.forEach(async (invoice) => {
                        if (invoice.invoiceRefund) {
                            console.log('invoice.refundCode', invoice.refundCode);
                        }
                        if (query.export) {
                            dataExport.list.push({
                                index: index += 1,
                                invoice_code: invoice.code,
                                pha_code: invoice.sale_prescription && invoice.sale_prescription.his_order_info && invoice.sale_prescription.his_order_info.order_code ? invoice.sale_prescription.his_order_info.order_code : '',
                                sale_prescription_code: invoice.sale_prescription && invoice.sale_prescription.code ? invoice.sale_prescription.code : '',
                                creator: invoice.creator && invoice.creator.username ? invoice.creator.username : '',
                                username: invoice.user && invoice.user.username ? invoice.user.username : '',
                                created_at: invoice.created_time ? Helper.converDateToVnTime(invoice.created_time) : "",
                                invoice_code_refund: invoice.refundCode || '',
                                payment_type: invoice.sale_prescription && invoice.sale_prescription.paymentType ? CONSTANT_HELPER.PAYMENT_TYPE_VI(invoice.sale_prescription.paymentType) : "",
                                total_payment: !invoice.invoiceRefund ? (invoice.sale_prescription && invoice.sale_prescription.pres_status_new !== "cancel" ? invoice.totalCredit : 0) : 0,
                                total_refund: invoice.invoiceRefund || (invoice.sale_prescription && invoice.sale_prescription.pres_status_new === "cancel") ? invoice.totalCredit : 0
                            });
                        }
                    });
                    // dataExport.totalCreditActuallyCollected = report.totalCreditActuallyCollected ? report.totalCreditActuallyCollected.toLocaleString() : 0;
                }
                if (query.export === 'excel') {
                    let route = "/ex/bytemplatedata";
                    var filename = "bao_cao_" + moment().format('DD_MM_YYYY');
                    let url = cosntApp.SERVER_REPORT + route;
                    let dataExcel = {
                        data: {
                            list: dataExport.list,
                            from: query.from ? moment(query.from).format("DD/MM/YYYY") : moment(new Date()).format("DD/MM/YYYY"),
                            to: query.to ? moment(query.to).format("DD/MM/YYYY") : moment(new Date()).format("DD/MM/YYYY"),
                        },
                        template: 'SALE_PRESCRIPTION'
                    }

                    res.setHeader("Content-Type", "application/vnd.ms-excel");
                    res.setHeader("Content-disposition", `attachment; filename=${filename}.xls`);
                    return request({ url: url, method: "POST", body: dataExcel, json: true }).pipe(res);
                } else if (query.export === 'pdf') {
                    let now = new Date();
                    let datePDF = {
                        "from": query.from ? moment(query.from).format("DD/MM/YYYY") : moment(now).format("DD/MM/YYYY"),
                        "to": query.to ? moment(query.to).format("DD/MM/YYYY") : moment(now).format("DD/MM/YYYY"),
                        "day": moment(now).dates(),
                        "month": moment(now).month() + 1,
                        "year": moment(now).year(),
                        "total_credit": report.totalRefund !== 0 ? report.totalRefund.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0,
                        "total_refund": report.totalPayment !== 0 ? report.totalPayment.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0,
                        "totalCreditActuallyCollected": report.totalCreditActuallyCollected !== 0 ? report.totalCreditActuallyCollected.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0,
                        "list": dataExport.list
                    }
                    return request({ url: cosntApp.SERVER_REPORT + "/pdf?", method: 'POST', body: { template: 'PRESCIPTION_PDF', data: datePDF }, timeout: 240000, json: true }).pipe(res);
                }

                return Helper.exceptionHandler(res, true, 200, 'Invalid format');
                // res.setHeader('Content-Type', 'application/vnd.ms-excel');
                // res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                // return request({ url: cosntApp.SERVER_REPORT + "/excel", method: 'POST', body: { template: "cod_report", data: dataExport }, timeout: 240000, json: true }).pipe(res);
            }
            result.count = report.length;
            result.report = {
                totalInvoice: report.totalInvoice || 0,
                totalRefund: report.totalRefund || 0,
                totalPayment: report.totalPayment || 0,
                totalCreditActuallyCollected: report.totalCreditActuallyCollected || 0,
            };
            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }

    }

    this.ReportUrboxList = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null, report_recharge: null };
            if (query.username_user) {
                let userFind = await UserModel.Model.findOne({ username: query.username_user });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.buyer = userFind._id;
            }
            /* ---------------------------------- aggregateList ---------------------------------- */
            let aggregateList = ReportService.GetSqlReportUrboxList(query);
            console.log('aggregateList', JSON.stringify(aggregateList));
            /* ---------------------------------- list ---------------------------------- */

            let list = await ExchangeVoucherModel.Model.aggregate(aggregateList);
            //Report
            let aggregateReport = ReportService.GetSqlReportUrboxCountReport(query);
            let report = await ExchangeVoucherModel.Model.aggregate(aggregateReport);
            report = report && report.length !== 0 ? report[0] : {};
            let minDate = 0;
            let maxDate = 0;

            if (query.export) {
                let route = "/ex/bytemplatedata";
                let url = cosntApp.SERVER_REPORT + route;
                let dataExport = {
                    data: {
                        list: [],
                        total: 0,
                        from: moment(query.from).format("DD/MM/YYYY"),
                        to: moment(query.to).format("DD/MM/YYYY"),
                    },

                    template: query.template
                }
                let total_credit = 0;
                if (list && list.length !== 0) {
                    list.forEach(async (item) => {
                        if (query.export) {
                            dataExport.data.list.push({
                                code: item.urBoxVoucher &&
                                    item.urBoxVoucher.cart &&
                                    item.urBoxVoucher.cart.code_link_gift &&
                                    item.urBoxVoucher.cart.code_link_gift.length !== 0 ? item.urBoxVoucher.cart.code_link_gift[0].code : "",
                                title: item.urBoxVoucher && item.urBoxVoucher.title ? item.urBoxVoucher.title : '',
                                type: item.voucheTypes && item.voucheTypes.name ? item.voucheTypes.name : '',
                                status: Helper.ExchageVoucherStatus(item.status),
                                buyer: item.buyer ? item.buyer.username + " - " + item.buyer.last_name + " " + item.buyer.first_name : '',
                                expire_date: Helper.converDateToVnTime(item.expire) || "",
                                created_time: Helper.converDateToVnTime(item.created_time) || "",
                                gift_code: item.urBoxVoucher && item.urBoxVoucher.urboxInfo && item.urBoxVoucher.urboxInfo.gift_id ? item.urBoxVoucher.urboxInfo.gift_id : '',
                                rewards: item.urBoxVoucher && item.urBoxVoucher.rewards ? item.urBoxVoucher.rewards : 0,
                                money_total: item.urBoxVoucher && item.urBoxVoucher.cart && item.urBoxVoucher.cart.money_total ? item.urBoxVoucher.cart.money_total : 0
                            });
                            if (item.urBoxVoucher && item.urBoxVoucher.cart && item.urBoxVoucher.cart.money_total) {
                                total_credit += item.urBoxVoucher.cart.money_total;
                            }
                            if (item.created_time) {
                                let created_time = item.created_time.getTime();
                                if (minDate === 0) { minDate = created_time; }
                                minDate = Math.min(minDate, created_time);
                                maxDate = Math.max(maxDate, created_time);
                            }
                        }
                    });
                }
                if (query.export === 'excel') {
                    var filename = "bao_cao_" + moment().format('DD_MM_YYYY');
                    res.setHeader("Content-Type", "application/vnd.ms-excel");
                    res.setHeader("Content-disposition", `attachment; filename=${filename}.xls`);
                    return request({ url: url, method: "POST", body: dataExport, json: true }).pipe(res);
                } else if (query.export === 'pdf') {
                    let now = new Date().getTime();
                    dataExport.total_credit = total_credit;
                    dataExport.date = moment(new Date(minDate)).format('DD/MM/YY hh:mm') + ' - ' + moment(new Date(maxDate)).format('DD/MM/YY hh:mm');
                    dataExport.day = moment(now).dates();
                    dataExport.month = moment(now).month() + 1;
                    dataExport.year = moment(new Date()).year();
                }
                return request({ url: cosntApp.SERVER_REPORT + "/pdf?", method: 'POST', body: { template: query.template, data: dataExport }, timeout: 240000, json: true }).pipe(res);
                // return Helper.exceptionHandler(res, true, 200, 'Invalid format');
            }

            result.report = {
                total_voucher: report.total_voucher || 0,
                total_money: report.total_money || 0,
                total_rewards: report.total_rewards || 0
            };
            result.list = list;
            result.count = report.total_voucher || 0;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.ReportScheduleAppointmentNewList = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let report = [];
            let list = [];
            let listRefund = [];
            //Check user
            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }

            if (query.schedule_appointment_code) {
                let schueduleAppointFind = await ScheduleAppointModel.findOne({ code: query.schedule_appointment_code })

                if (!schueduleAppointFind) { return Helper.ResponseFormat(res, true, result); }

                query.schedule_appointment_id = schueduleAppointFind._id;
            }
            /* ---------------------------------- LIST ---------------------------------- */
            let aggregateList = ReportService.GetSqlReportScheduleAppointmentList(query);

            await InvoiceModel.Model.aggregate(aggregateList).cursor({ batchSize: 100 }).exec().eachAsync(async function (item) {
                if (item.refund_code) {
                    let invoiceRefund = item.invoiceRefund;
                    listRefund.push(invoiceRefund);
                }
                list.push(item);
            });
            list = list.concat(listRefund);
            /* ---------------------------------- Cache --------------------------------- */
            if (!isNaN(query.page) && Number(query.page) === 1) {
                let count = ReportService.GetSqlReportScheduleAppointmentCount(query);
                let catchkey = { ...query };
                let deleted_keys = ["page", "limit", "offset"];
                catchkey.page = null
                catchkey.limit = null
                catchkey.offset = null
                catchkey.sort = JSON.stringify(query.sort)
                for (const key in catchkey) {
                    if (catchkey.hasOwnProperty(key)) {
                        if (deleted_keys.indexOf(key) !== -1) { delete catchkey[key]; }
                    }
                }
                let strKey = RedisService.ChangeObjTo(catchkey);
                var countTotal = await RedisService.GeTCacheJson(strKey + '_count');
                report = await RedisService.GeTCacheJson(strKey + '_report');
                if (!report || (report && report.length === 0)) {
                    report = await InvoiceModel.Model.aggregate(count);
                    await RedisService.SetCacheJson(strKey + '_report', report)
                    if (!countTotal) {
                        countTotal = report.length;
                        await RedisService.SetCacheJson(strKey + '_count', countTotal)
                    }
                }
                result.report = report[0];
                result.count = report.length !== 0 ? report[0].total : 0;
            }

            if (query.export) {
                let report_data = report && report.length !== 0 ? report[0] : {};
                let from = moment(query.from).format('DD/MM/YYYY HH:mm:ss');
                let to = moment(query.to).format('DD/MM/YYYY HH:mm:ss')
                // let total_refund = 0;
                let dataExport = { from: from, to: to, list: [], report: report_data }

                for (let index in list) {
                    let item = list[index];
                    let amount_origin = item.invoiceType !== 'refund_schedule_appointment' && item.exam_price ? item.exam_price : 0;
                    let originCredit = item.invoiceType !== 'refund_schedule_appointment' && item.originCredit ? item.originCredit : 0;
                    dataExport.list.push({
                        appoint_code: item.appoint_code || "",
                        appoint_source: Helper.ConvertScheduleAppointmentSource(item.appoint_source),
                        patient_code: item.patient_code || "",
                        inv_code: item.code || "",
                        cus_username: item.cus_username || "",
                        cus_name: item.cus_name || "",
                        // creator_sex : item.creator_sex || "Không xác định",
                        cus_sex: item.cus_sex || "Không xác đinh",
                        created_time: item.created_time || "",
                        appoint_date: item.appoint_date || "",
                        exam_date: item.exam_date || "",
                        exam_price: amount_origin,
                        book_price: originCredit - amount_origin,
                        discountCredit: item.discountCredit || 0,
                        totalCredit: item.invoiceType == 'schedule_appointment' ? item.totalCredit : 0,
                        refund: item.invoiceType === 'refund_schedule_appointment' ? item.totalCredit : 0,
                        refund_code: item.refund_code || "",
                        vn_type: Helper.convertInvoiceType(item.invoiceType),
                        his_service_code: item.his_service_code || "",
                        exam_area: item.exam_area || ""
                    })
                }
                // dataExport.report.total_refund = total_refund;
                dataExport.report.total_cash_basis = report_data.total_payment - report_data.total_refund;
                dataExport.report.total_book_price = report_data.total_amount - report_data.total_exam_price;

                if (query.export == "excel") {
                    var route = "/ex/bytemplatedata";
                    var bodyData = { template: "SCHEDULE_APPOINT_EXCEL", data: dataExport };

                    res.setHeader("Content-Type", "application/vnd.ms-excel");
                    res.setHeader("Content-disposition", "attachment; filename=response.xls");

                    return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
                } else if (query.export == "pdf") {
                    var route = "/pdf?";
                    var bodyData = {
                        template: "SCHEDULE_APPOINT_PDF",
                        data: {
                            from: moment(query.from).format('DD/MM/YYYY HH:mm:ss'),
                            to: moment(query.to).format('DD/MM/YYYY HH:mm:ss'),
                            request_date: moment().format("DD/MM/YYYY hh:mm:ss"),
                            list: dataExport.list,
                            report: report[0]
                        }
                    };
                    bodyData.data.report.total_cash_basis = report_data.total_payment - report_data.total_refund;
                    return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
                }
            }

            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (ex) {
            console.error(ex);
            return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData"));
        }
    }

    this.ExportExcel = async function (req, res, next) {
        let PAGE_404_NOT_FOUND = path.resolve(process.cwd(), 'droh_admin' + CONSTANT_HELPER.TEMPLATE_PAGE_404);
        try {
            let query = req.query || {};
            let route = "/ex/bytemplatedata";
            let url = cosntApp.SERVER_REPORT + route;
            let dataExcel = {
                data: {
                    list: [],
                    from: moment(query.from).format("DD/MM/YYYY"),
                    to: moment(query.to).format("DD/MM/YYYY"),
                    title: query.title
                },

                template: query.template ? query.template.toUpperCase() : ""
            }

            console.log(`----------------------------- Template Export: ${query.template} ----------------------------`);

            var result = null;
            switch (query.template) {
                case 'room_chat':
                    var aggregateChat = ReportService.GetSqlReportChatList(query);
                    var records = await ChatHistoryModel.aggregate(aggregateChat);

                    if (records && records.length !== 0) {
                        dataExcel.template = 'CALL_CHAT';
                        dataExcel.data.list = records;
                        dataExcel.data.name = "Báo cáo Chat";
                    }
                    break;
                case 'call_history':
                    var aggregateChat = ReportService.GetSqlReportCallList(query);
                    var records = await CallHistoryModel.aggregate(aggregateChat);

                    if (records && records.length !== 0) {
                        dataExcel.template = 'CALL_DAILY_MONTH';
                        dataExcel.data.list = records;
                        dataExcel.data.name = "Báo cáo Gọi thoại";
                    }
                    break;
                case 'balance_account_user':
                    var aggregateChat = ReportService.GetSqlReportCallList(query);
                    var records = await ChatHistoryModel.aggregate(aggregateChat);

                    if (records && records.length !== 0) {
                        dataExcel.data.list = records;
                    }
                    break;
                case 'balance_account':
                    let aggregateBalanceAccountUser = ReportService.GetBalanceAccountUser(query);

                    result = await InvoiceModel.Model.aggregate(aggregateBalanceAccountUser);

                    for (let i = 0; i < result.length; i++) {
                        const item = result[i];
                        const listCashIn = ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_atm", "onepay_visa"];
                        dataExcel.data.list.push({
                            code: item.code,
                            name: item.name,
                            username: item.username,
                            refund: item.cashType === "in" && listCashIn.indexOf(item.type) === -1 ? item.total_credit : 0,
                            cash_in: item.cashType === "in" && listCashIn.indexOf(item.type) !== -1 ? item.total_credit : 0,
                            cash_out: item.cashType === "out" ? item.total_credit : 0,
                            type: CONSTANT_HELPER.INVOICE_TYPE_VI(item.type),
                            payment: item.payment,
                            created_time: moment(item.created_time).format('DD/MM/YYYY HH:mm:ss')
                        })
                    }
                    break;
                case 'referal_user':
                    let aggregateReferalUser = ReportService.GetReferalUser(query);

                    result = await ExchangeModel.Model.aggregate(aggregateReferalUser);

                    for (let i = 0; i < result.length; i++) {
                        const item = result[i];
                        dataExcel.data.list.push({
                            name: item.name,
                            username: item.username,
                            promo_code: item.promo_code,
                            time_apply_cod: moment(item.time_apply_cod).format('DD/MM/YYYY HH:mm:ss'),
                            created_time: moment(item.created_time).format('DD/MM/YYYY HH:mm:ss'),
                            area: item.area
                        })
                    }
                    break;
                case 'feedbacks':
                    let aggregateFeedbackUser = ReportService.GetFeedbackUser(query);

                    result = await FeedBackModel.Model.aggregate(aggregateFeedbackUser);

                    dataExcel.data.list = result;

                    break;

                case 'question_answer_daily_month':
                    let aggregateQuestionAnswer = ReportService.GetQuestionAnswer(query);

                    result = await QuestionAnswerModel.Model.aggregate(aggregateQuestionAnswer);

                    dataExcel.data.list = result;
                    break;

                case 'user_installed_device':
                    let aggregateInstalledDevice = [];

                    if (query.source === 'cod') {
                        aggregateInstalledDevice = ReportService.GetUserInstallDeviceCOD(query);
                        result = await InvoiceModel.Model.aggregate(aggregateInstalledDevice);
                    } else if (query.source === 'examination_personal') {
                        let user_confirm = await UserModel.Model.findOne({ username: query.username });

                        if (user_confirm) { query.user_id = user_confirm._id; }

                        aggregateInstalledDevice = ReportService.GetUserInstallDeviceExam(query);

                        result = await OrderModel.Model.aggregate(aggregateInstalledDevice);
                    } else {
                        aggregateInstalledDevice = ReportService.GetUserInstallDevice(query);
                        result = await ScheduleAppointModel.aggregate(aggregateInstalledDevice);
                    }

                    dataExcel.data.name = "Báo cáo người dùng cài App";
                    dataExcel.data.list = result;
                    break;

                case 'invoice_all_report':
                    // let invoice_all_total = ReportService.GetSqlReportInvoiceAllCount(query);
                    // let total_invoice = await InvoiceModel.Model.aggregate(invoice_all_total);
                    let limit = 20;

                    let max = Math.ceil(100 / limit);

                    for (let i = 0; i < max; i++) {
                        let posiotion = i * limit;
                        let invoice_all_report = ReportService.GetSqlReportInvoiceALl(query, posiotion, limit);
                        let list = [];
                        await InvoiceModel.Model.aggregate(invoice_all_report).allowDiskUse(true).cursor().exec().eachAsync(async function (item) {
                            list.push(item);
                            // dataExcel.data.list.push(item);
                        });
                        fs.writeFileSync(`./export_pdf_excel/data_json/data_${i}.json`, JSON.stringify(list), "utf8");
                    }
                    break;

                case 'export_user':
                    var aggregateExportUser = ReportService.GetSqlExportUser(query);
                    var records = await UserModel.Model.aggregate(aggregateExportUser);

                    if (records && records.length !== 0) {
                        dataExcel.data.list = records;
                    }
                    break;
            }
            /* ---------------------------- Return Page Error --------------------------- */
            if (dataExcel.data.list.length === 0) { return res.sendFile(PAGE_404_NOT_FOUND); }

            /* ---------------------------- Return Result --------------------------- */
            res.setHeader("Content-Type", "application/vnd.ms-excel");
            return request({ url: url, method: "POST", body: dataExcel, json: true }).pipe(res);
        } catch (ex) {
            console.error(ex);
            return res.sendFile(PAGE_404_NOT_FOUND);
        }
    }

    this.ReportOutHospitalList = async function (req, res, next) {
        try {
            let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = "out_hospital";
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;
            //Ma dich vu
            //

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            //------------------- Export Excel/PDF ----------------------
            if (query.export) {
                return ExportExam(query, condition, query.export, res);
                //return Helper.successHandler(res, true, 200, data);
            }
            //-----------------------------------------------------------
            let sqlList = await ReportService.GetSqlNewExaminationList(condition, query);
            let list = [];

            // return Helper.successHandler(res, true, 200, sqlList);
            await OrderModel.Model.aggregate(sqlList).allowDiskUse(true).cursor({ batchSize: 100 }).exec().eachAsync(async function (item) {
                let order = item.doc;
                let invoice = order.invoice;
                let paraclinical = order.paraclinical;
                let services = item.services || [];


                if (services && services.length !== 0 && paraclinical.profile) {
                    order.services = services;
                    let profile = await ProfileModel.Model.findOne({ _id: paraclinical.profile });

                    if (profile) {
                        order.patient_code = profile.his_profile.patient_code;
                        if (invoice.invoiceRefund) {
                            let invoiceRefund = await InvoiceModel.Model.findOne({ _id: invoice.invoiceRefund });
                            invoice.refund_code.push(invoiceRefund.code);
                            invoice.refund_amount += invoiceRefund ? invoiceRefund.totalCredit : 0;
                        }
                        invoice.cash_basic += invoice.totalCredit - invoice.refund_amount;
                        list.push(order);
                    }
                }
            });
            //------------ Refund check list --------------
            // list = await ReportService.RefundCheckList(list);
            //---------------------------------------------
            return Helper.successHandler(res, true, 200, { list: list });
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }

    this.ReportOutHospitalTotal = async function (req, res, next) {
        try {
            let query = req.query || {};
            query.report = true;
            // query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = "out_hospital";
            condition['status'] = { $gte: 2 };
            condition['order_status'] = { $in: ["registed", "done"] };

            if (query.code) condition['code'] = query.code;

            //Ma dich vu

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomerError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }
            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomerError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomerError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.service_code) {
                let service = await HealthServiceModel.Model.findOne({ code: query.service_code }, { _id: 1 });
                if (!service) throw new CustomerError('ProblemData', 'vi', 'Dịch vụ không đúng.');
                condition['service'] = service._id
            }

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    confirm_time: { $lte: new Date(query.to) }
                });
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            let sqlList = await ReportService.GetSqlNewExaminationList(condition, query);
            let list = [];
            let origin = 0;
            let discount = 0;
            let total = 0;
            let refund = 0;
            let cash_basic = 0;
            let count_service = 0;
            // let list = await OrderModel.Model.aggregate(sqlList);
            await OrderModel.Model.aggregate(sqlList).allowDiskUse(true).cursor({ batchSize: 1000 }).exec().eachAsync(async function (item) {
                let order = item.doc;
                let invoice = order.invoice;
                // let paraclinical = order.paraclinical;

                origin += order.invoice ? order.invoice.originCredit : 0;
                discount += order.invoice ? order.invoice.discountCredit : 0;
                total += order.invoice ? order.invoice.totalCredit : 0;
                refund += invoice.invoiceRefund ? await getInvoiceRefund(invoice).totalCredit : 0;
                cash_basic += order.invoice ? order.invoice.totalCredit - refund : 0;
                count_service += item.services ? item.services.length : 0;
                list.push(order);
            });
            //------------ Refund check list --------------
            // list = await ReportService.RefundCheckList(list);
            //---------------------------------------------

            let report = {};
            report['count'] = list.length;
            report['count_service'] = count_service;
            report['count_service_done'] = count_service;
            // report['count_service_sent'] = 0;
            report['origin'] = origin;
            report['discount'] = discount;
            report['total'] = total;
            report['refund'] = refund;
            report['cash_basic'] = cash_basic;

            // for (var i = 0; i < list.length; i++) {
            //     let item = list[i];
            //     report['origin'] += item.invoice.originCredit;
            //     report['discount'] += item.invoice.discountCredit;
            //     report['total'] += item.invoice.totalCredit;
            //     report['refund'] += item.invoice.refund_amount;
            //     report['cash_basic'] += item.invoice.cash_basic;
            //     report['count_service'] += item.services.length;
            // }
            // report['count_service_done'] = report['count_service'];

            return Helper.successHandler(res, true, 200, report);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }

    this.ReportAccountBalanceList = async (req, res, next) => {
        try {
            let query = req.query || {};
            let aggregateQuery = ReportService.GetQueryUserAccountBalance(query);
            let list = [];
            let report = {};
            let result = { list: [], report: {}, total: 0 };
            let userIds = [];

            let totalQuery = ReportService.GetTotalAccountBlance(query);
            let total = await UserModel.Model.aggregate(totalQuery);

            if (!total || total.length === 0 || !total[0].total) { return Helper.ResponseFormat(res, true, result); }

            await UserModel.Model.aggregate(aggregateQuery).cursor({ batchSize: 100 }).exec().eachAsync(async function (item) {
                item.credit_used = 0;
                if (item.list) {
                    list = item.list
                } else {
                    list.push(item);
                }

                if (item.invoices && item.invoices.length !== 0) {

                    item.invoices.forEach(invoice => { item.credit_used += invoice.totalCredit; });

                }


                if (item.report && item.report.length !== 0) { report = item.report[0]; }
            });

            if (!list || list.length === 0) { return Helper.ResponseFormat(res, true, result); }

            list.forEach(item => {
                userIds.push(item._id)
            })

            // let tranCond = { userIds : userIds }

            // if (query.tran_from){
            //     tranCond.from = query.tran_from
            // }

            // if (query.tran_to){
            //     tranCond.to = query.tran_to;
            // }

            // let transReport = await ReportService.GetListCashInTran(tranCond);

            // if (transReport && transReport.length > 0){
            //     list.map(item =>{
            //         let exist = transReport.filter(i =>{
            //             return item._id.toString() == i._id.toString()
            //         })

            //         item.trans_recharge =(exist && exist.length > 0) ? exist[0].total  : 0
            //     })
            // }

            if (query.export) {

                let dataExcel = {
                    data: { list: [], from: moment(query.from).format("DD/MM/YYYY"), to: moment(query.to).format("DD/MM/YYYY"), title: "Báo cáo người dùng" },
                    template: query.template ? query.template.toUpperCase() : ""
                }
                let route = "/ex/bytemplatedata";
                let url = cosntApp.SERVER_REPORT + route;

                for (let i = 0; i < list.length; i++) {
                    const item = list[i];
                    const name = (item.last_name ? item.last_name + " " : "") + (item.last_name || "");
                    const sex = item.sex ? (item.sex === 1 ? "Nam" : "Nữ") : "Không xác định";
                    const balance = item.account && item.account.balance ? item.account.balance : 0;

                    dataExcel.data.list.push({
                        "name": name,
                        "birthday": item.birthday || "",
                        "sex": sex,
                        "email": item.email || "",
                        "numberphone": item.username || "",
                        "create_time": item.created_time && moment(item.created_time).format("DD/MM/YYYY"),
                        "balance": balance,
                        "credit_used": item.credit_used
                    });
                }
                console.log("Row total: ", dataExcel.data.list.length);
                res.setHeader("Content-Type", "application/vnd.ms-excel");

                return request({ url: url, method: "POST", body: dataExcel, json: true }).pipe(res);
            }



            result = { list: list, report: report, total: total && total.length ? total[0].total : 0 };
            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }

    this.ReportTakeBloodList = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            //Check user
            if (query.username_creator) {
                let userFind = await UserModel.Model.findOne({ username: query.username_creator });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }

            //Check shipper
            if (query.order_shipper) {
                let shipper = await UserModel.Model.findOne({ username: query.order_shipper });

                if (!shipper) { return Helper.ResponseFormat(res, true, result); }

                query.shipper = shipper._id;
            }

            //Check confirm
            if (query.order_user_confirm) {
                let userFind = await UserModel.Model.findOne({ username: query.order_user_confirm });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.order_user_confirm = userFind._id;
            }


            if (query.order_batchDate) {
                query.order_batchDate = new Date(query.order_batchDate)
            }

            //List
            let aggregateList = ReportService.GetSqlReportTakebloodList(query);
            let list = await InvoiceModel.Model.aggregate(aggregateList);

            // let dataList = [];
            if (list && list.length !== 0) {
                list.forEach(async (item) => {
                    if (item.invoiceRefund && Object.keys(item.invoiceRefund).length !== 0) {
                        try {
                            let refundInv = await InvoiceModel.Model.findOne({ _id: item.invoiceRefund });

                            if (refundInv) { item.refundCode = refundInv.code; }
                        } catch (error) {
                            LogDebug.error('Error InvoiceRefund: ' + error);
                        }
                    }
                });
            }

            //Report
            let aggregateReport = ReportService.GetSqlReportTakeblood(query);
            let report = await InvoiceModel.Model.aggregate(aggregateReport);
            report = report && report.length !== 0 ? report[0] : {};

            if (query.export) {
                let report_data = report && report.length !== 0 ? report[0] : {};
                let from = query.from;
                let to = query.to;
                // let total_refund = 0;
                let dataExport = { from: from, to: to, list: [], title: query.title }

                list.forEach(item => {
                    dataExport.list.push({
                        invoice_code: item.code || "",
                        order_code: item.order && item.order.code ? item.order.code : "",
                        name: `${item.user.first_name || ""} ${item.user.last_name || ""}`,
                        username: `${item.user.username || ""}`,
                        shipper_name: item.shipper ? `${ item.shipper.last_name || ""} ${item.shipper.first_name || ""}` : "",
                        shipper_username: item.shipper ? (item.shipper.username || ""): "",
                        date_appointment: item.order && item.order.takeblood_info && item.order.takeblood_info.date_appointment ? item.order.takeblood_info.date_appointment : "",
                        created_time: item.created_time ? Helper.converDateToVnTime(item.created_time) : "",
                        payment_credit: !item.refundCode ? item.totalCredit : 0,
                        refund_credit: item.refundCode ? item.totalCredit : 0,
                        // invoice_refund : item.refundCode  ? item.totalCredit : 0,
                        invoice_type: Helper.convertInvoiceType(item.invoiceType)
                    })
                });

                if (query.export == "excel") {
                    var route = "/ex/bytemplatedata";
                    var bodyData = { template: "TAKE_BLOOD", data: dataExport };

                    res.setHeader("Content-Type", "application/vnd.ms-excel");
                    res.setHeader("Content-disposition", "attachment; filename=response.xls");

                    return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
                } else if (query.export == "pdf") {
                    var route = "/pdf?";
                    var bodyData = {
                        template: "SCHEDULE_APPOINT_PDF",
                        data: {
                            from: moment(query.from).format('DD/MM/YYYY HH:mm:ss'),
                            to: moment(query.to).format('DD/MM/YYYY HH:mm:ss'),
                            request_date: moment().format("DD/MM/YYYY hh:mm:ss"),
                            list: dataExport.list,
                            report: report[0]
                        }
                    };
                    bodyData.data.report.total_cash_basis = report_data.total_payment - report_data.total_refund;
                    return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
                }
            }


            result.count = report.length;
            result.report = {
                totalInvoice: report.totalInvoice || 0,
                totalRefund: report.totalRefund || 0,
                totalPayment: report.totalPayment || 0,
                totalCreditActuallyCollected: report.totalCreditActuallyCollected || 0,
            };
            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.ReportInvoiceAll = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = { total_credit: 0, total_user: 0, total_user_by_device_id: 0 };
            let aggregateCodQuery = ReportService.GetQueryInvoiceCod(query);
            let InvoiceData = await InvoiceModel.Model.aggregate(aggregateCodQuery)

            if (!InvoiceData || InvoiceData.length === 0) { return Helper.ResponseFormat(res, true, result); }

            let cod = InvoiceData[0];
            let total = cod.total && cod.total.length !== 0 ? cod.total[0] : {};
            let total_user_by_device_id = cod.total_user_by_device_id && cod.total_user_by_device_id.length !== 0 ? cod.total_user_by_device_id[0] : {};

            result = { total_credit: total.total_credit, total_user: total.total_user, total_user_by_device_id: total_user_by_device_id.total_user_by_device_id || 0 };

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
        }
    }

    this.ReportScheduleAppointmentAll = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = {};
            let aggregateSheduleAppointmentQuery = ReportService.GetQuerySheduleAppointment(query);

            let SheduleAppointmentData = await ScheduleAppointModel.aggregate(aggregateSheduleAppointmentQuery);

            if (!SheduleAppointmentData || SheduleAppointmentData.length === 0) { return Helper.ResponseFormat(res, true, result); }

            let SheduleAppointment = SheduleAppointmentData[0];
            let totalAccounting = SheduleAppointment.total && SheduleAppointment.total.length !== 0 ? SheduleAppointment.total[0] : {};
            let total_user_by_device_id = SheduleAppointment.total_user_by_device_id && SheduleAppointment.total_user_by_device_id.length !== 0 ? SheduleAppointment.total_user_by_device_id[0] : {};

            result = { total_credit: totalAccounting.total_credit || 0, total_user: totalAccounting.total_user || 0, total_user_by_device_id: total_user_by_device_id.total_user_by_device_id || 0 };

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
        }
    }

    this.ReportScheduleAppointmentDailyMonth = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = {};
            let list_credit = [];
            let list_user = [];
            let numOfTime = 0;
            if (query.type === "week") {
                numOfTime = 7;
            } else if (query.type === 'month' && query.to && typeof (query.to) === "string") {
                numOfTime = Number(query.to.substring(8, 10));
            } else {
                numOfTime = 12;
            }

            for (let i = 0; i < numOfTime; i++) {
                list_credit.push("0");
                list_user.push("0");
            }

            result.list_credit = list_credit;
            result.list_user = list_user;

            let aggregateSheduleAppointmentQuery = ReportService.GetQuerySheduleAppointmentDailyMonth(query);

            let SheduleAppointmentData = await ScheduleAppointModel.aggregate(aggregateSheduleAppointmentQuery);

            if (!SheduleAppointmentData || SheduleAppointmentData.length === 0) { return Helper.ResponseFormat(res, true, result); }

            let SheduleAppointment = SheduleAppointmentData[0];
            //List Credits
            if (SheduleAppointment) {
                if (SheduleAppointment.list_credit && SheduleAppointment.list_credit.length !== 0) {
                    SheduleAppointment.list_credit.forEach(item => {
                        if (item._id) {
                            list_credit[Number(item._id - 1)] = item.total_credit;
                        }
                    });
                }

                if (SheduleAppointment.list_user && SheduleAppointment.list_user.length !== 0) {
                    SheduleAppointment.list_user.forEach(item => {
                        if (item._id) {
                            list_user[Number(item._id - 1)] = item.total_user;
                        }
                    });
                }
            }

            result.list_credit = list_credit;
            result.list_user = list_user;

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
        }
    }

    this.ReportOrderAll = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = { total_credit: 0, total_user: 0, total_user_by_device_id: 0 };
            if (query.user_confirm) {
                let user_confirm = await UserModel.Model.findOne({ username: query.user_confirm });
                if (!user_confirm) { return Helper.ResponseFormat(res, true, result); }
                query.user_confirm = user_confirm._id;
            }

            if (query.from) {
                query.confirm_from = query.from;
                delete query.from;
            }

            if (query.to) {
                query.confirm_to = query.to;
                delete query.to;
            }

            let aggregateSheduleAppointmentQuery = ReportService.GetQueryOrder(query);

            let OrderData = await OrderModel.Model.aggregate(aggregateSheduleAppointmentQuery);

            if (!OrderData || OrderData.length === 0) { return Helper.ResponseFormat(res, true, result); }

            let order = OrderData[0];
            let total = order.total && order.total.length !== 0 ? order.total[0] : {};
            let total_user_by_device_id = order.total_user_by_device_id && order.total_user_by_device_id.length !== 0 ? order.total_user_by_device_id[0].total_user_by_device_id : 0;
            result = { total_credit: total.total_credit, total_user: total.total_user, total_user_by_device_id: total_user_by_device_id };

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }

    this.ReportOrderDailyMonth = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = {};
            let list_credit = [];
            let list_user = [];
            let numOfTime = 0;

            if (query.type === "week") {
                numOfTime = 7;
            } else if (query.type === 'month' && query.to && typeof (query.to) === "string") {
                numOfTime = Number(query.to.substring(8, 10));
            } else {
                numOfTime = 12;
            }

            for (let i = 0; i < numOfTime; i++) {
                list_credit.push("0");
                list_user.push("0");
            }

            result.list_credit = list_credit;
            result.list_user = list_user;

            if (query.user_confirm) {
                let user_confirm = await UserModel.Model.findOne({ username: query.user_confirm });
                if (!user_confirm) { return Helper.ResponseFormat(res, true, result); }
                query.user_confirm = user_confirm._id;
            }

            if (query.from) {
                query.confirm_from = query.from;
                delete query.from;
            }

            if (query.to) {
                query.confirm_to = query.to;
                delete query.to;
            }

            let aggregateSheduleAppointmentQuery = [];

            if (query.type === "week") {
                aggregateSheduleAppointmentQuery = ReportService.GetQueryOrderDailyOfWeek(query);
            } else if (query.type === 'month') {
                aggregateSheduleAppointmentQuery = ReportService.GetQueryOrderDailyOfMonth(query);
            } else {
                aggregateSheduleAppointmentQuery = ReportService.GetQueryOrderDailyOfYear(query);
            }

            let OrderData = await OrderModel.Model.aggregate(aggregateSheduleAppointmentQuery);

            if (!OrderData || OrderData.length === 0) { return Helper.ResponseFormat(res, true, result); }

            let Order = OrderData[0];
            //List Credits
            if (Order) {
                if (Order.list_credit && Order.list_credit.length !== 0) {
                    Order.list_credit.forEach(item => {
                        if (item._id) {
                            list_credit[Number(item._id - 1)] = item.total_credit;
                        }
                    });
                }

                if (Order.list_user && Order.list_user.length !== 0) {
                    Order.list_user.forEach(item => {
                        if (item._id) {
                            list_user[Number(item._id - 1)] = item.total_user;
                        }
                    });
                }
            }

            result.list_credit = list_credit;
            result.list_user = list_user;

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }

    this.ReportInvoiceDailyMonth = async (req, res, next) => {
        try {
            let query = req.query || {};
            let list = [];
            let list_user = [];
            let list_credit = [];
            let result = {};
            let numOfTime = 0;
            let aggregateInvoiceQuery = [];
            if (query.type === 'week') {
                aggregateInvoiceQuery = ReportService.GetQueryInvoiceCodDailyOfWeek(query);
                numOfTime = 7;
            } else if (query.type === 'month') {
                aggregateInvoiceQuery = ReportService.GetQueryInvoiceCodDailyOfMonth(query);
                if (query.to && typeof (query.to) === "string") {
                    numOfTime = Number(query.to.substring(8, 10));
                }
            } else {
                aggregateInvoiceQuery = ReportService.GetQueryInvoiceCodDailyOfYear(query);
                numOfTime = 12;
            }

            for (let i = 0; i < numOfTime; i++) {
                list_user.push("0");
                list_credit.push("0");
            }
            result.list_user = list_user;
            result.list_credit = list_credit;

            let data = await InvoiceModel.Model.aggregate(aggregateInvoiceQuery);

            if (!data || data.length === 0) { return Helper.ResponseFormat(res, true, result); }

            let Invoice = data[0];

            if (Invoice) {
                if (Invoice.list_credit && Invoice.list_credit.length !== 0) {
                    Invoice.list_credit.forEach(item => {
                        if (item._id) {
                            list_credit[Number(item._id - 1)] = item.total_credit;
                        }
                    });
                }

                if (Invoice.list_user && Invoice.list_user.length !== 0) {
                    Invoice.list_user.forEach(item => {
                        if (item._id) {
                            list_user[Number(item._id - 1)] = item.total_user;
                        }
                    });
                }
            }

            result.list_user = list_user;
            result.list_credit = list_credit;

            return Helper.ResponseFormat(res, true, result);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex });
        }
    }

    this.ReportUserTransfer = async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            //Check user
            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username });

                if (!userFind) { return Helper.ResponseFormat(res, true, result); }

                query.user = userFind._id;
            }

            //List
            let aggregateList = ReportService.GetSqlReportUserTransferList(query);
            let list = await InvoiceModel.Model.aggregate(aggregateList);

            //Report
            let aggregateReport = ReportService.GetSqlReportUserTransfer(query);
            let report = await InvoiceModel.Model.aggregate(aggregateReport);
            report = report && report.length !== 0 ? report[0] : {};

            if (query.export) {
                return Helper.successHandler(res, true, 200, "Wait coding");
            }
            result.count = report.length;
            result.report = {
                totalInvoice: report.totalInvoice || 0,
                totalRefund: report.totalRefund || 0,
                totalPayment: report.totalPayment || 0,
                totalCreditActuallyCollected: report.totalCreditActuallyCollected || 0,
            };
            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.CashierTopupReport = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            //Check user
            // if (query.creator) {
            //     let userFind = await UserModel.Model.findOne({ username: query.creator });

            //     if (!userFind) { return Helper.ResponseFormat(res, true, result); }

            //     query.user = userFind._id;
            // }

            //List
            let aggregateList = ReportService.CashierTopupReport(query);
            let list = await InvoiceModel.Model.aggregate(aggregateList);

            if (query.export) {
                let from = query.from;
                let to = query.to;
                let total_credit = 0;
                let total_debit = 0;
                let cash_basic = 0;
                if (query.from) {
                    from = moment(query.from).format('DD/MM/YYYY');
                }
                if (query.to) {
                    to = moment(query.to).format('DD/MM/YYYY');
                }
                // let total_refund = 0;
                let dataExport = { from: from, to: to, list: [], name: query.title, total_credit: 0, total_debit: 0, cash_basic: 0 };

                list.forEach(item => {
                    dataExport.list.push({
                        'name': `${item.creator.first_name || ''} ${item.creator.last_name || ''}`,
                        'username': item.creator ? item.creator.username : '',
                        'total_credit': item.total_credit ? item.total_credit : 0,
                        'total_debit': item.total_debit ? item.total_debit : 0,
                        'cash_basic': (item.total_credit || 0) - (item.total_debit || 0)
                    });
                    total_credit += item.total_credit || 0;
                    total_debit += item.total_debit || 0;
                    cash_basic += (item.total_credit || 0) - (item.total_debit || 0);
                });

                dataExport.total_credit = Helper.ConvertCurrency(total_credit);
                dataExport.total_debit = Helper.ConvertCurrency(total_debit);
                dataExport.cash_basic = Helper.ConvertCurrency(cash_basic);

                if (query.export == "excel") {
                    var route = "/ex/bytemplatedata";
                    var bodyData = { template: "CAHSIER_HONG_DUC", data: dataExport };

                    res.setHeader("Content-Type", "application/vnd.ms-excel");
                    res.setHeader("Content-disposition", "attachment; filename=response.xls");

                    return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
                } else if (query.export == "pdf") {
                    // var route = "/pdf?";
                    // var bodyData = {5
                    //     template: "SCHEDULE_APPOINT_PDF",
                    //     data: {
                    //         from: moment(query.from).format('DD/MM/YYYY HH:mm:ss'),
                    //         to: moment(query.to).format('DD/MM/YYYY HH:mm:ss'),
                    //         request_date: moment().format("DD/MM/YYYY hh:mm:ss"),
                    //         list: dataExport.list,
                    //         report: report[0]
                    //     }
                    // };
                    // bodyData.data.report.total_cash_basis = report_data.total_payment - report_data.total_refund;
                    // return request({ url: cosntApp.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
                }
            }

            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.CodGeneralReport = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = { topup_widthdraw_cashes: [], cods: [] };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            query.cashiers = [];
            if (query.cashier) {
                query.cashiers.push(mongoose.Types.ObjectId(query.cashier));
                query.cashier_group = null;
            }

            if (query.cashier_group) {
                let users = await UserModel.Model.find({ group: query.cashier_group }).select("_id");
                if (users && users.length !== 0) {
                    users.forEach(item => {
                        query.cashiers.push(mongoose.Types.ObjectId(item._id));
                    });
                }
            }
            //Check user
            // if (query.creator) {
            //     let userFind = await UserModel.Model.findOne({ username: query.creator });

            //     if (!userFind) { return Helper.ResponseFormat(res, true, result); }

            //     query.user = userFind._id;
            // }

            //List
            let aggregateList = ReportService.CodGeneralReport(query);
            let dataList = await InvoiceModel.Model.aggregate(aggregateList);

            if (dataList && dataList.length !== 0) {
                let data = dataList[0];
                result.topup_widthdraw_cashes = data.top_up_width_draw;
                result.cods = data.cod;
            }
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.CodGeneralDrohReport = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = { topup_widthdraw_cashes: [], cods: [] };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            query.cashiers = [];
            if (query.cashier) {
                query.cashiers.push(mongoose.Types.ObjectId(query.cashier));
                query.cashier_group = null;
            }

            if (query.cashier_group) {
                let users = await UserModel.Model.find({ group: query.cashier_group }).select("_id");
                if (users && users.length !== 0) {
                    users.forEach(item => {
                        query.cashiers.push(mongoose.Types.ObjectId(item._id));
                    });
                }
            }

            //List
            let aggregateList = ReportService.CodGeneralDrohReport(query);
            let dataList = await InvoiceModel.Model.aggregate(aggregateList);

            if (dataList && dataList.length !== 0) {
                let data = dataList[0];
                result.top_ups = data.top_up;
                result.withdraws = data.withdraw;
                result.cods = data.cod;
            }
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }

    this.GetUserInstalled = async function (req, res, next) {
        try {
            let query = req.query || {};

            let aggregate = [
                {
                    $match: {
                        $and: [{ created_time: { $gte: new Date(query.from) } }, { created_time: { $lte: new Date(query.to) } }]
                    }
                }
            ];

            // if (query.device_id) { aggregate.push({ $group: { _id: "$device_id" } }) }

            aggregate.push({
                $facet: {
                    total_user: [
                        {
                            "$count": "total_user"
                        }
                    ],
                    total_user_by_device_id: [
                        {
                            "$group": {
                                "_id": "$device_id"
                            }
                        },
                        {
                            "$count": "total_user_by_device_id"
                        }
                    ],
                }
            })

            let data = await UserModel.Model.aggregate(aggregate);

            let total = data[0];
            let result = {
                total_user: total && total.total_user && total.total_user.length !== 0 ? total.total_user[0].total_user : 0,
                total_user_by_device_id: total && total.total_user_by_device_id && total.total_user_by_device_id.length !== 0 ? total.total_user_by_device_id[0].total_user_by_device_id : 0
            };

            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            console.error(error);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    }

    this.GetUserInstalledDailyMonth = async function (req, res, next) {
        try {
            let query = req.query || {};
            let list = [];
            let numOfTime = 0;
            let aggregate = [
                {
                    $match: { $and: [{ created_time: { $gte: new Date(query.from) } }, { created_time: { $lte: new Date(query.to) } }] }
                }
            ];

            if (query.type === "week") {
                numOfTime = 7;
            } else if (query.type === 'month' && query.to && typeof (query.to) === "string") {
                numOfTime = Number(query.to.substring(8, 10));
            } else {
                numOfTime = 12;
            }

            for (let i = 0; i < numOfTime; i++) { list.push("0") }

            if (query.type === 'week') {
                aggregate.push({
                    $group: {
                        _id: { "$dayOfWeek": "$created_time" },
                        total: { $sum: 1 },
                    }
                });
            } else if (query.type === 'month') {
                aggregate.push({
                    $group: {
                        _id: { "$dayOfMonth": "$created_time" },
                        total: { $sum: 1 },
                    }
                });
            } else {
                aggregate.push({
                    $group: {
                        _id: { "$month": "$created_time" },
                        total: { $sum: 1 },
                    }
                });
            }

            aggregate.push({ $sort: { _id: 1 } })
            let result = await UserModel.Model.aggregate(aggregate);
            if (result && result.length !== 0) {
                result.forEach(item => {
                    if (item._id) {
                        list[Number(item._id - 1)] = item.total;
                    }
                });
            }
            return Helper.successHandler(res, true, 200, { listUserMonth: list });
        } catch (error) {
            console.error(error);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    }

    this.ReportDebit = async (req, res, next) => {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let countCond = { deleted: { $ne: 1 } }
            let creator = null;
            let creators = [];
            let groupFind = null;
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
            if (query.userid) countCond.user = mongoose.Types.ObjectId(query.userid);
            if (query.status) countCond.status = query.status;
            if (query.invoiceType && query.invoiceType != 'all') countCond.invoiceType = query.invoiceType;
            if (query.invocieType === 'recharge') { countCond.invoiceType = { $in: ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_atm", "onepay_visa"] } }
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

            if (query.debit_serial) {
                countCond['debit_info.serial'] = query.debit_serial;
            }

            if (query.cash_in_source) {
                countCond['cash_in_source'] = query.cash_in_source;
            }

            if (creators.length !== 0) {
                query.creators = creators;
            }

            //List
            let aggregateList = [];
            if (query.export == "excel") {
                aggregateList = ReportService.ReportDebit(query);
            } else {
                aggregateList = ReportService.ReportUserDebit(query);
            }

            let list = await InvoiceModel.Model.aggregate(aggregateList);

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

            if (query.export == "excel") {
                let dataExport = {
                    from: query.from ? moment(query.from).format('DD-MM-YYYY') : moment(new Date().toString()).format('DD-MM-YYYY'),
                    to: query.to ? moment(query.to).format('DD-MM-YYYY') : moment(new Date().toString()).format('DD-MM-YYYY'),
                    total_refund: 0,
                    total_cash_basic: 0,
                    list: [],
                    title: query.title
                };
                if (query.title) { dataExport.title = query.title; }

                let route = "/ex/bytemplatedata";
                let url = cosntApp.SERVER_REPORT + route;


                let total_return_amount = 0;
                let total_keep_amount = 0;
                let total_credit = 0;
                list.forEach(item => {
                    dataExport.list.push({
                        invoice_code: item.code || '',
                        creator: item.creator && item.creator.username ? item.creator.username : '',
                        payment_method: item.debit_info && item.debit_info.payment_method ? Helper.convertPaymentMethod(item.debit_info.payment_method) : "",
                        user_username: item.user && item.user.username ? item.user.username : '',
                        user_name: item.user ? (item.user.last_name ? item.user.last_name + " " : "") + (item.user.first_name ? item.user.first_name : "") : "",
                        total_credit: item.totalCredit || 0,
                        created_time: item.created_time ? item.created_time : "",
                        note: item.note || "",
                        keep_amount: item.keep_draw_money && item.keep_draw_money.keep_amount ? item.keep_draw_money.keep_amount : 0,
                        return_amount: item.keep_draw_money && item.keep_draw_money.return_amount ? item.keep_draw_money.return_amount : 0,
                        draw_type: item.keep_draw_money && item.keep_draw_money.rate && item.keep_draw_money.rate.draw_type ? Helper.convertDrawType(item.keep_draw_money.rate.draw_type) : '',
                        draw_value: item.keep_draw_money && item.keep_draw_money.rate && item.keep_draw_money.rate.draw_value ? item.keep_draw_money.rate.draw_value : 0
                    })
                    total_return_amount += item.keep_draw_money && item.keep_draw_money.return_amount ? item.keep_draw_money.return_amount : 0;
                    total_keep_amount += item.keep_draw_money && item.keep_draw_money.keep_amount ? item.keep_draw_money.keep_amount : 0;
                    total_credit += item.totalCredit;
                    // total_payment += invoicePayment.indexOf(item.invoiceType)  !== -1 ? item.totalCredit : 0;
                    // total_refund += invoiceRefund.indexOf(item.invoiceType) !== -1 ? item.totalCredit : 0;
                    // total_cash_in += invoiceCashIn.indexOf(item.invoiceType) !== -1 ? item.totalCredit : 0;
                })
                dataExport.total_return_amount = total_return_amount ? total_return_amount.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                dataExport.total_keep_amount = total_keep_amount ? total_keep_amount.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;
                dataExport.total_credit = total_credit ? total_credit.toLocaleString(undefined, { maximumFractionDigits: 0 }) : 0;

                res.setHeader('Content-Type', 'application/vnd.ms-excel');
                res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                return request({ url: url, method: 'POST', body: { template: "WITHDRAW", data: dataExport }, timeout: 240000, json: true }).pipe(res);
            } else if (query.export == "pdf") {
                let route = "/pdf?";
                let listExport = [];
                let now = new Date().getTime();
                let total_credit = 0;
                list.forEach(item => {
                    listExport.push({
                        creator_username: item.creator ? item.creator.username : "",
                        creator_name: item.creator ? `${item.creator.last_name} ${item.creator.first_name}` : '',
                        credit: item.totalCredit ? Helper.ConvertCurrency(item.totalCredit) : 0,
                        number_of_invoice: item.totalInvoice ? Helper.ConvertCurrency(item.totalInvoice) : 0,
                    })
                    total_credit += item.totalCredit || 0;
                })

                var bodyData = {
                    template: "WITHDRAW",
                    data: {
                        from: moment(query.from).format('DD/MM/YYYY HH:mm:ss'),
                        to: moment(query.to).format('DD/MM/YYYY HH:mm:ss'),
                        "day": moment(now).dates(),
                        "month": moment(now).month() + 1,
                        "year": moment(new Date()).year(),
                        "total_credit": total_credit ? Helper.ConvertCurrency(total_credit) : 0,
                        list: listExport
                    }
                };

                return request({ url: Constant.SERVER_REPORT + route, method: "POST", body: bodyData, json: true }).pipe(res);
            }

            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }
    /**
     * @name ReportCashier
     * @param req.query
     * @param query.from DD/MM/YYYY
     * @param query.to DD/MM/YYYY
     * @param query.group MongoID
     * @param query.creator MongoID 
     */
    this.ReportCashier = async (req, res, next) => {
        try {
            let query = req.query || {};

            let topupReport = await ReportService.ReportTopup(query)
            let withdrawReport = await ReportService.ReportWithdraw(query)
            let topupAndWithdraw = topupReport.concat(withdrawReport)
            let resp = []
            topupAndWithdraw.forEach(i => {
                let topup = null;
                let withdraw = null
                if (i.payment == 'topup'){
                    topup = {
                        cash: i.cash,
                        atm: i.atm,
                        visa: i.visa_master,
                    }

                    withdraw = {
                        cash: 0,
                        atm: 0,
                        visa: 0,
                    }
                } 
                else{
                    withdraw = {
                        cash: i.cash,
                        atm: i.atm,
                        visa: i.visa_master,
                    }

                    topup = {
                        cash: 0,
                        atm: 0,
                        visa: 0,
                    }

                }
                

                let exist = resp.find((e,index) => e.cashier == i._id)
                if (!exist) {
                    let item = {
                        cashier: i._id
                    }
                    if (topup)
                        item.topup = topup
                    

                    if (withdraw)
                        item.withdraw = withdraw
                    resp.push(item)
                } else {
                    if (i.payment == 'topup')
                    exist.topup = topup

                    if (i.payment == 'withdraw')
                    exist.withdraw = withdraw
                }
            })

            resp = resp.map(i=>{
                if (i.topup && i.withdraw){
                    i.total = {
                        cash : i.topup.cash - i.withdraw.cash,
                        atm : i.topup.atm - i.withdraw.atm ,
                        visa : i.topup.visa - i.withdraw.visa 
                    }
                }else if (i.topup){
                    i.total = i.topup
                }else{
                    i.total = {
                        cash : 0 - i.withdraw.cash,
                        atm : 0 - i.withdraw.atm ,
                        visa : 0 - i.withdraw.visa 
                    }
                }
               
                return i
            })

            Helper.successHandler(res,true,200,resp)

            // let dataMock = [
            //     {
            //         cashier : 'cashier01',
            //         topup : {
            //             cash : 10000,
            //             atm : 10000,
            //             visa : 10000
            //         },
            //         withdraw : {
            //             cash : 10000,
            //             atm : 10000,
            //             visa : 10000
            //         },
            //         total : {
            //             cash : 10000,
            //             atm : 10000,
            //             visa : 10000
            //         }
            //     }
            // ]


        } catch (ex) {
            console.error(ex)
        }
    },
    this.DetailCashier = async (req,res,next) =>{
        try{
            let query = req.query || {};
            if (!query.creator && !query.creator_username) return Helper.successHandler(res,false,403,{},ErrUtil.GetERR('InvalidFormat','vi','Bạn phải chọn user'))
            let listTopup = await ReportService.DetailTopup(query);
            let listWithdraw = await ReportService.DetailWithdraw(query)
            return Helper.successHandler(res,true,200,{
                topup : listTopup,
                withdraw : listWithdraw
            })
        }catch(ex){
            console.error(ex);
        }
    },
    this.ReportAllInvCashier = async(req,res,next)=>{
        try{
            let query = req.query;
            if (!query.from && !query.to) return Helper.successHandler(res,false,403,{},ErrUtil.GetERR('InvalidFormat','vi','Bạn phải chọn ngày'));

            let list = await ReportService.ReportInvTopupAndWithdraw(query);
            if (query.excel){
                let dataExport = { from: moment(query.from).format('DD/MM/YYYY HH:mm'), to:  moment(query.to).format('DD/MM/YYYY HH:mm'), list: [] };
                list.forEach(i =>{
                    dataExport.list.push({
                        inv_code : i.code,
                        cus_username : i.user.username,
                        cus_name : `${i.user.last_name} ${i.user.first_name}`,
                        topup_amount : i.payment == 'topup' ? i.total : 0 ,
                        withdraw_amount : i.payment == 'withdraw' ? i.total : 0 ,
                        type : ViNameTypeTopupAndWithdraw(i.type,i.payment),
                        payment : i.payment == 'topup' ? 'Nạp tiền' : 'Rút tiền',
                        cashier : i.cashier.username,
                        created_time : moment(i.create_time).format('DD/MM/YYYY HH:mm')
                    })
                })
                let bodyData = { template: 'EXCEL_INV_CASHIER', data: dataExport };
   
     
                return ExportUtil.Export(ExportUtil.Enum.EXCEL_JSREPORT,bodyData).pipe(res)
            }else
                Helper.successHandler(res,true,200,{ list : list })
        }catch(ex){
            console.error(ex)
        }
    },
    this.ReportOutHospital = async(req,res,next)=>{
        try{
            let query = req.query || {};
            let data = await ReportService.ReportOutHospital(query)
            Helper.successHandler(res,true,200,{
                list : data.list,
                count : data.report.count,
                report : data.report
            })
        }catch(ex){
            console.error(ex)
            Helper.successHandler(res,false,201,{},ErrUtil('ProblemData','vi'))
        }
    }
}
/**
 * @name ViNameTypeTopupAndWithdraw
 * @param {String} type ex: cash ,atm , visa_master
 * @param {String} payment topup,withdraw
 */
function ViNameTypeTopupAndWithdraw(type,payment) {
    if (payment == 'topup'){
        switch (type.toUpperCase()){
            case 'CASH':
            case 'IN_CASH':
                return 'Tiền mặt';
            case 'ATM':
                return 'ATM';
            case 'VISA/MASTER':
                return 'VISA-Master'
        }
    }else if (payment == 'withdraw'){
        switch (type.toUpperCase()){
            case 'CASH':
            case 'IN_CASH':
                return 'Tiền mặt';
            case 'ATM':
                return 'ATM';
            case 'VISA/MASTER':
                return 'VISA-Master'
        }
    }
}

function ExportExam(query, condition, export_type, res) {
    //if(){
    return ReportService
        .GetSqlExaminationExport(condition, query)
        .then((sql) => {
            return OrderModel.Model.aggregate(sql).then((records) => {
                z
                let now = moment().format("DD/MM/YYYY hh:mm");
                let dataExport = {};
                dataExport['date'] = now;
                dataExport['date_from'] = query.from ? moment(query.from).format("DD/MM/YYYY hh:mm") : now;
                dataExport['date_to'] = query.to ? moment(query.to).format("DD/MM/YYYY hh:mm") : now;;
                dataExport['total'] = 0;
                dataExport['count_service'] = 0;
                dataExport['list'] = [];

                for (let i = 0; i < records.length; i++) {
                    let item = records[i];
                    dataExport.total += item.service.normal_price;
                    dataExport.count_service++;

                    let data = {};
                    data['seq'] = dataExport.list.length + 1;
                    data['patient_code'] = item.patient_code || '';
                    data['oh_price'] = item.service.normal_price;
                    data['his_price'] = item.service.his_price;
                    data['amount'] = item.service.normal_price;
                    data['name'] = item.profile ? item.profile.name : (item.user.first_name + item.user.last_name);
                    data['phone'] = item.profile ? item.profile.phone : item.user.username;
                    data['sex'] = item.profile ? (item.profile.sex == 'male' ? 'Nam' : 'Nữ') : (item.user.sex == 1 ? 'Nam' : 'Nữ');
                    data['exam_code'] = item.exam_code || '';
                    data['service'] = item.service.vi_name;
                    data['order_code'] = item.order_code;
                    data['confirm'] = item.user_confirm.username;
                    data['confirm_time'] = moment(item.service.confirm_time).format("DD/MM/YYYY hh:mm"
                    );

                    dataExport['list'].push(data);
                }

                //return dataExport;

                let route = "/pdf?";
                let template = "exam_pdf";

                if (export_type == 'excel') {
                    route = "/excel?";
                    template = "oh_order_excel_2";
                    res.setHeader("Content-Type", "application/vnd.ms-excel");
                    res.setHeader(
                        "Content-disposition",
                        "attachment; filename=response.xlsx"
                    );
                }

                let bodyData = {
                    template: template,
                    data: dataExport
                };

                console.log("======== BODY DATA =======");
                console.log(JSON.stringify(bodyData));


                return request({
                    url: Constant.SERVER_REPORT + route,
                    method: "POST",
                    body: bodyData,
                    json: true
                }).pipe(res);
            })
        });
    //}
}

function checkInvPayment(invoiceType) {
    return CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_PAYMENT_LIST").indexOf(invoiceType) !== -1;
}

function SumRecord(report, itemType) {
    return report.reduce((a, b) => a + (b.invoiceType === itemType ? 1 : 0), 0);
}

function getInvoiceRefund(invoice) {
    return new Promise(async function (relsove) {
        try {
            if (invoice) {
                let invoiceRefund = await InvoiceModel.Model.findOne({ _id: invoice.invoiceRefund })
                return relsove(invoiceRefund);
            }
            relsove();
        } catch (error) {
            LogDebug.error(ex);
        }
    });
}

async function ExportBalanceAccount(condition) {
    try {
        console.log("ExportBalanceAccount", condition)
        if (condition)
            var records = await AccountModel.Model.aggregate([
                {
                    $lookup: {
                        from: "users",
                        localField: "user",    // field in the orders collection
                        foreignField: "_id",  // field in the items collection
                        as: "user"
                    }
                },
                {
                    $unwind: { path: "$user" }
                },
                {
                    $match: condition
                },
                {
                    $lookup: {
                        from: "payment_his",
                        localField: "user._id",    // field in the orders collection
                        foreignField: "user",  // field in the items collection
                        as: "trans"
                    }
                },
                {
                    $project: {
                        'balance': 1,
                        'user.username': 1,
                        'user.first_name': 1,
                        'user.last_name': 1,
                        'user.sex': 1,
                        'user.creared_time': 1,
                        'trans': 1
                    }
                }
            ])

        console.log(' Success ')
        console.log(records)

        return records;
    } catch (ex) {
        console.error(ex);
        return false;
    }
}




// Exports
module.exports = new Report();