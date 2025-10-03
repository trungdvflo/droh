'use strict'
const express           = require('express');
const router            = express.Router();
const {TeamController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router
  	.route("/")
  	.get(TeamController.GetList)
  	.post(TeamController.Create)

router
  	.route("/:id")
  	.get(TeamController.GetDetail)
  	.put(TeamController.Edit)

module.exports = router;