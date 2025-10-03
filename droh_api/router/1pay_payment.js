/**
 * Created by Admin on 7/19/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var OnePayPaymentController = require('../controllers/1pay_payment');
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
    ;

    router.route("/")
        .post(function (req, res, next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result) {
                Helper.ResponseFormat(res, false);
                Error.GetError("001", "Request invalid format");
                return;
            }

            OnePayPaymentController.Create(req, res);
        })
}catch (ex){
    Helper.ConsoleLog(ex);
}
module.exports = router;