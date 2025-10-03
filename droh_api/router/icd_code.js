/**
 * Created by Admin on 6/28/2017.
 */
var express = require('express');
var router = express.Router();
var IcdController = require('../controllers/icd_code');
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


router.route("/find")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},   Error.GetError("001","Request invalid format"));
            return;
        }

        IcdController.FindByKey(req,res);
    })

router.route("/")
.get(IcdController.GetAll)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},   Error.GetError("001","Request invalid format"));
            return;
        }

        IcdController.Create(req,res);
    })

router.route("/:id")
    .get(IcdController.FinOneByID)
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},   Error.GetError("001","Request invalid format"));
            return;
        }

        IcdController.UpdateByID(req,res);
    })
    .delete(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},   Error.GetError("001","Request invalid format"));
            return;
        }

        IcdController.DeleteByID(req,res);
    })

module.exports = router;