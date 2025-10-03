/**
 * Created by Admin on 5/30/2017.
 */
var express = require('express');
var router = express.Router();
var DoctorTitleController = require('../controllers/doctor_title');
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

    DoctorTitleController.GetPageCountByOption(req,res);
})

router.post("/find",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    DoctorTitleController.FindByOption(req,res);
})

router.route("/")
.get(DoctorTitleController.GetAll)
.post(function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    DoctorTitleController.Create(req,res);
})


router.route("/:id")
.get(DoctorTitleController.FindOneByID)
.put(function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    DoctorTitleController.UpdateByID(req,res);
})
.delete(function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    DoctorTitleController.DeleteByID(req,res);
})

module.exports = router;