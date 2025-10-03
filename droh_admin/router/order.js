/**
 * Created by Admin on 6/13/2017.
 */
var express = require("express");
var router = express.Router();
var OrderController = require("../controllers/order");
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
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.route("/patient/:id").put(function(req, res) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false);
    Error.GetError("001", "Request invalid format");
    return;
  }

  OrderController.PatientUpdate(req, res);
});

router.route("/:id/status").put(function(req, res) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false);
    Error.GetError("001", "Request invalid format");
    return;
  }

  OrderController.UpdateStatus(req, res);
});

// Save Conlusion
router.get("/:id/conclusion", OrderController.GET_CONCLUSION);
router.put("/:id/conclusion", OrderController.SaveConlusionExam);

router.route("/page").get(OrderController.GetPageCount);

router.get("/examination/report", function(req, res, next) {
  OrderController.SearchReport(req, res, next);
});

router.get('/service/report', OrderController.ReportService)
router.get('/service/check-registed', OrderController.CheckServiceRegisted)
router.post('/service/check-his-registed', OrderController.CheckHisServicesRegisted);

router.get("/stat", OrderController.StatOrderStatus);
router.route("/")
  .get(OrderController.GetList)
  .post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError("001", "Request invalid format");
      return;
    }

    //OrderController.Create(req,res);
    OrderController.CreateV2(req, res, next);
  });

router.route("/ban-thuoc-qua-toa/").post(function(req, res, next) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false);
    Error.GetError("001", "Request invalid format");
    return;
  }

  OrderController.Create(req, res);
});
router.route("/:id/cancel").put(OrderController.CancelByAdmin)
router
  .route("/:id")
  .get(OrderController.FindOneByID)
  .post()
  .put(OrderController.UpdateByID);

router.route("/out-hospital/:id").put(OrderController.OutHospitalUpdateByID)


module.exports = router;