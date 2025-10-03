/**
 * Created by Admin on 6/13/2017.
 */
    var express = require('express');
    var router = express.Router();
    var OnlineDetectController = require('../controllers/online_detect');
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

    router.post("/get-doctor-online",OnlineDetectController.GetlistOnlineFromDB)
    router.route("/ping")
        .get()
        .post(function (req,res) {
            var body = Helper.RequestFormatBody(req,true);
            if (!body.result) {
                Helper.ResponseFormat(res, false);
                Error.GetError("001", "Request invalid format");
                return;
            }

            OnlineDetectController.PushDoctorOnlineIntoDB(req,res)
        })

module.exports = router