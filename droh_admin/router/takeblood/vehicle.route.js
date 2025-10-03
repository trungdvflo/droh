'use strict'
const express             = require('express');
const router              = express.Router();
const {VehicleController} = require("../../controllers/takeblood");
const TokenSecuriy        = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router
  	.route("/")
  	.get(VehicleController.GetList)
  	.post(VehicleController.Create)

router
  	.route("/:id")
  	.get(VehicleController.GetDetail)
  	.put(VehicleController.Edit)

module.exports = router;