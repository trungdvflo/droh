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

router.route("/")
    .get(PaymentHisController.GetAll)
    .post()
    .put()
    .delete()

router.get("/:id/detail",function(req,res){
    console.log("hello workd")
    PaymentHisController.FindOneByIDV2(req,res)
})

router.route("/:id")
    .get(PaymentHisController.FindOneByID)
    .post()
    .put()
    .delete()

module.exports = router;