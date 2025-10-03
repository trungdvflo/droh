/**
 * Created by Admin on 3/24/2017.
 */
try{

var express = require('express');
var router = express.Router();
var FirebaseTokenController = require('../controllers/firebase_token');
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


router.route("/push-notification")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));

            return;
        }

        FirebaseTokenController.SendNotification(req,res);
    })

router.route("/phones/notification")
    .post(function (req,res) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
            return;
        }

        FirebaseTokenController.PushNotificationByListPhone(req,res);
    })

router.post("/notificationUpdate",function (req,res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
        return;
    }

    FirebaseTokenController.PushNotificationUpdateApp(req,res);
})

router.route("/phone/:phone")
    .get(FirebaseTokenController.FindByPhone)

router.post("/create-device-id",function (req,res) {
    Helper.ConsoleLog("hello")
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    FirebaseTokenController.CreateWithDeviceID(req,res)
})

router.route("/")
    .get(FirebaseTokenController.GetAll)
    .post(function (req,res,next) {
        Helper.ConsoleLog("hello")
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        FirebaseTokenController.Create(req,res)
    })
    .put()
    .delete();

router.route("/:id")
    .get()
    .post()
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        FirebaseTokenController.UpdateByID(req,res)
    })
    .delete(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        FirebaseTokenController.DeleteByID(req,res)

    })

}catch(ex){
    Helper.ConsoleLog(ex);
}

module.exports = router
