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

router.use( TokenSecuriy.CheckTokenRequest )

router.post("/page-count", (req, res) => {
    var body = Helper.RequestFormatBody(req)
    if (!body.result){
        Helper.ResponseFormat(res, false)
        return Error.GetError("001")
    }
    CallHistoryController.GetPageCountByOption(req,res)
})

router.post("/find", CallHistoryController.FindByOption)
router.get("/count", CallHistoryController.Count)
router.post("/print", CallHistoryController.Print)
router.post("/export", CallHistoryController.Export)
router.get("/test", CallHistoryController.GetTest)
router.get("/doctor/top", CallHistoryController.GetTop5DoctorHaveManyCall)
router.get("/stat", CallHistoryController.StatCallHistoryByDayMonthYear)
router.get("/", CallHistoryController.GetAll)

//router.route("/print").get(CallHistoryController.GetAll)
router.get("/:id", CallHistoryController.FindOneByID)

module.exports = router