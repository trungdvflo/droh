/**
 * Created by Admin on 3/15/2017.
 */
var express = require('express');
var router = express.Router();
var VerifyCodeController = require('../controllers/verify_code');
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


router.post("/reset-password",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    VerifyCodeController.CreatePinResetPas(req,res);
})

router.post('/doctor',function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    req.query.type = 2;
    VerifyCodeController.Create(req,res);
});

router.post('/patient',function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    req.query.type = 3;
    VerifyCodeController.Create(req,res);
});



router.post('/',function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }
    VerifyCodeController.Create(req,res);
});

router.post('/check', function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    VerifyCodeController.CheckVerifyCode(req,res);
});

router.post('/doctor/check', function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    req.query.user_type = 2;
    VerifyCodeController.CheckVerifyCode(req,res);
});

router.post('/patient/check', function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    req.query.user_type = 3;
    VerifyCodeController.CheckVerifyCode(req,res);
});

router.post('/checkResetPas',function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    VerifyCodeController.CheckVerifyResetPas(req,res);
})

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});


router.get("/",VerifyCodeController.GetAll);

module.exports = router;