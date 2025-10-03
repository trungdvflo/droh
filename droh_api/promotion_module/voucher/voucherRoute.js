try {
  var express = require("express");
  var VoucherCtrl = require("./voucherController");
  const { cacheForAllUser } = require("../../helper/redis_connect");
  var router = express.Router();

  /**
   * @name Voucher
   * @api Create - Delete - Get - Edit  VOUCHCER
   * @version 0.1
   * @author oh_token
   *
   */
  router
    .get("/mobile/summary", VoucherCtrl.MOBILE_SUMMARY)
    .get("/mobile/list", VoucherCtrl.MOBILE_LIST_V2)
    .get("/mobile/detail/:id", VoucherCtrl.MOBILE_DETAIL)
    // .get("/mobile/summary", cacheForAllUser, VoucherCtrl.MOBILE_SUMMARY)
    // .get("/mobile/list", cacheForAllUser, VoucherCtrl.MOBILE_LIST_V2)
    // .get("/mobile/detail/:id", cacheForAllUser, VoucherCtrl.MOBILE_DETAIL)
    .get("/mobile/lists", VoucherCtrl.MOBILE_LIST)
    // .get("/mobile/summary", VoucherCtrl.MOBILE_SUMMARY)
    // .get("/mobile/list", VoucherCtrl.MOBILE_LIST_V2)
    // .get("/mobile/lists", VoucherCtrl.MOBILE_LIST)
    // .get("/mobile/detail/:id", VoucherCtrl.MOBILE_DETAIL)
    .patch("/update", VoucherCtrl.PATCH)
    .get("/list", VoucherCtrl.GETLIST)
    .get("/:id", VoucherCtrl.DETAIL)
    /**
     * @name Mobile
     * @api GET List show mobile app
     */
    .delete("/:id", VoucherCtrl.DELETE);
} catch (ex) {
  console.log(ex);
}

module.exports = router;
