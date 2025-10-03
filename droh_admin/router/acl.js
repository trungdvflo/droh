/**
 * Created by Admin on 3/15/2017.
 */
try {
  var express = require("express");
  var router = express.Router();
  var Helper = require("../helper/helper");
  var Error = require("../helper/error");

  var MainController = require("../controllers/acl");
  //var errorObj = require("../helper/error");

  var TokenSecuriy = require("../helper/token_security");
  // config file
  var nconf = require("nconf");
  nconf
    .argv()
    .env()
    .file({
      file: appRoot + "/config/config.json"
    });

  var tokenCheck = false;
  if (nconf.get("token_check")) {
    if (nconf.get("token_check") == 1) {
      tokenCheck = true;
    }
  }

  router.use((req, res, next) => {
    console.log("fadsoifaslfjasdlfkjasdlk");
    next();
  });

  //--------------------------------------------

  router.get("/permission/:alias", function(request, response) {
    MainController.getPermission(
      request, {
        id: request.cookies.user
      },
      response
    );
  });

  router.get("/permissions", function(request, response) {
    return MainController.getPermissions({
      id: request.cookies.user
    }, response);
  });

  router.post("/get-permissions-by-user", async function(request, response) {
    var user = {
      id: request.cookies.user
    };
    return await MainController.getPermissionByUser(user, request, response);
  });

  router.post("/update/:roleid/all", function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError("001", "Request invalid format");
      return;
    }
    MainController.toogleSelectAll(req, res);
  });

  router.post("/update/:roleid/:permissionid", MainController.toogleSelect);
} catch (ex) {
  console.log("acl has error ", ex.message);
}

module.exports = router;