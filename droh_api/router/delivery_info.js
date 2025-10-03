/**
 * Created by Admin on 7/7/2017.
 */
var express = require('express');
var router = express.Router();
var DeliveryController = require('../controllers/delivery_info');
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



router.route("/find/prescription")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,Error.GetError("001","Request invalid format"));
            return;
        }

        DeliveryController.FindByPrescription(req,res);
    })

router.route("/order/:code")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,Error.GetError("001","Request invalid format"));
            return;
        }

        DeliveryController.UpdateByCode(req,res);
    })

router.route("/")
    .get(DeliveryController.GetAll)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,Error.GetError("001","Request invalid format"));
            return;
        }

        DeliveryController.Create(req,res);
    })

module.exports = router;