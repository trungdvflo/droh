/**
 * Created by Admin on 4/19/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var RoomController = require('../controllers/room_list');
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



router.post("/check-update",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    RoomController.CheckUpdateMessenger(req,res)
})

router.post("/close",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    RoomController.CloseRoom(req,res)
})

router.route("/")
    .get(RoomController.GetAll)
    .post()
    .put()
    .delete()

router.route("/:id")
    .get(RoomController.FindOneByID)
    .post()
    .put()
    .delete()

module.exports = router;