/**
 * Created by Admin on 4/22/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var DrugController = require('../controllers/drug');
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
    


    router.post("/find-proprietary-name",function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        DrugController.FindByProName(req,res)
    })

    router.post("/find-original-name",function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        DrugController.FindByOriginalName(req,res)
    })


    router.route("/code")
        .get(DrugController.FindByCode)

    router.route("/")
        .get(DrugController.GetAll)
        .post()
        .put()
        .delete()

    router.route("/:id")
        .get()
        .post()
        .put()
        .delete()

    module.exports = router;
}catch (ex){
    Helper.ConsoleLog(ex);
}