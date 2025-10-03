try {
  var express = require("express");
  var VoucherCtrl = require("./voucherController");
  var router = express.Router();

  /**
   * @name Voucher
   * @api Create - Delete - Get - Edit  VOUCHCER
   * @version 0.1
   * @author oh_token
   *
   */

  router
    .get("/", VoucherCtrl.GETTYPELIST)
    .get("/:id", VoucherCtrl.GETTYPEDETAIL)
    .post("/", VoucherCtrl.ADDNEWTYPE)
    .put("/:id", VoucherCtrl.UPDATEVOUCHERTYPE)
    .delete("/:id", VoucherCtrl.DELETEVOUCHERTYPE);
} catch (ex) {
  console.log(ex);
}

module.exports = router;
