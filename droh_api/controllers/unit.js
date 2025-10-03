/**
 * Created by Admin on 4/24/2017.
 */

var Helper = require("../helper/helper");
var Error = require("../helper/error");
var logger = require("../helper/logger");
var logController = {
  funcName: "",
  fileName: "unit",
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
var unitModel = null;
if (drug_version == 2) {
  Helper.ConsoleLog("Unit drug version 2");
  var unitModel = require("../models/unit").UnitV2;
} else {
  var unitModel = require("../models/unit").Unit;
}

var UnitController = {
  GetAll: function(req, res) {
    logController.funcName = "GetAll";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetAll!!!", logObj);
    Helper.ConsoleLog("getAll - Unit Controller", req.headers, req.body);
    try {
      unitModel.GetAll(function(err, result) {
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
      });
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
  FindByDrugID: function(req, res) {
    logController.funcName = "FindByDrugID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindByDrugID!!!", logObj);
    Helper.ConsoleLog("FindByDrugID - Unit Controller", req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var drug = body.one_health_msg.drug;
      if (!drug || !drug.id || !Validator.isNumber(drug.id)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }

      return unitModel.FindByDrugID(drug.id, function(err, result) {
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
      });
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
  FindByID: function(req, res) {
    logController.funcName = "FindByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindByID!!!", logObj);
    Helper.ConsoleLog("FindByID - Unit Controller", req.headers, req.body);
    try {
      var id = req.param("id");
      if (!id) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }

      if (id && id == "33" && drug_version == 2) {
        /*
         * Version usage by value = 33
         * version 2 if get id 33 then get all
         */
        return unitModel.GetAll(function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          return Helper.ResponseFormat(res, true, result);
        });
      } else if (id && id == "39" && drug_version == 2) {
        return unitModel.FindUsage(function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          return Helper.ResponseFormat(res, true, result);
        });
      } else {
        return unitModel.FindByID(id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          return Helper.ResponseFormat(res, true, result);
        });
      }
    } catch (ex) {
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

module.exports = UnitController;
