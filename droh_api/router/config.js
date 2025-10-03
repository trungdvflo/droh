/**
 * Created by Admin on 6/9/2017.
 */
var express = require('express');
var router = express.Router();
var ConfigController = require('../controllers/config');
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

router.route("/key/his")
    .get(ConfigController.HisRequestKey)


    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });
    
router.get("/version",ConfigController.GetVersionUpdate)


router.route("/reload")
    .get(ConfigController.ReloadConfig);

router.route("/")
    .get(ConfigController.GetConfig)

router.route("/")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        ConfigController.UpdateConfig(req,res);
    })
module.exports = router;