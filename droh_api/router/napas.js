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

router.route("/return/:userid").get(NapasController.ReturnFromNapas)
router.route("/back").get(NapasController.BackFromNapas)

router.use(function timeLog(req, res, next) {
    var currentDate = new Date(Helper.GetCurrentDate())
    Helper.ConsoleLog(currentDate.getTime());
    Helper.ConsoleLog(req.method);
    Helper.ConsoleLog(req.url.toString().toLowerCase());
    Helper.ConsoleLog(req.headers.token);
    var token = req.headers.token === undefined ? "" : req.headers.token;
    var OHToken = req.headers.oh_token;
    if (tokenCheck) {
        if (OHToken){
            TokenSecuriy.VerifyToken(OHToken,function(err,result){
                if (err){
                    console.log(err);
                    if ((req.url.toString().toUpperCase() == "/USERS" && req.method.toString() == "POST")
                    || (req.url.toString().toUpperCase() == "/USERS/LOGIN" && req.method.toString() == "POST")
                    || req.url.toString().toUpperCase().indexOf("/VERIFY") > -1
                    || (req.url.toString().toUpperCase() == "/users/doctor" && req.method.toString() == "POST")
                    || (req.url.toString().toUpperCase() == "/users/patient" && req.method.toString() == "POST")) {
                    next();
                    } else {
                       Helper.ResponseFormat(res, false, {}, Error.GetError("007", "Token invalid or expire")) 
                    }
                return;
                }

                next();
            })
        }else {
            TokenSecuriy.CheckToken(token, function (result) {
                if (result.status == true) {
                    next();
                } else {
                    if ((req.url.toString().toUpperCase() == "/USERS" && req.method.toString() == "POST")
                        || (req.url.toString().toUpperCase() == "/USERS/LOGIN" && req.method.toString() == "POST")
                        || req.url.toString().toUpperCase().indexOf("/VERIFY") > -1
                        || (req.url.toString().toUpperCase() == "/users/doctor" && req.method.toString() == "POST")
                        || (req.url.toString().toUpperCase() == "/users/patient" && req.method.toString() == "POST")) {
                        next();
                    } else {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("007", "Token invalid or expire"))
                    }
                }
            })
        }
        
    } else {
        next()
    }
});



router.route("/request").post(function (req,res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    NapasController.RequestNapasCashIn(req,res);
})



module.exports = router;
