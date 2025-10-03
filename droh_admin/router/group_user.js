
try {
    var express = require('express');
    var router = express.Router();
    var GroupUserController = require('../controllers/group_user');
    var Helper = require('../helper/helper');
    var Error = require('../helper/error');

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
    }
    ;

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });

    router.route("/search")
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            GroupUserController.GetGroupByType(req,res);
        })

    router.route("/")
        .get(GroupUserController.GetAll)
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            GroupUserController.Create(req,res);
        })

    router.route("/:id/access/:role")
        .put(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false,Error.GetError("001","Request invalid format"));
                return;
            }

            GroupUserController.AccessRoleByID(req,res);
        })

    router.route("/:id")
        .get(GroupUserController.FindOneByID)
        .put(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }
            GroupUserController.UpdateByID(req,res);
        })
}catch (ex){
    Helper.ConsoleLog(ex);
}
module.exports = router;