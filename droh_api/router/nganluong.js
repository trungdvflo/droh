var express = require("express");
var nganluongCtrl = require("../controllers/nganluong");
var TokenSecuriy = require("../helper/token_security");
var router = express.Router();

router.use(function(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.get("/", nganluongCtrl.SuccessCash);
// router.get("/test", async (req, res, next) => {
//   var test = await nganLuongModel.Model.find();
//   res.send(test);
// });
module.exports = router;
