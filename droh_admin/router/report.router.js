'use strict'
const express = require('express');
const router  = express.Router();
const ReportController = require('../controllers/report.controller');
const Helper  = require('../helper/helper');
const Error   = require('../helper/error');

/** Balance User Router**/
router.route("/user").get(ReportController.ReportAccountBalanceList);

/** Balance User Router**/
router.route("/user/list").get(ReportController.GetUserBalanceList);
router.route("/user/page").get(ReportController.GetUserBalancePageCount);

/** Examination Report **/
router.route("/examination/list").get(ReportController.ReportNewExaminationList);
router.route("/examination/total").get(ReportController.ReportNewExaminationTotal);

/** Out Hospital Report **/
router.route("/out-hospital/list").get(ReportController.ReportOutHospitalList);
router.route("/out-hospital/total").get(ReportController.ReportOutHospitalTotal);

/** Order Status Report **/
router.route("/order-status/list").get(ReportController.ReportOrderStatus);
/** Promotion Report **/
router.route("/promotion/list").get(ReportController.ReportPromotionList);
/** Cod Report **/
router.route("/cod/list").get(ReportController.ReportCodList);
/** Accounting Report **/
router.route("/accounting/list").get(ReportController.ReportAccountingList);
/** Voice Otp Report **/
router.route("/voice-otp/list").get(ReportController.ReportVoiceOtpList);
/** Prescription Report **/
router.route("/prescription/list").get(ReportController.ReportPrescriptionList);
/** Urbox Report **/
router.route("/urbox/list").get(ReportController.ReportUrboxList);
/** Schedule Appointment Report **/
router.route("/schedule-appointment/list").get(ReportController.ReportScheduleAppointmentNewList);
/** Takeblood Report **/
router.route("/takeblood/list").get(ReportController.ReportTakeBloodList);
/** Overall Invoice Report **/
router.route("/overall/invoice").get(ReportController.ReportInvoiceAll);
/** Overall Schedule Appointment Report **/
router.route("/overall/schedule-appointment").get(ReportController.ReportScheduleAppointmentAll);
/** Overall Order Report All **/
router.route("/overall/order").get(ReportController.ReportOrderAll);
/** Overall Order Report Daily **/
router.route("/overall/order-daily-month").get(ReportController.ReportOrderDailyMonth);
/** Overall Invoice Report **/
router.route("/overall/invoce-daily-month").get(ReportController.ReportInvoiceDailyMonth);
/** Overall Invoice Report Daily Month**/
router.route("/overall/schedule-appointment-daily-month").get(ReportController.ReportScheduleAppointmentDailyMonth);
/** Overall Schedule Appointment Report **/
router.route("/cashier-topup-report").get(ReportController.CashierTopupReport);
/** Created User Report **/
router.get('/report-created-user',ReportController.GetUserInstalled);
/** Created User Report daily-month**/
router.get('/report-created-user/daily-month',ReportController.GetUserInstalledDailyMonth);
/** Created Cod General Report**/
router.get('/cod-general-report',ReportController.CodGeneralReport);
/** Created Cod General Report**/
router.get('/cod-general-droh-report',ReportController.CodGeneralDrohReport);
/** Get report inv out hospital */
router.get('/out-hospital',ReportController.ReportOutHospital)

/** Created User Report daily-month**/
router.get('/report-debit',ReportController.ReportDebit);
/** Cashier report */
router.get('/cashier-report',ReportController.ReportCashier)
router.get('/cashier-detail',ReportController.DetailCashier)
router.get('/cashier-export-excel',ReportController.ReportAllInvCashier)
/** Schedule Appointment Report **/
// router.route("/chat/list").get(ReportController.Chat);

/** EXPORT **/
router.route('/export_excel').get(ReportController.ExportExcel)
module.exports = router;