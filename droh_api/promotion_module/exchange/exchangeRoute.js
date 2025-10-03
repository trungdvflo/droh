try {
  var express = require("express");
  var router = express.Router();
  var logger = require("../../helper/logger");
  var logController = {
    funcName: "",
    fileName: "Exchange",
    type: "route"
  };
  var { exceptionHandler, ResponseFormat } = require("../../helper/helper");
  var ExchangeController = require("./exchangeController");
  const VoucherModel = require("../voucher/voucherModel");
  const PointAccount = require("../point/pointModel");
  const { GetError } = require("../../helper/error");
  const { ExchangeGift } = require("../../urbox/controller");
  const { LimitByUserId } = require("../../helper/request_limit");
  const { cacheByUserId } = require("../../helper/redis_connect");
  /**
   * @name EXCHANGE
   * @api GET LISTS
   * @version 0.1
   * @author oh_token
   *
   */
  router

    .get("/", ExchangeController.LIST_EXCHANGE_CODE)
    .put("/:voucherId", LimitByUserId, async (req, res, next) => {
      try {
        const voucherId = req.params.voucherId;
        const voucherInfo = await VoucherModel.Model.findById(voucherId);
        if (!voucherInfo) {
          return exceptionHandler(res, new Error("Không tìm thấy quà tặng !"));
        }
        if (voucherInfo.isUrBox === true) {
          let pointAcc = await PointAccount.Model.findOne({
            user: req.user._id
          });
          if (!pointAcc) {
            pointAcc = await PointAccount.Model.create({
              user: req.user._id
            });
          }
          if (pointAcc.balance < voucherInfo.rewards) {
            return ResponseFormat(res, false, {}, GetError("PVCT005"));
          }
          req.params.giftId = voucherInfo.urboxInfo.id;
          req.pointAcc = { ...pointAcc._doc };
          req.voucherInfo = { ...voucherInfo._doc };
          return await ExchangeGift(req, res, next);
        } else {
          return await ExchangeController.EXCHANGE_VOUCHER(req, res, next);
        }
      } catch (error) {
        return exceptionHandler(res, error);
      }
    })

    // .get("/owner_gifts", cacheByUserId, ExchangeController.LIST_GIFTS)
    .get("/owner_gifts", ExchangeController.LIST_GIFTS)
    
    .put("/apply/promotion", ExchangeController.INPUT_PROMOTION)

    .get("/promotion/user_list/:promotionId", ExchangeController.LIST_USER_EXCHANGE_PROMOTION)
    
    .get("/voucher/user_list/promotion/:promotionId", ExchangeController.LIST_USER_EXCHANGE_VOUCHER_PROMOTION)
    
    .get("/voucher/user_list/:voucherId", ExchangeController.LIST_USER_EXCHANGE_VOUCHER)
    
    .get("/users/:userid", ExchangeController.FIND_PROMOTION_BY_USERID)

    .get("/apply/voucher/:id", function(req, res, next) {
      return ExchangeController.CHANGE_STATUS_USED(req, res, next, true);
    })
    .put("/promotion/update-status/:id", function(req, res, next) {
      ExchangeController.CHANGE_STATUS_USED(req, res, next, false);
    })
    .post("/admin/apply-promotion", ExchangeController.APPLY_FOR_USER_BY_ADMIN)

    .put("/search/voucher", ExchangeController.SearchVoucher)
    .post("/search_use/:id", ExchangeController.UseAfterSearch);
} catch (ex) {
  console.log(ex);
}

module.exports = router;
