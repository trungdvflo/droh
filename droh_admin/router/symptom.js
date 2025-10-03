/**
 * Created by Admin on 5/29/2017.
 */
try {
    var express = require('express')
    var router = express.Router()
    var SymptomController = require('../controllers/symptom')
    var Helper = require('../helper/helper')
    var Error = require('../helper/error')

    var TokenSecuriy = require('../helper/token_security')
// config file
    var nconf = require('nconf')
    nconf.argv()
        .env()
        .file({file: appRoot + '/config/config.json'})

    var tokenCheck = false;
    if (nconf.get("token_check")) {
        if (nconf.get("token_check") == 1) {
            tokenCheck = true;
        }
    }

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next)
    });

    router.route("/search")
        .post(SymptomController.GetListAndCount)

    router.route("/")
        .post(function (req, res, next) {
            var body = Helper.RequestFormatBody(req)
            if (!body.result) {
                Helper.ResponseFormat(res, false)
                Error.GetError("001", "Request invalid format")
                return
            }
            SymptomController.Create(req, res)
        })

    router.route("/:id")
        .get(SymptomController.FindOneByID)

    module.exports = router
}catch (ex){
    Helper.ConsoleLog(ex)
}
