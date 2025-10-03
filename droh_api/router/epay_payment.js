var express = require("express");
var EPayController = require("../controllers/epay_payment");
var TokenSecuriy = require("../helper/token_security");
var router = express.Router();

router.use(function(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.get("/", EPayController.SuccessCash);
module.exports = router;
