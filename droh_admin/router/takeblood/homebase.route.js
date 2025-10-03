'use strict'
const express           = require('express');
const router            = express.Router();
const {HomebaseController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router
  	.route("/")
  	.get(HomebaseController.GetList)
  	.post(HomebaseController.Create)

router
  	.route("/:id")
  	.get(HomebaseController.GetDetail)
  	.put(HomebaseController.Edit)

module.exports = router;