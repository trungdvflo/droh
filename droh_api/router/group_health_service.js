/**
 * Created by Admin on 6/28/2017.
 */
var express = require('express');
var router = express.Router();
var GroupHealthServiceController = require('../controllers/group_health_service');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var TokenSecuriy = require('../helper/token_security');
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



router.route("/export/json")
    .get(GroupHealthServiceController.ExportJson)

router.route("/")
    .get(GroupHealthServiceController.GetList)
    .post(function (req,res,next) {

    })

router.route("/:id")
    .get(GroupHealthServiceController.FindOneByID)
    .put(function (req,res,next) {
    })

module.exports = router;