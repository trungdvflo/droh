const express = require("express");
const router = express.Router();
const TokenSecuriy = require("../helper/token_security");
const BaoLiXiCtrl = require("./baolixi.controller");
const LoiChucCtrl = require("./loichuc.controller");
const LichSuCtrl = require("./lixihistory.controller");
const DichVuCtrl = require("./dichvu.controller");

router.use(function(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

// BAO LI XI
router
  .get("/envelope/list", BaoLiXiCtrl.list)
  .get("/envelope/:envolopeId", BaoLiXiCtrl.detail)
  .post("/envelope", BaoLiXiCtrl.addNew);

// LOI CHUC
router.get("/wishes/list", LoiChucCtrl.list);

// LICH SU
router
  .get("/history/list", LichSuCtrl.list)
  .get("/history/owner-list", LichSuCtrl.ownerList)
  .get("/history/receiver-list", LichSuCtrl.receiverList)
  .get("/history/check-all", LichSuCtrl.checkAll)
  .get("/history/:historyId", LichSuCtrl.detail);

// TU THIEN
router.post("/foundation", LichSuCtrl.deposit);

// TANG LI XI
router.post("/", LichSuCtrl.addNew);

// DICH VU
router
  .get("/service", DichVuCtrl.list)
  .get("/service/:serviceId", DichVuCtrl.detail)
  .get("/service/use/:historyId", DichVuCtrl.useService);

module.exports = router;
