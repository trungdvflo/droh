/**
 * Created by Admin on 6/21/2017.
 */
try{
    var express = require('express');
    var router = express.Router();
    var Helper = require('../helper/helper');
    var Error = require('../helper/error');
    var MessengerController = require('../controllers/messenger');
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
    };

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });
    

    router.post("/history", function (req, res, next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        MessengerController.FindListRoomAndMessageByUserID(req, res);
    })

    router.post("/count-unread",function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        MessengerController.CountMessageUnReadByUserID(req, res);
    })

    router.post("/room", function (req, res, next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        MessengerController.FindMessengerByRoomID(req, res);
    })

    router.delete("/room",async function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        await MessengerController.DeleteMessageByRoomIDV2(req, res);
    })
    module.exports = router;
}catch (ex){
    console.log(ex);
}