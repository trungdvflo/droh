try {
  var express = require("express");
  var router = express.Router();
  var PointModel = require("./pointModel");
  var logger = require("../../helper/logger");
  var logController = {
    funcName: "",
    fileName: "Point",
    type: "route"
  };
  var Helper = require("../../helper/helper");
  var UserModel = require("../../models/user");
  var mongoose = require("mongoose");

  /**
   * @name Point
   * @api GET DETAIL
   * @version 0.1
   * @author oh_token
   *
   */

  router
    .get("/balance", function(req, res, next) {
      PointModel.Owner_Account(req.user, function(error, balance) {
        console.log("result", error, balance);

        if (!error)
          return Helper.ResponseFormat(res, true, {
            balance: balance
          });
        else
          return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
      });
    })
    .put("/balance", function(req, res, next) {
      var body = req.body.one_health_msg || {};
      console.log("====> req.body", req.body);
      return PointModel.Deposit_Balance(req.user, body, null, function(
        error,
        data
      ) {
        // console.log("error, data", error, data);
        if (error) {
          console.log("test", error);
          return Helper.ResponseFormat(res, false, {}, error.message);
        }
        return Helper.ResponseFormat(res, true, data);
      });
    })
    .get("/other_invs/:code", PointModel.GET_BY_OTHER_INV)
    .put("/balance/:userId", function(req, res, next) {
      var body = req.body.one_health_msg || {};
      var userId = req.params.userId || null;
      if (!userId) return Helper.ResponseFormat(res, true, data);

      UserModel.Model.findById(mongoose.Types.ObjectId(userId)).then(
        function(user) {
          PointModel.Deposit_Balance(user, body, req.user, function(
            error,
            data
          ) {
            if (error) {
              console.log("test", error);
              return res.send({
                result: false,
                error: error.errmsg || error.message
              });
            }
            return Helper.ResponseFormat(res, true, data);
          });
        },
        function(error) {
          return Helper.ResponseFormat(res, true, data);
        }
      );
    })
    .get("/history", PointModel.GetHistory)
    .get("/history/:userId", PointModel.HisPointMangement)
    .get("/types", PointModel.List_Types);
} catch (ex) {
  console.log(ex);
}

module.exports = router;