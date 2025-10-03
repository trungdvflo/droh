/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var SpecialityController = require('../controllers/speciality');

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



router.post("/find",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    SpecialityController.FindByOption(req,res);
})

router.route("/page-count")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        SpecialityController.GetPageCountByOption(req,res);
    })


router.route("/")
    .get(SpecialityController.GetAll)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        SpecialityController.Create(req,res);
    })
    .put()
    .delete();

router.route("/:id")
    .get(SpecialityController.FindOneByID)
    .post()
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        SpecialityController.UpdateByID(req,res);
    })
    .delete()


module.exports = router;