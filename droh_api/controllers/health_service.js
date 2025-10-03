/**
 * Created by Admin on 3/20/2017.
 */
var mongoose = require("mongoose");
var Helper = require("../helper/helper");
var Error = require("../helper/error");
var logger = require("../helper/logger");
var groupUserMappingModel = require('../groups_user/groupMapping/groupMapping')
var fs = require("fs");
var PushNotification = require("../helper/push_notification");
// Model
var HealthServiceModel = require("../models/health_service");
var InvoiceService = require("../service/invoice");
var logController = {
  funcName: "",
  fileName: "question_answer",
  type: "Controller"
};
var Validator = require("../helper/validator");
var nconf = require("nconf");
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });
var logObj = "";

var HealthServiceController = {
  GetList: async function(req, res) {
    logController.funcName = "GetList";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetList!!!", logObj);
    try {
      var user = req.user;
      var query = req.query;
      var options = {};
      if (query) {
        if (query["lucky-money"] && query["lucky-money"] === "true") {
          options.lixi = true;
        }

        if (query.group) {
          options.group = query.group;
        }

        if (query.search && query.search.trim() != "") {
          options.search = query.search;
        }

        if (query.page) {
          options.page = query.page;
        }

        if (query.categorytype) options.categoryType = query.categorytype;

        if (query.limit) options.limit = parseInt(query.limit);
      }

      var groupMapping = await  groupUserMappingModel.Model.findOne({ user : user._id});
      if (groupMapping){
        options.groups = groupMapping.groups;
      }

      if (req.user && req.user.type == 3)
        // Approve patient
        options.phone = req.user.username;

      HealthServiceModel.GetList(function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindList: function(req, res) {
    logController.funcName = "FindList";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindList!!!", logObj);
    try {
      var query = req.query;
      var options = {};
      if (query) {
        if (query.group) {
          options.group = query.group;
        }
      }

      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!data) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }

      if (data) {
        if (data.group) {
          options.group = data.group;
        }

        if (data.search) {
          options.search = data.search;
        }
      }

      HealthServiceModel.GetList(function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindOneByID: function(req, res) {
    logController.funcName = "FindOneByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindOneByID!!!", logObj);
    try {
      var param = req.params;
      var query = req.query;
      var headers = req.headers;
      var options = {};
      if (query) {
        if (query.showContent) {
          options.showContent = query.showContent;
        }
      }
      let forLuckyMoney = query["lucky-money"] === "true" ? true : false;
      if (!param || !param.id) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }
      HealthServiceModel.FindOneByID(
        param.id,
        async function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          result = JSON.parse(JSON.stringify(result));
          var invoicePrePay = null;
          var invoicePostPaid;
          if (result.length > 0) result = result[0];

          console.log(result);

          console.log("req.user._id", req.user ? req.user._id : null);
          var checkInvoice = query.checkinvoice || headers.checkinvoice;
          if (checkInvoice) {
            invoicePrePay = await InvoiceService.checkPromotionForHealthService(
              req.user._id,
              result._id,
              "prepay"
            );
            invoicePostPaid = await InvoiceService.checkPromotionForHealthService(
              req.user._id,
              result._id,
              "postpaid"
            );
          }
          if (forLuckyMoney) {
            invoicePrePay["totalCredit"] = invoicePrePay["originCredit"];
            invoicePrePay["totalMoney"] = invoicePrePay["originMoney"];
            invoicePrePay["discountMoney"] = 0;
            invoicePrePay["discountCredit"] = 0;

            invoicePostPaid["totalCredit"] = invoicePostPaid["originCredit"];
            invoicePostPaid["totalMoney"] = invoicePostPaid["originMoney"];
            invoicePostPaid["discountMoney"] = 0;
            invoicePostPaid["discountCredit"] = 0;
          }
          result.invoice = invoicePrePay;
          result.invoicePostPaid = invoicePostPaid;
          Helper.ResponseFormat(res, true, [result]);
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  ExportJsonFile: function(req, res) {
    logController.funcName = "ExportJsonFile";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call ExportJsonFile!!!", logObj);
    try {
      var query = req.query;
      var options = {};
      if (query) {
        if (query.group) {
          options.group = query.group;
        }

        if (query.search) {
          options.search = query.search;
        }
      }

      options.fields = {
        _id: 1,
        "banner._id": 1,
        "banner.url": 1
      };

      HealthServiceModel.GetList(function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        var json = JSON.stringify(result);

        if (!fs.existsSync(appRoot + "/multidata/")) {
          fs.mkdirSync(appRoot + "/multidata/");
        }

        try {
          fs.writeFileSync(
            appRoot + "/multidata/healthServiceBanner.json",
            json,
            "utf8"
          );
        } catch (ex) {
          console.log(ex);
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  }
};

module.exports = HealthServiceController;
