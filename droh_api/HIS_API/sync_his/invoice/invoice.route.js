const express                = require("express");
const router                 = express.Router();
const TokenSecurity          = require("../../../helper/token_security");
const InvoiceController = require("./invoice.controller");
const Helper                 = require("../../../helper/helper");

router.use(function(req, res, next) {
  TokenSecurity.CheckTokenRequest(req, res, next);
});

router.post("/sync-ngoai-tru", InvoiceController.SyncNgoaiTru)

module.exports = router;