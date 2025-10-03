/**
 * Created by Admin on 5/13/2017.
 */
var express = require('express');
var router = express.Router();
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var NapasController = require('../controllers/napas');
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

router.route("/request").post(function (req,res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    NapasController.RequestNapasCashIn(req,res);
})

router.route("/return/:userid").get(NapasController.ReturnFromNapas)
router.route("/back").get(NapasController.BackFromNapas)

module.exports = router;
