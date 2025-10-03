/**
 * Created by Admin on 6/13/2017.
 */
var express = require('express');
var router = express.Router();
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var NewController = require('../controllers/new');

var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route("/export")
.get(NewController.Export_JSON);

router.route("/")
.get(NewController.GetList)
.post(function(req,res,next){
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
        Helper.ResponseFormat(res, false,{},Error.GetError("001", "Request invalid format")); 
        return;
    }
    
    NewController.Create(req,res);
})

router.route("/:id")
.get(NewController.FindByID)
.put(function(req,res,next){
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
        Helper.ResponseFormat(res, false,{},Error.GetError("001", "Request invalid format")); 
        return;
    }
    
    NewController.UpdateByID(req,res);
})
/*router.route("/")
    .get(OrderController.GetList)
    .post(function (req,res) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        OrderController.Create(req,res);
    })


router.route("/:id")
    .get(OrderController.FindOneByID)
    .post()
*/


module.exports = router