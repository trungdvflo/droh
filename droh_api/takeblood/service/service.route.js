const express         = require("express");
const router          = express.Router();
const TokenSecurity   = require("../../helper/token_security");
const ServiceController = require("./service.controller");

router
  	.route("/")
  	.get(ServiceController.List)
  	.post(ServiceController.Create);

router
  	.route("/get-one")
  	.get(ServiceController.GetOne);

router
  	.route("/:id")
  	.get(ServiceController.FindById);

module.exports = router;