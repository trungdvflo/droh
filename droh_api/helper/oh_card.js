/**
 * Created by Admin on 8/23/2017.
 */
var mongoose = require("mongoose");
var randomstring = require('randomstring')
var Helper = require("./helper");
var logger = require("./logger");
var logHelper = {
  funcName: "",
  fileName: "oh_card",
  type: "oh_helper"
};
var logObj = "";
var OHCardHelper = {
  GenCodeBySeq: function(col_name, seq_field, code_format, callback) {
    logHelper.funcName = "GenCodeBySeq";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call GenCodeBySeq!!!", logObj);
    try {

      var code_random = randomstring.generate({
        length: 2,
        charset: 'numeric',
        capitalization: "uppercase"
      })
      console.log("code_random",code_random)
      code_format += code_random
      var func =
        "GenerateCode('" +
        col_name +
        "','" +
        seq_field +
        "','" +
        code_format +
        "')";
      console.log("testFunc", func);
      Helper.ConsoleLog(func);
      return mongoose.connection.db.eval(func, function(err, result) {
        console.log("result", result);
        if (err) {
          callback(err);
          logger.error(err, logObj);
          Helper.ConsoleLog(err);
          return;
        }

        if (!result) {
          logger.error("result if false", logObj);
          callback("result if false");
          return;
        }

        return callback(null, result);
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  GenCodeAndUpdateByID: function(
    col_name,
    seq_field,
    code_format,
    id,
    callback
  ) {
    logHelper.funcName = "GenCodeBySeq";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call GenCodeBySeq!!!", logObj);
    try {
      var func =
        "GenerateCodeAndUpdateById('" +
        col_name +
        "','" +
        seq_field +
        "','" +
        code_format +
        "',ObjectId(\"" +
        id +
        '"))';
      Helper.ConsoleLog(func);
      mongoose.connection.db.eval(func, function(err, result) {
        if (err) {
          callback(err);
          logger.error(err, logObj);
          Helper.ConsoleLog(err);
          return;
        }

        if (!result) {
          logger.error("result if false", logObj);
          callback("result if false");
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  CreateOHCardByLot: function(
    lot_number,
    quantity,
    money,
    credit,
    money_per_credit,
    callback
  ) {
    logHelper.funcName = "CreateOHCardByLot";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call CreateOHCardByLot!!!", logObj);
    try {
      var func =
        "ReleasedOHCardByLot(" +
        lot_number +
        "," +
        quantity +
        "," +
        money +
        "," +
        credit +
        "," +
        money_per_credit +
        ")";
      Helper.ConsoleLog(func);
      mongoose.connection.db.eval(func, function(err, result) {
        if (err) {
          callback(err);
          logger.error(err, logObj);
          Helper.ConsoleLog(err);
          return;
        }

        if (!result) {
          logger.error("result if false", logObj);
          callback("result if false");
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      callback(ex);
      logger.error(ex);
      Helper.ConsoleLog(ex);
    }
  },
  GenCodeBySeqWithPromise: async function(col_name, seq_field, code_format) {
    return new Promise((resolve, reject) => {
      try {
        var func =
          "GenerateCode('" +
          col_name +
          "','" +
          seq_field +
          "','" +
          code_format +
          "')";
        Helper.ConsoleLog(func);
        mongoose.connection.db.eval(func, function(err, result) {
          if (err) {
            logger.error(err, logObj);
            throw err;
            return;
          }

          if (!result) {
            logger.error("result if false", logObj);
            throw new Error("result false");
            return;
          }

          resolve(result);
        });
      } catch (ex) {
        console.log(ex);
        reject(ex);
      }
    });
  }
};

module.exports = OHCardHelper;
