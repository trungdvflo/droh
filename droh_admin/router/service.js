
/**
 * Created by Admin on 3/20/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var ServiceController = require('../controllers/service');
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

    router.get('/v1/list',function(req,res){
        ServiceController.ListV1(req,res);
    })

    router.get('/v2/list',function(req,res){
        ServiceController.ListV2(req,res);
    })

     router.get('/v3/list',function(req,res){
        ServiceController.ListV3(req,res);
    })

    router.route("/v2/:id")
        .get(ServiceController.FindOneByIDV2)
        .post()
        .put(ServiceController.Update)
        .delete()

    router.route("/find")
        .get()
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            ServiceController.SearchByKeyword(req,res);
        })
        .put()
        .delete()


    router.route("/code")
        .get(ServiceController.SearchByCode)

    router.route("/group")
        .get(ServiceController.GetAllGroupService)
        .post()
        .put()
        .delete()


    router.route("/")
        .get(ServiceController.GetAll)
        .post()
        .put()
        .delete()

    router.route("/:id")
        .get(ServiceController.FindOneByID)
        .post()
        .put()
        .delete()

    router.route("/group/:id")
        .get(ServiceController.FindServiceByGroupID)
        .post()
        .put()
        .delete()

    module.exports = router;
}catch (ex){
    Helper.ConsoleLog(ex);
}