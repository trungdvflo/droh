'use strict'
const express           = require('express');
const router            = express.Router();
const {CallbackController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.route('/plan/:id')
	  .get(CallbackController.GetPlanCallback);
router.route('/task/:id')
	  .get(CallbackController.GetTaskCallback);
module.exports = router;