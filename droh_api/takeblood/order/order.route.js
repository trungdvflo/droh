const express         = require("express");
const router          = express.Router();
const TokenSecurity   = require("../../helper/token_security");
const OrderController = require("./order.controller");
const Helper          = require("../../helper/helper");

router.use(function(req, res, next) {
  TokenSecurity.CheckTokenRequest(req, res, next);
});
router
  	.route("/")
  	.get(OrderController.List)
  	.post(OrderController.Create)
router.post('/check-register', OrderController.CheckRegister)
router
	.put("/:order_id", OrderController.ChangeStatus)

router
	.route("/:order_id/assign/:shipper_id")
	.put(OrderController.AssignShipper)

router.get('/test', OrderController.Test)
router.put('/feedback/:order_id', OrderController.Feedback)

module.exports = router;