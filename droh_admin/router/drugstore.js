/**
 * Created by Admin on 4/23/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
try {
  var express = require("express");
  var router = express.Router();
  var DrugStoreController = require("../controllers/drugstore");
  var Helper = require("../helper/helper");
  var Error = require("../helper/error");

  var TokenSecuriy = require("../helper/token_security");
  // config file
  var nconf = require("nconf");
  nconf.argv().env().file({ file: appRoot + "/config/config.json" });

  var tokenCheck = false;
  
  if (nconf.get("token_check")) { if (nconf.get("token_check") == 1) { tokenCheck = true; } }

  router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
  });

  router
    .route("/")
    .get(DrugStoreController.GetList)
    .post(function (req,res,next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result){
          Helper.ResponseFormat(res,false);
          Error.GetError("001","Request invalid format");
          return;
      }
  
      DrugStoreController.Create(req,res);
    });
    
  router.route("/page").get(DrugStoreController.GetPageCount)

  router.route("/:id")
    .get(DrugStoreController.FindOneByID)
    .put(DrugStoreController.UpdateByID);

  module.exports = router;
} catch (ex) {
  console.log(ex);
}
