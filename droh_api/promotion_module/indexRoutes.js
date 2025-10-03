try {
  var express = require("express");
  var router = express.Router();
  var promotionRoute = require("./promotion/promotionRouter");

  var TokenSecuriy = require("../helper/token_security");

  var voucherRoute = require("./voucher/voucherRoute");

  var PointRoute = require("./point/pointRoute");

  var ExchangeRoute = require("./exchange/exchangeRoute");

  const voucherTypeRoute = require("./voucher/voucherTypeRoute");

  var ExaminationDiscountPolicyRoute = require("./service_discount_policy/index")
    .router;

  router.use(function(req, res, next) {
    console.log("=============== REQUEST =================");
    console.log(req.method);
    console.log(req.originalUrl);
    console.log(req.headers);
    console.log(req.params);
    console.log(req.body);
    console.log("=============== END REQUEST =================");
    TokenSecuriy.CheckTokenRequest(req, res, next);
  });

  router.use("/pointAccount", PointRoute);

  router.use("/promotion", promotionRoute);

  router.use("/voucher", voucherRoute);
  router.use("/voucher-type", voucherTypeRoute);
  router.use("/exchange", ExchangeRoute);
  router.use("/examination_discount", ExaminationDiscountPolicyRoute);
} catch (ex) {
  console.log(ex);
}
module.exports = router;
