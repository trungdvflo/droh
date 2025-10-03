/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var AccountController = require('../controllers/account');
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

router.post("/cash-in",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    AccountController.CashIn(req,res)
})

router.post("/cash-out",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    AccountController.CashOut(req,res)
})

router.post("/check-balance",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    AccountController.CheckBalanceByUser(req,res)
})

router.post("/get-balance",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    AccountController.FindOneByUser(req,res)
})

router.route("/user/:id")
    .get(AccountController.GetAccountByUserID);

router.route("/user/balance-point/:id")
    .get(AccountController.GetBalancePointByUser);

router.get('/phone/:phone', AccountController.GetByPhone)
router.get('/withdraw/get-balance/:phone', AccountController.GetWithdrawBalanceByPhone)

router.get('/all-account-balance', AccountController.GetAllBalance);
router.get('/all-account-balance-daily-month', AccountController.GetAllBalanceDailyMonth)

router.route("/")
    .get(AccountController.GetAll)
    .post()
    .put()
    .delete()

router.route("/:id")
    .get(AccountController.FindOneByID)
    .post()
    .put()
    .delete()

module.exports = router;