/**
 * Created by Admin on 4/22/2017.
 */

var Helper = require("../helper/helper");
var Error = require("../helper/error");
var logger = require("../helper/logger");
var logController = {
  funcName: "",
  fileName: "drug",
  type: "Controller"
};
var Validator = require("../helper/validator");
var logObj = "";
var nconf = require("nconf");
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });
var drug_version = 1;
if (nconf.get("drug_version")) {
  drug_version = nconf.get("drug_version");
}

var drugModel = null;
if (drug_version == 2) {
  Helper.ConsoleLog("Drug version 2");
  var drugModel = require("../models/drug").DrugV2;
} else {
  var drugModel = require("../models/drug").Drug;
}

var DrugController = {
  GetAll: function(req, res) {
    logController.funcName = "GetAll";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetAll!!!", logObj);
    Helper.ConsoleLog("getAll - Drug Controller", req.headers, req.body);
    try {
      var page = req.query.page;
      Helper.ConsoleLog("Result of page : " + page);
      drugModel.GetAll(function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, page);
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindByOriginalName: function(req, res) {
    logController.funcName = "GetAll";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetAll!!!", logObj);
    Helper.ConsoleLog("getAll - Drug Controller", req.headers, req.body);
    try {
      var page = req.query.page;
      var body = Helper.RequestFormatBody(req);
      var original_search = body.one_health_msg.original_search;
      console.log("==========> ORIGINAL_SEARCH", original_search);
      if (Validator.isEmpty(original_search)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("D001", "Original search can not be blank")
        );
        return;
      }
      return drugModel.FindByOriginalName(
        original_search,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }
          // Helper.ConsoleLog(result);
          Helper.ResponseFormat(res, true, result);
        },
        page
      );
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindByProName: function(req, res) {
    logController.funcName = "FindByProName";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindByProName!!!", logObj);
    Helper.ConsoleLog("FindByProName - Drug Controller", req.headers, req.body);
    try {
      var page = req.query.page;
      var body = Helper.RequestFormatBody(req);
      var proprietary_name = body.one_health_msg.proprietary_name;
      if (Validator.isEmpty(proprietary_name)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("D002", "Proprietary name search can not be blank")
        );
        return;
      }
      drugModel.FindByProName(
        proprietary_name,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }
          // Helper.ConsoleLog(result);
          if (result.length > 0) {
            result = JSON.parse(JSON.stringify(result));
            result.sort(function(a, b) {
              return a.drug_material_id - b.drug_material_id;
            });

            var currentID = null;
            var symbol = ",";
            for (var i = result.length - 1; i >= 0; i--) {
              console.log(result.length);
              console.log(i);
              console.log(result[i]);
              var item = result[i];
              if (!currentID || currentID != item.drug_material_id) {
                currentID = item.drug_material_id;
              } else {
                result[i].original_name += symbol + result[i + 1].original_name;
                result.splice(i + 1, 1);
              }
            }
          }

          Helper.ResponseFormat(res, true, result);
        },
        page
      );
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindByCode: function(req, res) {
    logController.funcName = "FindByCode";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindByCode!!!", logObj);
    try {
      var options = {};
      var query = req.query;
      var key = "";
      if (query) {
        if (query.key) {
          key = query.key;
        }
      }

      drugModel.FindByCode(
        key,
        function(err, result) {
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
        },
        options
      );
    } catch (ex) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  }
};
module.exports = DrugController;
