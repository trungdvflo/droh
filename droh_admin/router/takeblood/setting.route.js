'use strict'
const express           = require('express');
const router            = express.Router();
const {SettingController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router
  	.route("/")
  	.get(SettingController.GetDetail)
  	.post(SettingController.Update)

router.route("/service").post(SettingController.EditTakebloodService)
router.route("/list-skill").get(SettingController.GetListSkill)
router.route("/service/:id").get(SettingController.GetTakebloodServiceById)
module.exports = router;