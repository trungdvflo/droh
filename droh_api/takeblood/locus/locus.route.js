const express       = require("express");
const router        = express.Router();
const TokenSecurity = require("../../helper/token_security");
const Batch         = require("./batch");
const Shipper       = require("./shipper");
const Homebase      = require("./homebase");
const Team          = require("./team");
const Vehicle       = require("./vehicle");
const Callback      = require("./callback");
const Helper        = require("../../helper/helper");

router.use(function(req, res, next) {
    // Check token here
    next();
});

router.use("/batch", Batch.Route);
router.use("/shipper", Shipper.Route);
router.use("/homebase", Homebase.Route);
router.use("/team", Team.Route);
router.use("/vehicle", Vehicle.Route);
router.use("/callback", Callback.Route);
module.exports = router;