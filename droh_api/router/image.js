/**
 * Created by Admin on 3/29/2017.
 */
var express = require('express');
var router = express.Router();
var ImageController = require('../controllers/image');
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


router.post("/create-image", async function(req,res){
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
        return;
    }

    return await ImageController.CreateImage(req,res);
})
//var multipartMiddleware = multipart();
router.route("/")
    .get(ImageController.GetAll)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        ImageController.Create(req,res);
    })
    .put()
    .delete()

router.route("/:id")
    .get(ImageController.FindOneByID)
    .post()
    .put()
    .delete(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        ImageController.DeleteByID(req,res);
    })

module.exports = router;