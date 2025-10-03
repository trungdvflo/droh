'use strict'
const express           = require('express');
const router            = express.Router();
const {ShipperController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.route('/list-available')
	  .get(ShipperController.GetListAvailable)

module.exports = router;