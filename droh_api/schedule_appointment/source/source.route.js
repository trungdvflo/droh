var express = require("express");
var Helper = require("../../helper/helper");
var router = express.Router();
var scheduleConst = require("../schedule.const");
var SourceService = require("./source.service");
var PaymentService = require("../payment/payment.service");

router.get("/", async function(req, res, next) {
  const forThuHo = typeof req.query.thu_ho === "string" && req.query.thu_ho === "true" ? true : false;
  var list = await SourceService.List();
  if (forThuHo) {
    list = list.filter(item => item.thuho_active);
  } else {
    list = list.filter(item => item.active);
    var payment = await PaymentService.List("hong_duc");
    list.forEach(async (item, index) => {
      if (item.show_pay_in_hos) {
        item.payment = payment;
      }
    });
  }
  Helper.successHandler(res, true, 200, { list: list });
});

module.exports = router;
