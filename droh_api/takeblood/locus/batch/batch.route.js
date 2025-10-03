const express         = require("express");
const router          = express.Router();
const TokenSecurity   = require("../../../helper/token_security");
const Controller 	  = require("./batch.controller");

router.get("/", Controller.ListBatch);
router.get("/test", Controller.Test);
router.get("/:id", Controller.GetBatch);
router.put("/:id", Controller.CreateBatchSPMD);

module.exports = router;