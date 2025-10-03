const express         = require("express");
const router          = express.Router();
const TokenSecurity   = require("../../helper/token_security");
const BlockTimeController = require("./block_time.controller");

router
  	.route("/")
  	.get(BlockTimeController.ListV2);
router
	.route("/check-date")
	.get(BlockTimeController.CheckDate)

module.exports = router;