/**
 * Created by Admin on 6/13/2017.
 */
var express = require('express');
var router = express.Router();
var OHCardController = require('../controllers/oh_card');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;
if (nconf.get("token_check")) {
    if (nconf.get("token_check") == 1) {
        tokenCheck = true;
    }
}

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route("/lotNumber")
    .get()
    .post((req,res,next) => {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001");
            return;
        }
        OHCardController.CreateByLotNumber(req,res);
    })

router.route("/lotNumber/:lot_number")
    .get(OHCardController.FindByLotNumber)

router.route("/cashIn")
    .post( (req,res,next) => {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false,{},Error.GetError("001"));
            return;
        }
        OHCardController.CashInByOHCard(req,res);
    })

router.get('/serial/:serial',OHCardController.GetSerial)
router.route("/").get(OHCardController.GetListAndCount)
router.route("/search").post(OHCardController.GetListAndCount)
router.route("/print").post(OHCardController.GetListAndPrint)
router.route("/export-excel").post(OHCardController.ExportExcel)

module.exports = router