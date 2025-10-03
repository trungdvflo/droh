/**
 * Created by Admin on 30/05/2019.
 */
var express = require("express");
var router = express.Router();
var BanThuocQuaToaCtrl = require("../../controllers/ban_thuoc_qua_toa");

var TokenSecuriy = require("../../helper/token_security");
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

router.post("/list", BanThuocQuaToaCtrl.GetDrugList);
router.get("/nearest-drug-store", BanThuocQuaToaCtrl.GetNearestDrugStore);
router.post("/save-to-temp", BanThuocQuaToaCtrl.SaveDrugToTemp);
router.get("/temp-detail/:id", BanThuocQuaToaCtrl.GetTempDetail);

module.exports = router;
