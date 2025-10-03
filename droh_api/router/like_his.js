/**
 * Created by Admin on 4/29/2017.
 */
var express = require('express');
var router = express.Router();
var LikeHisController = require('../controllers/like_his');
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



router.route("/")
    .get(LikeHisController.GetAll)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        LikeHisController.Create(req,res);
    })
    .put()
    .delete()

router.route("/:id")
    .get()
    .post()
    .put()
    .delete()
module.exports = router;