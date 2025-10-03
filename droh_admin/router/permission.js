/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var PermissionController = require('../controllers/permission');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var acl = require('../service/acl');
var common = require('../service/common');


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

router.get("/page/:page", PermissionController.getItemByPage);
router.route("/group/:id")
    .get(PermissionController.FindOneByGroupID)

router.route("/search").post(PermissionController.search)
router.route("/count").get(PermissionController.count)

router.route("/:id")
    .get(PermissionController.FindOneByID)
    .delete(PermissionController.remove)
    .put(PermissionController.update)
router.route("/")
    .get(PermissionController.GetAll)
    .post(PermissionController.add)
    
module.exports = router;