const express         = require("express");
const router          = express.Router();
const TokenSecurity   = require("../../../helper/token_security");
const Controller 	  = require("./shipper.controller");

router.get("/location/:id", Controller.GetLocation);
router.get("/list-skill", Controller.ListSkill);
router.get("/:id/list-feedback", Controller.ListFeedback);
module.exports = router;