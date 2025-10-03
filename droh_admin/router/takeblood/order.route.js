'use strict'
const express           = require('express');
const router            = express.Router();
const {OrderController} = require("../../controllers/takeblood");
const TokenSecuriy      = require("../../helper/token_security");

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router
  	.route("/")
  	.get(OrderController.GetList)
  	.post(OrderController.Create)

router
	.route("/:id")
	.put(OrderController.UpdateStatusById)
router.get('/total', OrderController.GetReport);
router.get('/get-by-code/:code', OrderController.GetDetailByCode);
router.post('/new-batch-unassigned', OrderController.NewBatchUnAssigned);
router.get('/times', OrderController.ListTime);
router.post('/change-batch', OrderController.ChangeBatch);
router.get('/feedback-report', OrderController.ReportFeedbackList);

module.exports = router;