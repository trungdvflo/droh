/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var PaymentHisController = require('../controllers/payment_his');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;
if(nconf.get("token_check")){
    if (nconf.get("token_check") == 1){
        tokenCheck = true;
    }
};

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});
// Report User

// Report Service
router.route("/services/report/transaction/excel")
    .get(PaymentHisController.ExportExcelServicesByDateRange)

router.route("/services/report/transaction/paging")
    .get(PaymentHisController.CountPageServicesTransactionByDateRange)

router.route("/services/report/transaction")
    .get(PaymentHisController.ReportServicesTransactionByDateRange)

router.route("/services/report")
    .get(PaymentHisController.ReportServicesByDateRange)


// Report Revennue - Sale
router.route("/cash-in/report/transaction/excel")
    .get(PaymentHisController.ExportExcelCashInByDateRange)

router.route("/cash-in/report/transaction/paging")
    .get(PaymentHisController.CountPageCashInTransactionByDateRange)

router.route("/cash-in/report/transaction")
    .get(PaymentHisController.ReportCastInTransactionByDateRange)

router.route("/cash-in/report")
    .get(PaymentHisController.ReportCastInByDateRange)


router.route("/cash-in/total")
    .get(PaymentHisController.TotalCreditCashIn)

router.route("/cash-in/stat/inYear")
    .get(PaymentHisController.StatMonthInYear)

router.route("/cash-in/stat")
    .get(PaymentHisController.StatByDayMonthYear)

router.post("/find-by-user",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    PaymentHisController.FindByUserID(req,res)
})
// Report by per user
router.route("/user/:id/page")
    .get(PaymentHisController.CountPageByUserIDAndDateRange)

router.route("/user/:id/count")
    .get(PaymentHisController.TotalPaymentByUserIDAndDateRange)

router.route("/user/:id/export")
    .get(PaymentHisController.ExportExcelByUserIDAndDateRange);

router.route("/user/:id")
    .get(PaymentHisController.FindByUserAndDateRange)


router.route("/")
    .get(PaymentHisController.GetAll)
    .post()
    .put()
    .delete()

router.post("/:id/accountant-receive",function(req,res,next){
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
        return;
    }

    PaymentHisController.AccountCheckReceiveMoney(req,res);
})

router.route("/:id")
    .get(PaymentHisController.FindOneByID)
    .post()
    .put()
    .delete()

module.exports = router;