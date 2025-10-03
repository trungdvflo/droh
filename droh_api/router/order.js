/**
 * Created by Admin on 6/13/2017.
 */
var express = require("express");
var router = express.Router();
var OrderController = require("../controllers/order");

const RegisterAgain = require("../controllers/registerAgainOrderService");

var Helper = require("../helper/helper");
var Error = require("../helper/error");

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

router.use(function timeLog(req, res, next) {
  console.log("??hereee");
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.route("/patient/:id").put(function(req, res) {
  var body = Helper.RequestFormatBody(req, true);
  if (!body.result) {
    Helper.ResponseFormat(res, false);
    Error.GetError("001", "Request invalid format");
    return;
  }

  OrderController.PatientUpdate(req, res);
});

router.get("/price_register", OrderController.CheckRegister);
router.get("/v2/price_register", OrderController.CheckRegisterV2);
router.get("/check-his-registed", OrderController.CheckHisRegisted);

router
  .route("/")
  .get(OrderController.GetList)
  .post(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError("001", "Request invalid format");
      return;
    }

    OrderController.Create(req, res);
  });
router
  .route("/v2")
  .post(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError("001", "Request invalid format");
      return;
    }

    OrderController.CreateV2(req, res);
  });
router.post("/check-order-allow", OrderController.checkBeforeCreate);

router.put("/:id/promotion", function(req, res, next) {
  OrderController.ApplyPromotion(req, res);
});
router
  .route("/:id")
  .get(OrderController.FindOneByID)
  .put(OrderController.UpdateOrder);

router.patch("/:orderId", RegisterAgain);

module.exports = router;
