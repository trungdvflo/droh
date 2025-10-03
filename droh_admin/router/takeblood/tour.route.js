'use strict'
const express           = require('express');
const router            = express.Router();
const {TourController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

module.exports = router;