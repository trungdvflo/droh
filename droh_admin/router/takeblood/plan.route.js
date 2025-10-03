'use strict'
const express           = require('express');
const router            = express.Router();
const {PlanController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.route('/')
	  .post(PlanController.CreatePlan)
router.get('/list-order', PlanController.GetListOrder)
router.get('/:id', PlanController.GetPlan)
module.exports = router;