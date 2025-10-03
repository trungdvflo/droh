/**
 * Created by Admin on 5/29/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var Helper = require('../helper/helper');
    var Error = require('../helper/error');
    var MedicalRecordController = require('../controllers/medical_record');
    var TokenSecuriy = require('../helper/token_security')
// config file
    var nconf = require('nconf');
    nconf.argv()
        .env()
        .file({file: appRoot + '/config/config.json'});

    var tokenCheck = false;
    if (nconf.get("token_check")) {
        if (nconf.get("token_check") == 1) {
            tokenCheck = true;
        }
    };

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });
    

    router.post("/find-user-id", function (req, res, next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        MedicalRecordController.FindNewRecordByUserID(req, res);
    })

    router.route("/")
        .get(MedicalRecordController.GetAll)
        .post(function (req, res, next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result) {
                Helper.ResponseFormat(res, false);
                Error.GetError("001", "Request invalid format");
                return;
            }

            MedicalRecordController.Create(req, res);
        })

    router.route("/:id")
        .get(MedicalRecordController.FindOneByID)


}catch (ex){
    Helper.ConsoleLog(ex);
}

module.exports = router;