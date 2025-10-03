/**
 * Created by Admin on 5/8/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var RateController = require('../controllers/rate');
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
    };

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });
    
    router.route("/phone")
        .get()
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            RateController.RateUserByPhone(req,res);
        })

    router.route("/user/:id")
        .get(RateController.FindOneByUserID)
        .post()
        .put()
        .delete()

    router.route("/")
        .get(RateController.GetAll)
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            RateController.RateUserByUserID(req,res);
        })
        .put()
        .delete()

    router.route("/:id")
        .get(RateController.FindOneByID)
        .post()
        .put()
        .delete()

    module.exports = router;
}catch (ex){
    Helper.ConsoleLog(ex);
}