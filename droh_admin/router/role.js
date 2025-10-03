/**
 * Created by Admin on 5/19/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var RoleController = require('../controllers/role');
    var Helper = require('../helper/helper');
    var Error = require('../helper/error');

    var TokenSecuriy = require('../helper/token_security')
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

    router.route("/search").post(RoleController.search)
    router.route("/permissions").get(RoleController.getAllPermissions)
    router.route("/permissions/:id").get(RoleController.getPermissionByRole)
    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });

    router.route("/")
        .get(RoleController.GetAll)
        .post(RoleController.add)

    router.route("/:id")
        .get(RoleController.get)
        .delete(RoleController.remove)
        .put(RoleController.update)

}catch (ex){
    Helper.ConsoleLog(ex);
}
module.exports = router;
