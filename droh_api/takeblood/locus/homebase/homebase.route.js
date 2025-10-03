const express         = require("express");
const router          = express.Router();
const TokenSecurity   = require("../../../helper/token_security");
const Controller 	  = require("./homebase.controller");

router.post("/create", Controller.Create);
module.exports = router;