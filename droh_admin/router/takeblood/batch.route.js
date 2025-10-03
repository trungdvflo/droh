'use strict'
const express           = require('express');
const router            = express.Router();
const {BatchController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router
  	.route("/")
  	.get(BatchController.GetList)

router.get('/total', BatchController.GetReport);
router.put('/sent-locus/:id', BatchController.SentToLocus);
router.put('/create-plan/:id', BatchController.CreatePlan);
router.get('/detail-by-task/:id', BatchController.GetDetailByTask);
router.get('/detail-by-plan/:id', BatchController.GetDetailByPlan);
router.get('/list-order-unplan/:plan_id', BatchController.GetListOrderUnPlaned);
module.exports = router;