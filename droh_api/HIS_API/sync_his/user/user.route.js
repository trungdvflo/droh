const express        = require("express");
const router         = express.Router();
const TokenSecurity  = require("../../../helper/token_security");
const UserController = require("./user.controller");
const Helper         = require("../../../helper/helper");

router.use(function(req, res, next) {
  TokenSecurity.CheckTokenRequest(req, res, next);
});

router.post("/create-user-from-his", UserController.CreateUserFromHis);
router.get("/get-list-profile", UserController.GetListProfileV2);
router.get("/get-profile/:id", UserController.GetProfileV2);
router.get("/v3/get-profile/:id", UserController.GetProfileV3);
router.get("/check-view-ba/:id", UserController.CheckViewBenhAn);
router.get("/list-examination", UserController.ExaminationListV2);
router.get("/get-profile/:id/:patient_code", UserController.GetProfile);
module.exports = router;