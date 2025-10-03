/**
 * Created by Admin on 5/6/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var CallHistoryController = require('../controllers/call_history');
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



router.post("/page-count",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    CallHistoryController.GetPageCountByOption(req,res);
})

router.post("/find",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    CallHistoryController.FindByOption(req,res);
})
router.get("/test",function (req,res,next) {
    CallHistoryController.GetTest(req,res)
})


router.route("/doctor/top")
    .get(CallHistoryController.GetTop5DoctorHaveManyCall)

router.route("/stat")
    .get(CallHistoryController.StatCallHistoryByDayMonthYear)
router.route("/")
    .get(CallHistoryController.GetAll)
    .post()
    .put()
    .delete()

router.route("/:id")
    .get(CallHistoryController.FindOneByID)
    .post()
    .put()
    .delete(CallHistoryController.DeletedByID)

module.exports = router;