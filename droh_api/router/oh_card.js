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

router.route("/lotNumber")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        OHCardController.CreateByLotNumber(req,res);
    })

router.route("/cashIn")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false,{},Error.GetError("001", "Request invalid format"));
            return;
        }

        OHCardController.CashInByOHCard(req,res);
    })

router.route("/")
.get(OHCardController.GetList)

module.exports = router