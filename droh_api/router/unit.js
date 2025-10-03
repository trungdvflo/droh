
/**
 * Created by Admin on 3/20/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var UnitController = require('../controllers/unit');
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


    router.route("/find-by-drug-id")
        .get()
        .post(UnitController.GetAll)
        .put()
        .delete()


    router.route("/")
        .get(UnitController.GetAll)
        .post()
        .put()
        .delete()

    router.route("/:id")
        .get(UnitController.FindByID)
        .post()
        .put()
        .delete()

    module.exports = router;
}catch (ex){
    Helper.ConsoleLog(ex);
}